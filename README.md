<p align="center">
  <a href="docs/images/luna.png"><img src="brand/luna.png" width="92" height="92" alt="Luna crescent and orbit emblem"></a>
</p>
<h1 align="center">Luna · Moon Explorer</h1>
<p align="center"><strong>From the whole Moon to a single bootprint.</strong></p>
<p align="center">Fly over NASA terrain, follow the Apollo crews and take a six-wheel rover out for a drive.</p>
<p align="center">
  <a href="https://luna.onk.io/"><strong>Launch Luna ↗</strong></a> &nbsp; · &nbsp;
  <a href="GUIDE.md">Field guide</a> &nbsp; · &nbsp;
  <a href="https://github.com/daveonkels/luna-moon-explorer/releases/tag/v1.0.0">Download v1.0</a> &nbsp; · &nbsp;
  <a href="moon-data/README.md">Data &amp; methods</a>
</p>

[![Luna in orbit, with a waxing gibbous Moon, phase readout and a timeline for moving the Sun across the terrain](brand/orbit.jpg)](https://luna.onk.io/#view=5,7,1.02,2026-12-19T04:00:00Z)

**Try this first.** [Fly to Copernicus at sunrise](https://luna.onk.io/#view=9.6199,-20.0967,24,2026-12-19T04:00:00Z). Drag the timeline forward a few days. Watch the rim shadows pull back until you can pick out the peaks on the crater floor. Then press **R** to put wheels on the ground.

| Named features | Historic hardware | Mission maps | Apollo stops | Catalog stars |
| :---: | :---: | :---: | :---: | :---: |
| **9,087** | **53** | **11** | **151** | **8,920** |

## Pick a landing spot

| [Read the terrain](https://luna.onk.io/#view=9.6199,-20.0967,24,2026-12-19T04:00:00Z) | [Drive at Tranquility Base](https://luna.onk.io/#view=0.6730457,23.4755452,4000,1969-07-21T02:56:00Z) |
| --- | --- |
| [![Low sunlight picks out the walls and peaks of Copernicus](docs/images/copernicus.jpg)](https://luna.onk.io/#view=9.6199,-20.0967,24,2026-12-19T04:00:00Z) | [![Luna’s six-wheel rover near Little West crater](docs/images/rover.jpg)](https://luna.onk.io/#view=0.6730457,23.4755452,4000,1969-07-21T02:56:00Z) |
| **Landmarks → Places** lets you browse 19 categories. Try the largest mountains, a winding rille or a lettered satellite crater. | Select **Rover** and drive north toward Little West. Each wheel responds to slope, grip and suspension under lunar gravity. |
| **[Inspect Challenger](https://luna.onk.io/#hardware=apollo17)** | **[Follow the last Apollo crew](https://luna.onk.io/#hardware=apollo17)** |
| [![Challenger’s descent stage in the Apollo 17 hardware archive](docs/images/hardware.jpg)](https://luna.onk.io/#hardware=apollo17) | [![Apollo 17 traverse map with selectable stations and routes](docs/images/traverse.jpg)](https://luna.onk.io/#hardware=apollo17) |
| Rotate the model, check its sources, then choose **Visit surface** to see it at scale in Taurus–Littrow. | Open **Traverse map**. Pick a station or click anywhere along a gold walk or teal rover route to inspect the ground. |

## The clues the crews left behind

[![Challenger’s gold descent stage, the flag, bootprints and paired tire marks in Taurus–Littrow](docs/images/challenger.jpg)](https://luna.onk.io/#hardware=apollo17)

Start with [Apollo 11](https://luna.onk.io/#hardware=apollo11). Open **Traverse map**, search for `AS11-40-5878` and choose **Visit**. Luna takes you to the reconstructed camera position for Buzz Aldrin’s bootprint photograph. Apollo 11, 12 and 14 together have **575 searchable photo and sample records**. On the later missions, explore the walks the astronauts made after they parked the rover.

Then try a different set of tracks. Visit [Lunokhod 1](https://luna.onk.io/#hardware=lunokhod1), [Lunokhod 2](https://luna.onk.io/#hardware=lunokhod2), [Yutu](https://luna.onk.io/#hardware=yutu), [Yutu-2](https://luna.onk.io/#hardware=yutu2) or [Pragyan](https://luna.onk.io/#hardware=pragyan). Each mission has its own map and source notes.

## Look back at Earth

[![Earth and labeled stars over Tycho’s rim from the lunar surface](docs/images/sky.jpg)](https://luna.onk.io/#view=-43.3,-11.2,24,2026-12-30T12:00:00Z)

[Start above Tycho](https://luna.onk.io/#view=-43.3,-11.2,24,2026-12-30T12:00:00Z) and press **K**. From 1.75 metres above the surface, the hills form your horizon. Pick a star to read its catalog entry, or change the observation date in orbit and look again.

## What’s measured and what’s modeled

- **Terrain.** NASA’s Lunar Reconnaissance Orbiter supplies global laser altimetry. Twelve survey starts take you into selected areas with 2–5 m grid spacing. Luna adapts detail during motion and refines terrain and shadows when you stop.
- **Surface detail.** Hybrid mode adds repeatable small craters, rocks and roughness. Switch it off to see the interpolated elevation grids alone. The spacing readout always describes the underlying survey.
- **History.** Hardware models, traces and stops are reconstructions based on mission maps, photographs and orbital imagery. Individual impressions, paths between observations and some positions are estimates. The timeline changes illumination and sky positions. Equipment remains in its post-mission state.

The [field guide](GUIDE.md) covers the controls, map symbols and coordinate links. The [data notes](moon-data/README.md) explain coverage, registration, sources and uncertainty.

## Run locally

Luna runs in a modern browser with **WebGL 2** and hardware acceleration. Local development uses Node.js 20 or later and has no package installation step.

```sh
git clone https://github.com/daveonkels/luna-moon-explorer.git
cd luna-moon-explorer
node dev.mjs
```

Open the address printed in the terminal. On macOS, you can also double-click `start.command`.

| Command | What it does |
| --- | --- |
| `node moon-data/check.cjs` | Checks the terrain, sky, hardware, routes, search and rover physics. |
| `node build-site.mjs` | Collects the public site and Cloudflare headers in `dist/`. |
| `python3 moon-data/standalone.py Luna.html` | Packs the app and bundled data into one portable file. |

For travel, download **Luna.html** from the [release](https://github.com/daveonkels/luna-moon-explorer/releases/tag/v1.0.0) and open it locally. The global grid, all local surveys and 66 regional tiles travel with you. Extra regional tiles and external mission references need a connection.

## Credits

Terrain and imagery come from NASA/GSFC/MIT and the LOLA team, NASA/GSFC/Arizona State University and the LROC team, and NASA’s Scientific Visualization Studio and Ernie Wright. Feature names come from the IAU/USGS Gazetteer of Planetary Nomenclature.

The [HYG Database v4.1](https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg) by David Nash, Astronexus, supplies the stars. Luna’s filtered, reformatted and compressed star dataset is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See the [source manifest](moon-data/sources.json) and [mission references](moon-data/README.md#human-made-objects) for individual products and credits.
