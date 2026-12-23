// Apollo 17 local foot traffic, in metres east and north. The walk lines
// interpolate between documented work areas. They are not time samples.
// Haase et al., APOLLO17_CONTROLPOINTS_2018.SHP and the LM and ALSEP
// sheets in EXTRAS. Convert degrees to local EN on a 1,737,400 m sphere.
// Their LM is 17.6 m west and 5.8 m south of our LROC LM. Use offsets from
// control 30 for the flag, 31 for ALSEP and 36 for the SEP experiment.
(()=>{
  const local=id=>{
    const [x,y]=trailPoint(17,'apollo17'+id);
    return (e,n)=>[x+e,y+n];
  };
  const a=local('alsep'),s=local('sep'),r=local('lrv');
  const ladder=[-5.2,0],mesa=[-4.7,2.7],flag=[-5.5,18.3];
  const module=a(.7,-9.6),geo1=a(50.4,-2.1),geo2=a(-48.3,-18.7),
    geo3=a(5,-37.4),geo4=a(17.9,-92.9);
  const journal=(label,page)=>['Apollo 17 · '+label,'https://www.apollojournals.org/alsj/a17/a17.'+page+'.html'];
  const photo=(frame,subject)=>[subject+' · '+frame,'https://www.apollojournals.org/alsj/a17/images17.html#'+frame];
  const atlas='https://astrogeology.usgs.gov/search/map/moon_apollo_17_lroc_nac_landing_site_orthomosaic_50cm';
  const pds=['NASA PDS · Station coordinates','https://anms.rsl.wustl.edu/arcgis/rest/services/Apollo/Apollo17_vec/MapServer/5'];
  const study=['Haase et al. · Panorama locations and station maps','https://doi.org/10.1029/2018EA000408'];

  // Use Apollo17_vec layer 5 (Station 1A, 2, 2A, 3…9) projected to
  // the nearest point on the corresponding drive, within 1.8 m except
  // at Van Serg (4.5 m). This reconciles the track and the station layer.
  // Each station has its own translation. Preserve the vectors from the
  // local rover to the cameras in Haase's control file. The sample areas
  // come from panels a and b of EXTRAS/APOLLO17_STATION*_1000_2018.PDF.
  // The Apollo sketches and orthomaps differ, so favor the latter for
  // craters and boulders. Connectors, route widths and returns are estimates.
  const stops=[];
  // Haase's surveyed panorama positions relative to each parked rover.
  const panoramas={
    1:[['West',-8.9,-6.5],['East',7.1,1.6]],
    2:[['SW',-46.5,-32.9],['NE',20.5,20]],
    3:[['Rim',-12.5,6]],
    4:[['West',-2.5,5],['East',36.5,-1.5]],
    5:[['West',-33,12.5],['East',8.5,-4.6]],
    6:[['North',15.5,26.5],['South',-4.5,11.5]],
    7:[['North',-5.9,8],['South',-8.5,-8]],
    8:[['West',11,-16.5],['East',52,19.4]],
    9:[['North',-18.5,49],['West',-36,27.5],['South',5.5,-7.5]]
  };
  function visit(name,eva,p,refs,note,lines){
    const paths=lines.map(line=>line.map(([e,n])=>[p[0]+e,p[1]+n]));
    stops.push({name,eva,p,refs,note,paths});
  }
  function station(n,place,p,image,note,lines,extra=[]){
    const name='Station '+n+' · '+place;
    visit(name,n===1?1:n<6?2:3,p,[
      journal(name,n===3?'trvsta4':'sta'+n),image,
      ['Haase et al. · Station '+n+' sheet and controls',atlas],pds,...extra
    ],note,lines);
    stops.at(-1).landmarks=panoramas[n].map(([label,e,north])=>
      [label+' panorama',[p[0]+e,p[1]+north]]);
  }

  // Controls 1–3 and 47. EP-6 is behind the rover (ALSJ 122:05).
  // The boulder samples are on the small crater west of the rover,
  // well short of Steno itself. West panorama AS17-136-20744–20776.
  station(1,'Steno',[414.6,-1036.4],photo(20744,'West panorama'),
    'The two panoramas and seismic package 6 locate the crew near Steno. The walks to the small crater and rake sample are estimates.',[
      [[-1.2,.2],[-1.4,1.9],[0,3],[-2.1,3.5],[-5.6,3.9],[-8.2,3.2],
        [-10,2.7],[-12.4,1.6],[-14,.9],[-12.5,.4],[-9.2,1.3],[-7.4,1.9],[-3.6,1.3],[-1.5,.4]],
      [[1.4,.3],[4.3,.8],[7.1,1.5],[7.4,4.2],[6.4,7.9],[5.2,8.7],
        [4.7,7.4],[3,4.5],[1.2,2.1]],
      [[-1.2,-.2],[-4.8,-2.4],[-7.3,-4.2],[-8.9,-6.5],[-7.2,-5.7],
        [-4.1,-3.2],[-2.3,-2.5],[-1.2,-.6]]
    ],[journal('EP-6 deployment','trvsta1')]);

  // At 141:36 Schmitt leaned out of his seat to deploy EP-4. He
  // dismounted AFTER the partial panorama (AS17-135-20563–20569).
  // The exact parking spot is unknown. Use the outbound track near
  // Haase control 45, registered to Challenger (about -386, -57 m).
  // EP-1, EP-7 and EP-8 were also placed from the seat (146:06,
  // 122:42 and 147:03). No walk is inferred for a seated sample.
  visit('Sampler recovery · Near EP-4',2,[-374.9,-80.5],
    [journal('Sampler recovery at 141:37','outcam'),photo(20563,'Rover panorama'),['Haase et al. · EP-4 location',atlas]],
    'Schmitt stepped off to recover the loose sampler after deploying charge 4 from his seat. The short walk and its position along the drive are estimates.',[
      [[.1,1.2],[-.8,1.6],[-1.3,1.2],[-.7,1],[.3,1.1]]
    ]);

  // Controls 5–7. First two boulders and Cernan's SW pan, then
  // Boulder 3 on the descent. Second rake and Schmitt's NE pan
  // AS17-138-21053–21073 were on the other side of the vehicle.
  station(2,'South Massif at Nansen',[-6874.1,-2780.3],photo(20926,'Southwest panorama'),
    'The panorama positions bracket the rover. The paths between the three boulders and the rake sites follow the station sketch and crew account approximately.',[
      [[-1.3,-.8],[-5,-2.8],[-10.8,-6.3],[-17.6,-9.1],[-24,-11.9],
        [-30.5,-14.7],[-33.4,-16.4],[-35.2,-16.2],[-36.3,-19.4],
        [-39.5,-22.5],[-41.5,-23.6],[-43.3,-26.8],[-46.5,-32.9],
        [-44.4,-30.2],[-40.5,-26.7],[-36.4,-24.3],[-30,-22.8],
        [-24.7,-21.2],[-19.9,-18.4],[-16,-15.9],[-13.5,-13.9],[-11.9,-13],
        [-10.1,-10.9],[-7.8,-7.5],[-4.4,-5.1],[-1.3,-1.7]],
      [[.8,1.2],[4,4.8],[8.3,8.3],[13.6,13.7],[17.7,17.6],[20.5,20],
        [21.8,18.7],[20.7,17.2],[18,16.6],[14.7,13],[9,7.8],[5.3,3.6],[1.4,.2]]
    ]);

  // ALSJ 143:54–144:01. The GIS puts the gravimeter and samples at
  // the same point. Only the dismount and nearby tasks are constrained.
  visit('Station 2A · Gravimeter stop',2,[-6362.6,-2452.7],
    [journal('Gravimeter, massif photos and pit sample','trvsta3'),photo(21096,'Pit crater'),pds],
    'Both men got off for a gravity reading. Schmitt sampled a shallow pit while Cernan photographed the massifs. Distances and directions beside the rover are uncertain.',[
      [[-.3,1.3],[.9,1.6],[1.9,1.4],[2.2,.6],[3.6,.1],[5,-.9],
        [5.4,-1.8],[4.3,-1.3],[3.1,-.6],[1.6,-.5],[.7,-1.1]],
      [[.5,-1.1],[1.4,-.8],[2.1,.4],[2.5,1.8],[1.2,1.8],[.1,1.4]]
    ]);

  // Controls 8–9. Schmitt went back to the LRV for a sample bag
  // before returning to the rim. Cernan took core 73002/73001.
  station(3,'Ballet crater',[-5873.1,-513.1],photo(21150,'Rim panorama'),
    'The panorama fixes a point on the rim. The crew accounts and sketch guide the estimated paths to the trench and double core.',[
      [[-.6,1.3],[-3.6,4.5],[-6.7,6.9],[-8.3,6.8],[-6.9,5.3],
        [-4,3.8],[-1,1.2]],
      [[-1.6,.5],[-5.3,3.3],[-9.2,5.4],[-11.4,5.6],[-12.5,6],
        [-11.5,7],[-8.2,7.5],[-6.5,6.3],[-3.7,3.4],[-1.6,1.5]],
      [[.5,-1.4],[2.1,-2.6],[3,-4],[4,-3.7],[3.8,-2.8],[1.7,-.5]]
    ],[['ALSJ · Locating Ballet crater','https://www.apollojournals.org/alsj/a17/a17BalletCrater.html']]);

  // Controls 10–12. Follow the south rim east to Cernan's pan,
  // keeping the trench and double drive tube west of the vehicle.
  station(4,'Shorty crater',[-4198.2,724.7],photo(20991,'East panorama'),
    'Schmitt found orange soil west of the rover. The two panoramas constrain the rim walk. The trench and core approaches are approximate.',[
      [[-.8,1.2],[-4.3,4.3],[-8,6.1],[-10.4,7.4],[-11.4,8.4],
        [-9.2,7.8],[-6.8,6.6],[-2.5,5],[-1.6,3.7],[-1.2,1.5]],
      [[-1.5,.1],[-4.8,3.1],[-7.5,5.8],[-7.1,6.7],[-5.9,6.1],
        [-3.4,5.4],[.7,4],[6.3,2.2],[12.2,.9],[18.7,-.5],[24,-1],
        [30.2,-1.1],[36.5,-1.5],[32.3,-2.3],[27,-2.4],[20,-1.9],
        [13.7,-.8],[7.8,.7],[4.3,1.1],[1.6,.3]]
    ]);

  // Controls 13–15. Camelot's mapped boulder field lies to the
  // northwest. AS17-133-20341 shows Cernan picking his way back.
  station(5,'Camelot crater',[-1291.7,-176.1],photo(20341,'Cernan returning'),
    'The two cameras and the mapped boulders locate the work areas. The route among the blocks and back to the rover is estimated.',[
      [[-1.4,.5],[-5.1,2.4],[-9.3,4.3],[-12.6,3.8],[-16.3,5.8],
        [-20.8,6.7],[-23.9,9.4],[-27.5,10.3],[-29.8,12.2],[-33,12.5],
        [-34.1,11.5],[-35.3,10.4],[-31.6,9.8],[-28.7,11.6],[-26.8,14],
        [-24.6,13.3],[-22.6,10.6],[-17.4,9.4],[-14.5,7.2],[-9.1,6.1],
        [-6.2,4.8],[-2.1,3.4],[-.3,1.4]],
      [[1.1,-1],[4.5,-3.3],[8.5,-4.6],[6.4,-2.7],[3,-1.7],[1.6,-.1]]
    ]);

  // Controls 16–18. Leave space for the five mapped fragments.
  // Jack's first pan was in the crater west of the split boulder.
  // Gene's AS17-140-21496/21497 show Jack returning with the gnomon.
  station(6,'Split Boulder',[790.8,3011.2],photo(21496,'Schmitt returning'),
    'The panoramas and mapped rock fragments constrain the walks around the split boulder. Routes between samples and the rover are approximate.',[
      [[.3,1.4],[2.6,5.3],[4.9,10.3],[6.2,14.3],[9.3,16.1],
        [6.2,15.5],[2,14.8],[-2.2,13.9],[-4.5,11.5],[-4.7,9.8],
        [-3,7.9],[-1.1,5.1],[-.8,1.1]],
      [[1.4,.7],[4.7,2.7],[6.8,5.6],[9.4,5.2],[13.3,6.4],
        [16.5,8.2],[19.7,9.2],[21,12.3],[20.6,16.7],[17.9,20.2],
        [15.5,26.5],[13.1,23.4],[12.6,18.1],[10.5,15.8],[6.2,14.7],
        [4.5,12.1],[3.4,7.6],[2.6,4],[1.7,1.6]],
      [[1.3,-.9],[4.3,-1.4],[7.1,-1.3],[8.2,-2.4],[6.5,-3.7],
        [3.7,-4.5],[1,-3.6],[.1,-1.6]]
    ]);

  // Controls 19–21. USGS Professional Paper 1080 fig. 178.
  station(7,'North Massif',[1287.6,3061.6],photo(21646,'South panorama'),
    'The south panorama overlooks the fragment samples. The north panorama and the large boulder anchor the other walks. Connections are estimated.',[
      [[-1.1,-.8],[-4.3,-3.7],[-6.5,-5.2],[-8.5,-8],[-7.6,-9.3],
        [-6.3,-9.1],[-5.1,-7.2],[-4.6,-5.4],[-2,-2.8],[-.1,-1.3]],
      [[-1.7,.1],[-6.5,-1.4],[-12,-2.9],[-15.4,-3.5],[-16.7,-5.2],
        [-17.5,-6.6],[-15.6,-6.9],[-12.9,-6],[-9.7,-4.7],[-5.9,-2.7],[-1.6,-.5]],
      [[-.7,1.2],[-3.3,4],[-6,8],[-4.4,7.6],[-1.4,4.4],[.5,1.2]]
    ]);

  // Controls 22–24. The uphill rock (78220) is ~53 m ENE in the
  // Preliminary Science Report fig. 6-120. Sample 78135 is north,
  // the rake area northwest and the trench southeast of the rover.
  station(8,'Sculptured Hills',[3025.1,2599],photo(22375,'Uphill panorama'),
    'The upper boulder and two panoramas set the scale of the climb. The approaches to the boulder, rake area and trench are estimated.',[
      [[1.3,-.2],[6.7,1.2],[13.6,4.1],[21.8,6.4],[29.3,9.8],
        [36.4,12.4],[42.3,15.4],[48.9,19.1],[52,19.4],[51.3,21],
        [49.7,21.8],[47.5,20],[43.1,18.3],[36,14.5],[28.4,12.6],
        [21.6,9.4],[15.2,7.6],[9.6,4.3],[4,2.1],[1.4,1.4]],
      [[-.9,1.2],[-.8,5.8],[-1.6,10.9],[-.4,11.9],[-2.4,13.4],
        [-6.5,15.1],[-9.7,17.4],[-10.4,19.4],[-11.3,21.3],
        [-12.3,18.9],[-9.3,16.1],[-6.4,12.7],[-4.4,8.7],[-2.7,4.2],[-1.6,.1]],
      [[.1,-1.5],[2.1,-5.8],[4.9,-9.3],[8.8,-14.1],[11,-16.5],
        [10.2,-14.3],[8.3,-10.7],[6.2,-8.2],[3.3,-4],[1.7,-1.7]]
    ]);

  // Controls 25–28 and 46. The western and northern camera sites
  // are separate viewpoints on the same rim. AS17-142-21811–21813
  // show Cernan there. Frame 21838 includes EP-5 near the rover.
  station(9,'Van Serg crater',[1746.8,1228.2],photo(21838,'Seismic package 5'),
    'Two rim panoramas, the panorama near the rover and seismic package 5 anchor the walks. Sample approaches and return paths are estimated.',[
      [[-1.1,1.1],[-6.8,5.9],[-13.9,12.2],[-21.5,17.8],[-27,22.1],
        [-32,25.4],[-36,27.5],[-34.9,29.4],[-33.6,30.7],[-31,29.1],
        [-27.2,25.5],[-22.6,20.6],[-16.8,16.1],[-10.1,9.3],[-5.1,5.4],[-.6,1.7]],
      [[-32,25.4],[-29.9,31.6],[-27.4,35.9],[-24.3,39.7],[-21,44.1],
        [-18.5,49],[-17.1,46.8],[-16.2,41.3],[-14.6,35.1],[-12.7,29],
        [-10.5,22.2],[-7.4,15.9],[-3.7,10.4],[-1.4,6.4],[.6,1.5]],
      [[.6,1.6],[1.1,4.7],[2.5,5.3],[2.7,4.6],[1.9,1.3],
        [4.2,.1],[6,-.4],[6.7,-2.2],[5.5,-7.5],[4,-6.8],[1.8,-4.2],[.2,-1.5]]
    ]);

  const sepVisit={name:'SEP · Antenna deployment',eva:1,p:s(0,0),
    landmarks:[['Sample 70035',[41.3,20.2]]],
    note:'Cernan and Schmitt laid out four antenna wires along the rover marks. Schmitt returned on foot via the boulder where he collected 70035. The antenna tips and return path are approximate.',
    refs:[journal('Antenna deployment and sample','trvlm1'),['Lunar Sample Compendium · 70035','https://www.lpi.usra.edu/lunar/samples/atlas/compendium/70035.pdf'],study],
    paths:[
      // Both astronauts unreeled the SEP antenna wires using the tyre marks.
      // 122:58–123:04. Cernan took east and north, Schmitt west and south.
      [s(1,.3),s(8,.6),s(19,.8),s(28,.7),s(35,.5),s(35.3,-.7),
        s(33,-1.1),s(24,-.6),s(13,-.8),s(4,-1.3),s(1.1,-.9)],
      [s(-.8,.5),s(-12,.4),s(-24,.9),s(-35,.7),s(-35.3,-.5),
        s(-33.6,-1.1),s(-24.1,-.9),s(-13.7,-.5),s(-1,-.8)],
      [s(.7,.6),s(.8,12.8),s(.6,25.5),s(.5,35),s(-.6,35.4),s(-1.2,34),
        s(-.9,25),s(-2,18),s(-1.3,15),s(-.8,6),s(-.7,.8)],
      [s(-.6,-.8),s(-.7,-8.7),s(-.6,-23),s(-.9,-35),s(.3,-35.2),
        s(1.2,-34),s(.8,-25),s(1.1,-12.7),s(.8,-.8)],
      // Schmitt returned on foot and collected a sample northeast of the LM.
      [s(-1.2,1.1),s(-7.3,3.2),s(-14,3.6),s(-31,2.8),[80,28],[64,25.2],
        [45,21.5],[41.3,20.2],[40.7,19.4],[34,18.4],[25.1,16.5],
        [18.5,11.3],[8.7,8.9],[1.4,7.5],[-2.2,6.3],mesa]
    ]};
  const gravityVisit={name:'ALSEP · Gravimeter check',eva:2,p:a(-11.7,-13),
    landmarks:[['Gravimeter',a(-8.3,3.8)]],
    note:'Cernan dropped Schmitt near the experiments. Schmitt checked the gravimeter and walked back past a glass-lined crater. The drop-off, crater position and connecting paths are estimates.',
    refs:[journal('Gravimeter check and return','clsout2'),study],
    paths:[
      // EVA 2, 147:05–20. Approximate drop-off southwest of ALSEP.
      // Control 53 is the surface gravimeter. AS17-145-22185–22191
      // show the glass-lined crater (70019), about 100 m west of the
      // LM per PP 1080. Its northing in the swale is uncertain.
      [a(-11.7,-13),a(-10.6,-7.4),a(-7.4,-2.6),a(-3.8,-1.8),a(-2.2,.4),
        a(-5.1,2.1),a(-8.3,3.8),a(-9,4.8),a(-7,5.2),a(-3.9,4.1),
        a(-1.1,3),a(3.3,4.3),a(9.5,2.1),a(16.4,-.4),[-159,32.4],
        [-140,27.1],[-123,24.2],[-105,20],[-100,18.4],[-98.9,17.3],
        [-97.5,17.7],[-91.1,17.5],[-77,15.6],[-62,12.5],[-46,11.6],
        [-32,9.6],[-21,8.3],[-14.7,6.6],[-10.6,4.3]]
    ]};
  // EVA 3 return. Haase control 43 relative to control 30 puts EP-2
  // at (185.5,17.8). AS17-143-21924 looks past the package to the LM,
  // with the rover on the right. Schmitt remounted at 169:13:41.
  const endRef=['Apollo 17 · Return from Van Serg, 169:10–169:16','https://www.apollojournals.org/alsj/a17/a17.trvlm3.html'];
  const frameRef=n=>['NASA · AS17-143-'+n,'https://www.apollojournals.org/alsj/a17/AS17-143-'+n+'.jpg'];
  const finalStops=[
    {name:'EP-2 · Seismic experiment',eva:3,p:[185.5,17.8],
      landmarks:[['EP-2',[185.5,17.8]]],
      note:'Schmitt walked behind the rover to place EP-2. The position comes from the Haase survey. His approach and camera position are estimated from frame 21924.',
      refs:[frameRef(21924),endRef],paths:[
        [[181.5,25],[183.4,24.9],[184.2,23.4],[184,21.7],[185.1,18.1],
          [186.2,17.6],[189.3,18.2],[187.6,19.8],[184.7,22.4],[183.8,24.7],[181.5,25]]
      ]},
    // NASA PDS Apollo17_vec / 0, object 4, approximate. Frames 21925/6
    // look west. 169:15:05–169:16:22, pickup, rear bag and walk to LM.
    {name:'Basalt 70215 · Return to Challenger',eva:3,p:[65.5,7.1],
      landmarks:[['Sample 70215',[65.5,7.1]]],
      note:'Schmitt got off again to collect basalt 70215, put it in the rear bag and walked back to Challenger. The sample location and walk back are approximate.',
      refs:[frameRef(21925),frameRef(21926),endRef],paths:[
        [[65.4,7.6],[65.5,7.1],[66.8,7.5],[68,6.6],[67.9,5.7],[66,6.6],
          [62.3,7.7],[51,8.1],[39.9,9.7],[27,9.6],[13.2,11.8],[4.2,12.7],[-4.7,10.5],[-9.9,6.6]]
      ]},
    // TV and the close-out transcript, 169:24:36. The crew passed the
    // ladder, rounded the south side and worked just inside the east pad.
    {name:'Challenger · Soil sample',eva:3,p:[3.3,-1.5],
      note:'Cernan and Schmitt went around the south side of the lander to sample soil at the east footpad. Frames 21927 and 21928 show the work area. The two approaches are inferred.',
      refs:[frameRef(21927),frameRef(21928),['Apollo 17 · EVA 3 close-out','https://www.apollojournals.org/alsj/a17/a17.clsout3.html']],paths:[
        [[-10,5],[-7.3,3.8],[-5.9,.2],[-5.1,-3.4],[-2.6,-5.4],[.1,-5.9],[3.2,-4.4],[3.3,-2.8],[3.3,-1.5]],
        [[-10,6.5],[-8,4.6],[-6.7,.4],[-6,-2.4],[-4.4,-4.1],[-1.7,-6.4],[.6,-6.8],[3.9,-5.2],[4.6,-3.4],[4.5,-2]]
      ]}
  ];
  stops.push(sepVisit,gravityVisit,...finalStops);
  stops.sort((a,b)=>a.eva-b.eva);

  registerTrails({
    mission:17,kind:'boots',stops,
    refs:[
      ['Haase et al. · LM, ALSEP and station maps and controls',atlas],study,pds,
      ['NASA PDS · Flag, geophones and neutron probe','https://an.rsl.wustl.edu/apollo/map/apMap.aspx?m=17'],
      ['USGS · Traverse geology, station plans and sample locations','https://www.lpi.usra.edu/lunar/documents/WolfeEtAl_Apollo17LandingSiteGeology_USGSProfPaper1080.pdf'],
      journal('First walk toward Poppie','1ststep'),
      journal('Footprints in the first panorama','lrvdep'),
      journal('Second outing to the SEP transmitter','outcam'),
      journal('Gravimeter and walk home from ALSEP','clsout2'),
      journal('Third outing to the SEP transmitter','trvsta6'),
      ['Apollo 17 · Flag and ALSEP offload','https://www.apollojournals.org/alsj/a17/a17.alsepoff.html'],
      ['Apollo 17 · Geophones and deep core','https://www.apollojournals.org/alsj/a17/a17.deepcore.html'],
      ['Apollo 17 · Return from the ALSEP site','https://www.apollojournals.org/alsj/a17/a17.trvsta1.html'],
      ['Apollo 17 · SEP antenna deployment','https://www.apollojournals.org/alsj/a17/a17.trvlm1.html'],
      ['Apollo 17 · Final walks back to Challenger','https://www.apollojournals.org/alsj/a17/a17.clsout3.html']
    ],
    note:'Walks at Challenger, the experiments and geology stations, including the gravimeter stop at 2A. Maps, panoramas and crew accounts locate the work areas. The connecting paths and prints are estimates.',
    paths:[
      // Ladder, equipment bay, rover loading area and flag (controls 30, 35).
      [ladder,[-5.5,.9],mesa,[-5,4.2],[-6.2,5.2],[-8.8,5.9],[-10,5.5],
        [-11.4,4.4],[-11.6,2.6],[-10.5,1.7],[-8.5,1.9],[-6.4,2.7],mesa],
      [mesa,[-5.8,6.2],[-5.5,9],[-4.7,12.4],[-4.8,15.7],flag,
        [-6.3,18.6],[-7,17.6],[-7.6,13.8],[-7.2,10.2],[-8.4,7.3],[-9.6,6]],
      [ladder,[-6,.5],[-6.6,3.3],[-5.1,6.2],[-4,9],[-3.6,12.6],
        [-3.7,16.7],[-4.8,18.7],[-5.9,19.2],[-7.7,17.8],[-9.3,14.7],
        [-10.7,11.4],[-10.1,9.2],[-7.2,6.7],mesa],
      // Traverse gravimeter area south of the LM and equipment offload.
      [ladder,[-6.3,-.6],[-6,-2.9],[-4.7,-4.7],[-2.8,-6],[-.2,-6.9],
        [1.1,-7.1],[2.8,-6.9],[3.5,-5.9],[3.2,-4.4],[2.1,-3.5],
        [.7,-5.3],[-1.4,-5.6],[-3.9,-4.7],[-5.6,-3.3],ladder],
      // Schmitt went west carrying the packages. The window panoramas
      // place this path south of his return. The route splits near the LM.
      [[-4.7,-4.7],[-10,-5.2],[-21,-4.1],[-34,-1.4],[-46,1.8],[-60,3.2],
        [-79,8.7],[-97,11.1],[-116,15.4],[-135,20.2],[-153,22.6],[-173,28.3],
        a(11,-6.2),a(5.2,-4.5),a(2,-2.2),a(.9,-.7)],
      // ALSEP working area, heat flow, generator and instrument cluster.
      // Controls 32, 34 and 50–55. Keep clear of the central station.
      [a(.9,-.7),a(1.4,1.7),a(2.4,2.3),a(3,1.6),a(5.1,.5),a(6.4,-5.3),
        a(7.7,-3.5),a(10.3,1.6),a(12.5,5.2),a(11.1,6.1),a(6,7.2),
        a(1.3,9.5),a(-2.3,10),a(-8.1,11.6),a(-8,8.3),a(-8.3,3.8),
        a(-6,3.1),a(-2.5,2.8),a(-.8,1.7),a(-1.2,-.9),a(-.1,-5.7),module],
      // Schmitt deployed 3, 1, 2, 4 in that order (120:22–120:35).
      // Controls 37–41, with the return via Geophone Rock and panorama 33.
      [module,a(1.1,-13.4),a(2.8,-22.7),a(3.7,-30.7),geo3,a(5.7,-38),
        a(6.5,-37.2),a(5.3,-29.3),a(4.6,-24.6),a(2.4,-15.7),a(1.5,-10.1)],
      [module,a(6,-8.9),a(18.3,-7.1),a(34.1,-4.6),a(46.4,-3.1),geo1,
        a(50.7,-1.3),a(48.2,-.8),a(34.4,-2.9),a(26.3,-4.5),a(19,-7.7),
        a(10.7,-9.9),a(1.9,-10.5)],
      [module,a(-7,-11.2),a(-22,-13.9),a(-38,-16.8),geo2,a(-48.9,-17.8),
        a(-46.6,-16.8),a(-35.3,-14.5),a(-22.1,-12.7),a(-9.2,-10.7),a(-.5,-9)],
      [module,a(3.2,-20.8),a(6.8,-37.4),a(10,-54.8),a(13.1,-70.2),
        a(16.4,-85.1),geo4,a(18.9,-93.2),a(19.8,-91.8),a(18.2,-84),
        a(15.3,-77.6),a(10.6,-71.1),a(5.7,-61.2),a(1.5,-53),a(-.4,-49.2),
        a(2.1,-46.3),a(6.4,-42.5),geo3,a(3.2,-34.1),a(1.2,-23.7),module],
      [module,a(-1.8,-5.7),a(-3,1.9),a(-.4,5.9),a(1.3,9.5),
        a(5.8,14.6),a(10.7,14.1),a(12.1,7.3),a(10,1.2),a(9,-4.9)],
      [a(9,-4.9),[-167,30.6],[-152,28.4],[-137,25.6],[-119,22.3],
        [-98,18.2],[-82,16.7],[-67,14.2],[-51,11.6],[-30,9.4],[-19,6.3],
        [-12.2,4.7],[-8,3.7],mesa],
      // Final ALSEP visit and return from the neutron probe (NASA PDS).
      [mesa,[-11,6.2],[-24,11.3],[-46,15.4],[-62,20.3],[-83,23.5],
        [-103,29.6],[-122,33.1],[-141,38.7],[-164,40.2],a(15,6.3),a(12.5,5.2),
        a(7.8,9.9),a(7,15.2),a(7.7,26.1),a(9.5,37.1),a(10.5,37.6),a(11.2,36.3),
        a(11,32.1),a(11.8,22.2),a(14,13.8),a(16.1,5.9),[-167,39.4],
        [-150,35],[-129,30.3],[-110,26],[-87,20.7],[-64,16.1],[-42,13.4],
        [-22,12.5],[-15.3,11.2],[-9,7.5],mesa],
      // Cernan at the final parking place, EP-3 by the west reel,
      // transmitter shutdown and photographs, then back to the ladder.
      [r(-.6,-1.5),r(-1.9,-1.7),r(-2.6,-.7),r(-2,1.3),r(-.9,2),
        r(1.5,1.8),r(2.5,.2),r(2.1,-1.8),r(.8,-2.2),r(-1.7,-2.7),
        r(-4.5,-.4),[120,-33],[112,-19],[107,-7],[99,9.5],s(-36.8,-5),
        s(-35.3,-.5),s(-35,1.2),s(-26,2.1),s(-14.8,1.9),s(-4,1.3),s(-.9,.5),
        s(-2,-1.2),s(-12,-2.3),s(-22,-3.5),s(-34,-2.6),s(-38,-1.9),
        [80,22.3],[65,18.1],[49,14.7],[36.4,12.3],[26,9.7],[13.7,9.4],
        [6.8,8.5],[1.2,6.6],[-2,5.7],mesa,[-6.1,2.6],[-6.4,1],ladder],
      // EVA 1, 117:14–17. AS17-147-22511–22514 show Cernan's eastbound
      // prints toward the small crater and his turn southwest. The LM
      // orthomap sets the north rim of Poppie about 60 m south. The
      // precise turnaround and path back to Schmitt are unknown.
      [ladder,[-5.4,-2.3],[-4.1,-4.7],[-1,-6.1],[2.6,-6.4],[7.3,-5.8],
        [14.3,-4],[21,-2.9],[25.1,-2.4],[23.9,-5.6],[20.1,-10.2],
        [16,-17.9],[11.3,-26.1],[6.5,-35],[.4,-45.3],[-3.7,-54.7],[-5.5,-59.3],
        [-7.1,-57.4],[-7.4,-52],[-6.9,-41],[-7.3,-30.5],[-6.1,-20],
        [-6.8,-12.4],[-6.2,-7.7],[-6,-4.8],[-6.3,-1.9],ladder],
      // EVA 1, 120:58–121:20. Schmitt helped extract the deep core,
      // then reported sampling Geophone Rock (bag 10E). His earlier
      // photographic visit after deploying geophone 4 is above.
      // Approximate approaches to PDS samples 70135, 70160 and 70180,
      // the latter beside the core hole (AS17-136-20720).
      [a(1.3,9.5),a(4.9,13.1),a(6.2,21.4),a(8.8,32.7),a(9.5,36),
        a(8.3,37.6),a(9,38.5),a(10.6,37.9),a(11.1,33.1),a(10.6,23.6),
        a(11.7,14.9),a(13.8,8.4),a(12.1,1.9),a(9,-4.9)],
      [a(9,-4.9),a(7,-10.4),a(5.6,-19.7),a(3.4,-28.8),a(1.1,-39),
        a(-1.8,-46.8),a(-1.9,-48.2),a(-.8,-47.5),a(2.4,-41.6),
        a(6,-30.5),a(7.5,-19.6),a(9,-10),a(10.2,-6.7)],
      [a(10.2,-6.7),a(12.6,-9.5),a(16.7,-12.9),a(18,-12.2),
        a(17.7,-9.8),a(16.4,-3.7),a(15.5,8.2),a(14.8,18.8),
        a(12.9,29.7),a(10.8,39.6),a(9.8,38.7),a(8.7,36.8),
        a(9.5,30.6),a(11.6,20.1),a(13.5,9.4),a(11.9,1.9),a(9,-4.9)],
      // EVA 3, 169:54–170:14. Local branch of the last ALSEP visit.
      // Gravimeter, both heat-flow holes and mass spectrometer, then
      // LEAM and gravimeter photos before the neutron probe. The camera
      // positions in AS17-134-20489–20503 are estimated from the targets.
      [a(12.5,5.2),a(8.5,4.3),a(5.7,3.5),a(1,3),a(-4.2,3.7),
        a(-7.5,3.8),a(-8.6,5.4),a(-7.7,9),a(-5.9,10.2),a(-2.6,12.2),
        a(2.1,11.2),a(5.7,10.9),a(8.3,9.4),a(10,6.6),a(13.2,7.5),
        a(14.1,4.6),a(11.3,-.2),a(8,-3.5),a(6,-2),a(3.2,-1.4),
        a(.2,-2.4),a(-4,-1.6),a(-8,-.6),a(-11.2,3.9),a(-10.1,8.7),
        a(-6,13.9),a(-1.2,15.8),a(3.8,16.1),a(7,15.2)],
      // Schmitt's 4, 8 and 12 o'clock panoramas, one on each EVA.
      // PDS layer 0, panoramas 5, 7 and 6. AS17-147-22492–22521,
      // AS17-137-20866–20893 and AS17-140-21359–21380.
      [mesa,[-3.8,5.7],[.4,8.3],[3.8,11.6],[6.3,14.8],[4.1,13.4],
        [.3,10.2],[-3.4,8],[-7.9,6.6],[-10,5.5]],
      [[-10,5.5],[-8.1,1.6],[-6.9,-2.4],[-4.3,-6.3],[.5,-9.9],
        [4.5,-14.1],[2.9,-13.8],[-.8,-11.6],[-6.5,-7.4],[-9.1,-3.3],
        [-10,.1],[-11,3.8]],
      [mesa,[-6.2,3.7],[-8.7,2.8],[-11.2,3.2],[-10.4,4.5],[-9.2,5.6]],
      // Schmitt carried the SEP transmitter east on EVA 1 (121:38:53).
      // His return is above. The two later outbound visits end at
      // the vehicle, with no walking link along the ensuing drives.
      [ladder,[-5.5,3.8],[-3,6.4],[3.6,8.2],[13.2,10.4],[27,11.5],
        [42,14.5],[57.8,15.7],[74,19.8],[87,21.1],s(-25,-4.3),
        s(-11,-2.6),s(-3.8,-1.1),s(-.7,-.8),s(.8,-.9),s(4.3,.4),s(6,1.2)],
      // EVA 2, 141:19–28. Sample areas 2 m south and about 10 m
      // southeast of the antenna per USGS PP 1080, 70255 and 70275.
      [[-9.2,5.6],[-4.7,7.9],[2.6,9.9],[16.8,13.5],[33,16.3],
        [49.5,19.2],[70.6,22.4],[86.5,26.2],s(-25,2.9),s(-10,1.8),
        s(-1.4,1.2),s(-1.1,-.8),s(.1,-2),s(3.5,-3.7),s(8.8,-5.3),
        s(9,-4),s(5.2,-2.6),s(.9,-1.5),s(-3.9,-2.4),s(-8.2,-2.9)],
      // EVA 3, 164:12–18. Bag 45Y was collected near the transmitter.
      // Its exact location is unknown. The LRV left on the north arm.
      [[-9.7,5.1],[-5.4,7.4],[1.5,9.1],[12,10.2],[25.5,13.4],
        [40.8,17.6],[56.4,19],[71.2,20.8],[86,23.3],s(-30,-1.8),
        s(-19,-1.3),s(-7.1,-1.8),s(-1,-1.2),s(.7,-.8),s(2.4,1),
        s(1.8,3.9),s(-.4,6),s(-2,7.4)],
      ...stops.flatMap(stop=>stop.paths)
    ]
  });
})();
