# Luna field guide

Double-click `start.command` in this folder to launch Luna on your Mac. The terminal prints the local address. Keep it open while exploring and press Control-C to stop.

## Exploring

Use a WebGL 2 browser with graphics acceleration enabled. Drag to orbit, scroll to zoom, or press **K** to explore the sky. Luna adjusts detail while zooming to target 60 fps. Stop moving to let the elevation map and shadows sharpen further. **Refining…** appears while more detail loads. The spacing in the lower left describes the measured data under the pointer.

[Replay the 16.03× Celsius view](https://luna.onk.io/#view=-34.25,20.61,16.03,2026-12-23T14:58:00Z) to compare terrain modes under the same lighting. Append `#view=latitude,east-longitude,zoom` to the local address for another location. An optional fourth value sets the UTC time.

1. Choose **Survey sites → Orbit → Apollo 11** and zoom toward Little West crater.
2. Open **View options**. **Hybrid** is on by default. It adds simulated craters, rocks and rough ground to the measured terrain. Switch it off for **Measured** mode. The elevation readout and grid spacing refer to the source data in both modes.
3. Choose **Survey sites → Drive → Apollo 11**. Hold **W** to head north toward the rim, steer with **A/D** and brake with **Space**. In Hybrid mode the wheels respond to the added relief. With graphics acceleration, Luna adjusts detail as you drive to target 60 fps. Once the rover and camera settle, the ground, rover and shadows sharpen further. Drive or drag the camera at any time to interrupt refinement. Press **Esc** to return to orbit and change modes.

## Landmarks

Open **Landmarks → Places** to browse by feature type. Each button shows how many destinations it contains. Pick **Mountains**, **Seas** or another type, then browse alphabetically, choose **Largest first** where sizes are available, or search within that type. Use **Types** to go back or **All places** to see the full list. Look under **Satellite craters** for lettered names such as `Copernicus H`.

To search everything, type a name under **All**. Luna searches all 9,087 features in its bundled IAU/USGS gazetteer along with mission sites and equipment. Try `Schrodinger` or `Ocean of Storms`. Exact names come first. Broad searches show 80 destinations per page.

Click a result or use the arrow keys and **Enter**. Luna centers the catalog coordinates and adjusts the zoom to the feature’s size when available. Click its label or press **Enter** again to inspect it. A selected label can appear even at wide zooms. Press **Esc** to close the menu.

**Rovers**, **Landers** and **Equipment** filter the hardware catalog by type. Search by mission or country, then choose a name to center it in orbit or **Map** to open a traverse. For example, `Chang’e 4` shows the lander and Yutu-2 at their separate locations.

## Lunar hardware

Open **Hardware** and search for a mission or filter by country. Try [Eagle](https://luna.onk.io/#hardware=apollo11), the [Apollo 17 rover](https://luna.onk.io/#hardware=apollo17lrv), [Lunokhod 2](https://luna.onk.io/#hardware=lunokhod2), [Chang’e 4](https://luna.onk.io/#hardware=change4), [Vikram](https://luna.onk.io/#hardware=chandra3), [SLIM](https://luna.onk.io/#hardware=slim) or [Blue Ghost](https://luna.onk.io/#hardware=blueghost1).

- Drag the preview to rotate it. Expand **Sources and reconstruction** for location records, photographs and engineering references.
- **View in orbit** centers the site at 16,000×. Select the teal label to reopen the entry. The equipment keeps its physical dimensions at every zoom.
- **Visit surface** opens a close view. Drag to rotate and scroll or pinch to zoom. Choose **Drive** or use the driving keys to take control of Luna’s rover. A nearby **Inspect** button returns to the object. The rover map lets you select other destinations.
- The timeline changes illumination. The models show what remained on the Moon after each mission, even when viewing a historical date. Estimates and dated rover sightings are labeled.

## Robotic rover tracks

Open **Hardware** and choose [Lunokhod 1](https://luna.onk.io/#hardware=lunokhod1), [Lunokhod 2](https://luna.onk.io/#hardware=lunokhod2), [Yutu](https://luna.onk.io/#hardware=yutu), [Yutu-2](https://luna.onk.io/#hardware=yutu2) or [Pragyan](https://luna.onk.io/#hardware=pragyan). Their lander entries have the same controls.

- **Rover tracks** opens a close view near the selected vehicle.
- **Traverse map** replaces the preview with a north-up chart. Select a stretch of the teal line to inspect the soil there. **3D model** restores the preview.
- **Drive** starts Luna’s rover nearby. Open its map and choose **Traverse** to set a waypoint along the route.

**Sources and reconstruction** links each path to its evidence. Gaps remain in the orbital mapping. Individual tread impressions are illustrative. The [data notes](moon-data/README.md#robotic-rover-tracks) explain the map registration and uncertainty.

## Apollo flags and trails

Open any Apollo entry in **Hardware** and choose **Traverse map**. Try [Apollo 11](https://luna.onk.io/#hardware=apollo11) for a short walk or [Apollo 17](https://luna.onk.io/#hardware=apollo17) for a long drive.

- At all six sites, use **Explore** to jump to a stop or step through visits with **‹** and **›**. Each stop isolates the local walks. Open **Station sources** for mission photographs, maps and crew accounts.
- On Apollo 11, 12 and 14, blue dots mark camera positions and pink squares mark sample locations. Click a marker or use the list to separate overlapping points. Search across the mission by frame or sample number. Try `AS11-40-5878` for Aldrin’s bootprint photograph, `7123` for Bean at Surveyor 3 or `14321` for Big Bertha near Cone crater.
- Choose **Visit** for a ground view. The marker shows where a photograph was taken or material was collected. The recovered rocks are on Earth. Several possible collection spots can share a sample number. **Mission photo** and sample links open the original references online when available.
- On Apollo 15, 16 and 17, try Spur crater, North Ray or Shorty. White labels identify selected samples, equipment and camera positions.
- Click or tap anywhere along a gold walk or teal rover route to inspect the impressions there. Choose **Walks** to isolate foot traffic, **Rover** to follow the wheel tracks or **All** to compare them. Choose **Full traverse** to see the whole mission again.
- Drag to pan, scroll or use **+** and **−** to zoom, and choose **Fit** to see the entire selection. With the map focused, use the arrow keys to pan, **0** to fit and **Enter** to inspect the route nearest the center.
- In the close-up, drag to rotate and zoom to see the tread. **Hardware** returns to the same map, with a white ring at the stop. If equipment blocks the selected spot, Luna moves to a nearby clear point along the route.

For a quick look near the selected equipment, choose **Bootprints** or **Rover tracks** directly. Search **Hardware** for “flag” to compare the six sites. Try the [fallen Apollo 11 flag](https://luna.onk.io/#hardware=apollo11flag) or the [Apollo 17 flag](https://luna.onk.io/#hardware=apollo17flag). Select **Visit surface** to inspect the flag.

Choose **Drive**, open the rover map and select **Traverse** for the whole route or **Nearby** for the area around the rover. Gold lines show walks, teal lines show Apollo rover trips and pale blue shows your own drive. Tap the map to set a waypoint.

**Sources and reconstruction** explains each mission’s coverage and links to photographs, maps and crew accounts. The walking paths connect documented activities. Many turns, the positions of the two astronauts between observations and individual impressions are estimates. The flags show estimated post-ascent poses with illustrative fabric colors.

## Development

Edit `index.html` and the corresponding scripts in `moon-data/`. Local development needs no build step or dependency installation. From this folder, use Node.js 20 or later.

| Command | Purpose |
| --- | --- |
| `node dev.mjs --open` | Start the local server and open the default browser on macOS. |
| `node dev.mjs` | Start the server only. Both commands reload the page when you save changes. |
| `node moon-data/check.cjs` | Check the sky catalog, elevation data, orbital refinement, Hybrid terrain, equipment positions, historic traverses, geometry and rover contact. |

Set `LUNA_PORT=3030` to request a different port. If the requested port is busy, the server chooses a free loopback port.

The Mac launcher also supports Python 3 with manual page refresh. With neither runtime available, it opens the HTML file directly. Keep the `moon-data` and `brand` directories alongside the HTML.

## Publishing on Cloudflare

Luna uses a static-assets Worker named `luna-moon-explorer`. The Git repository root contains `wrangler.jsonc`. It maps `dist/` to [luna.onk.io](https://luna.onk.io/) and keeps the [workers.dev address](https://luna-moon-explorer.daveonkels.workers.dev/) available.

Every push to `main` starts a Cloudflare Workers Build. Preview builds are disabled. The production build runs the checks below and only deploys if both commands succeed. You can run them locally before pushing.

```sh
node moon-data/check.cjs
node build-site.mjs
```

The output contains only the runtime files and Cloudflare headers. The Cloudflare build setting `SKIP_DEPENDENCY_INSTALL=1` skips package installation. The deploy command, `node deploy-site.mjs`, uses the [Workers static assets API](https://developers.cloudflare.com/workers/static-assets/direct-upload/) with the managed build credentials. It uploads changed files and publishes the complete manifest after the uploads succeed. The script leaves the existing custom domain and Worker URL bindings in Cloudflare.

Builds that receive `WORKERS_CI_COMMIT_SHA` add an `X-Luna-Commit` response header. Compare it with the expected GitHub revision after a deployment.

```sh
git rev-parse origin/main
curl -fsSI https://luna.onk.io/ | grep -i '^x-luna-commit:'
```

[Data sources and model notes](moon-data/README.md)
