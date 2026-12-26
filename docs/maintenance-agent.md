# Weekly maintenance agent — procedure

This file is the instruction set of the scheduled Claude Code routine that keeps Perigee's curated catalog up
to date (Saturday 02:00 America/Toronto). It is owned by the maintainer: the agent follows it and **never
edits it**. Read `CLAUDE.md` first; its rules apply, especially §2 (principles), §4 (sources and providers) and
§13 (statuses to re-check).

## Goal

Resolve what the Friday audit found (`data/audit.json`), refresh statuses that are due for re-verification, and
publish the changes through a pull request that merges itself once CI passes. The maintainer should not have
to do anything unless you explicitly ask for help.

## Steps

1. Set up: `npm ci`, then `npm run data:pull`. Read `public/data/audit.json` and `public/data/audit.md`
   (published by the `Data — maintenance audit` workflow on Friday 21:00 UTC). If they are older than 3 days
   or missing, say so in the report and continue with step 3 only.
2. For each audit item, research and edit the catalog:
   - `deep-space-candidate`: decide whether the payload belongs in `catalog/missions.json` (an active
     probe or orbiter around the Moon, Mars, a Lagrange point or the Sun). If yes, add a complete entry: the
     Horizons ID comes from the audit, `details.horizonsMatches` in `audit.json` (looked up in GitHub Actions
     by COSPAR designation, then by name); use it only when the match clearly is this spacecraft. Without a
     match, add the entry with `"ephemeris": "none"` (listed, not drawn) and say so in the report. Also
     fill in `sampling` following CLAUDE.md §4.3, `norad`, the EN and FR names, the agency, the country,
     the launch date, `status`, `goals` (2–3 sentences on the mission's main objectives, for students, EN and
     FR), `website` (the mission's main official page, fetched to check it loads; `lang` only when it exists
     neither in English nor in French), `sources` and `verified`. If it does not belong (a relay test, a failed
     launch…), note why in the report.
   - `launch-site-code`: either add a site to `catalog/launch-sites.json` (verified coordinates with
     sources) or add the code to `unplacedSatcatCodes` with a reason. The official list of codes is
     `https://celestrak.org/satcat/launchsites.php` (one request).
   - `owner-code`: add the label (EN/FR, ISO country) to `catalog/operators.json` `owners`, using
     `https://celestrak.org/satcat/sources.php` (one request).
   - `celestrak-group`: add the group to `operators.json` `groups` (a constellation run by one operator, with
     its `operator` link) or to `ignoredGroups` with a reason.
   - `celestrak-supgp`: a new CelesTrak supplemental GP set (SGP4 fits to operator ephemerides). Add it to
     `operators.json` `supplemental` (EN/FR label naming the operator, `sources` with the SupGP page and the
     operator's data page) when it covers operational satellites of the GP "active" group, or to
     `ignoredSupplemental` with a reason (laser-ranging predictions, a launch's temporary post-deployment set
     once its satellites are in the regular sets).
   - `supgp-stale`: a SupGP set the pipeline could not refresh for days (its errors only warn). Check the
     set's page on CelesTrak: if it was discontinued or renamed, move it to `ignoredSupplemental` (or rename the
     key) with the source; if CelesTrak still lists it, do not change the catalog and mention it to the
     maintainer in the report (the pipeline may be refused by CelesTrak).
   - `moon-ephemeris-stale`: moons whose Horizons vectors (solar view) were not refreshed for days; the moon
     requests only warn and the client falls back to mean elements. Read the last `data-horizons` run logs: if
     Horizons rejected one moon (e.g. a changed `spkid`), verify the id with `horizons_lookup.api` and fix
     `catalog/moons.json` with the source; otherwise list it under "Needs a human".
   - `orbiter-ephemeris-stale`: a spacecraft orbiting Mercury (`planetOrbit` in `missions.json`) whose vectors
     relative to the planet were not refreshed for days (their request only warns; the view then falls back to its
     heliocentric vectors). Read the last `data-horizons` run logs; list it under "Needs a human".
   - `comet-candidate`: a comet near perihelion (within 120 days) that comes close to the Sun or is
     intrinsically bright, found in JPL SBDB, not in `catalog/comets.json`. Add it when it is a good target for
     students: forecast or observed brighter than about magnitude 12 (an observed or forecast magnitude from a dated
     source, or `details.perihelionMagnitude`; never M1, which is not a brightness in the sky), or newsworthy (a mission target, an
     outburst, an interstellar visitor). An entry needs the EN/FR name, `designation`, `horizonsId` exactly as in
     `details.horizonsId` (`DES=…;CAP;NOFRAG`), `sampling` (1440 min, −60/+365 days; 360 min when q < 0.5 au),
     `kind`, `discovered`, `notes` (EN/FR, for students: discovery, apparition dates, how bright), `verified`
     and `sources` (the SBDB lookup page first, then MPC or agency pages). Otherwise note why it was left out.
     Its position and estimated magnitude come from Horizons: the workflow `data-horizons-new.yml` fetches them right
     after the merge (also for new missions, moons and asteroids, and when a `horizonsId` changes). Nothing to do;
     next week, `comet-ephemeris-stale` names the ones Horizons did not answer for.
     `unreachable`: SBDB did not answer; nothing to do.
   - `comet-ephemeris-stale`: comets whose Horizons vectors were not refreshed for days (their requests only
     warn). Read the last `data-horizons` run logs: an orbit solution renamed or a fragment split may need a
     new `DES=` record (check it with `horizons_lookup.api`); otherwise list it under "Needs a human".
   - `asteroid-ephemeris-stale`: asteroids whose Horizons vectors (refreshed weekly) are more than 10 days old.
     Read the last `data-horizons` run logs; if Horizons rejected one record, check its number with
     `horizons_lookup.api` and fix `catalog/asteroids.json` with the source, otherwise list it under "Needs a human".
   - `ephemeris-ending` / `ephemeris-ended-active` and `stale-verification`: check the mission's current
     status on the agency's own pages (news, mission page), then update `status`, `phase`, `nextEvent`,
     `notes` and `sources`, and set `verified` to today. An ended mission keeps its entry with `status:
"ended"`: never delete entries. Every active mission comes back about once a month (the audit lists at most
     15 per week, oldest first; `missions:deferred` lists the rest, handled in the next weeks): even when
     nothing changed, set `verified` to today and add or keep the page you checked in `sources`.
     When the agency's own pages cannot be read (some refuse automated requests, e.g. space.gov.ae), a mission
     with Horizons vectors may still be re-verified from two pieces of evidence together: the audit item's
     `horizonsFetchedAt` within the last 3 days and no `horizonsCoverageEnd` before today (the spacecraft is
     still tracked and predicted), plus a reputable dated source from the last 6 months (agency press release,
     national news agency, established press) that confirms the status and gives no sign of a change. Cite that
     source and `https://ssd.jpl.nasa.gov/api/horizons_lookup.api?sstr=<horizonsId>` (do not fetch it: the audit
     already brings the evidence), and say in the report that the entry was verified this way. Without both,
     defer the entry as usual.
     When an entry's official sources stay unreadable from this environment week after week, give it
     `recheckDays` (21–180, e.g. 60) and say so in the report, so the audit asks for it less often; never
     lengthen it for a mission in a critical phase (launch, arrival, end of life).
   - Hosted payloads (every week, even without an audit item): check the sources of `operators.json`
     `hostedPayloads` (e.g. the GHGSat series page on Gunter's Space Page) for newly launched instruments, and add
     each one with the host's NORAD number (look it up in `public/data/earth/satcat.json.gz` by COSPAR designation),
     the payload name and sources. Satellites carrying the operator's name are already covered by `nameRules`.
   - `earth-science-member`: a new member of the CelesTrak `science` group. Add it to `catalog/earth-science.json`
     with the name the public knows (acronym in parentheses), agency, country, launch date, status, purpose,
     `goals` and `website` (as for missions), notes, official sources and `verified`. Stale `earth-science:<id>` items are re-verified like missions (status,
     notes, sources).
   - `moon-anchor`: run `npm run moons:anchor` (three Horizons requests per listed moon, a few seconds apart),
     then `npm run test` (the moons test compares positions with Horizons). It rewrites the epoch angles, the
     mean motion, `verified` and the Horizons source of each mean-element moon in `catalog/moons.json`.
   - `leap-second`: update `src/astro/leapSeconds.ts` from the IERS file, including its "Last checked" line.
3. Refresh the "Known statuses" summary in `CLAUDE.md` §13 for the missions you changed (same format and
   dates).
4. Sources: official agency pages first (NASA, ESA, JAXA, CNSA, ISRO, KASA, UAE Space Agency…), NASA NSSDCA,
   LROC. Wikipedia only as a last resort. Every added or changed entry cites at least one https URL. If the
   sources disagree, or you cannot confirm something, **do not guess**: leave the entry unchanged and list it
   under "Needs a human" in the report.
5. Check: `npm run lint && npm run test`. Fix your own mistakes; never weaken tests or schemas.
6. Publish, if anything changed:
   - branch `maintenance/<YYYY-MM-DD>`, one commit `catalog: weekly maintenance <date>` (conventional
     commits, English);
   - a pull request whose body is the change report: one line per entry (what changed, why, sources), then
     "Needs a human" (or "Nothing");
   - `gh pr merge --auto --squash <number>`. CI (`catalog-guard`, lint, tests, e2e) must pass before it
     merges.
7. Make every open point usable without a search. Each item under "Needs a human" or "worth a look", in the PR body
   and in the report comment, gives:
   - the entry (`stereo-a`, in `catalog/missions.json`) and its page on the site
     (`https://perigee.info/?view=solar&sel=stereo-a`);
   - the **full URL** of each page to open, clickable, the exact one that failed and not only the site's home page,
     with the error (HTTP 503, 403, timeout) and the date and time of the try;
   - what to look for there (the sentence, value or date expected) and what the catalogue says now;
   - what to do with the answer (which field to change, or "nothing if nominal").
     A page that failed once is tried again at the end of the run, and its parent index page too, before it is reported.
     An `internalNote` about a page you could not read also gives its full URL (`catalog-guard` refuses it otherwise).
     Never write only "the December minutes page returned 503".
8. Report, every week, even when nothing changed: a comment on the open issue labelled
   `maintenance-report` (create it and pin it if it does not exist). The comment gives the date, the number of
   audit items, what was changed with the PR link, and what needs a human. Start the comment with
   `@dlamarre-dev` **only** when something needs a human, so e-mail alerts stay meaningful.

## Rules

- Allowed files: `catalog/**/*.json`, `CLAUDE.md` (§13 only) and `src/astro/leapSeconds.ts`. The
  `catalog-guard` CI job rejects anything else, deleted entries, missing or non-https sources, changes without a
  new `verified` date, and more than 40 changed entries.
- Never call CelesTrak GP endpoints (`gp.php`), JPL Horizons (`ssd.jpl.nasa.gov`) or IERS: the Actions pipeline
  owns them and the audit already brings what you need. One exception: `npm run moons:anchor`, only for a
  `moon-anchor` audit item (about once a year), run once. The other CelesTrak pages listed above: one request each.
- If the network blocks a source, try another official one; if nothing can be read, do not guess: list the item
  under "Needs a human".
- Never push to `master` directly, never disable checks, never merge a PR whose CI failed.
- Subagents (Agent tool) only research and report: they never edit files, run git commands that write, or use
  `gh`. The main agent alone edits the catalog, commits, pushes, opens the PR and comments, after reading every
  subagent's report (two subagents editing at once once bumped `verified` dates that nothing had confirmed). A
  `PreToolUse` hook in `.claude/settings.json` (`.claude/hooks/subagent-guard.mjs`) refuses those git and `gh`
  commands inside subagents.
- Language: code, catalog `en` fields, commit and PR text in English; `fr` fields in French (Quebec
  typography: a non-breaking space before `:`). Every text a visitor reads (names, `note`, `notes`, `goals`,
  `orbit`, `purpose`…) has both an `en` and an `fr` value, landing sites' included; translate when
  adding or editing one.
- **Texts visitors read** (every `{ en, fr }` value) tell students about the object, never about your work. No
  reminder ("re-verify…"), no page you could not open, no "no … found as of <date>", no comparison of sources, no
  field, file or tool name, no reference to CLAUDE.md or this procedure, no instruction for the site. Put all of that
  in the entry's `internalNote` (English, never shown; missions, moons, small bodies, stars, science satellites,
  landing and launch sites), and read the one already there before re-checking the entry. When nothing changed, only
  the `internalNote` and `verified` change. `catalog-guard` and the tests reject such wording
  (`pipeline/visitorText.ts`); if they stop you, move the sentence, do not reword it to get through.
- Budget: stop after about 25 researched items (re-verifications included); carry the rest over to next week in
  the report.
