// Apollo 16 walks. Coordinates are east and north in metres.
// McInall’s 20 m grid separates Duke’s southern approach from Young’s
// northern drive. PDS traverse lines without a mode are excluded.
(()=>{
  const offset=(id)=>{
    const [x,y]=trailPoint(16,'apollo16'+id);
    return (e,n)=>[x+e,y+n];
  };
  const base=offset('alsep'),flag=offset('flag'),rover=offset('lrv');
  const ladder=[-4.7,-.5],mesa=[-3.2,2.3],swc=[-18.2,19.7];
  const journal='https://apollojournals.org/alsj/a16/';
  const pds='https://anms.rsl.wustl.edu/arcgis/rest/services/Apollo/Apollo16_vec/MapServer/';
  const samples=['NASA PDS · Samples and panoramas',pds+'0'];
  const instruments=['NASA PDS · Rover parking and instruments',pds+'1'];
  const central=['USGS · Orion and ALSEP, figure 1',journal+'D1_field_geo.pdf#page=2'];
  const north=['USGS · North Ray sample sites, figure 13',journal+'D2_geology_north_ray.pdf#page=15'];
  const photo=file=>['Brian McInall · Station photomap',journal+file+'.jpg'];
  const stone=id=>photo('a16Station'+id+'PlanimetricMap_LROC_M175179080LR_May2016');
  const stops=[];
  // McInall photo grid offsets for Plum and Cinco A. PDS sample and
  // panorama positions for the other stations in the Orion frame.
  const landmarks={
    1:[['Big Muley',[-1455.5,-93]],['Panorama',[-1460,-71.5]]],
    2:[['North panorama',[-820.2,-4.8]],['South panorama',[-785.5,-63.5]]],
    4:[['Upper panorama',[388.2,-3830.2]],['Lower panorama',[367.2,-3861.4]]],
    5:[['Panorama',[315.7,-3270.1]]],
    6:[['Panorama',[51,-2870.3]]],
    8:[['Panorama',[-698.9,-2774.4]]],
    9:[['Panorama',[-514.2,-2422]]],
    10:[['Double core',[-41.8,-53.1]]],
    11:[['House Rock',[-24.5,4491.5]],['Rim panorama',[-169.1,4422.1]]],
    13:[['Panorama',[232.5,3720.3]]],
    '10′':[['Core site',[-70.2,-29.7]]]
  };
  // The parking fixes in layer 1 use the same Plate Carrée conversion as
  // drives.js. Read local offsets from the photo grids at each parked LRV.
  // Prefer the revised maps where the earlier sample locations disagree.
  // The lines show shared corridors once, with separate passes where the
  // evidence distinguishes them. The lines do not encode elapsed time.
  function stop(id,eva,place,p,note,refs,paths){
    const title='Station '+id;
    const page=id==='10′'?'10prime':id;
    stops.push({name:title+' · '+place,eva,p,note,paths,landmarks:landmarks[id],
      refs:[[title+' · Crew transcript and photographs',journal+'a16.sta'+page+'.html'],...refs,samples,instruments]});
  }
  function local(p,lines){
    return lines.map(line=>line.map(([x,y])=>[p[0]+x,p[1]+y]));
  }

  // EVA 1. Pan 17775–93 and the rake at Flag, then the radial samples.
  // The transcript puts the traverse to the buried rock around the south
  // rim of Plum. The lineation photos and 61015 constrain the far side.
  const plum=[-1451.5,-87];
  stop(1,1,'Plum Crater',plum,
    'The panoramas and samples fix both sides of Plum. The bends around the south rim and the return via Big Muley are estimates.',
    [photo('a16Station1PlanimetricMap_LROC_M177535538L_April%202017')],local(plum,[
      [[-1.4,1],[-5,8],[-8.5,15.5],[6,34],[8,18],[1,16],[-7,6],[-4,.5]],
      [[-4,.5],[-4,-6],[-6,-13],[-10,-18],[-18,-22],[-25,-22],[-30,-19],[-37,-19],[-36,-17]],
      [[-36,-17],[-37,-20],[-25.5,-32],[-17,-24],[-10,-19],[-5,-11],[-3.5,-8],[-1.5,-1]]
    ]));
  // PDS partial panorama, 62235–55, 62275 and 62295 from figure 19.
  const buster=[-797.6,-50.3];
  stop(2,1,'Buster Crater',buster,
    'Duke ran north from his first panorama toward the rim of Buster. The links to the magnetometer, camera sites and samples are inferred.',
    [['USGS · Buster and Spook, figure 19',journal+'A16ProfPaperD1f19-20.jpg']],local(buster,[
      [[-1.4,1],[-18.2,5.9],[-1.5,2]],
      [[1.5,-1],[12.1,-13.2],[1.5,3],[-10,19],[-22.6,45.5]],
      [[-22.6,45.5],[-19.5,47.3],[-13.1,25.6],[-8.7,17.2],[-1.4,0]]
    ]));

  // EVA 2. McInall's four dashed tracks. Young climbs the eroded rim
  // about 5 m east and 17 m south of the rover. He returns along the
  // middle corridor Duke uses to reach the rake site (64810 series).
  const cinco=[392.7,-3819.4];
  stop(4,2,'Cinco A',cinco,
    'The photomap shows Young’s and Duke’s separate climbs up Stone Mountain and their returns. The short links around the core and trench are estimated.',
    [stone(4),['Apollo 16 · Young’s climb to the rim',journal+'a16McInallJohnsClimb.jpg']],local(cinco,[
      [[0,-1.5],[-4.5,-10.8],[-3.5,-14],[2,-5],[4.6,-3],[7.5,0],[3,1],[1,-1.5]],
      [[0,-1.5],[-1,-6],[-7.5,-3.5],[-2.8,8.4],[-.6,1.5]],
      [[0,-1.5],[1.5,-7],[4.5,-17],[4.5,-21],[1,-30],[.5,-32],[-2,-34],[-6,-35],[-14,-38],[-19,-39],[-23.5,-41.5],
       [-21,-37],[-18,-36],[-14,-31],[-10,-24],[-7,-15],[-4.5,-11],[1,-6]],
      [[-4.5,-11],[-7.5,-15],[-10.5,-24],[-14.5,-31],[-18.5,-36],[-24,-38],[-25.5,-42],[-25.5,-37],[-18,-24],[-13,-20],
       [-7.5,-13],[-4,-11],[1.5,-6]]
    ]));
  const terrace=[319.9,-3271.8];
  stop(5,2,'Stone Mountain',terrace,
    'The panorama, magnetometer, rake samples and trench locate the work area. Only parts of the return tracks are visible. The map uses the final parking spot.',
    [stone(5)],local(terrace,[
      [[-1.5,1],[-4.4,2.5],[-13.6,-3],[-18,-12],[-16,-17],[-10,-21],[-6.5,-12],[-1.5,-1]],
      [[-1,1.5],[-15.7,-1.7],[-13,-4],[-17.5,-12],[-9.5,-21],[-5.5,-16],[-1,-6.5],[-1.5,-1]],
      [[1.5,-1],[2,-6],[1.4,-5],[-.5,-1.7]]
    ]));
  const foot=[51.8,-2874.4];
  stop(6,2,'Base of Stone Mountain',foot,
    'Duke’s panorama and the sample sites west of the rover set the route. The order follows the photo sequence. The connecting lines are estimated.',
    [stone(6)],local(foot,[
      [[-1.5,0],[-.5,5],[-3,3],[-16,1],[-15.5,-4],[-12,-8],[-1.5,-1]]
    ]));
  // Distinct PDS parking fixes 300 and 301. Duke was on foot during
  // Young's short drive and reached the boulder first (147:06–08).
  const first=[-696.8,-2769.7],second=[-689.4,-2778.9];
  const boulder=[second[0]-5.5,second[1]-9];
  stop(8,2,'South Ray ejecta',first,
    'Duke went ahead to the boulder as Young moved the rover. Their approaches from different parking spots are inferred. The photomap shows parts of their return tracks.',
    [photo('a16Station8PlanimetricMapVer2.0LROC_M175179080LR')],[
      ...local(first,[
        [[-1.5,-1],[-4,-4.5],[-9.5,-5.5],[-1.4,-1.5],[3.2,-2],[1.5,0]]
      ]),
      [[first[0]+3.2,first[1]-2],boulder],
      ...local(second,[
        [[-1.5,-1],[-5.5,-9],[-6,-10],[-12.3,-19],[-10,-17],[-5,-10]],
        [[-5,-10],[12,-7],[20,-2.5],[27,4],[23,9],[9,6],[1.5,1]],
        [[27,4],[14,2],[1.5,0]]
      ])
    ]);
  const vacant=[-509.1,-2421.4];
  stop(9,2,'Vacant Lot',vacant,
    'The panorama and the concentrated soil, core and contact sampling west of the rover anchor these short estimated walks.',
    [photo('A16_EVA_2_STA_9_Planimetric_Map-LROC_M175179080LR_Feb_2018')],local(vacant,[
      [[-1.5,0],[-7,0],[-14,-5],[-14,-9],[-10,-13],[-8.5,-11],[-1.5,-1]],
      [[-1.4,-1],[-7,-9.5],[-10,-15.5],[-12.5,-16],[-10.5,-10],[-1.4,0]]
    ]));
  // Station 10 and 10′ use LM coordinates so both visits share the
  // original double-core area. Tie Duke's deep-core test to the model's
  // ALSEP position, which differs from the older PDS instrument fix.
  const core=[-41.8,-53.1];
  stop(10,2,'ALSEP soil tests',[-41.8,-44.8],
    'The core, panorama and penetrometer fixes guide Duke’s walk. His trip to the deep drill and run back to Orion use estimated lines.',
    [central],[
      [[-40.5,-45],[-40.5,-47.1],[-39.8,-45.9],[-40,-48.7],[-42.3,-47.2],[-43.3,-45]],
      [[-43.3,-45],core,[-40,-50],[-40.5,-46]],
      [[-40,-46],[-39.8,-50.3],[-40.6,-52.3],[-44.6,-55.4],[-47.5,-58.1],
       [-56.9,-69.1],base(2,-14),base(2,-10),[-57,-68],[-39.6,-47.9],[-40.5,-45]],
      [[-40.5,-45],[-6,-6],[-5,-2],ladder,mesa]
    ]);

  // EVA 3. PDS panorama and polarization fixes, 67415–67515 at the
  // white boulders and 67940–48 at House Rock. The last plots ~171 m
  // from the PDS rover, versus ~220 m to House Rock in the ALSJ text.
  // Use the PDS coordinates throughout this excursion.
  const ray=[-165.7,4395.1];
  stop(11,3,'North Ray Crater',ray,
    'Walks link the rim panoramas, white boulders and House Rock. The PDS sample position is about 170 m from the rover. The journal estimates 220 m, so the far end is especially uncertain.',
    [north,['NASA · Station 11, figure 6-65',journal+'a16psrf6-65.jpg'],
     ['Apollo 16 · House Rock excursion',journal+'a16.house_rock.html']],local(ray,[
      [[-1.5,1],[-5.9,24.7],[-3.3,27],[-5.8,29.5],[-1.4,1.6]],
      [[1.5,1],[33.4,29.5],[59.9,65],[66,61],[60,42],[33,28],[4,-1.7]],
      [[-1.5,-1],[-11.9,0],[-23.7,7.4],[-48.7,1.9],[-49.6,6.8],[-53.6,7.2],[-50.4,9.4],[-24,6],[-12,-1],[.2,-2]],
      [[1.5,1.5],[60,43],[95,70],[141.2,96.4],[145,96],[145,93],[112,77],[61,41],[4,-1.7]]
    ]));
  const shadow=[225.2,3726.6];
  stop(13,3,'Shadow Rock',shadow,
    'Rake samples, shaded soil, the panorama and Young’s magnetometer locate the work. The paths between these sites are estimated.',
    [north],local(shadow,[
      [[-1.5,1],[-3.2,10.6],[1,2]],
      [[1.5,-1],[7.2,-6.3],[4.9,11.7],[7.2,10.6],[1.5,1]],
      [[1.4,1],[16.3,-10.7],[2,-1],[6,10.8],[1.5,1.5]]
    ]));
  // At 169:27:17 Duke reports being within 3 m of yesterday's core.
  // At 169:44:40 he passes south of Orion on the way back.
  stop('10′',3,'Return to ALSEP',[-65.2,-31.5],
    'Young and Duke returned to the previous core site on foot. The new core was near the rover. Duke’s route south of Orion follows the TV commentary.',
    [central],[
      [[-66.6,-31.5],[-67.4,-30.9],[-70.2,-29.7],[-66,-29.8]],
      [[-64,-31],[-43,-51.5],[-42,-54],core,[-64,-32]],
      [[-64,-31],[-18,-10],[-6,-6]]
    ]);

  registerTrails({
    mission:16,kind:'boots',stops,
    refs:[
      instruments,samples,central,
      ['Apollo 16 · Station photographs and maps',journal+'images16.html'],
      ['Apollo 16 · Rover deployment and panorama',journal+'a16.lrvdep.html'],
      ['Apollo 16 · Deep core return after Grand Prix',journal+'a16.trvlm1.html'],
      ['Brian McInall · ALSEP deployment map (2017)','https://apollojournals.org/alsj/a16/A16ALSEP-DeploymentPlanimetricMapLROC-M175179080LR_Jan2017.jpg'],
      ['Apollo 16 · Flag and ALSEP carry','https://apollojournals.org/alsj/a16/a16.alsepoff.html'],
      ['Apollo 16 · Geophone line and return','https://apollojournals.org/alsj/a16/a16.thumper.html'],
      ['Apollo 16 · Final samples and experiment retrieval',journal+'a16.clsout3.html'],
      ['Apollo 16 · Runs to and from the parked rover','https://apollojournals.org/alsj/a16/a16.vip.html']
    ],
    note:'Selected walks at Orion, ALSEP and the rover stops. Photo maps, samples and equipment locate the work areas. The paths between them are estimates. Individual prints are illustrative.',
    paths:[
      // EVA 1. Ladder and equipment area to the flag. EVA 3 returns from
      // the solar wind foil past the flag to the modular equipment bay.
      [ladder,[-4.2,1.1],mesa,[-3.8,5.7],[-5.2,7.2],flag(.7,-.6)],
      [flag(-.4,.6),swc,flag(.9,.6),[-6.3,7.4],[-4.3,4.8],mesa],
      // Duke with the carry bar. The bend at ~22 m west marks the dropped
      // RTG package. After the two-metre rock the link into ALSEP is inferred.
      [[-3.3,-7.7],[-5.7,-9],[-8.5,-10.7],[-11.5,-11.9],[-14.5,-12.6],
       [-17.6,-12.8],[-21.6,-14.2],[-23.5,-14.5],[-25.5,-12.6],[-27.1,-12.2],
       [-30.4,-14.5],[-32,-15.4],[-41.4,-17.9],[-43.8,-18.6],[-45.6,-20.1],
       [-47.7,-20.5],[-52.5,-23.1],[-53.8,-24.8],[-56.3,-25.6],[-58.2,-26.1],
       [-59.2,-27.1],[-62.6,-28.5],[-65.2,-29.9],[-68,-31.9],[-71,-36.6],
       [-72.9,-40.4],[-73.7,-45.8],[-74,-49.6],base(-1,10),base(-1,1)],
      // Local deployments from the central station. West magnetometer,
      // east seismometer, northeast mortar, south heat-flow and deep core.
      [base(-1,1),base(-3,.9),base(-12.9,-1.4),base(-13.7,-2.8),base(-3,-1),base(.6,-1)],
      [base(.6,-1),base(2.9,-1.8),base(4.2,-.3),base(6.8,9.4),base(8,10),base(3,2),base(.5,1)],
      [base(.6,-1),base(-.7,-5.5),base(0,-12.6),base(1.4,-12.3),base(.9,-5.4)],
      // Young paid out the seismic cable beside his tire tracks, then
      // worked back from geophone 3 to 1 with the thumper.
      [base(.5,1),base(-.4,3.6),base(-42.9,18.6),base(-86,34.2),
       base(-86.7,33.1),base(-43,17.9),base(-3.1,3.6),base(-1,1)],
      // EVA 3. Duke ran out from Orion. Duke and Young each ran back.
      // Use their common corridor east of the LM, with separate passes.
      [mesa,[-2.9,4.8],[1,5.5],[6,5.7],rover(-1.7,-1.2),rover(-1.7,1.3)],
      [rover(-1.6,1.2),[5.7,6.6],[.6,5.9],[-3.2,5.1],mesa],
      [rover(-1.6,-1.3),[5.8,4.9],[1,5.1],[-2.9,4.2],mesa,[-4.6,1],ladder],
      // USGS D1 fig. 1 and PDS panorama points west, northeast and north
      // of Orion. Short links from the equipment area avoid the LM pads.
      [ladder,[-21.5,-2.1]],
      [mesa,[-3,5],[1,6],[12.2,12.8]],
      [mesa,[-3.4,5.6],[1,19.3]],
      // 60015 northwest, 60025 and 60016 southwest. D1 fig. 1 places
      // 60016 about two metres southwest of 60025. AS16-110-17866–68
      // bracket Young's pickup of 60025.
      [mesa,[-12,5],[-22.8,9],[-13,4],[-4.5,1]],
      [ladder,[-13,-6.6],[-15,-8.6]],
      // Duke came south of Orion on EVA 3 and sampled behind it before
      // collecting 60275 and 60315 north of the LM. Use the broad D1
      // areas for 60235/60255, which have less certain positions.
      [[-6,-6],[0,-11],[9,-10],[7,1],[5,6],[-2.3,7.3],[-4,8.8],mesa],
      // 170:03:17. TV follows Young past the north and east footpads
      // to retrieve the cosmic ray experiment on the south side.
      [mesa,[-2.6,4.8],[.4,5.5],[4.9,2.5],[5.4,.3],[4,-3],[1,-4.9]],
      // EVA 1. 60035 and the 60050 series near the rover south of the
      // array. The return with the core stems is inferred from the drill
      // rack to the LM shadow (125:00–03), clear of the instruments.
      [base(1,-12.5),[-50.6,-96.1],[-53,-100],[-57.2,-102.9],[-55.3,-100]],
      [base(2,-12),[-61,-82],[-44,-60],[-14,-16],[-7,-3],ladder],
      // Final magnetometer deployment and rock test. Transfer the PDS
      // tripod offset from its rover position to the LROC parking fix.
      [rover(-1,1.8),rover(-13.8,5.9),rover(-1.5,1.8)],
      ...stops.flatMap(s=>s.paths)
    ]
  });
})();
