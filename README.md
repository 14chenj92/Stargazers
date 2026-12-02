# Stargazers

Explore the night sky: star charts for all 88 constellations, the moon on any date, and a private log of what you've seen.

<!-- Add the live link here once it's deployed. The /demo page opens a filled-in log with no sign-up. -->

![Star Charts showing Orion](docs/star-charts.png)

## What it does

- **Star Charts** draws every constellation in the browser from a catalog of about 5,000 real stars.
- **Moon Phases** lets you drag through a lunar cycle, or see the moon for a city with rise and set times.
- **Sky Log** is a private journal. For each sighting, the server works out the moon, how high the constellation was, and whether it could really be seen.
- **Horoscopes** are generated from the moon's actual position, just for fun.

| Moon Phases | Sky Log |
|---|---|
| ![Moon Phases](docs/moon-phases.png) | ![Sky Log](docs/sky-log.png) |

## Built with

React 18, Vite, Apollo Client and SVG in the browser. Node, Express, Apollo Server 5 (GraphQL) and MongoDB on the server, with JWT logins.

## How it works

- **Charts:** star positions are flattened with a stereographic projection, then scaled to fit each constellation. See [starChart.js](client/src/utils/starChart.js).
- **Moon:** phase and position come from the main terms in Jean Meeus's *Astronomical Algorithms*. See [moon.js](client/src/utils/moon.js).
- **"Was it up?":** sky positions are turned into height and direction using the time, place and Earth's rotation. See [sky.js](server/utils/sky.js).
- **Privacy:** every log query is limited to its owner on the server, and the demo account can't write. The tests cover both.

### Why the charts aren't an API

Star Charts used to show images from an API. In testing, 9 of 18 requests for Orion came back as the whole sky instead of a close-up, each after 10 to 20 seconds. Drawing the charts in the browser made them instant and consistent.

## Run it

You need Node 22 or newer.

```
npm install
npm run dev:local
```

Then open http://localhost:3000. This uses a temporary local database with the demo account, so there is nothing to set up. The first run downloads MongoDB.

To use your own database, copy `server/.env.example` to `server/.env`, fill it in, and run `npm run develop`.

```
npm test
```

runs the server tests, also on a temporary database.

## History

Stargazers started in 2023 as a team project with [maxr-e](https://github.com/maxr-e), [saf1ya-c0d3z](https://github.com/saf1ya-c0d3z) and [trichau0206](https://github.com/trichau0206). In 2026 I came back to it to replace APIs that had stopped working, redesign it, and add the Sky Log and in-browser star charts. I used Claude Code for the 2026 work, directing and reviewing the changes.

## Credits

- Star data: [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn (BSD 3-Clause, [license](client/src/data/LICENSE.txt)), from the XHIP catalog
- Moon images: [AstronomyAPI](https://astronomyapi.com)
- Place search: [LocationIQ](https://locationiq.com), with data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- Some icons: [SVG Repo](https://www.svgrepo.com) and [Bootstrap Icons](https://icons.getbootstrap.com)
- Original 2023 client © maxr-e and the Stargazers team (MIT, [license](client/LICENSE))

MIT licensed. See [LICENSE](LICENSE).
