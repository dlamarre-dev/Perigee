# Security policy

Perigee is a static web application (https://perigee.info/, GitHub Pages) with no accounts and no server-side
storage of visitor data, plus an MCP server (`perigee-mcp` on npm) and its hosted endpoint (a Cloudflare Worker).
Security reports are welcome and are handled by the maintainer, on a best-effort basis.

## Supported versions

| Component                                                             | Supported                              |
| --------------------------------------------------------------------- | -------------------------------------- |
| The website (https://perigee.info/, guide pages included)             | the deployed version (latest `master`) |
| `perigee-mcp` (npm)                                                   | the latest release                     |
| Hosted MCP endpoint (https://perigee-mcp.perigeeinfo.workers.dev/mcp) | the deployed version                   |
| Data pipeline and workflows (`pipeline/`, `.github/workflows/`)       | latest `master`                        |

Older releases are not patched: fixes ship in a new release.

## Reporting a vulnerability

Please **do not open a public issue** for a security problem. Report it privately through GitHub:
**Security** tab of this repository → **Report a vulnerability** (a private security advisory visible only to
the maintainer).

Include what you can of:

- the component and version (or the page URL and the commit shown in the About dialog);
- the steps to reproduce, or a proof of concept;
- the impact as you understand it.

You can expect an acknowledgement within 7 days and news of the fix or decision within 30 days. Once fixed,
the advisory is published with credit to the reporter, unless you prefer to stay anonymous.

## Scope

In scope, for example:

- script injection in the app or the guide pages (URL parameters, catalogue texts, the embed API
  `perigee:v1` postMessage messages);
- the Service Worker serving or caching content it should not;
- the MCP server or the hosted endpoint: bypassing its limits (rate limit, caps on series and searches),
  exposing data it should not (the usage log must never hold IP addresses or coordinates), executing code;
- the GitHub Actions workflows and the maintenance automation: workflow injection, getting a pull request merged
  without review, bypassing `catalog-guard`;
- the published npm package (supply chain).

Out of scope:

- the accuracy of positions and data: Perigee is for education, not navigation; please use the app's
  "Report" form or an issue;
- the third-party services Perigee relies on (CelesTrak, JPL Horizons, NOAA SWPC, GitHub Pages, Cloudflare,
  GoatCounter, Web3Forms, SoundCloud): report to them directly;
- denial of service by volume, and missing security headers that GitHub Pages does not let a site set, without
  a demonstrated impact.

## Testing rules

Research in good faith is welcome. Please:

- never send requests to CelesTrak or JPL Horizons on Perigee's behalf, nor run the data pipeline against them:
  their usage policies are strict and an abuse would get the project blocked;
- do not load-test the hosted MCP endpoint; run the MCP server locally (`npx perigee-mcp`) or a local build
  (`npm run dev`) instead;
- do not access, modify or delete anyone else's data, and stop at the minimum needed to show the problem.
