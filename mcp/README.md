# perigee-mcp

<p>
  <a href="https://www.npmjs.com/package/perigee-mcp"><img src="https://img.shields.io/npm/v/perigee-mcp?style=flat&amp;label=npm" alt="npm version" height="20"></a>
  <a href="https://registry.modelcontextprotocol.io/v0/servers/io.github.dlamarre-dev%2Fperigee/versions/latest"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fregistry.modelcontextprotocol.io%2Fv0%2Fservers%2Fio.github.dlamarre-dev%252Fperigee%2Fversions%2Flatest&amp;query=%24.server.version&amp;label=MCP%20Registry&amp;prefix=v&amp;color=blue&amp;style=flat" alt="MCP Registry" height="20"></a>
  <a href="https://glama.ai/mcp/servers/dlamarre-dev/Perigee"><img src="https://glama.ai/mcp/servers/dlamarre-dev/Perigee/badges/score.svg" alt="Perigee MCP server – quality and maintenance score on Glama" height="20"></a>
  <a href="https://glama.ai/mcp/connectors/io.github.dlamarre-dev/perigee"><img src="https://glama.ai/mcp/connectors/io.github.dlamarre-dev/perigee/badges/score.svg" alt="Perigee MCP connector – tool definition quality and endpoint health on Glama" height="20"></a>
  <a href="https://tdqs.dev/reports/g5lbbl5wla"><img src="https://tdqs.dev/reports/g5lbbl5wla/badge.svg" alt="TDQS: tool definition quality score" height="20"></a>
  <a href="https://socket.dev/npm/package/perigee-mcp"><img src="https://badge.socket.dev/npm/package/perigee-mcp" alt="Socket Badge" height="20"></a>
  <a href="https://mcptry.com/servers/io.github.dlamarre-dev/perigee"><img src="https://mcptry.com/badge/io.github.dlamarre-dev/perigee" alt="mcptry" height="20"></a>
  <a href="https://mcprush.com/to/perigee-mcp?ref=badge"><img height="20" src="https://mcprush.com/badge/perigee-mcp/score.svg" alt="Perigee MCP on mcprush" /></a>
  <a href="https://wellknown.network/agents/perigee-mcp"><img src="https://wellknown.network/agents/perigee-mcp/badge.svg" alt="Wellknown: live" height="20"></a>
  <a href="https://mcpservers.org/servers/dlamarre-dev/perigee"><img src="https://mcpservers.org/badge.svg" alt="Listed on mcpservers.org" height="20"></a>
  <a href="https://www.tensorblock.co/mcp/servers/github-dlamarre-dev-perigee-9b5a6979"><img src="https://mcp-index.tensorblock.co/v1/servers/github-dlamarre-dev-perigee-9b5a6979/badge.svg" alt="Indexed on TensorBlock MCP Index" height="20"></a>
  <a href="https://serverdex.io/server/io-github-dlamarre-dev-perigee/score"><img src="https://serverdex.io/server/io-github-dlamarre-dev-perigee/badge.svg" alt="Perigee on Serverdex" height="20"></a>
</p>

An [MCP](https://modelcontextprotocol.io/) server for [Perigee](https://perigee.info/), the open-source 3D viewer of the
artificial objects orbiting the Earth, the Moon and Mars and of the spacecraft crossing the solar system. It lets an
AI assistant (a teaching assistant, for example) answer questions such as “how far is Mars from the Earth on
1 December 2026?”, “where is the ISS now?” or “what is Lucy's mission?”, and hand the student a live 3D view, with
**how each number was obtained, from which data, how fresh and how accurate**.

Educational use only: not for navigation, collision avoidance or conjunction assessment.

## Use it

Claude Desktop (`claude_desktop_config.json`) or any MCP client that starts servers over stdio:

```json
{
  "mcpServers": {
    "perigee": { "command": "npx", "args": ["-y", "perigee-mcp"] }
  }
}
```

Claude Code: `claude mcp add perigee -- npx -y perigee-mcp`. Node.js 20 or later.

**Hosted, nothing to install**: the same tools at `https://perigee-mcp.perigeeinfo.workers.dev/mcp` (Streamable HTTP, no account, a budget of 60 units
a minute per address, a tool call costing 1 to 4). Claude.ai: Settings → Connectors → Add custom connector with that URL; Claude Code:
`claude mcp add --transport http perigee https://perigee-mcp.perigeeinfo.workers.dev/mcp`. Distance series are limited to 100 samples, pass searches to 3 days and event searches to 31 days there. The hosted
endpoint keeps a short usage log (tool, object asked about, outcome; never your address or place coordinates; see
the [privacy page](https://perigee.info/privacy.html)).

## Tools

| Tool                       | What it returns                                                                                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `perigee_find`             | Ids of objects matching a name (English or French): planets, moons, missions, any active Earth satellite (name, NORAD or COSPAR id), sites, stars, comets, asteroids                                                 |
| `perigee_object`           | Facts: agency, country, launch, status, mission goals, identifiers, official website, sources and verification date, image with credit and licence                                                                   |
| `perigee_state`            | Position and velocity at a date relative to a centre, distance, altitude, speed, light time, sunlight; the ground point below (country or sea on the Earth)                                                          |
| `perigee_orbit`            | Perigee and apogee altitudes, period, inclination, eccentricity; regime (LEO, MEO, GEO, HEO) for Earth satellites                                                                                                    |
| `perigee_passes`           | When an Earth satellite passes over a place: rise, highest point and set with direction and elevation, naked-eye visibility, local times                                                                             |
| `perigee_sky`              | The sky from a place at a date: day, twilight or night, the Sun and its next rise and set, the Moon's phase, the planets and bright stars with direction, brightness and naked-eye visibility                        |
| `perigee_events`           | Moon phases (super and micro full Moons), eclipses (also as seen from a place), equinoxes, solstices, perihelion, planet oppositions, conjunctions and elongations, mission milestones                               |
| `perigee_tonight`          | What to see tonight from a place: the night's start and end, the Moon, the planets visible to the naked eye, the visible passes of the ISS, Tiangong and Hubble, close pairings and events, with short highlights    |
| `perigee_sky_conjunctions` | Close pairings in the sky from a place: the Moon and planets with each other and with bright stars near the ecliptic, or a satellite passing near them                                                               |
| `perigee_shadow`           | Whether an object is in sunlight, penumbra or umbra of the body it orbits, and when it next enters or leaves the shadow                                                                                              |
| `perigee_ground_track`     | The path on the ground below an Earth satellite over one or two orbits: points and a GeoJSON line split at the antimeridian                                                                                          |
| `perigee_close_approach`   | The closest distance between two objects in space over a period, timed precisely, with the relative speed of two satellites (education only, never collision avoidance)                                              |
| `perigee_stats`            | Counts of active satellites by owner, operator, constellation, orbit regime, object type, launch year and altitude band                                                                                              |
| `perigee_distance`         | Distance between two objects at a date (km, au) and light time                                                                                                                                                       |
| `perigee_distance_series`  | Distances over a period, with the closest and farthest samples                                                                                                                                                       |
| `perigee_view`             | Link to the 3D view, and an `<iframe>` of the live view for a lesson page (the page can drive it and take PNG snapshots with the `perigee:v1` messages); for a star, its 3D map with the Sun (`star_map`, `compare`) |
| `perigee_describe_view`    | A Perigee link or embed in words: one-sentence alternative text and a description for lesson notes (view, object and reliability of its position, date, speed of time, frame, filters)                               |
| `perigee_define`           | Student-level definitions (EN/FR) of apogee, inclination, NORAD number, ephemeris window…                                                                                                                            |
| `perigee_about`            | Data sources and fetch times, models and their typical accuracy, attribution                                                                                                                                         |

Every computed answer has a `provenance` list: the model (SGP4 from CelesTrak GP or supplemental GP elements,
Hermite interpolation of JPL Horizons vectors, two-body extrapolation, VSOP87 for planets, analytical or mean-element
moons), the data state (`fresh`, `interpolated`, `stale`, `extrapolated`, `hidden`, `modelled`, `none`), when the data
were fetched, the age of the orbital elements, the ephemeris window, and a typical accuracy with its basis.

## Data

Positions are computed on your machine with the same code as the web app, from the data Perigee publishes at
`https://perigee.info/data/` (CelesTrak elements refreshed every 4 hours, JPL Horizons ephemerides daily). Each
dataset version is downloaded once and kept in a cache (`%LOCALAPPDATA%\perigee-mcp`, `~/Library/Caches/perigee-mcp`
or `~/.cache/perigee-mcp`; `PERIGEE_MCP_CACHE` overrides it). The server never contacts CelesTrak or Horizons.
`PERIGEE_SITE` points it to another Perigee deployment.

Credits: CelesTrak (T.S. Kelso) / 18th & 19th SDS via Space-Track, NASA/JPL-Caltech Horizons, astronomy-engine (MIT),
satellite.js (MIT); catalogue images under the licence given with each. Code: MIT, https://github.com/dlamarre-dev/Perigee.
