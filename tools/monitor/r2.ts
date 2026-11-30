/**
 * Usage monitor of the asset host (Cloudflare R2, CLAUDE.md §4.5), run by .github/workflows/mcp-monitor.yml: reads
 * this month's operations and the current storage from Cloudflare's GraphQL Analytics API and raises an alert when
 * one of them reaches half of R2's monthly free tier, long before anything is billed (R2 has no spending limit;
 * the Cloudflare budget alert only fires once money is spent). Prints a Markdown report; exit code 2 means
 * "alert" (the workflow then opens or comments an issue), 1 a failure of the monitor itself.
 *
 *   CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… npx tsx tools/monitor/r2.ts
 */

/** R2 free tier per month, Standard storage (https://developers.cloudflare.com/r2/pricing/). */
export const FREE_TIER = { classA: 1_000_000, classB: 10_000_000, storageBytes: 10e9 } as const;
/** Share of a free allowance that raises the alert. */
export const ALERT_SHARE = 0.5;

const CLASS_A = new Set([
  'ListBuckets',
  'PutBucket',
  'ListObjects',
  'PutObject',
  'CopyObject',
  'CompleteMultipartUpload',
  'CreateMultipartUpload',
  'LifecycleStorageTierTransition',
  'ListMultipartUploads',
  'UploadPart',
  'UploadPartCopy',
  'ListParts',
  'PutBucketEncryption',
  'PutBucketCors',
  'PutBucketLifecycleConfiguration',
]);
const CLASS_B = new Set([
  'HeadBucket',
  'HeadObject',
  'GetObject',
  'UsageSummary',
  'GetBucketEncryption',
  'GetBucketLocation',
  'GetBucketCors',
  'GetBucketLifecycleConfiguration',
]);
const FREE = new Set(['DeleteObject', 'DeleteBucket', 'AbortMultipartUpload']);

export interface OperationRow {
  readonly actionType: string;
  readonly requests: number;
}

export interface StorageRow {
  readonly bucketName: string;
  readonly datetime: string;
  readonly payloadSize: number;
  readonly metadataSize: number;
  readonly objectCount: number;
}

/** Billing class of an operation; an unknown one counts as Class A, the dearer, so nothing is missed. */
export function operationClass(actionType: string): 'A' | 'B' | 'free' {
  if (FREE.has(actionType)) return 'free';
  if (CLASS_B.has(actionType)) return 'B';
  return 'A';
}

/** Turns this month's operations and the latest storage rows into alerts and a Markdown report. Pure. */
export function assessR2(
  operations: readonly OperationRow[],
  storage: readonly StorageRow[],
  now: Date,
): { alerts: string[]; report: string } {
  let classA = 0;
  let classB = 0;
  const unknown = new Set<string>();
  for (const r of operations) {
    const c = operationClass(r.actionType);
    if (c === 'A') classA += r.requests;
    else if (c === 'B') classB += r.requests;
    if (c === 'A' && !CLASS_A.has(r.actionType)) unknown.add(r.actionType);
  }
  // Latest row of each bucket: the account's current storage.
  const latest = new Map<string, StorageRow>();
  for (const r of storage) {
    const seen = latest.get(r.bucketName);
    if (!seen || r.datetime > seen.datetime) latest.set(r.bucketName, r);
  }
  const rows = [...latest.values()];
  const storageBytes = rows.reduce((n, r) => n + r.payloadSize + r.metadataSize, 0);
  const objects = rows.reduce((n, r) => n + r.objectCount, 0);

  const lines = [
    { name: 'Class A operations (writes, lists)', used: classA, free: FREE_TIER.classA, unit: '' },
    { name: 'Class B operations (reads past the cache)', used: classB, free: FREE_TIER.classB, unit: '' },
    { name: 'Storage', used: storageBytes, free: FREE_TIER.storageBytes, unit: 'GB' },
  ];
  const show = (v: number, unit: string): string =>
    unit === 'GB' ? `${(v / 1e9).toFixed(2)} GB` : v.toLocaleString('en-US');
  const alerts = lines
    .filter((l) => l.used >= ALERT_SHARE * l.free)
    .map(
      (l) =>
        `${l.name}: ${show(l.used, l.unit)}, ${((l.used / l.free) * 100).toFixed(0)} % of the monthly free ${show(l.free, l.unit)}.`,
    );

  const month = now.toISOString().slice(0, 7);
  const report = [
    `## Asset host (R2) — ${now.toISOString().slice(0, 16)} UTC`,
    '',
    `| ${month} | Used | Free per month | Share |`,
    '| --- | --- | --- | --- |',
    ...lines.map(
      (l) =>
        `| ${l.name} | ${show(l.used, l.unit)} | ${show(l.free, l.unit)} | ${((l.used / l.free) * 100).toFixed(1)} % |`,
    ),
    '',
    `${objects.toLocaleString('en-US')} objects in ${rows.length} bucket(s). Alert at ${ALERT_SHARE * 100} % of a free allowance.`,
    ...(unknown.size
      ? ['', `Operations not in the price list, counted as Class A: ${[...unknown].join(', ')}.`]
      : []),
    '',
    alerts.length ? `**Alerts**\n\n${alerts.map((a) => `- ${a}`).join('\n')}` : 'No alert.',
    '',
    'Playbook: CLAUDE.md §4.5 (asset host). To stop reads at once: R2 → perigee-assets → Settings → Custom Domains → disable assets.perigee.info (the 2k/4k maps stay on Pages).',
  ].join('\n');
  return { alerts, report };
}

const QUERY = `query ($account: string!, $monthStart: Time!, $dayAgo: Time!, $now: Time!) {
  viewer {
    accounts(filter: { accountTag: $account }) {
      operations: r2OperationsAdaptiveGroups(limit: 10000, filter: { datetime_geq: $monthStart, datetime_leq: $now }) {
        sum { requests }
        dimensions { actionType }
      }
      storage: r2StorageAdaptiveGroups(limit: 10000, filter: { datetime_geq: $dayAgo, datetime_leq: $now }, orderBy: [datetime_DESC]) {
        max { objectCount payloadSize metadataSize }
        dimensions { bucketName datetime }
      }
    }
  }
}`;

interface GraphQlAccount {
  operations: { sum: { requests: number }; dimensions: { actionType: string } }[];
  storage: {
    max: { objectCount: number; payloadSize: number; metadataSize: number };
    dimensions: { bucketName: string; datetime: string };
  }[];
}

async function main(): Promise<void> {
  const token = process.env['CLOUDFLARE_API_TOKEN'];
  const account = process.env['CLOUDFLARE_ACCOUNT_ID'];
  if (!token || !account) throw new Error('CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are required');
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const dayAgo = new Date(now.getTime() - 86_400_000);
  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: QUERY,
      variables: {
        account,
        monthStart: monthStart.toISOString(),
        dayAgo: dayAgo.toISOString(),
        now: now.toISOString(),
      },
    }),
  });
  const body = (await res.json()) as {
    data?: { viewer: { accounts: GraphQlAccount[] } };
    errors?: { message: string }[] | null;
  };
  if (!res.ok || body.errors?.length)
    throw new Error(
      `Cloudflare GraphQL: HTTP ${res.status} ${body.errors?.map((e) => e.message).join('; ') ?? ''}`,
    );
  const acc = body.data?.viewer.accounts[0];
  const { alerts, report } = assessR2(
    (acc?.operations ?? []).map((r) => ({ actionType: r.dimensions.actionType, requests: r.sum.requests })),
    (acc?.storage ?? []).map((r) => ({ ...r.dimensions, ...r.max })),
    now,
  );
  console.log(report);
  process.exitCode = alerts.length ? 2 : 0;
}

if (process.argv[1] && /r2\.ts$/.test(process.argv[1])) {
  main().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  });
}
