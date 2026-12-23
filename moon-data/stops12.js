// Apollo 12. Gonzales et al., LPSC 2020 #1578 and the 2025 LROC release.
// Use the same origin and projection as walks.js. Invert the source .PRJ
// on a 1,737,400 m sphere and project east and north from EQUIPMENT's
// LM descent stage. Rounding to 0.1 m preserves registration with the
// paths. The authors estimate up to 2.5 m error in astronaut positions.
//
// Use the released STATIONS names and codes. The 2020 figure uses an
// earlier numbering system. Split out work between the named stations.
// HBLADS and ALSCC mark the camera position. A group of exposures
// uses a representative frame position. Sample IDs come from SAMPLES.IDList.
// Times bracket the work in ground elapsed time, including simultaneous
// visits to different places by Conrad and Bean and short approaches.
(()=>{
  const archive=['LROC · Apollo 12 maps and timed transcripts','https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_APOLLO_12'];
  const study=['Gonzales et al. · Mapping the two walks','https://www.hou.usra.edu/meetings/lpsc2020/pdf/1578.pdf'];
  const journal='https://apollojournals.org/alsj/a12/';
  // Journal anchors and GET bounds differ slightly because the latter
  // come from the LROC timeline. Link straight to the selected exchange.
  const chapter=(name,id)=>anchor=>[name,journal+'a12.'+id+'.html#'+anchor];
  const ladder=chapter('First steps and contingency sample','eva1prelim');
  const tv=chapter('TV camera, flag and solar wind foil','tvtrbls');
  const unload=chapter('Unloading the experiments','alsepoff');
  const array=chapter('Setting up ALSEP','alsepdep');
  const crescent=chapter('Middle Crescent and the return to Intrepid','clsout1');
  const outward=chapter('Second moonwalk and Head Crater approach','trvhead');
  const head=chapter('Sampling at Head and Bench','head_bench');
  const sharp=chapter('The walk to Sharp Crater','sharp');
  const halo=chapter('Halo Crater and the double core','halo');
  const surveyor=chapter('Surveyor Crater and Surveyor 3','surveyor');
  const home=chapter('Block Crater and the return to Intrepid','clsout2');
  const stops=[];
  function add(eva,name,p,time,source,note,landmarks){
    const refs=[source];
    // Keep frame numbers short on the map. Link each group to its
    // opening image in the Journal with the complete magazine ID.
    const markers=landmarks.map(([label,point])=>{
      const frame=label.match(/AS12-\d{2}-(\d{4})/);
      if(frame)refs.push([label,journal+'images12.html#'+frame[1]]);
      return [label.replace(/AS12-\d{2}-/,''),point];
    });
    stops.push({name,eva,p,time,note,landmarks:markers,refs:[...refs,archive,study]});
  }

  // EVA 1 · The ladder, contingency sampling, cameras and deployment.
  // Bean took 6715–18 from inside the cabin. The first walking marker
  // identifies Conrad's first step on the ground.
  add(1,'Intrepid · First steps',[-4.2,4.1],['115:21:20','115:53:54'],ladder('1152222'),
    'From the cabin, Bean photographed Conrad on the ladder. Conrad collected a contingency sample, then photographed Bean climbing down. The fragments share one mapped area.',[
      ['First step',[-4.2,4.1]],
      ['Equipment table',[-3.4,1.8]],
      ['Sample 12070–12077',[-6.7,9.9]],
      ['Sample photos · AS12-46-6719–6723',[-6.4,7.3]],
      ['Bean on ladder · AS12-46-6724–6729',[-6.7,7]]
    ]);
  add(1,'Antenna, TV and flag',[-5.1,15.9],['115:53:43','116:21:30'],tv('1162022'),
    'Conrad set up the radio antenna while Bean moved the TV camera. These are reconstructed setup positions, including the antenna before liftoff.',[
      ['S-band antenna',[-.1,9]],
      ['TV · West',[-11.4,-1.1]],
      ['TV · Northeast',[8.6,18.2]],
      ['Flag',[-5.1,15.9]],
      ['Conrad at flag · AS12-47-6896–6897',[6.7,16.1]]
    ]);
  add(1,'Solar wind collector',[-12.1,37.9],['116:09:23','116:24:00'],tv('1161230'),
    'Bean tried two spots before leaving the foil farther north. The first two marks locate him during setup. The third marks the deployed foil.',[
      ['First attempt',[-6.6,20.5]],['Second attempt',[-10,28.4]],
      ['Foil',[-12.1,37.9]],['AS12-47-6898',[-10.5,35.2]],['AS12-47-6899',[-14,47.3]]
    ]);
  add(1,'Intrepid · Three panoramas',[-16.2,4.9],['116:21:30','116:30:00'],tv('1162229'),
    'Conrad photographed the horizon from three sides of Intrepid while Bean inspected its footpads. Each panorama has one mapped camera position.',[
      ['West · AS12-46-6730–6745',[-16.2,4.9]],
      ['Northeast · AS12-46-6746–6763',[10.1,16.3]],
      ['Southeast · AS12-46-6764–6782',[7.1,-9]],
      ['Inspection · AS12-47-6900–6901',[-4,-5.2]],
      ['Ladder pad · AS12-47-6902–6903',[-4.9,4.9]],
      ['North pad · AS12-47-6904–6906',[3.5,6.2]],
      ['Aft pad · AS12-47-6908–6909',[6.1,-1.8]]
    ]);
  add(1,'Intrepid · Unloading ALSEP',[2.4,-2.3],['116:30:00','116:53:50'],unload('1165059'),
    'The crew unloaded the science packages and fitted the carrying bar. The markers show where each astronaut stood for photographs of the work.',[
      ['Conrad unloading · AS12-47-6912–6914',[2.4,-2.3]],
      ['Bean at the bay · AS12-46-6783–6785',[5.1,-4.7]],
      ['Power unit · AS12-46-6787–6788',[-.7,-8.8]],
      ['Carrying bar · AS12-46-6791–6792',[-2.2,-10.7]]
    ]);
  add(1,'Choosing the ALSEP site',[-93.9,72.4],['116:53:50','117:02:10'],array('1165553'),
    'Conrad photographed the large mound on the way out and made a panorama near the experiment site. The two views of the mound locate the photographer.',[
      ['First view · AS12-46-6793',[-78.1,47.6]],
      ['Stereo pair · AS12-46-6794–6795',[-95.2,52]],
      ['Panorama · AS12-46-6796–6811',[-93.9,72.4]]
    ]);
  add(1,'ALSEP · Central station',[-90.9,90.4],['116:59:52','117:45:00'],array('1174345'),
    'Bean set up the seismometer near the central station. The mapped instrument centres can differ slightly from the hardware positions in the scene.',[
      ['Central station',[-90.9,90.4]],['Power generator',[-94.2,91.9]],
      ['Seismometer',[-88.4,89.3]],['Solar wind spectrometer',[-91.5,85.5]],
      ['Antenna · AS12-46-6817',[-92.7,97.3]]
    ]);
  add(1,'Outer instruments at ALSEP',[-107.4,80.2],['117:33:35','117:58:33'],array('1174050'),
    'Bean deployed the magnetometer southeast of the main array. The crew then worked on the ion detector and pressure gauge to the southwest. Photos constrain both sites.',[
      ['Magnetometer',[-83.3,75.8]],['AS12-47-6921',[-80.6,69.4]],
      ['Behind generator · AS12-46-6818',[-93.3,93.1]],
      ['Ion detector and gauge',[-107.4,80.2]],['AS12-46-6819',[-112.8,79.8]],
      ['AS12-46-6820–6821',[-106.3,73.9]]
    ]);
  add(1,'North Mound',[-102.6,127.5],['117:59:54','118:03:20'],array('1180046'),
    'Conrad photographed the smaller mound and a rock at its base, then turned back toward the experiments. The mound marker represents the station area.',[
      ['Mound · AS12-46-6822–6823',[-97,123.9]],
      ['Rock · AS12-46-6824–6825',[-101.3,126.3]],
      ['View back · AS12-46-6826',[-95.8,112.4]]
    ]);
  add(1,'First rock at ALSEP',[-85.9,91.9],['118:01:51','118:06:37'],array('1180401'),
    'Bean noticed a rock beside the seismometer. LROC associates it with sample 12017. The remaining marks group his photographs of the deployed array.',[
      ['Sample 12017',[-85.9,91.9]],['AS12-47-6925–6927',[-91.3,91.9]],
      ['AS12-47-6928–6931',[-93.4,94.1]]
    ]);
  add(1,'South Mound',[-105.1,47.6],['118:05:40','118:11:30'],crescent('1180636'),
    'The crew worked around the larger mound. Two sample groups are mapped here, one south of the mound and one on its north side.',[
      ['Approach · AS12-46-6827–6830',[-105.9,57.8]],
      ['Sample 12021',[-111.2,35.8]],['Close views · AS12-46-6831–6832',[-104.3,45.4]],
      ['Samples 12007, 12008, 12022',[-104.7,48.9]]
    ]);
  add(1,'Middle Crescent · Outbound rocks',[-139.9,121.9],['118:13:10','118:17:10'],crescent('1181446'),
    'The astronauts stopped several times northwest of ALSEP. The sample numbers follow LROC’s reconstruction from the photographs and conversation.',[
      ['12004 · AS12-47-6936–6937',[-130.2,103]],
      ['12013 and 12019',[-139.9,121.9]],
      ['AS12-46-6834',[-150.1,133.1]],['12010 and 12015',[-180.6,159.6]]
    ]);
  add(1,'Station MC · Middle Crescent',[-231.8,189.4],['118:17:25','118:21:30'],crescent('1181809'),
    'Two camera positions and two sample sites mark the far end of the first walk. The crater name identifies the visit to the rim.',[
      ['AS12-46-6836–6844',[-216.9,190.7]],['AS12-46-6845–6852',[-226.8,181.3]],
      ['Sample 12016',[-231.8,186.4]],['Sample 12006',[-232.2,192.1]]
    ]);
  add(1,'Return from Middle Crescent',[-62.1,57.6],['118:23:05','118:26:45'],crescent('1182507'),
    'The crew collected more rocks heading back past the array. The map places the rock they called the grinning one at the middle stop.',[
      ['12014 · Near ALSEP',[-103,97.6]],['AS12-47-6940',[-103.6,98.7]],
      ['12020 · Grinning rock',[-62.1,57.6]],
      ['12001 · Toward Intrepid',[-41,34.1]]
    ]);
  add(1,'Intrepid · Return panoramas',[5.4,12.5],['118:27:20','118:33:45'],crescent('1182821'),
    'Bean repeated the photographic survey around the lander. The three markers locate these later panoramas separately from Conrad’s earlier views.',[
      ['AS12-47-6941–6960',[-15,3.3]],['AS12-47-6961–6981',[12.6,-2.6]],
      ['AS12-47-6982–7006',[5.4,12.5]]
    ]);
  // The release README lists 12003 as unlocated despite a record at
  // the equipment table. Do not turn the packing area into a find site.
  add(1,'Intrepid · First core',[3,32.1],['118:33:45','119:02:31'],crescent('1183545'),
    'Bean drove a core tube north of Intrepid. Photos place the core within a few metres. The crew returned to the equipment table to pack up.',[
      ['Core 12026',[3,32.1]],['AS12-47-7007–7008',[1.6,30.3]],
      ['TV camera in shade',[-9.9,1.2]],['AS12-47-7009–7010',[-2.8,3.7]]
    ]);

  // EVA 2 · Conrad and Bean worked separately before meeting at Head.
  add(2,'Intrepid · Traverse gear',[-2,3.9],['131:38:58','132:01:15'],outward('1320036'),
    'The crew prepared the tool carrier and packed bolt cutters for Surveyor 3. The positions around the ladder come from the timed movement log.',[
      ['Tool carrier',[-.5,4.8]],['Bolt cutters',[-1.9,3.8]],
      ['AS12-48-7034',[-1.9,-3.6]],['AS12-48-7035',[-3.6,-1.2]]
    ]);
  add(2,'Ion detector check',[-101.5,75.3],['132:01:15','132:03:30'],outward('1320148'),
    'Conrad checked the ion detector on his way to Head and picked up a rock to roll into the crater. The log places him a few metres from the instrument.',[
      ['Conrad’s check',[-101.5,75.3]],
      ['Rock pickup',[-110.6,70.4]]
    ]);
  add(2,'Intrepid · Contrast chart',[7.1,23.8],['132:02:00','132:09:30'],outward('1320344'),
    'Bean photographed a contrast chart in sunlight and shadow, then checked the solar wind foil. The markers locate the camera during each sequence.',[
      ['Sunlit · AS12-48-7036–7037',[7.1,23.8]],['Shadow · AS12-48-7038–7040',[9.3,22.7]],
      ['Foil · AS12-48-7041–7042',[-9.5,37.7]]
    ]);
  add(2,'Station HD 1 · Head Crater',[-149.8,27.9],['132:04:20','132:18:50'],head('1321217'),
    'Conrad rolled rocks into Head and took a polarization series along the rim. The markers show where he stood. The paths of the rocks are unknown.',[
      ['First roll site',[-141.1,21.8]],['AS12-49-7172–7182',[-147.5,33.1]],
      ['AS12-49-7183–7188',[-150.5,33.5]],['Bean · AS12-48-7046–7047',[-147.2,32.8]],
      ['Later roll site',[-152.6,25.8]]
    ]);
  add(2,'On the way to Head · Small crater',[-86,27.9],['132:12:00','132:14:45'],head('1321236'),
    'Bean photographed a small crater before and after collecting sample 12030. The photos and collection point nearly coincide.',[
      ['Before · AS12-48-7043–7044',[-85.8,28.9]],['Sample 12030',[-86,27.9]],
      ['After · AS12-48-7045',[-85.6,28.9]],['Nearby white crater',[-93.7,30.3]]
    ]);
  add(2,'Head Crater · Trench',[-175.2,18.1],['132:19:10','132:27:30'],head('1322452'),
    'A short walk west of the first panorama brought the crew to three fresh craters. The rock and trench samples plot less than a metre apart.',[
      ['12031 · Rock',[-175.7,18.3]],['12033 and 12034 · Trench',[-175.2,18.1]],
      ['AS12-49-7193–7196',[-174.9,18]]
    ]);
  add(2,'Station HD 2 · Turned rock',[-192.7,19],['132:27:30','132:30:05'],head('1322920'),
    'Both astronauts photographed a rock they turned over. A proposed link to sample 12055 is uncertain, so the markers identify the photographs only.',[
      ['Conrad · AS12-49-7197–7198',[-191.2,19.6]],
      ['Bean · AS12-48-7053–7055',[-191,19.6]],['AS12-49-7199–7200',[-192.1,19]]
    ]);
  add(2,'Triple Craters viewpoint',[-212.3,1.9],['132:30:05','132:31:30'],head('1323120'),
    'Bean made three quick exposures of Triple Craters from this rise. The two markers show where the astronauts paused to look across the craters.',[
      ['Conrad’s viewpoint',[-209.2,3.5]],['Bean · AS12-48-7056–7058',[-212.3,1.9]]
    ]);
  add(2,'Station HD 3 · Head panorama',[-215,-52.5],['132:31:30','132:34:35'],head('1323206'),
    'Conrad’s panorama looks across Head toward Intrepid. Bean stepped on a rock here that the team later identified as sample 12052.',[
      ['Panorama · AS12-49-7201–7216',[-213.9,-54.6]],
      ['AS12-48-7059',[-215.8,-51]],['Sample 12052',[-216.4,-52]]
    ]);
  add(2,'On the way to Bench · Boulder',[-222.1,-84.9],['132:35:00','132:37:25'],head('1323534'),
    'They photographed soil banked against a boulder from opposite sides. The crew left that soil in place. The marks locate the cameras and scale reference.',[
      ['Bean · AS12-48-7060–7062',[-221.7,-83.1]],
      ['Gnomon',[-222.4,-84.7]],['Conrad · AS12-49-7221–7222',[-220.9,-87.1]]
    ]);
  add(2,'Station BN 1 · Bench Crater',[-242.1,-182.6],['132:37:40','132:46:25'],head('1323822'),
    'Two overlapping panoramas cover the northwest rim of Bench. The crew sampled the rocks Conrad had stumbled over and a second patch farther southwest.',[
      ['AS12-49-7223–7228',[-241.3,-182.8]],['AS12-49-7229–7233',[-245.4,-183.5]],
      ['12032 and 12053',[-240.1,-182]],['AS12-49-7236–7239',[-252.8,-190.7]],
      ['12035–12037 and 12048',[-252.3,-193.4]]
    ]);
  add(2,'Station BN 2 · Bench samples',[-261.5,-210.7],['132:46:25','132:50:10'],head('1324743'),
    'At the second Bench stop, Conrad took two stereo pairs. Samples from bags 9D and 10D share a mapped collection point.',[
      ['AS12-49-7240–7241',[-261.6,-210.5]],['AS12-49-7242–7243',[-262.3,-210.3]],
      ['12038–12040',[-262.3,-209.9]]
    ]);
  add(2,'Panorama on the way to Sharp',[-319.4,-253],['132:51:35','132:53:40'],sharp('1325322'),
    'Bean stopped to check the chart. Farther west Conrad took a panorama while approaching Sharp. The 19 frames share one camera position.',[
      ['Chart check',[-298.6,-253]],['AS12-49-7244–7262',[-319.4,-253]]
    ]);
  add(2,'Station SP · Sharp Crater',[-368.9,-244.1],['132:54:15','133:09:30'],sharp('1325733'),
    'Conrad photographed the rim, then dug a trench. The sealed soil sample, core and gas analysis sample are mapped to the same trench.',[
      ['AS12-49-7263–7269',[-367.4,-245]],['AS12-49-7270–7275',[-367.8,-245.9]],
      ['Trench · 12023, 12024 and 12027',[-369,-242.8]],['Bean · AS12-48-7065–7070',[-368.3,-242.2]]
    ]);
  add(2,'Toward Halo · Sample 12041',[-107.6,-216.6],['133:12:25','133:15:55'],halo('1331525'),
    'After passing Bench again, the astronauts paused to check the map. They took portraits of each other near the mapped sample site.',[
      ['Map check',[-113.2,-218.6]],['Sample 12041',[-107.6,-216.6]],
      ['AS12-49-7281',[-107.8,-215.7]],['AS12-48-7071',[-107.7,-217.6]]
    ]);
  add(2,'Toward Halo · Sample 12042',[-53.2,-172.8],['133:16:45','133:19:45'],halo('1331716'),
    'The crew photographed this stop near a small unnamed crater before turning south to look for Halo. Positions come from the reconstructed photo sequence.',[
      ['Conrad · AS12-49-7282–7284',[-55.2,-174.4]],
      ['Bean · AS12-48-7072–7076',[-54.8,-172.6]],['Sample 12042',[-53.2,-172.8]]
    ]);
  // SAMPLES lists two unreturned points at 133:39:12. Only the one
  // beside 7312 is on this walk. The other plots at Surveyor 3. Leave
  // that candidate in the full record index, outside the timed stop.
  add(2,'Station HO · Halo Crater',[-17.7,-239.9],['133:21:50','133:40:00'],halo('1332534'),
    'The crew passed Halo without recognizing it. They drove the double core south of the crater. Bag 13D never made it back to Earth.',[
      ['Double core · 12025 and 12028',[-15.4,-246.1]],
      ['Core photos · AS12-49-7285–7288',[-14.9,-245]],
      ['Panorama · AS12-49-7289–7311',[-15.2,-237]],['Bag 13D · AS12-49-7312',[-22.1,-243.9]]
    ]);
  add(2,'North from Halo · Two rocks',[-.4,-198],['133:40:20','133:49:00'],halo('1334113'),
    'Bean photographed two rocks on the way north. He steadied Conrad by a strap as Conrad reached for 12051. The markers group nearby exposures.',[
      ['12054 · AS12-49-7313–7315',[-5.3,-207.2]],['Intrepid · AS12-49-7316–7317',[-2.9,-193.8]],
      ['Sample 12051',[-.4,-198]],['After pickup · AS12-49-7320',[-.8,-197.2]]
    ]);
  add(2,'Surveyor Crater · South rim',[44.1,-193.1],['133:50:10','133:52:40'],surveyor('1335042'),
    'The LROC mapping places bag 14D here beside the two photos from magazine 48. Accounts differ about the bag’s exact location.',[
      ['AS12-48-7082',[44.7,-192.6]],['AS12-48-7083',[43.5,-192.4]],
      ['12043 and 12044',[44.1,-193.1]]
    ]);
  add(2,'Surveyor Crater · Descent',[134.7,-139.5],['133:53:10','134:04:54'],surveyor('1335425'),
    'Bean photographed Surveyor and Intrepid while the crew crossed the inner slope. Changes in their apparent alignment help place this sequence.',[
      ['AS12-48-7084–7087',[114.5,-147.6]],['AS12-48-7088–7090',[134.7,-139.5]],
      ['AS12-48-7091',[141.5,-130.3]],['AS12-48-7092',[145.3,-121.6]],['AS12-48-7093',[146.3,-111.1]],
      ['Surface lines · AS12-48-7094–7098',[128,-110.9]]
    ]);
  add(2,'Station SRV · Surveyor 3',[118.1,-104.7],['134:04:54','134:30:40'],surveyor('1340721'),
    'The crew inspected the scoop marks and footpads, then recovered hardware including the TV camera. The mapped station is about 1.6 m south of the model.',[
      ['Approach · AS12-48-7099–7100',[124.1,-108.5]],
      ['Scoop marks · AS12-48-7106–7109',[119.7,-104.3]],
      ['Footpad · AS12-48-7119–7120',[117.7,-105.3]],
      ['Bean beside Surveyor · AS12-48-7135–7136',[123.9,-104.7]],
      ['TV removal',[119.6,-102.4]],['Final view · AS12-48-7138',[120.6,-101.2]]
    ]);
  // The SAMPLES layer repeats five tote-bag IDs at three candidates
  // (two here and one near Block). All three carry the same 134:31:15
  // timestamp, although the Block area was visited later. The separate
  // fix for 12064 is supported by the crew log at 134:33:11.
  add(2,'Surveyor Crater · Climb out',[121.5,-92.1],['134:30:40','134:36:15'],surveyor('1343311'),
    'The brick-shaped rock is linked to 12064. Several other rocks shared a tote bag and could have come from here or from near Block Crater.',[
      ['First pickup',[119.7,-95.1]],['Second pickup',[121.5,-92.1]],
      ['12064 · Brick-shaped rock',[132.6,-88.3]],['AS12-48-7139',[129.7,-42.8]]
    ]);
  add(2,'Station BK · Block Crater',[121.9,-13.5],['134:36:15','134:43:15'],home('1343950'),
    'Bean photographed the interior from the rim before moving closer to the rocks. Bag 15D identifies the sample group. An additional loose rock is uncertain.',[
      ['AS12-48-7140–7143',[121,-15.1]],['AS12-48-7144–7147',[119.6,-13.8]],
      ['Close views · AS12-48-7148–7150',[121.1,-12.8]],['Samples 12045–12047',[121.1,-11.4]],
      ['Possible tote-bag rock',[123.4,-12.9]]
    ]);
  add(2,'Intrepid · Return from Block',[65.7,15.8],['134:43:20','134:49:45'],home('1344502'),
    'Bean stopped to photograph Conrad, who had already reached Intrepid. The stereo pair marks the estimated camera site on the way home.',[
      ['AS12-48-7151–7152',[65.7,15.8]],['Conrad at Intrepid',[1.3,4.2]]
    ]);
  add(2,'Solar wind foil · Retrieval',[-12.1,37.9],['134:49:43','134:58:10'],home('1345342'),
    'Bean returned to the foil and brought it back to Intrepid. The crew rolled it up together. The time window includes work at the lander.',[
      ['Bag at the footpad',[-3.5,4.5]],['Collector',[-12.1,37.9]],['Rolling the foil',[-1.4,4.9]]
    ]);
  add(2,'Intrepid · Stereo close-ups',[4.6,15],['135:02:15','135:06:35'],home('1350259'),
    'Bean made 15 pairs with the close-up camera, starting beside Intrepid and ending northwest of it. These markers group adjacent exposures.',[
      ['AS12-57-8441–8442',[7.6,3.4]],['AS12-57-8443–8445',[3.7,.4]],
      ['AS12-57-8446–8448',[7.1,8.2]],['AS12-57-8449',[4.6,15]],
      ['AS12-57-8450–8452',[.3,21.8]],['AS12-57-8453–8455',[-15.1,22.1]]
    ]);
  add(2,'Intrepid · Final stowage',[-3.3,4.4],['135:06:55','135:21:00'],home('1351105'),
    'Conrad prepared the Surveyor parts bag for transfer. Bean went up the ladder first. These close positions come from the reconstructed activity log.',[
      ['Surveyor parts bag',[-3.3,4.4]],['Bean at ladder',[-4.2,4]],['Transfer line',[-6.5,8]]
    ]);
  registerWalkStops(12,stops);
})();
