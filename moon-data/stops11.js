// Apollo 11 had one official EVA station, LM. These are viewing stops,
// grouped by activity, in order of onset. Either astronaut can be working
// elsewhere during the same interval. Times are inclusive elapsed times
// in the LROC reconstruction, which can differ from ALSJ frame captions.
//
// Positions use APOLLO_11.ZIP (LROC, 2025-08-21). Invert the .PRJ of
// each layer and project on the tangent axes of the EQUIPMENT descent
// stage as in walks.js. Coordinates are [east, north] in metres. Two
// decimals preserve alignment between layers, not positional accuracy.
// Activity sites are CDR_PTS / LMP_PTS. Photo labels mark the camera,
// using HBLADS and ALSCC, unless the label explicitly names a subject.
// SAMPLES and SAMPLE_GROUPS constrain collection areas. A repeated bag
// identifier cannot locate an individual specimen in a particular scoop.
(()=>{
  const alsj='https://www.apollojournals.org/alsj/a11/';
  const lpi='https://www.lpi.usra.edu/lunar/samples/atlas/';
  const map=['LROC · EVA positions and times','https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_APOLLO_11'];
  const method=['Gonzales et al. · Reconstructing the walk','https://www.hou.usra.edu/meetings/lpsc2019/pdf/3089.pdf'];
  const first=['Surface Journal · One Small Step',alsj+'a11.step.html'];
  const motion=['Surface Journal · Mobility and Photography',alsj+'a11.mobility.html'];
  const finish=['Surface Journal · Experiments and closeout',alsj+'a11.clsout.html'];
  const camera=['Pustynski and Jones · Camera positions and directions',alsj+'a11Photogrammetry.html'];
  const pans=['Surface Journal · Panorama camera stations',alsj+'a11PanCameraStationLocs.html'];
  const photo=(id,label)=>['AS11-'+(id<6000?'40':'45')+'-'+id+' · '+label,alsj+'images11.html#'+id];
  const swc=[-4.02,7.88],tv=[-15.83,19],mesa=[-1.99,1.12],flag=[-7.05,7.30];
  // Refer to the actual model centers for these two instruments. LROC's
  // walk frame has the reflector at [-1.61,-21.36] and the seismometer
  // at [.67,-28.12], both about half a metre from the catalog positions.
  const reflector=trailPoint(11,'apollo11lrrr'),seismic=trailPoint(11,'apollo11pse');
  const stops=[];
  function visit(name,start,end,p,note,refs,landmarks){
    stops.push({name,eva:1,time:[start,end],p,note,refs:[...refs,map],landmarks});
  }

  visit('Armstrong’s first step','109:23:38','109:30:30',[-3.55,-.07],
    'Armstrong stepped off Eagle’s west footpad, tested the soil while holding the ladder and received the camera on a line. The marker estimates his position from the TV and cabin films.',
    [first,method],
    [['First step',[-3.55,-.07]],['Footpad',[-3.57,-.66]],['Camera line',[-5.64,2.35]]]);

  visit('Panorama 1 · Foot of the ladder','109:30:30','109:32:30',[-4.86,-.82],
    'Armstrong turned to his right for frames 5850–5858, ending at the north footpad. The marker groups the nine camera positions around his stance.',
    [photo(5850,'First surface frame'),photo(5858,'North footpad'),pans],
    [['5850–5858',[-4.86,-.82]],['Equipment bay',mesa]]);

  visit('Contingency sample','109:32:30','109:35:30',[-4.8,3.45],
    'Five quick scoops secured a sample in case the crew had to leave early. Window photography links the third scoop to basalt 10022 and possibly breccia 10028.',
    [['Surface Journal · Five scoop sites',alsj+'a11ContingencySample.html'],first],
    [['First scoop',[-4.61,4.59]],['Third scoop',[-4.8,3.45]],['Fifth scoop',[-5.65,5.04]]]);

  visit('Aldrin’s descent','109:37:20','109:43:47',[-5.17,-5.07],
    'After a short sweep from north of the ladder, Armstrong moved southwest to photograph Aldrin climbing down. Frames 5867–5869 share nearly the same viewpoint. The first step marker is approximate.',
    [photo(5859,'Ladder panorama'),photo(5867,'Aldrin on the ladder'),first],
    [['5859–5861',[-4.78,3.02]],['5862',[-4.79,-1.98]],['5867–5869',[-5.17,-5.07]],['Aldrin’s step',[-3.37,-.04]]]);

  visit('Landing probe and plaque','109:43:47','109:53:47',[-4.54,1.52],
    'Aldrin tested his balance near the ladder. Armstrong photographed the bent north landing probe, then read the plaque aloud. TV coverage helps locate the reading on the west side of Eagle.',
    [photo(5870,'North pad and probe'),first],
    [['5870',[-4.54,1.52]],['5871',[-2.21,1.25]],['Plaque reading',[-3.94,-.64]]]);

  visit('TV camera overlook','109:53:47','110:02:42',[-15.45,19.39],
    'Armstrong carried the TV camera northwest, stopping to examine a small crater before sweeping the horizon. Its tripod and his estimated panorama position are slightly apart.',
    [first,method],
    [['TV camera',tv],['Crater stop',[-7.41,10.23]],['Equipment bay',mesa]]);

  visit('Solar wind collector','110:01:48','110:04:53',[-3.69,7.9],
    'Aldrin turned a sheet of foil toward the Sun to trap solar wind particles. On his return from the TV camera, Armstrong photographed the deployment from two positions northwest of the foil.',
    [photo(5872,'Deployment'),photo(5873,'Collector in place'),first],
    [['Foil',swc],['5872',[-10.5,12.9]],['5873',[-8.51,11.29]],['Crater rim',[-4.38,6.46]]]);

  visit('Flag and salute','110:05:06','110:12:42',[-7.5,7.18],
    'Both astronauts worked on the flagpole. Aldrin saluted west of the flag while Armstrong photographed him from the north. The pole marker gives its planting site. Its later position is uncertain.',
    [photo(5874,'Aldrin salutes'),photo(5875,'Flag and footprints'),first],
    [['Flagpole',flag],['Aldrin',[-9.05,8.16]],['5874–5875',[-8.83,14.48]]]);

  visit('Running and hopping trials','110:13:15','110:16:02',[-10.76,9.02],
    'Aldrin compared running with two-footed hops on several passes toward the TV camera. The turning points follow the video reconstruction and give an approximate course.',
    [motion,method],
    [['Start',[-13.26,5.24]],['First turn',[-12.05,17.03]],['Hops',[-10.76,9.02]],['Last turn',[-13.64,17.39]]]);

  visit('Call from the White House','110:16:02','110:18:42',[-8.03,5.98],
    'The astronauts paused near the flag to speak with President Nixon by radio. The two markers estimate their positions during the call, with Armstrong closer to Eagle.',
    [motion,method],
    [['Armstrong',[-3.79,5.71]],['Aldrin',[-8.03,5.98]],['Flag',flag]]);

  visit('Scuff tests and shadow','110:18:37','110:23:10',[-10.22,7.6],
    'Aldrin kicked the soil to see how it scattered and clung to his boots. He then checked visibility in Eagle’s shadow and freed the TV cable. The marked kicks represent groups of movements.',
    [motion,method],
    [['First kick',[-8.22,4.66]],['Scuff tests',[-10.22,7.6]],['Far turn',[-13.1,11.87]],['Shadow',[-7.04,1.94]]]);

  visit('Bulk sample · Box 1003','110:22:34','110:32:07',[-1.72,6.41],
    'Armstrong shuttled between the equipment table and several collection areas, including one southwest of Eagle. Soil 10084 came from the bulk collection. Its individual scoops cannot be separated.',
    [photo(5901,'Disturbed surface'),['Lunar Sample Atlas · Bulk soil 10084',lpi+'detail/?mission=Apollo+11&sample=10084'],motion],
    [['First scoop',[-1.72,6.41]],['North scoops',[-.97,9.46]],['Scoop 19',[-8.85,-5.13]],['Bagging',[-1.45,2.46]]]);

  visit('Bootprint experiment','110:25:20','110:28:08',[-10.49,2.93],
    'Aldrin photographed undisturbed soil, made a print with his left boot and photographed it twice. He then made a second print. The locations of the prints in frames 5876–5880 are approximate.',
    [photo(5876,'Before the step'),photo(5878,'First print'),photo(5880,'Second print'),camera],
    [['First print',[-10.49,2.93]],['5876',[-10.33,2.53]],['5878',[-10.67,2.59]],['Second print',[-10.61,3.45]]]);

  visit('Panorama 2 · Double crater','110:30:33','110:34:13',[-14.62,-3.04],
    'Aldrin took frames 5881–5891 on the rim of the younger hollow of Double crater. Look east toward Eagle for the view in frame 5886, which catches Armstrong at work. One point represents the sweep.',
    [photo(5881,'Double crater'),photo(5886,'Armstrong at Eagle'),pans],
    [['5881–5891',[-14.62,-3.04]],['Equipment bay',mesa]]);

  visit('South footpad and plaque photos','110:34:13','110:41:01',[-3.71,-2.99],
    'Aldrin aimed beneath the lander from the south strut, then moved around to photograph the plaque. Frames 5897–5900 locate the second group near the west footpad. Exposure times differ across records.',
    [photo(5892,'Descent engine'),photo(5899,'Plaque'),camera],
    [['5892–5893',[-1.37,-4.56]],['5895',[-3.71,-2.99]],['5897–5899',[-3.42,-.73]],['5900',[-4.09,-.27]]]);

  visit('Aldrin’s visor portrait','110:40:58','110:43:44',[-2.24,4.54],
    'Armstrong photographed the bulk sample area, then faced northeast for frame 5903. His reflection appears in Aldrin’s visor. The nearby accidental exposure 5904 has no identifiable background.',
    [photo(5902,'North strut'),photo(5903,'Visor portrait'),camera],
    [['5901–5902',[-4.77,2.53]],['5903',[-2.24,4.54]],['Aldrin',[1.22,6.77]]]);

  visit('Panorama 3 · North crater','110:43:44','110:47:18',[-.78,12.29],
    'Aldrin photographed the site from the rim of a small crater north of Eagle. Frames 5905–5916 take in the bootprint area, the horizon and Eagle’s north side. The point represents the whole sweep.',
    [photo(5905,'Start of the panorama'),photo(5914,'Eagle’s north side'),pans],
    [['5905–5916',[-.78,12.29]],['Collector',swc],['Bootprints',[-10.49,2.93]]]);

  visit('Stereo close-ups · North of Eagle','110:44:36','110:46:20',[-1.3,8.09],
    'Armstrong placed the close-up camera over small patches of soil for seven stereo pairs, AS11-45-6697 through 6703. The reconstruction separates his stance from the patch beneath the camera.',
    [photo(6697,'First stereo pair'),photo(6702,'Northern site'),method],
    [['6697',[-1.47,4.12]],['6698',[.3,7.02]],['6700',[-1.47,7.91]],['6702',[-2.15,10.13]]]);

  visit('Stereo close-ups · Eastern arc','110:46:20','110:54:18',[10.65,6.48],
    'The mapped sites of stereo pairs 6704–6712 arc east around Eagle. Most were beyond the video cameras, so the positions depend on matching the close-ups to rocks and tracks in other images.',
    [photo(6704,'Start of the arc'),photo(6709,'Pits in basalt'),method],
    [['6704',[4.67,10.16]],['6707',[8.18,9.75]],['6709',[11.14,6.82]],['6711',[13.72,1.65]],['6712',[11.97,-4.03]]]);

  visit('Footpads and Earth above Eagle','110:47:18','110:52:17',[7.44,1.86],
    'Frame 5921 looks southwest under Eagle. From the east side, frames 5923–5924 show Earth above the spacecraft. The reconstruction credits Aldrin with the Earth photos, though the attribution is uncertain.',
    [photo(5917,'North footpad'),photo(5921,'Engine bell'),photo(5923,'Earth above Eagle'),camera],
    [['5917',[.47,6.71]],['5921',[2.16,3.13]],['5923',[7.44,1.86]],['5926',[6.9,.52]]]);

  visit('Science equipment bay','110:52:17','110:54:35',[13.31,-5.79],
    'Aldrin pulled the experiment packages out of the bay on Eagle’s southeast side. Armstrong photographed him in frames 5927–5929 from nearly one position, looking back toward the lander.',
    [photo(5928,'Seismometer offload'),finish,camera],
    [['Equipment bay',[3.88,-1.62]],['Pull tapes',[7.61,-1.11]],['5927–5929',[13.31,-5.79]]]);

  visit('Panorama 4 · Southeast of Eagle','110:54:18','110:57:46',[18.85,-9.81],
    'Standing near the rim of an eroded crater, Armstrong turned through nearly a full circle for frames 5930–5941. The first and last views almost coincide. The marker combines the camera positions.',
    [photo(5930,'Start of panorama'),photo(5936,'Toward Little West'),camera],
    [['5930–5941',[18.85,-9.81]],['Stereo camera',[11.97,-4.03]]]);

  visit('Carrying the experiments south','110:57:46','110:59:41',[8.54,-6.52],
    'Aldrin carried a package in each hand across a soft crater edge. Armstrong moved sideways to take a stereo pair, 5943–5944, then followed him south. The intervening steps are estimated.',
    [photo(5942,'First carrying photo'),photo(5944,'Stereo companion'),photo(5945,'Setting down the reflector'),finish],
    [['5942',[8.86,-5.72]],['Crater edge',[6.66,-9.61]],['Aldrin',[5.08,-15.78]],['5945',[5.68,-14.84]]]);

  visit('Laser reflector','110:59:01','111:04:15',[-.44,-21.56],
    'Armstrong set down the stereo camera on a rock and deployed the reflector. His later photo 5952 shows both. The walk map and the catalog place the array about half a metre apart.',
    [photo(5952,'Reflector and stereo camera'),finish,method],
    [['Reflector',reflector],['Cover',[1.67,-22.65]],['Camera rock',[1.98,-19.91]]]);

  visit('Seismometer and solar panels','110:59:20','111:10:20',[1.2,-27.54],
    'Aldrin leveled the seismometer with Armstrong’s help and opened the east solar panel by hand. Armstrong photographed the instrument from the south. The loop east of the panels is partly reconstructed.',
    [photo(5946,'Leveling the package'),photo(5953,'Close-up of the level'),finish],
    [['Seismometer',seismic],['East panel',[2.78,-29.08]],['5946–5947',[2.96,-35.05]],['East turn',[10.77,-27.29]]]);

  visit('Little West crater · Panorama 5','111:10:40','111:13:00',[59.44,-8.11],
    'Armstrong crossed to Little West and photographed the rim in frames 5954–5961, ending with a view back to Eagle. LROC places stereo pair 6714 here. The photo journal suggests a rock near the reflector.',
    [photo(5954,'Crater interior'),photo(5961,'Looking back'),photo(6714,'Disputed stereo location'),camera],
    [['5954–5961',[59.49,-7.94]],['6714 candidate',[58.9,-6.3]],['Approach',[48.36,-9.13]]]);

  visit('Return from Little West','111:13:00','111:14:56',[35.97,-8.89],
    'On the way back Armstrong turned west for frame 5962. This view, the last crater panorama frame and later orbital images helped reconstruct the two slightly different paths.',
    [photo(5962,'Eagle on the return'),['Surface Journal · Reconstructing the return',alsj+'a11LM2LWC.html'],finish],
    [['5962',[35.97,-8.89]],['Return bend',[43.79,-7.05]],['Back in TV view',[20.55,-8.76]]]);

  visit('Drive tubes · Two core sites','111:14:21','111:19:24',[-3.28,6.82],
    'Aldrin hammered in two core tubes north of Eagle. Frames 5963–5964 show the first operation. LROC and the sample compendium disagree on which site yielded 10004 or 10005, so the pins follow collection order.',
    [photo(5964,'First core'),['Lunar Sample Compendium · 10004',lpi+'compendium/10004.pdf'],
      ['Lunar Sample Compendium · 10005',lpi+'compendium/10005.pdf'],finish],
    [['First core',[-3.28,6.82]],['Second core',[-3.57,12.93]],['5963–5964',[-1.78,3.83]]]);

  visit('Solar wind foil retrieval','111:19:21','111:21:35',[-3,7.3],
    'Aldrin rolled up the exposed foil and brought it to the equipment table for return to Earth. The later pole position is estimated separately from the original deployment site.',
    [finish,photo(5967,'Pole after retrieval')],
    [['Original site',swc],['Pole afterward',[-3.01,6.15]],['Equipment bay',mesa]]);

  visit('Selected rocks · Box 1004','111:20:22','111:24:16',[-4.67,-4.24],
    'Southwest of the ladder, Armstrong picked up rocks for the second sample box. LROC groups specimens including 10017 and 10020 across this patch. Exact rock-to-pickup assignments are uncertain.',
    [finish,['NASA · Apollo 11 Lunar Sample Catalog',alsj+'A11SampleCat.pdf']],
    [['First pickup',[-7.25,-3.52]],['South edge',[-4.02,-4.77]],['Last pickups',[-4.48,-3.74]]]);

  visit('Final frames and rock boxes','111:24:16','111:35:30',[-2.31,2.03],
    'Aldrin climbed aboard with the stereo film. Armstrong advanced the Hasselblad film, recording frames 5965–5970, then used a line to send up the rock boxes. His positions at the equipment table are approximate.',
    [photo(5965,'Film advance'),photo(5967,'TV camera to the northwest'),finish],
    [['Stereo film',[-4.22,-3.33]],['5967–5970',[-2.31,2.03]],['First haul',[-7.56,-.44]],['Second haul',[-4.77,.01]]]);

  visit('Back to Eagle’s ladder','111:35:30','111:37:16',[-3.98,-.58],
    'Armstrong returned to the ladder and paused while Aldrin passed memorial items out of the hatch. The final ground positions follow the video reconstruction. The items’ resting places are uncertain.',
    [finish,method],
    [['Return',[-6.51,-1.08]],['Pause',[-4.46,-.64]],['Ladder',[-3.52,-.68]]]);

  registerWalkStops(11,stops);
})();
