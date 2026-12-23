// Selected Apollo 15 walks. East and north in metres from Falcon.
// PDS Apollo15_vec layer 0 gives sample sites and camera panoramas,
// layer 1 instruments and layer 3 the rover stops. Project the stops into
// Falcon's tangent plane as in drives.js. Path coordinates below each
// stop are local east and north from that anchor, rounded to 0.1 m.
// Layer 4 has no travel-mode field. Retain portions of Stooke's traces
// that agree with the crew's walks. Connect mapped work areas using the
// Apollo 15 Preliminary Science Report (SP-289) and surface journal.
// The paths combine both crew members' movements. Links, clearances and
// individual strides are interpolated. Never join stops across a drive.
(()=>{
  const at=id=>trailPoint(15,'apollo15'+id);
  const near=([e,n],x,y)=>[e+x,n+y];
  const flag=at('flag'),station=at('alsep'),pse=at('pse'),laser=at('lrrr'),park=at('lrv');
  // Local registration of PDS instruments, using differences in the same
  // map frame. The collector is relative to the LM. The other instruments
  // are relative to the central station. The temporary LRV stop at Station
  // 8 is distinct from the final parking spot east of Falcon.
  const swc=[-12.34,15.94],stop=near(station,18.9,-12.1);
  const heat=near(station,4.7,5.5),magnet=near(station,-4.3,11.8);
  const side=near(station,12.6,1.7);
  const mesa=[-2.6,2.7],ladder=[-5.08,.1];
  const alsj='https://www.apollojournals.org/alsj/a15/';
  const pds='https://anms.rsl.wustl.edu/arcgis/rest/services/Apollo/Apollo15_vec/MapServer/';
  const samples=['NASA PDS · Samples and panoramas',pds+'0'];
  const traces=['NASA PDS · Traverse vectors',pds+'4'];
  // A few recognizable controls for each station map. Keys are the
  // SP-289 figure numbers, coordinates are from Apollo15_vec layer 0.
  const landmarks={
    56:[['Panorama D-4',[-753.9,-3095]]],
    65:[['Panorama D-5A',[-1238.7,-3627.5]],['Panorama D-5C',[-1244.3,-3641.4]]],
    71:[['Basalt 15016',[-460.2,-1858.3]]],
    80:[['Panorama D-9B',[1258.2,-4746.5]]],
    95:[['Green boulder',[1027.7,-4732.4]]],
    98:[['Genesis Rock',[917,-4525.1]],['Panorama D-11',[933.9,-4524.3]]],
    74:[['Sample 15485',[769.2,-3101.5]]],
    52:[['Deep core',[-66,40.5]]],
    112:[['Panorama D-13',[-1646.3,-38.3]]],
    115:[['Sample 15555',[-1895.6,-57.3]],['Panorama D-14',[-1882.9,-39.2]]],
    125:[['Panorama D-15',[-2028.7,132.9]]]
  };
  const stops=[];
  function visit(name,eva,p,figure,page,journal,note,lines,extra=[]){
    const refs=[
      ['NASA · Station map, fig. 5-'+figure,alsj+'as15psr.pdf#page='+page],
      ['Apollo Lunar Surface Journal · '+name,alsj+'a15.'+journal+'.html'],
      ...extra,samples
    ];
    const paths=lines.map(line=>line.map(([x,y])=>near(p,x,y)));
    stops.push({name,eva,p,note,refs,paths,landmarks:landmarks[figure]});
  }

  // EVA 1. Irwin's D-4 pan (AS15-85-11398–11415) and the sample sites
  // 15065, 15070–76 and 15080–88. The long eastward leg follows GIS 40,
  // the return uses its western turn and part of GIS 41.
  visit('Station 1 · Elbow crater',1,[-754.4,-3101.5],56,142,'elbow',
    'Irwin photographed the site north of the rover. The crew sampled three areas to the east. The return between sample sites is approximate.',[
      [[.7,1.5],[.5,6.5],[3.3,1.8],[9.3,.9],[15.3,-.3],[21.1,-2.4],[25.4,-4.6],
        [30.6,-6],[36.9,-8.1],[42.5,-10],[47.9,-11.8],[50.5,-12.4],[51.9,-11.8],
        [51.9,-9.8],[50.8,-8.6],[47.9,-8.8],[42.2,-8.8],[39,-8.8],[31.2,-3.1],
        [30.4,-1.8],[27.7,-2.7],[24.1,-2.4],[20.3,-2.1],[7.2,-2.2],[1.4,-.6]]
    ],[traces]);

  // Three D-5 camera stations. The crew rolled the boulder (15200 group),
  // worked at crater sample 15090, raked 15100 and took core 15007/8.
  visit('Station 2 · St. George crater',1,[-1252.3,-3627.4],65,145,'sta2',
    'The boulder, rake site and double core lie south of the rover. Three camera positions help locate the walks. The links between them are estimated.',[
      [[1.5,.3],[7.6,-.2],[13.6,-.1],[8,-14],[1.7,-13.5],[1.2,-8.1],[.7,-1.4]],
      [[-1.3,-.5],[-6.6,-9.2],[-5.8,-11.9],[1.7,-13.5]]
    ]);

  // D-7 and basalt 15016. AS15-86-11580 shows Irwin's tongs used for scale.
  visit('Station 3 · Seatbelt basalt',1,[-458.6,-1852.5],71,148,'trvlm1',
    'Scott briefly dismounted to photograph and collect basalt 15016 while Irwin stayed seated. The short out-and-back is estimated from the rock and camera positions.',[
      [[-1.6,-.9],[-1.6,-5.8],[-1.1,-4.9],[-1.2,-1.1]]
    ]);

  // EVA 2. AS15-85-11516, pans D-9a/b, uphill groups 15240/50/95/98,
  // western groups 15299/55, trench 15012, crater 15259 and core 15009.
  // GIS 17, 18 and 19 preserve the bends in the upper traverse. Use
  // the last part of GIS 16 for the approach from below the rover.
  visit('Station 6 · Hadley Delta',2,[1288.3,-4747.7],80,152,'sta6abv',
    'The crew sampled uphill and west of the rover, then worked downhill at a trench and a small crater. The map and photos constrain the bends. The connections to the core and trench are estimated.',[
      [[.5,-1.5],[.6,-4.8],[2.2,-6.4],[4,-9.6],[5.3,-12.7],[5.2,-14.8],
        [8.7,-15.1],[12.2,-15.8],[15.8,-17.9],[12.8,-17.9],[10.7,-16.8],
        [6.1,-16.5],[2.8,-16.1],[.5,-14.9],[-5.5,-17],[-4,-12.4],[-3.6,-10.8],
        [-6.6,-11.3],[-6.1,-8.1],[-8.7,-5.3],[-13.2,-3.4],[-16.5,-2.3],
        [-19.1,-3.9],[-23.4,-3],[-24.2,-5.8],[-26.4,-4.7],[-27.2,-1],
        [-30.1,1.2],[-26.4,3.1],[-21.6,4.5],[-19.5,4],[-13.3,5.5],
        [-8.2,7.3],[-5.2,10.1],[-1.9,13.1],[-5.5,18.2]],
      [[-1.3,.8],[-2.9,2.7],[-5.5,18.2],[-8.3,33.8],[-2.2,29.9],
        [2.6,16],[2.8,12.1],[3,5.2],[3,1.9],[1.4,.5]]
    ],[['Apollo 15 · Downhill sampling and trench',alsj+'a15.sta6crtr.html'],traces]);

  // The station anchor is the FIRST parking. Figure 5-95 places the
  // second roughly 20 m east and 11 m north, near the GIS 23/24 junction.
  // The journal revises the maneuver (AS15-90-12194–98). Keep it out of
  // the walks. D-10 and 15405 give control on the two separate excursions.
  visit('Station 6A · Green boulder',2,[1013.2,-4737.6],95,159,'sta6a',
    'Irwin walked to the second parking place and steadied the rover while Scott went uphill for sample 15405. The two walks and the rover’s turn between parking places are estimated.',[
      [[1.5,.5],[8.5,1.7],[19,11.5]],
      [[20,10],[14.6,5.3],[15.3,5.1],[20.8,9.9]]
    ],[traces]);

  // D-11 (AS15-90-12201–22), 15417/25, 15415 and 15455, 15465,
  // 15445. GIS 31/32 cross the sample belt. Rake 15300 and 15459
  // are on the opposite side of the rover.
  visit('Station 7 · Spur crater',2,[932.9,-4527.4],98,161,'spur',
    'The Genesis Rock, sample 15415, came from the cluster west of the rover. The rake site was to the south. Panorama D-11 and mapped samples anchor the estimated walks.',[
      [[.5,1.5],[1,3.1],[-9.8,7.7],[-11.5,6.8],[-13,7.7],[-14,6.3],
        [-15,3.3],[-15.9,2.3],[-17.6,2.4],[-19.1,2.8],[-19,6.2],[-22.3,6.1],
        [-25,6.2],[-28.4,5.1],[-30.2,3.8],[-30.7,1.9],[-28.4,1.3],
        [-25.7,3.3],[-25,6.2],[-13,7.7],[-1.2,.9]],
      [[1.3,-.7],[3.7,-7.7],[.2,-9.2],[-.8,-1.4]]
    ],[traces]);

  // Station 4 was visited AFTER Spur. GIS 11, D-6 (AS15-90-12237–48)
  // and the two boulder areas 15475 and 15485/98.
  visit('Station 4 · Dune crater',2,[763.2,-3130.2],74,149,'trvsta4',
    'The crew sampled near the rover and then about 30 m north. The outbound walk follows a mapped trace through the panorama area. The return is estimated.',[
      [[-1.4,-.5],[-3.2,-1.9],[-1.6,-3.5],[1.1,-1.3],[2.5,2],[4.2,6.8],
        [5.6,11],[6.7,14.9],[6.9,17.9],[6.3,21.5],[6.7,24.6],[7.6,26.4],
        [6.1,28.7],[3.4,29.9],[5.6,17.9],[4.6,11],[1.5,1.1]]
    ],[traces]);

  // Station 8, D-12a/b, trench 15030/40 and drill string 15001–6.
  // AS15-92-12410–13 document the two rocks. At 147:53:33 the TV
  // follows Irwin's run to the central station. D-16 gives a nearby
  // control. Use the PDS rock positions, which differ by several metres
  // from the distances in SP-289. The drill was revisited on EVA 3.
  visit('Station 8 · ALSEP drill site',2,[-69.8,38.7],52,119,'sta8',
    'Irwin collected two rocks and dug the trench. Scott drilled for the core they recovered on EVA 3. Photos and TV document the visits. Paths between the mapped sites are estimated.',[
      [[-1.5,-.5],[-17,-3],[-2,11.8],[-1.2,1]],
      [[-1.6,.6],[-18.1,10.5],[-21.4,11],[-17.9,9.7],[-.5,1.5]],
      [[.2,1.5],[.7,2.3],[1.5,4.2],[1.5,5.2],[2.7,5.4],[4.2,4.7],[3.8,1.8],[1.6,.4]],
      [[1.5,-.3],[3.8,1.1],[4.4,1.8],[3.8,2.4],[1.3,1.1]]
    ],[['Apollo 15 · Irwin’s samples and run to the central station',alsj+'a15.heatflow2.html'],
       ['Apollo 15 · EVA 3 core extraction',alsj+'a15.coreextract.html']]);

  // EVA 3. The station was at a small crater south of Scarp. Samples
  // 15505, 15510 and pan D-13 (AS15-82-11066–92) all lie to the east.
  visit('Station 9 · South of Scarp crater',3,[-1677,-42.4],112,172,'sta9',
    'Two groups of samples and the panorama place the crew east of the rover at a fresh crater. The paths to the rim and back are interpolated.',[
      [[1.5,.3],[18,1.1],[28.5,4.2],[30.7,4.1],[28.5,3.3],[18,.4],[1.3,-.8]]
    ]);

  // GIS 56 follows the sample pattern particularly well. Split it at
  // the rover and retain both arms to the outcrop. Local detours to
  // 15595, 15535 and 15557 are inferred from the sample map. AS15-82-
  // 11133–35 shows 15556. D-14, the double core and rake add control.
  visit('Station 9A · Hadley Rille',3,[-1877.7,-48.5],115,175,'rille',
    'The mapped traverse reaches the outcrop west of the rover and passes the rake and double-core sites. Side trips to individual rocks are approximate.',[
      [[-1.4,-1],[-3.9,-3],[-6.5,-5.6],[-8.3,-7],[-10.2,-7.5],[-12.1,-5.8],
        [-12.4,-3.9],[-13,-5.3],[-16,-8.2],[-17.9,-8.7],[-19.8,-9.4],
        [-23.8,-9.6],[-33.9,-9.8],[-41.9,-9.3],[-51.3,-9],[-52.5,-11.2],[-56.1,-9.4]],
      [[2.6,1.2],[.9,2.4],[5.8,3.2],[7.7,4.1],[9.9,4.9],[11.1,6],[9.6,7.5],
        [6.8,8.8],[3.5,8.5],[.4,9.2],[-3.2,9.8],[-5.2,9.3],[-7.3,10.4],
        [-8.7,9.9],[-8.7,8.1],[-10,4.9],[-10.9,1.8],[-14.4,-2],[-15.7,-3.1],
        [-21,-4],[-23.5,-6.1],[-35.2,-5.9],[-38.2,-5.7],[-42.8,-5.3],
        [-45.4,-5.4],[-49.8,-5.5],[-52.7,-7.3],[-56.1,-9.4],[-58.1,-6.6]],
      [[-7.3,10.4],[-25.4,11]],
      [[.9,2.4],[.1,5.1],[-5.2,9.3]]
    ],[traces]);

  // D-15 is mapped. AS15-82-11167/68 establishes Scott's direction
  // only. Show a short approach, without extending it to the rille.
  visit('Station 10 · Rim crater',3,[-2031.6,142],125,180,'sta10',
    'Irwin’s panorama shows Scott walking south with the 500 mm camera. Irwin’s camera position is mapped. The length of Scott’s approach is estimated.',[
      [[1.5,-.4],[2.8,-9.1],[2,-8.5],[.7,-1.5]],
      [[-1.4,-.5],[-1.4,-5.6]]
    ]);

  registerTrails({
    mission:15,kind:'boots',stops,
    refs:[
      ['NASA PDS · Apollo 15 instruments and traverses','https://an.rsl.wustl.edu/apollo/map/apMap.aspx?m=15'],
      samples,['NASA PDS · Rover stops',pds+'3'],traces,
      ['NASA · Falcon and ALSEP sample map, fig. 5-52',alsj+'as15psr.pdf#page=119'],
      ['NASA · Western sample photographs, figs. 5-54 and 5-55',alsj+'as15psr.pdf#page=141'],
      ['Apollo 15 · Contingency sample',alsj+'a15.lrvdep.html'],
      ['NASA · Shared route to ALSEP, fig. 25-43','https://www.apollojournals.org/alsj/a15/as15psr.pdf#page=466'],
      ['Apollo 15 · Irwin carries the experiments','https://www.apollojournals.org/alsj/a15/a15.alsepoff.html'],
      ['Apollo 15 · Reflector and station photographs','https://www.apollojournals.org/alsj/a15/a15.alsepdep.html'],
      ['Apollo 15 · Solar wind collector','https://www.apollojournals.org/alsj/a15/a15.clsout1.html'],
      ['Apollo 15 · Flag photographs','https://www.apollojournals.org/alsj/a15/a15.clsout2.html'],
      ['Apollo 15 · Collector retrieval and final walk','https://www.apollojournals.org/alsj/a15/a15.clsout3.html']
    ],
    note:'Walks at Falcon and 11 rover stops follow the crew’s photographs, mapped samples and surface traces. Connections and individual footprints are inferred. Shared walks are drawn once.',
    paths:[
      // EVA 1, 124:22–27. Irwin carried both packages while Scott drove.
      // Follow the western corridor of trace 61 to the deployment area.
      // The return was by rover. Omit nearby loops 49–51 and 53 because
      // the travel mode and activity producing each are uncertain.
      [[1.9,-2.7],[1.4,-4.4],[.5,-5.4],[-1.2,-5.5],[-3.5,-3.6],[-5.5,-1.7],
        [-6.3,2.9],[-6.7,8.8],[-10.6,16.2],[-15,23.3],[-18,27.7],
        [-20.1,30],[-24.7,33.3],[-29.8,36.5],[-38.9,37.9],[-42.2,37.7],
        [-56.9,38],[-60.8,38.7],[-66,40.6],[-72.6,42.5],[-81.1,45.9],
        [-85.9,46.4],near(station,3,-2),near(station,.9,-.8),near(station,3,-.6)],
      // Local instrument deployment. The SIDE cable runs east of the station.
      [near(station,.9,-.8),near(station,-1.3,-.8),near(pse,.3,-1.15),
        near(pse,1.2,-.45),near(station,-.6,.9),near(station,.8,.9),
        near(station,4.2,.5),near(side,-1,-.9),near(side,.2,-1),near(stop,1,1)],
      // Scott visited the drill and carried the reflector west and south
      // (125:24–29). Keep his approach off the optical array. The return
      // bend represents backing away from the reflector before walking on.
      [near(stop,-1.4,1.5),near(station,8,-4),near(heat,1,-1),near(heat,-1,.3),
        near(station,2,-1.8),near(stop,-1.4,-.8),[-84,37],[-96,34.8],
        [-109,33.9],near(laser,5,1.2),near(laser,1.1,.25),near(laser,.6,-.75),
        near(laser,2.3,-1.2),near(laser,6,-1),[-109,32.8],[-94,35.2],
        near(station,6,-6),near(heat,.8,-1)],
      // Photograph sequence AS15-85-11468/69 and AS15-86-11588–91.
      [near(heat,.8,-1),near(station,2,-2),[-105,39.1],near(laser,2.3,1.1),
        [-111.5,36.9],near(stop,-1,-1.1),near(station,4,-.9),near(station,2,4),
        near(magnet,.8,-.7),near(magnet,-.7,-.5),near(pse,-.5,1.05),
        near(pse,.6,1.05),near(station,.7,1.2),near(station,2,-1),near(stop,1,1)],
      // EVA 1 deployment at 126:02. EVA 3 Irwin retrieves the foil and
      // carries it to the MESA. Scott photographs it in 11888 and 11889.
      [ladder,[-4.8,1.2],[-4.1,1.5],mesa,[-4,5.9],[-8.8,11.9],near(swc,.6,-.5)],
      [near(swc,.7,.45),near(swc,1,-.2),[-8,10.9],[-5.3,6.6],mesa],
      // EVA 2, 148:52–56. Both astronauts worked at the pole and posed to
      // its east. Camera and foot positions are interpolated around the pole.
      [mesa,[-3.2,5.1],[-1.9,7.4],[1.6,8.4],near(flag,-.7,-.1),
        near(flag,-.2,.7),near(flag,1.2,.9),near(flag,2.5,.2)],
      [near(flag,2.5,.2),near(flag,1.6,-1.2),near(flag,-.6,-1.1),
        [.5,6.7],[-2.3,6],mesa,[-4,1.8],[-4.8,1.2],ladder],
      // EVA 3, 167:50–53. Scott returns from the TV parking spot with
      // the dustbrush, photographing the LM (11928) and boulder (11929).
      // Align to the southern branch of trace 46 and the 47 approach.
      [near(park,.5,-2.3),near(park,-2,-2.5),[123.5,-21.8],[117.7,-19.5],
        [112.8,-17.4],[106.2,-14.7],[100.3,-12.6],[96,-10.6],[91.3,-8.8],
        [88.4,-8.8],[79.8,-5.6],[72.6,-2.8],[66,.4],[58,4.1],[54.5,5.6],
        [48.5,6.4],[41,7.3],[35,7.7],[27.6,7],[18.2,5.6],[9.4,5.6],
        [6.5,5.9],[.8,5.9],[-2.3,6.4],mesa,[-4.2,1.9],[-4.8,1.2],ladder],
      // Irwin along the LM shadow at 120:03:39 to contingency sample
      // 15020/25/26. D-1 and the near-pad samples lie west of the ladder.
      [ladder,[-6,-1.1],[-17.5,-.7],[-6.2,-.4],ladder],
      [ladder,[-5.1,-.9],[-8.6,-3.2],[-6,-1.1]],
      // Separate estimated approaches to the D-2a/b/c panorama sites
      // and western sample 15015. The nearby 15558 identification in
      // AS15-85-11388 (fig. 5-54) is tentative.
      [mesa,[-5,2.2],[-16.6,3.7],[-22.7,4.4],[-24.2,3.2]],
      [mesa,[-2.3,6],[-.7,12.6]],
      [ladder,[-5.4,-1.4],[-.2,-8.7]],
      // EVA 3, 167:03–08. Follow the crew around the north side for
      // the sealed soil sample, then back to the solar wind collector.
      // SP-289 and the later catalog reverse the 15013/14 labels.
      // Use AS15-88-11884–87 to locate Scott beside the east footpad.
      [mesa,[-1.4,5.3],[1,5.6],[3.3,4],[3.8,2.7],[4.8,1.1],
        [3.1,2.5],[2.4,4.7],[.3,5.8],[-3.2,7.1],near(swc,2,-.4)],
      ...stops.flatMap(s=>s.paths)
    ]
  });
})();
