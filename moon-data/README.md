# Luna lunar explorer

Keep `index.html`, `brand/` and `moon-data/` together. Open the page directly or serve the folder from any static web host. No build, backend, library installation or API key is required. Use a modern browser with WebGL 2, workers and DecompressionStream.

The split site loads about 4.5 MB for the first view before HTTP compression, then 3.4 MB of additional elevation data for the detailed globe. This includes the stars, controls, names and thumbnails. The browser can cache the files separately. The optional portable HTML includes all bundled regional tiles and landing surveys in one larger transfer.

Click a point of light in orbit or on the surface. **Sky** or **K** switches to an observer 1.75 m above the selected terrain and pauses the vehicle. Drag to turn, scroll or pinch to zoom, and select a point or bright-star label for catalog data. Toggle the tag icon to hide the labels. **Drive** or **K** starts or resumes driving. **Orbit** or **Esc** returns to the globe. In orbit, **Camera tilt** appears at 12×. Try Copernicus on 19 December 2026 at 04:00 UTC for a low Sun over the rim.

**Survey sites → Drive → Apollo 11** starts about 38 m south of Little West. The minimap and the larger chart show the approach. **Rover** deploys at the current view center. **Survey sites → Orbit** lets you inspect the same locations from above. The date controls determine illumination even at the survey starts.

## Comparing terrain modes

In orbit, open **View options → Hybrid**. The default **Hybrid** mode adds repeatable, simulated craters, rocks and roughness tied to lunar coordinates. Larger generated features fade out near high-resolution surveys. Turn Hybrid off for **Measured** mode to explore the interpolated elevation grids alone. The terrain badge shows the current mode in orbit and while driving. Return to orbit to switch modes.

Try the same landing in both modes. At Apollo 11, hold **W** toward Little West and watch the wheels cross the ground. For a stronger contrast, deploy on a plain outside a local survey. Grid spacing and inspection elevations always describe the underlying data. The added features have simulated positions and heights.

## Sources

The [source manifest](sources.json) gives product identifiers, pinned public mirrors, processing notes and spatial registration. Longitudes are east positive. Elevations are in metres relative to a 1,737,400 m lunar sphere. Spacing measures the separation of grid samples. It does not establish the accuracy of a particular height, coordinate or slope.

| Coverage | Nominal grid | Source and processing |
| --- | --- | --- |
| Entire Moon | 1,895 m | NASA LRO Lunar Orbiter Laser Altimeter (LOLA), LDEM_16. Pixel-centered 5,760 × 2,880 grid, north to south from 180° W. The original half-metre counts are reconstructed from quantized wavelet coefficients. |
| Regional | 948, 474, 237 m | Three levels from the NASA LRO LOLA LDEM_128 v3 pyramid. Tiles have 360 × 360 samples with whole-metre height encoding. Longitude columns are decimated at high latitudes. |
| Apollo 11, Apollo 15, Reiner Gamma | 2 m | LROC Narrow Angle Camera (NAC) stereo terrain models. |
| Apollo 12, 14 and 16 | 3 m | NAC terrain sampled on local 3 m grids, with upstream mean elevations aligned to SLDEM2015. |
| Apollo 17, Chang’e 3, Chang’e 4, Lunokhod 2 | 5 m | LROC NAC stereo terrain models. |
| Shackleton rim and Connecting Ridge | 5 m | NASA LOLA LDEM_875S_5M, south polar stereographic. Two windows joined on identical samples into a continuous 3,745 × 1,406 raster. |

The app includes 66 regional tiles around the survey starts and selected landmarks. It can request public [LDEM_128 tiles](https://github.com/llanger137/luna-data/tree/ae3399afbc412ec998cb61c3e8aa72342d580cfe/dem) for the viewed area over HTTPS. These requests contain tile indices. Offline or if a request fails, the bundled survey tiles and global grid provide the surface. Elevation spacing in the bottom left identifies the data under the cursor. A coverage margin blends elevations near the geographic edge of a survey. Only local surveys provide metre-scale measurements. The global grid can look very smooth from a rover in Measured mode.

NASA’s [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) supplies the global elevation and LROC brightness products. The 8K mosaic was reduced to 4K grayscale. It includes polar albedo fill and presentation adjustments. Selected display-stretched NAC orthophotos add local brightness variation and can contain lighting from the original exposure. The images are not calibrated reflectance measurements. The surface shader adds fine grain without changing heights. The preview thumbnails are shaded relief derived from each terrain model.

Names, coordinates and sizes come from 9,087 adopted feature records in the IAU/USGS [Gazetteer of Planetary Nomenclature](https://planetarynames.wr.usgs.gov/). Centers and approximate diameters support labels and navigation. They never create or reshape craters. The site presets are chosen driving starts near the named places, separate from historical hardware coordinates. Survey registrations can differ by several metres. Interpolated DEM gaps, stereo artifacts and incomplete coverage limit the simulation's use for physical measurements or route planning.

Credit goes to NASA/GSFC/MIT and the LOLA team, NASA/GSFC/Arizona State University and the LROC team, NASA Scientific Visualization Studio and Ernie Wright, and the IAU and USGS Astrogeology Science Center.

## Human-made objects

The Hardware browser contains 53 objects. Each entry links to its sources. The geometry is built locally in metres from published dimensions, mission drawings and photographs. Only following a source link requires network access for the catalog.

| Registry | Contents | Example references |
| --- | --- | --- |
| `apollo.js` | Six descent stages, three parked rovers, three laser arrays, four seismic packages, five ALSEP central stations and the Apollo 17 SEP transmitter | [LROC measurements](https://lroc.im-ldi.com/data/support/downloads/2016_LROC_Coordinates_of_Human_Features.pdf), [NASA reflector locations](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html), [Apollo imagery](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/images11.html), [landing gear](https://www.lpi.usra.edu/lunar/documents/SP-2013-605.pdf#page=17) |
| `flags.js` | Six lunar flag assemblies with mission-specific placement and folds | [Lunar Flag Assembly](https://ntrs.nasa.gov/citations/19940008327), [surface photos and orbital shadows](https://lroc.im-ldi.com/images/537), [NASA’s review of flag conditions](https://www.nasa.gov/wp-content/uploads/static/history/alsj/ApolloFlags-Condition.html) |
| `heritage.js` | Five Surveyors, six Soviet Luna landers or stages and two Lunokhod rovers | [Surveyor drawing](https://ntrs.nasa.gov/api/citations/19670028006/downloads/19670028006.pdf#page=12), [Lunokhod geometry](https://ntrs.nasa.gov/api/citations/19890003491/downloads/19890003491.pdf#page=63), [Luna 23 and 24](https://lroc.im-ldi.com/images/461) |
| `modern.js` | Four Chang’e landers or stages, Yutu, Yutu-2, Vikram, Pragyan and SLIM | [Chang’e 4 stereo map](https://lroc.im-ldi.com/images/1100), [ISRO specifications](https://www.isro.gov.in/NSPD2025/assets/pdf/CH3_Landing_Brochure.pdf), [JAXA diagrams](https://global.jaxa.jp/countdown/slim/SLIM-mediakit-EN_2310.pdf#page=8) |
| `commercial.js` | Blue Ghost 1, IM-1 Odysseus and IM-2 Athena | [Firefly hardware](https://fireflyspace.com/missions/blue-ghost-mission-1/), [Odysseus site](https://lroc.im-ldi.com/images/1360), [Athena site](https://www.lroc.im-ldi.com/featured_sites/im2/flip-book) |

Positions are planetocentric latitude and east-positive longitude. When available, the uncertainty is the one reported for the position by the source. Terrain registration, estimated headings, details of deployed hardware and later surface damage add uncertainty. The collection omits unlocated vehicles, most ancillary equipment and impact debris.

`hardware.js` constructs meshes lazily, converts geographic coordinates to the active survey grid, fits the chassis and suspension to terrain, and draws projected silhouettes and short shadows in orbit. The rover renderer uses its own perspective and shadow maps for those same meshes. A protective radius around nearby equipment keeps the vehicle clear. `artifacts.js` handles the archive, preview and close camera. To link to a record, append `#hardware=` and its registry ID to the page URL.

## Robotic rover tracks

The catalog and rover maps, orbital traces and close views all use the same polylines. Distances below describe the mapped linework. Retracing a route, wheel slip, unresolved turns and gaps can all produce differences from mission odometry.

| Vehicle | Approximate mapped length | Evidence and registration |
| --- | ---: | --- |
| Lunokhod 1 | 9.45 km | [LROC traverse](https://lroc.im-ldi.com/featured_sites/lunokhod-1/zoomable-traverse) and [orbital images](https://lroc.im-ldi.com/images/402). Departed east, passed Luna 17 again and finished north of it. [An independent reconstruction](https://www.sciencedirect.com/science/article/pii/S0032063313001438) gives 9.93 km. |
| Lunokhod 2 | 39.11 km | [LROC traverse](https://lroc.im-ldi.com/featured_sites/lunokhod-2/zoomable-traverse) and [ramp and parking imagery](https://lroc.im-ldi.com/images/699). The southern highlands include an unresolved break. |
| Yutu | 113 m | [Liu et al., table 3](https://doi.org/10.1007/s11433-014-5612-0) gives 17 navigation fixes. [Neal et al., figure 2](https://www.hou.usra.edu/meetings/lpsc2015/pdf/1641.pdf) supplies the intervening bends. Offsets from Chang’e 3 avoid mixing the Chinese and LRO coordinate systems. The ramp faces north. |
| Yutu-2 | 1.79 km | 22 [LROC sections](https://lroc.im-ldi.com/featured_sites/chang-e-4-landing-site/zoomable-traverse) retain breaks between mapped traces. A correction at the south ramp based on the [deployment survey](https://files.sciengine.com/pdfs/1674-733X/19B3379B85214DE08E5D094BAAE38D08.pdf#page=7) tapers out at the first orbital fix. The model uses [LROC frame M1523008474, 14 January 2026](https://lroc.im-ldi.com/geojson/luna_change_4_rover_points.geojson). Its eventual resting place is unknown. |
| Pragyan | 100 m | [Stooke’s maps](https://www.hou.usra.edu/meetings/lpsc2025/pdf/1025.pdf#page=2) match surface images to Chandrayaan-2 orbital images. [ISRO’s sampling map](https://www.isro.gov.in/media_isro/pdf/APXS_CH3.pdf#page=3) helps connect the two detailed areas. The crossing and part of the final approach are estimates. |

The coordinates in `lunokhod-tracks.js`, `yutu-tracks.js` and `pragyan-tracks.js` are east and north metres relative to the catalog lander. Lunokhod includes small local adjustments for disagreement between the traverse and hardware positions. The paths leave the deployed ramps. Short contact marks under the parked rovers do not predict their final turns. The Chinese and Indian rover headings are estimates based on the direction of travel.

Pragyan left the original landing site before Vikram hopped. Luna uses the [published coordinates](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228), which put the original center about 0.36 m east and 0.42 m north of the present lander. The paper describes the hop as northwest, while its latitude values indicate southward movement. This affects the northward alignment by less than a metre.

Wheel models and imprints share measurements in `hardware.js`. [Lunokhod and Yutu wheel dimensions, table 4](https://doi.org/10.1134/S0038094621040018) give 200 and 150 mm widths respectively, with staggered half-width lugs. [Pragyan Navcam measurements, figure 4](https://www.hou.usra.edu/meetings/lpsc2024/pdf/1180.pdf#page=2) support 80 mm wheels and a nominal 19.8 mm groove pitch. Wheel spacing on the Chinese and Indian vehicles is estimated. The local material simulates compressed soil without changing the elevation data. Individual impressions, especially during turns, are reconstructions.

## Apollo surface traces

Each site uses a local east and north frame in metres centered on the descent stage. Mission maps can disagree about absolute coordinates. Luna transfers measured offsets within a common map to the corresponding lander or instrument. The source links and reconstruction notes in **Hardware** are specific to each mission.

The **Traverse map** in Hardware uses the same paths as the surface renderer and the driving map. Picking projects onto the nearest segment of the visible layer in the site's local frame. Each mapped line stays separate across gaps. At crossings, use **Walks** or **Rover** to choose which trace to inspect. When equipment blocks the view, the camera targets a nearby clear point on the same layer. The return marker shows the actual inspection point.

- `walks.js` follows both crew members on all five moonwalks at [Apollo 11](https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_APOLLO_11), [12](https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_APOLLO_12) and [14](https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_APOLLO_14). LROC reconstructed their movements from photographs, film, transcripts and orbital imagery. The same map sets supply these three flag locations. Cabin and ladder movements were excluded.
- `drives.js` draws about 72 km of distinct routes from the nine rover excursions. The [Apollo 15](https://an.rsl.wustl.edu/apollo/map/apMap.aspx?m=15), [16](https://an.rsl.wustl.edu/apollo/map/apMap.aspx?m=16) and [17](https://an.rsl.wustl.edu/apollo/map/apMap.aspx?m=17) maps supply the main lines. Shared sections appear once. Some short connections, turns and parking maneuvers are approximate. Compare [Haase’s Apollo 17 maps](https://astrogeology.usgs.gov/search/map/moon_apollo_17_lroc_nac_landing_site_orthomosaic_50cm).
- `walk15.js`, `walk16.js` and `walk17.js` include lander activities, instrument deployment, field stations and return walks. **Explore** groups stops by EVA in visit order. Each stop has its own evidence links and references the same path arrays used to render bootprints. Separate paths keep walking distinct from driving. A line can represent a shared corridor, so lengths cannot be used to calculate how far each astronaut walked.
- `flags.js` uses the [Apollo 15 mission plan and television frames](https://www.apollojournals.org/alsj/a15/a15FlagDeployment.html), an approximate [Apollo 16 site plan](https://apollojournals.org/alsj/a16/D1_field_geo.pdf#page=2) and [Apollo 17 survey points](https://elib.dlr.de/131963/1/Haase_et_al-2019-Earth_and_Space_Science.pdf#page=11). Apollo 11’s fallen assembly is anchored at the original planting location. Its direction of fall, fabric survival and the flags’ current colors are unknown.
- `trails.js` places repeatable marks along the paths in both terrain modes. The tread patterns draw on [Aldrin’s photograph](https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/a11_h_40_5878.html) and the [lunar rover wheel](https://www.si.edu/object/nasm_A19750830000). Local impressions change shading without altering elevation or wheel contact. From orbit the same lines appear as disturbed soil. Neither orbital imagery nor the traverse maps locate every step or wheel imprint.

### Apollo 11, 12 and 14 walking stops

Luna groups events into 113 viewing stops across five EVAs. A stop can cover several activities at one station. The totals below count mapped observations. One camera position can cover a panorama or stereo pair, and several collection points can refer to the same bag.

| Mission and photo index | Stops | Hasselblad | Stereo | Sample points |
| --- | ---: | ---: | ---: | ---: |
| [Apollo 11](https://www.apollojournals.org/alsj/a11/images11.html) | 32 | 68 | 18 | 47 |
| [Apollo 12](https://www.apollojournals.org/alsj/a12/images12.html) | 43 | 228 | 15 | 41 |
| [Apollo 14](https://www.apollojournals.org/alsj/a14/images14.html) | 38 | 112 | 7 | 39 |

The files `stops11.js`, `stops12.js` and `stops14.js` give local landmarks, ground elapsed time windows and evidence. `walk-stops.js` clips each astronaut’s existing path to the visit area and the legs bracketing the timed observations. The two astronauts may be working at different places simultaneously. The ground renderer continues to use the full paths. Camera and scoop positions can be off the walking line. When a location lacks a nearby contemporary leg, Luna shows the surrounding walk for context. When equipment obstructs a point, the ground view reports the displacement.

To reproduce `walk-locations.js`, put the three LROC releases linked above in one directory as `APOLLO_11.ZIP`, `APOLLO_12.ZIP` and `APOLLO_14.ZIP`. Run `python3 build_walk_locations.py /path/to/archives` from this folder. The generator checks the projected vertices against `walks.js` and attaches `*_PTS` times to path indices. It preserves the `HBLADS`, `ALSCC` and `SAMPLES` point layers and Apollo 11’s four `SAMPLE_GROUPS` outlines. Search uses the enumerated IDs in each record. There are 295 matching individual entries in the [Lunar Sample Atlas](https://www.lpi.usra.edu/lunar/samples/atlas/). The map and paths work offline.

- Apollo 11 uses the LROC core assignments. The [10005 compendium](https://www.lpi.usra.edu/lunar/samples/atlas/compendium/10005.pdf) labels the first drive differently. [Window footage](https://www.apollojournals.org/alsj/a11/a11ContingencySample.html) helps identify the five contingency scoops.
- Apollo 12 uses the released station names and keeps two records searchable only in the mission index. The Surveyor unreturned sample has a Halo time, and one tote bag candidate at Block crater carries the earlier Surveyor time. The source also lists 12003 as unlocated despite providing a point near the lander.
- Apollo 14 uses magazine 68 for frames 9465–9467 as listed in the [image library](https://www.apollojournals.org/alsj/a14/images14.html#9465). The [mapping team](https://www.hou.usra.edu/meetings/planetdata2021/pdf/7062.pdf) reports positional uncertainties up to 5 m and 8 m off camera on the two walks. Decimal coordinates retain the source registration.

### Walking routes at rover stops

| Mission | Visits in Explore | Position evidence and limits |
| --- | --- | --- |
| Apollo 15 | 11, including the seatbelt basalt stop, 6A, 9A and the revisit to the Station 8 drill site in the same entry | The [PDS sample and panorama layer](https://anms.rsl.wustl.edu/arcgis/rest/services/Apollo/Apollo15_vec/MapServer/0) and [station plans in SP-289](https://www.apollojournals.org/alsj/a15/as15psr.pdf#page=142) anchor the walks. At [6A](https://www.apollojournals.org/alsj/a15/a15.sta6a.html), Irwin walked while Scott repositioned the rover. The turn between the two parking places is estimated. |
| Apollo 16 | 11, including both parkings at Station 8 in one entry and separate visits to 10 and 10′ | The [ALSJ photo maps](https://apollojournals.org/alsj/a16/images16.html) give camera and sample offsets from the parked vehicle. The [Cinco A grid](https://apollojournals.org/alsj/a16/a16Station4PlanimetricMap_LROC_M175179080LR_May2016.jpg) takes precedence over older sample positions. At [House Rock](https://apollojournals.org/alsj/a16/a16.house_rock.html) the journal’s estimated 220 m walk differs from the approximately 170 m straight-line separation on the [sample map](https://anms.rsl.wustl.edu/arcgis/rest/services/Apollo/Apollo16_vec/MapServer/0). Luna uses the sample map. |
| Apollo 17 | 16, covering Stations 1–9, 2A, sampler recovery, antenna deployment, the gravimeter check, EP-2, sample 70215 and the close-out soil sample | The [Haase station sheets and control points](https://doi.org/10.1029/2018EA000408) supply panorama offsets from each rover position. Each site is registered to the corresponding [PDS traverse](https://an.rsl.wustl.edu/apollo/map/apMap.aspx?m=17). The [ALSEP drop-off](https://www.apollojournals.org/alsj/a17/a17.clsout2.html) uses an estimated approach between the geophone cables. [Schmitt rode between EP-2 and the basalt stop](https://www.apollojournals.org/alsj/a17/a17.trvlm3.html) before walking to Challenger. Seated sampling alone leaves no bootprints. |

Agreement with a plotted control measures registration within that map. Actual uncertainty also includes differences between survey frames, approximate sample locations and camera orientations. Photo points and samples constrain where the crew worked. Connections, repeat passes and individual steps are reconstructions.

## Sky and lighting

The separate star data in `stars.js` is adapted from the [HYG Database v4.1 by David Nash, Astronexus](https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg). The star dataset is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This selection excludes the Sun, keeps the 8,920 stars through visual magnitude 6.50, reformats designations, quantizes coordinates and catalog fields, and packs them in a compressed column table.

The renderer applies catalog proper motions and IAU 1976 precession, converts the equatorial frame to the mean ecliptic of date, then rotates into the same lunar frame as the Sun and Earth. This is a visual approximation for 1900–2100. It omits aberration, nutation, stellar parallax, binary orbits, planets other than Earth, and magnitude variability. Orbit uses an enlarged, north-up lunar atlas over a separate wide-angle sky projection. The surface observer uses a single perspective with local horizon occlusion and topocentric Earth parallax. Star brightness and color are compressed for display, especially when the ground is sunlit. Equatorial readouts use the J2000 catalog values.

The orbit shader uses a displaced azimuthal mesh and samples by direction, with wrapped longitude and pole convergence. Hapke-style scattering includes a two-lobe phase function, multiple scattering and a shadow-hiding opposition term. The shader tests solar rays against the terrain at two scales and approximates penumbrae from the solar angular radius. The night side uses a dim Earth-facing fill. Exposure and local contrast are chosen for display.

## Rendering and verification

While zooming or panning, Luna targets 60 fps. It measures the display refresh after each moving frame so gaps between scroll events do not lower the resolution. With steady frame times the renderer draws up to 4.2 million pixels per frame. A low Sun leaves more of the frame time for shadows. The GPU keeps terrain tiles from multiple zoom levels and reuses the detailed map through small camera movements.

On supported GPUs the moving preview can use up to 4.2 million terrain samples. It prioritizes the center of the view and requests at most two remote tiles at a time during motion. When GPU projection is unavailable or several surveys overlap, a worker builds a smaller preview. After 180 ms without movement, Luna restores the full drawing resolution within the device limits and selects a regional layer using the display pixel density and visible area. The stationary view can request five tiles at once and use up to 176 tiles in a 208-tile cache. Wider views can use coarser layers to cover the whole region.

On supported GPUs the renderer projects signed elevation grids into the view as tiles arrive, then refines the complete map up to 14.5 million samples including a border for lighting and tilt. A worker processes cancellable strips when the GPU pass is unavailable or multiple loaded surveys overlap the view. The previous map stays visible during refinement. Interpolation and simulated Hybrid detail can look finer than the source grid. Measured elevations still come from the original grids.

At high magnification the GPU keeps whole grid indices separate from local offsets to avoid rounding a steep slope into steps. Lighting samples the slope across part of a measured cell, including its diagonal neighbours, and fades out curvature enhancement below the grid scale. Hybrid gives most simulated craters worn rims and reserves the brighter ejecta for a smaller share of fresh impacts. Orbit and rover use the same generated heights.

To check the close view, open [Copernicus at 18,000×](../index.html#view=9.6174,-20.0920,18000,2026-12-23T14:58:00Z) at the automatic 35° tilt. Check for vertical stripes on the right and a straight horizontal ridge near the top in both terrain modes. Pan across the slope and let the view settle. The small generated craters should stay fixed to the ground and disappear when Hybrid is off.

The rover loads the surrounding elevation field and any nearby survey before driving. Wheel contact uses interpolated triangle heights in a local metric frame. Hybrid adds displacement sampled on a 12.5 cm grid for wheel contact. This spacing is a simulation setting. The nearby mesh uses the same generated terrain, with detail decreasing toward the horizon. The renderer accounts for lunar curvature and simplifies distant survey triangles according to their height error.

In sunlight, the rover and nearby terrain cast detailed shadows. Hardware rendering also caches wider terrain shadow maps so distant ridges can block low sunlight. The software fallback uses the local map alone. Headlights, wheel tracks and dust are simulated effects.

Hybrid detail fades between 170 and 228 m from the rover. The middle shadow map remembers the fade at the position where it was drawn and refreshes when the terrain grid steps to a new cell. The distant ridge map uses measured elevations alone. Each shadow lookup accounts for how far a generated hollow sits below the corresponding map surface. This prevents the higher surface from casting a false shadow into the hollow. The adjustment leaves terrain, wheel contact and the rover’s own shadow unchanged.

While driving, Luna targets 60 fps. With steady frame times, the hardware renderer can draw up to 4.2 million pixels per frame, use finer rover geometry, sharpen terrain shading and increase the contact shadow map to 1,536 × 1,536. Repeated late frames reduce the load. The survey mesh includes an extra 24 m of detailed terrain so the camera can move and turn without rebuilding the mesh on every small change.

Once the suspension, steering, dust and camera settle, the parked view averages eight subpixel samples on supported GPUs. It uses finer rover geometry, a tighter error tolerance on the survey mesh and a 2,048 × 2,048 contact shadow map in sunlight. Hybrid extends the 12.5 cm grid farther from the rover and adds fine surface shading. The wheel contact model and measured elevations stay the same. New input discards the partial average and reuses the driving mesh. Software rendering uses one stationary frame.

The global map uses a five-level CDF 9/7 wavelet transform with periodic longitude, reflected latitude, quantization and DEFLATE. The preview decodes the 1,440 × 720 low bands. Two additional bands of detail restore the 5,760 × 2,880 sample grid. The final error relative to the 16,588,800 input elevations is 18.53 m RMS, 37 m at the 95th percentile of absolute error and 113 m maximum. The preview is never used for rover physics. Errors here measure compression only.

The regional and site rasters use two-dimensional differences, zigzag coding, low and high byte planes, then DEFLATE and Base64. The small JavaScript wrappers allow local file access. The survey grids decode to the input elevations without further height quantization. Orthophotos are JPEG-compressed separately.

Run `node moon-data/check.cjs` from the project root with Node.js 20 or newer. It checks the catalog, coordinate frames, elevation registration, bundled tiles, orbital tile selection, survey blending, repeatable Hybrid heights, mesh coverage and wheel contact in a short simulated drive. Hardware checks build both mesh variants, validate source mappings and URLs, project each record onto the local survey or global grid, and drive toward Eagle to verify clearance. For the browser check, open [Celsius at 16.03×](../index.html#view=-34.25,20.61,16.03,2026-12-23T14:58:00Z) at 1710 × 986 CSS pixels and 2× display density. With regional coverage available, the center should settle on LOLA 237 m. Compare the same orbit and drive in both modes.

Earlier regression checks included comparing the uncompressed global input raster to PDS LDEM_16, checking all survey height grids after decompression, comparing mesh edges and wheel-contact diagonals at three sites, and driving from the Apollo 11 start into Little West. Along the line of approach, the near rim at 18 m north was about −1,928.08 m and the floor at 38 m north was about −1,931.78 m. Both samples and six additional samples remained fixed during the approach.

## Optional single-file export

Run `python3 moon-data/standalone.py Luna.html` from the project root to create a portable copy. The script uses the Python standard library and refuses to overwrite an existing file. This step is optional. The project page runs directly with its data folder.
