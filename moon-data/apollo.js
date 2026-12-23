// Reconstructed Apollo hardware, in metres. Model local forward is -Z.
// Positions are measurements. Foil folds, small fittings, alignment and
// surface condition are illustrative, based on the deployment-era hardware.
(()=>{
  const refs={
    lroc:['LROC · Wagner et al., hardware coordinates','https://lroc.im-ldi.com/data/support/downloads/2016_LROC_Coordinates_of_Human_Features.pdf'],
    sites:['NASA · Apollo landing site coordinates','https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html'],
    eagle:['NASA / ASU · Beneath Eagle, frame AS11-40-5864','https://tothemoon.im-ldi.com/data_a70/AS11/extra/AS11-40-5864.small.png'],
    photos:['NASA · Apollo 11 image library','https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/images11.html'],
    lm:['NASA · Lunar module description','https://www.nasa.gov/wp-content/uploads/static/apollo50th/pdf/A16_PressKit.pdf#page=150'],
    gear:['NASA · Touchdown dynamics and landing gear','https://www.lpi.usra.edu/lunar/documents/SP-2013-605.pdf#page=17'],
    ladder:['NASA · Lunar module ladder','https://www.nasa.gov/wp-content/uploads/2023/12/ochmo-tb-022-apollo-lunar-lander.pdf#page=6'],
    orientation:['Apollo Lunar Surface Journal · LM orientation','https://apollojournals.org/alsj/aot.htm'],
    mesa:['Apollo 11 · Equipment bay deployment','https://www.apollojournals.org/alsj/a11/a11.evaprep.html'],
    pose11:['Apollo 11 · Photogrammetry and solar panel measurements','https://apollojournals.org/alsj/a11/a11Photogrammetry.html'],
    pose12:['Apollo 12 · Conrad’s yaw report at 112:46:43','https://www.apollojournals.org/alsj/a12/a12.postland.html'],
    pose14:['Apollo 14 · LROC footpad alignment at 110:05:15','https://www.apollojournals.org/alsj/a14/a14.postland.html'],
    pose15:['NASA · Apollo 15 soil mechanics, ladder direction','https://www.nasa.gov/wp-content/uploads/static/history/alsj/WOTM/a15psr_Chapter7_SoilMechanics.pdf#page=13'],
    pose16:['Apollo 16 · Window panorama and landing azimuth','https://www.apollojournals.org/alsj/a16/images16.html'],
    pose17:['Apollo 17 · West footpad and ladder','https://www.apollojournals.org/alsj/a17/a17.clsout1.html'],
    rover:['NASA · Lunar Roving Vehicle','https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_lrv.html'],
    park15:['Apollo 15 · Scott’s parking maneuver','https://apollojournals.org/alsj/a15/a15.clsout3.html'],
    park16:['Apollo 16 · Final parking location','https://www.apollojournals.org/alsj/alsj-LRVFinalParking.html'],
    park17:['Apollo 17 · Final rover alignment','https://apollojournals.org/alsj/a17/a17.lrvload.html'],
    catalog:['NASA · Apollo experiment operations','https://www.lpi.usra.edu/lunar/missions/apollo/Sullivan_NASA-RP-1994-1317_ApolloExperimentOperations.pdf'],
    psep:['Smithsonian · Apollo 11 seismic package','https://access.si.edu/object/nasm_A19730062000'],
    mounts:['NASA · Reflector mounting cross-section, figure 7-1','https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/as11psr.pdf#page=155'],
    laser:['NASA ILRS · Apollo reflector arrays','https://ilrs.cddis.eosdis.nasa.gov/missions/satellite_missions/current_missions/ap11_reflector.html'],
    array:['Apollo 15 · Reflector assembly manual','https://repository.hou.usra.edu/server/api/core/bitstreams/7628d14d-4b6b-45b5-b8b6-ce639f7e9e4f/content#page=20']
  };
  // Position uncertainties in metres from the LROC coordinates table.
  const uncertainty={apollo11:.3,apollo11pse:.4,apollo12:2.2,apollo12alsep:2.2,apollo12pse:2.6,
    apollo14:.4,apollo14alsep:.4,apollo14pse:.4,apollo15:1,apollo15alsep:.5,apollo15pse:.3,
    apollo15lrv:.5,apollo16:3,apollo16alsep:3,apollo16lrv:3.7,apollo17:3.5,apollo17alsep:3.5,
    apollo17lrv:3.2,apollo17sep:3.7};
  const objects=[];
  function add(mission,key,name,lat,lon,model,heading,note,sources){
    const id='apollo'+mission+key;
    objects.push({id,name:'Apollo '+mission+' · '+name,country:'USA',
      year:mission<14?1969:mission<16?1971:1972,lat,lon,model,
      ...(heading===undefined?{}:{heading}),location:model==='lrrr'?'NASA laser ranging coordinates':'LROC · ±'+uncertainty[id]+' m',
      note,refs:[model==='lrrr'?'sites':'lroc',...sources]});
  }
  // LROC ME frame, longitudes wrapped to ±180° without changing precision.
  for(const [m,name,lat,lon,heading=270] of [
    [11,'Eagle',.67416,23.47314,256.7],[12,'Intrepid',-3.0128,-23.4219,280],
    [14,'Antares',-3.64589,-17.47194,288],[15,'Falcon',26.13239,3.63330],
    [16,'Orion',-8.9734,15.5011,264],[17,'Challenger',20.1911,30.7723]
  ])add(m,'',name,lat,lon,'lm',heading,
    'The crew lifted off in the upper stage. The descent engine, landing gear and ladder stayed here. '+
      (heading===270?'The ladder faces approximately west.':
        'The ladder faces roughly '+Math.abs(2700-10*heading)/10+'° '+(heading>270?'north':'south')+' of west.'),
    ['lm','gear','ladder','pose'+m,'mesa',...(m===11?['eagle','photos']:[]),...(heading===270?['orientation']:[])]);
  for(const [m,lat,lon,heading,direction] of [
    [15,26.13174,3.63803,255,'Scott requested a heading of 255° during parking.'],
    [16,-8.9729,15.5037,180,'The mission map shows a southerly heading.'],
    [17,20.1896,30.7769,289,'Cernan aimed the rover back toward Challenger.']
  ])add(m,'lrv','Lunar rover',lat,lon,'lrv',heading,
    'Final parking site of the two-seat Lunar Roving Vehicle. '+direction+' Alignment is approximate.',['rover','park'+m]);
  for(const [m,lat,lon] of [
    [12,-3.0098,-23.4249],[14,-3.64419,-17.47768],[15,26.13406,3.62991],
    [16,-8.9759,15.4986],[17,20.1923,30.7655]
  ])add(m,'alsep','ALSEP central station',lat,lon,'alsep',undefined,
    'The central station relayed experiment data to Earth.'+(m===16?' The seismometer shares these rounded coordinates, so its separate position is unresolved.':' Nearby instruments had separate housings.'),['catalog']);
  add(11,'pse','Seismic package',.67322,23.47315,'psep',undefined,
    'This first passive seismometer had its own folding solar panels and radio. Panel spacing and tilt come from photographs of the deployed instrument.',['catalog','psep','pose11']);
  for(const [m,lat,lon] of [[12,-3.0099,-23.4248],[14,-3.64408,-17.47767],[15,26.13411,3.62980]])
    add(m,'pse','Passive seismometer',lat,lon,'pse',undefined,
      'A reflective insulating skirt protected the sensitive seismic instrument from temperature swings. The folds are illustrative.',['catalog']);
  add(17,'sep','SEP transmitter',20.1920,30.7768,'sep',undefined,
    'The Surface Electrical Properties transmitter sent radio waves to a receiver on the rover to probe the ground. Only the transmitter assembly is shown.',['catalog']);
  for(const [m,lat,lon] of [[11,.67345,23.47307],[14,-3.64417,-17.47865],[15,26.13341,3.62850]])
    add(m,'lrrr','Laser reflector',lat,lon,'lrrr',undefined,
      'An array of '+(m===15?'300':'100')+' glass corner cubes returns laser pulses to Earth for distance measurements. The tilt approximates the mean Earth direction.',
      m===15?['laser','array','mounts']:['laser','mounts']);

  const black=0x181a1f,carbon=0x363539,steel=0x666b70,al=0xb9babc,bright=0xe9e7df,
    cream=0xe7decd,white=0xfffcf4,orange=0xc56732,copper=0x9a5225,gold=0xd59333,
    brass=0xf9c766,glass=0x233754,deg=Math.PI/180;
  // Mean direction of Earth in each model's local frame, ignoring libration.
  function earth(o){
    const h=(o.heading||0)*deg,a=o.lat*deg,l=o.lon*deg;
    const e=-Math.sin(l),s=Math.sin(a)*Math.cos(l);
    return [e*Math.cos(h)+s*Math.sin(h),Math.cos(a)*Math.cos(l),s*Math.cos(h)-e*Math.sin(h)];
  }

  function lm(g,o){
    const {box,round,rod,drum,shell,rect,triangle,group,Y,sides,tau,detailed}=g;
    const origin=[0,0,0],extended=['apollo15','apollo16','apollo17'].includes(o.id);
    const perimeter=rect(4.22,4.22,1.22);
    shell(origin,Y,[[1.37,rect(3.91,3.91,1.13)],[1.52,perimeter],[2.54,perimeter],
      [2.59,rect(4.26,4.26,1.24)],[3.12,rect(4.26,4.26,1.24)],[3.2,rect(4.08,4.08,1.2)]],
      [copper,gold,brass,black,carbon]);
    // Hollow downward-opening descent bell. Last three flights had a 10-inch extension.
    const lip=extended?.216:.47;
    round(origin,Y,[[lip,.725],[lip,.755],[.54,.653],[1.08,.421],[1.41,.33]],[steel,carbon,steel,carbon],14,false);
    round(origin,Y,[[1.41,.31],[1.08,.4],[.54,.63],[lip,.725]],[black,black,carbon],14,false);
    drum([0,1.38,0],Y,.32,.04,black,10);
    // Engine cover and exposed top deck.
    drum([0,3.21,0],Y,1.17,.055,steel,12);
    drum([0,3.25,0],Y,1.09,.045,black,12);
    drum([0,3.28,0],Y,.58,.035,carbon,12);
    if(detailed){
      // Creases are stable across rebuilds. Split each blanket cell into four facets.
      let seed=73;
      function fold(){seed=(seed*16807)%2147483647;return seed/2147483647}
      function blanket(a,b,lo,hi,colors,rows){
        const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz),cols=9;
        const point=(i,j,d)=>[a[0]+dx*i/cols+dz*d/w,lo+(hi-lo)*j/rows,a[1]+dz*i/cols-dx*d/w];
        const sheet=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>
          point(i&&i<cols?i+.62*(fold()-.5):i,j&&j<rows?j+.62*(fold()-.5):j,.005+.025*fold())));
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
          const p=point(i+.27+.46*fold(),j+.27+.46*fold(),.021+.035*fold());
          const rim=[sheet[j][i],sheet[j+1][i],sheet[j+1][i+1],sheet[j][i+1]];
          for(let k=0;k<4;k++)triangle(rim[k],rim[(k+1)%4],p,colors[Math.floor(fold()*colors.length)]);
        }
      }
      const top=rect(4.26,4.26,1.24);
      for(let i=0;i<8;i++){
        blanket(perimeter[i],perimeter[(i+1)%8],1.53,2.54,[gold,0xd79b41,0xd69031,0xbe7832,0xd38a39,0xe2a448],5);
        blanket(top[i],top[(i+1)%8],2.6,3.12,[black,0x242428,0x28272a],2);
      }
    }
    // 167-inch radius to each ball joint and 36-inch-diameter dished footpads.
    for(let i=0;i<4;i++)group(origin,i*tau/4,()=>{
      const pad=[0,0,-4.242],knee=[0,1.04,-3.59],pivot=[0,3.01,-2.26];
      round(pad,Y,[[0,.29],[.05,.395],[.14,.457],[.155,.45],[.076,.31],[.07,.11]],
        [copper,gold,brass,0xc58737,copper],12);
      drum([0,.139,-4.242],Y,.14,.11,steel,6);
      rod([0,.16,-4.242],knee,.089,al,6);
      rod(knee,pivot,.155,gold,8);
      rod([0,.94,-3.66],[0,1.18,-3.5],.185,copper,7);
      rod([-.26,3.01,-2.26],[.26,3.01,-2.26],.13,steel,6);
      box([0,2.96,-2.14],.62,.36,.36,black,.05);
      box([0,3.25,-1.68],.52,.12,.56,al,.04);
      for(const s of sides){
        rod([s*.87,1.51,-2.08],knee,.074,gold,6);
        rod([s*.82,1.53,-2.03],[s*.14,2.98,-2.31],.063,copper,6);
        if(detailed){
          rod([s*.89,1.52,-2.08],[s*.45,1.27,-2.83],.092,brass,4);
          rod([s*.72,3.22,-1.9],[s*.44,3.28,-.69],.034,al,4);
          rod([s*.5,1.47,-2.07],[s*.72,1.53,-.93],.055,steel,5);
          box([s*.82,1.52,-2.08],.24,.24,.22,carbon,.025);
        }
      }
      if(detailed){
        for(let b=0;b<5;b++){
          const point=t=>[0,1.04+t*1.97,-3.59+t*1.33];
          rod(point(.09+.18*b),point(.112+.18*b),.164,b===0?black:brass,5);
        }
        // Quadrant IV held the hinged MESA. On the later landers the
        // opposite bay forward of the left leg held the folded rover.
        group(origin,tau/8,()=>{
          const mesa=i===0,rover=extended&&i===3;
          if(!mesa&&!rover)return;
          box([0,2.26,-2.205],1.44,1.34,.16,black,.022);
          box([0,2.26,-2.296],1.34,1.21,.025,carbon);
          for(const s of sides){
            rod([s*.665,1.64,-2.32],[s*.665,2.89,-2.32],.025,brass,4);
            rod([-.67,2.26+s*.61,-2.32],[.67,2.26+s*.61,-2.32],.018,al,4);
            rod([s*.62,1.7,-2.32],[0,2.83,-2.32],.032,steel,4);
            if(mesa){
              rod([s*.45,2.75,-2.335],[s*.47,1.199,-3.277],.012,al,4);
              rod([s*.47,1.199,-3.277],[s*.47,1.594,-2.29],.031,al,5);
            }
          }
          if(mesa){
            for(let k=0;k<5;k++){
              box([0,1.544-k*.081,-2.429-k*.201],.937,.113,.202,k%2?gold:copper);
              box([0,1.61-k*.081,-2.429-k*.201],.87,.023,.173,steel);
            }
            box([0,1.217,-3.351],.99,.214,.055,bright);
            box([0,1.197,-3.385],.93,.102,.022,black);
          }
        });
      }
    });
    // The forward outrigger supports the exit porch and ladder.
    box([0,3.125,-2.383],.787,.08,.68,steel,.049);
    box([0,3.17,-2.383],.751,.022,.668,al,.034);
    if(detailed)for(let j=-4;j<=4;j++)box([j*.078,3.187,-2.386],.023,.013,.59,bright);
    const rung=(x,y)=>[x,y,-4.63+.674*y];
    for(const s of sides){
      rod(rung(s*.24,.82),rung(s*.24,2.94),.027,bright,5);
      rod(rung(s*.24,2.9),[s*.31,3.109,-2.615],.024,al,4);
      rod([s*.348,3.102,-2.635],[s*.325,2.786,-2.122],.026,al,4);
      for(const y of [1.05,2.37])rod(rung(s*.24,y),[0,y,-4.295+.674*y],.021,al,4);
    }
    for(let j=0;j<9;j++)rod(rung(-.24,.9+j*.19),rung(.24,.9+j*.19),.024,al,5);
    const normal=[0,.559,-.829];
    shell([0,1.7,-3.34],normal,[[-.012,rect(.32,.24)],[.012,rect(.32,.24)]],[bright]);
  }

  function lrv(g,o){
    const {box,round,drum,rod,quad,plus,norm,cross,X,Y,Z,sides,tau,detailed}=g;
    // Three hinged aluminium frame sections, batteries forward and geology rack aft.
    box([0,.386,0],1.37,.072,1.68,al,.06);
    box([0,.43,0],1.29,.025,1.64,steel,.03);
    for(const s of sides){
      box([0,.49,s*1.133],1.03,.103,.72,al,.08);
      drum([0,.453,s*.82],X,.057,1.18,steel,7);
      box([s*.24,.589,-1.14],.44,.13,.575,gold,.04);
      box([s*.24,.664,-1.14],.45,.036,.59,cream,.04);
      for(const f of sides){
        const x=s*.914,z=f*1.143;
        for(const t of sides){
          rod([s*.445,.509,z+t*.218],[s*.8,.467,z],.023,al,5);
          rod([s*.445,.371,z+t*.196],[s*.8,.348,z],.021,steel,5);
        }
        rod([s*.54,.57,z],[s*.798,.351,z],.042,carbon,6);
        const p=[x,.409,z];
        round(p,X,[[-.115,.214],[-.112,.333],[-.081,.399],[0,.409],[.081,.399],[.112,.333],[.115,.214]],
          [steel,0x696760,0x85837e,0x777672,steel,steel],14,false);
        drum(p,X,.216,.238,carbon,12);
        drum(p,X,.175,.25,al,10);
        drum(p,X,.085,.277,steel,9);
        function wheel(dx,r,t){return [x+dx,.409+r*Math.cos(t),z+r*Math.sin(t)]}
        // Orange fenders wrap around to the rear. Apollo 17's temporary map
        // extension was removed before departure.
        const truncated=o.id==='apollo17lrv'&&s>0&&f>0;
        const arc=truncated?1.25:1.98;
        for(let i=0;i<12;i++){
          const a=-.77+arc*i/12,b=a+arc/12;
          quad(wheel(-.138,.466,a),wheel(-.138,.466,b),wheel(.138,.466,b),wheel(.138,.466,a),orange);
          for(const t of sides)quad(wheel(.138*t,.466,a),wheel(.138*t,.445,a),wheel(.138*t,.445,b),wheel(.138*t,.466,b),copper);
        }
        rod(wheel(-s*.162,.01,0),wheel(-s*.138,.46,.12),.019,al,4);
        if(!detailed)continue;
        for(let i=0;i<28;i++){
          const a=i*tau/28;
          for(const t of sides){
            // Raised titanium chevrons on the wire-mesh tire.
            quad(wheel(0,.411,a),wheel(0,.411,a+.043),wheel(t*.085,.402,a+.157),wheel(t*.085,.402,a+.11),bright);
          }
          if(i%2===0)rod(wheel(s*.124,.098,a),wheel(s*.122,.224,a),.007,steel,4);
        }
      }
      // Webbed seats, back frames, armrests and foot supports.
      const x=s*.341;
      box([x,.647,.18],.547,.068,.484,cream,.025);
      for(const t of sides){
        const xx=x+t*.257;
        rod([xx,.44,.39],[xx,1.134,.54],.016,al,5);
        rod([xx,.446,-.02],[xx,.637,-.02],.018,al,5);
        rod([xx,.44,.375],[xx,.64,-.03],.014,al,5);
        rod([xx,.646,-.053],[xx,.646,.446],.016,bright,5);
      }
      rod([x-.26,1.136,.54],[x+.26,1.136,.54],.02,al,5);
      for(let k=0;k<7;k++)box([x,.737+k*.059,.458+k*.0125],.51,.054,.026,k%2?cream:bright);
      rod([s*.607,.854,.474],[s*.702,.843,-.048],.019,bright,5);
      rod([s*.702,.843,-.048],[s*.611,.63,-.03],.019,steel,5);
      rod([s*.35,.444,-.43],[s*.675,.45,-.515],.023,al,5);
      rod([s*.71,.412,-.46],[s*.71,.413,.277],.019,al,5);
      rod([s*.71,.413,.27],[s*.52,.41,.35],.016,steel,5);
      if(detailed){
        for(const t of sides){
          box([x+t*.2,.686,.194],.026,.014,.413,al);
          rod([x+t*.215,.743,.429],[x+t*.215,1.097,.503],.013,cream,4);
        }
        for(let k=0;k<9;k++)box([s*.37,.452,-.7+k*.057],.498,.022,.018,bright);
      }
    }
    // Steering T-handle, navigation panel, handholds.
    rod([0,.425,-.13],[0,.82,-.102],.033,steel);
    rod([-.112,.82,-.102],[.112,.82,-.102],.032,black);
    rod([0,.43,-.67],[0,.924,-.57],.039,al);
    box([0,.89,-.594],.375,.227,.164,bright,.021);
    box([0,.892,-.508],.333,.184,.022,carbon);
    if(detailed){
      for(let j=-1;j<=1;j++){
        drum([j*.099,.923,-.487],Z,.034,.015,cream,7);
        for(const t of sides)drum([j*.097+.024*t,.846,-.49],Z,.011,.02,t>0?orange:white,5);
      }
    }
    for(const s of sides){
      rod([s*.33,.43,-.718],[s*.33,.99,-.743],.015,al,5);
      rod([s*.33,.99,-.743],[s*.119,.99,-.743],.015,bright,5);
      rod([s*.49,.51,1.378],[s*.513,1.13,1.405],.023,al,5);
      rod([s*.49,.54,1.378],[s*.416,.65,.78],.016,steel,5);
      box([s*.313,.71,1.038],.31,.319,.44,cream,.047);
      box([s*.313,.751,1.038],.319,.041,.451,steel,.05);
    }
    box([0,.869,1.395],.94,.439,.053,al,.012);
    for(let j=-2;j<=2;j++)rod([j*.175,.661,1.435],[j*.175,1.072,1.435],.017,steel,5);
    // Television pan/tilt head and low-gain antenna.
    rod([-.365,.602,-1.42],[-.365,1.036,-1.42],.036,al);
    drum([-.365,1.02,-1.42],Y,.127,.107,carbon,8);
    box([-.365,1.179,-1.42],.243,.216,.342,bright,.037);
    drum([-.365,1.18,-1.615],Z,.077,.096,carbon,9);
    drum([-.365,1.18,-1.667],Z,.059,.011,glass,9);
    rod([-.513,.556,-.98],[-.513,1.936,-.98],.012,al,5);
    drum([-.513,1.954,-.98],Y,.042,.131,black,6);
    for(const t of sides)rod([-.513,1.973,-.98],[-.513+t*.135,2.035,-.98],.006,al,4);
    // Open lattice high-gain dish, with a parabolic rim and feed horn.
    const a=earth(o),u=norm(cross(a,Z)),v=cross(u,a),c=[.391,1.676,-1.205];
    rod([.391,.578,-1.205],c,.032,al);
    drum(c,a,.089,.132,gold,9);
    const dish=(r,t)=>plus(plus(plus(c,u,r*Math.cos(t)),v,r*Math.sin(t)),a,.70*r*r);
    const n=detailed?32:16;
    for(let i=0;i<n;i++){
      const t=tau*i/n,dt=tau/n;
      for(const r of detailed?[.156,.251,.348,.42,.48]:[.25,.48])
        rod(dish(r,t),dish(r,t+dt),r===.48?.008:.0034,brass,4);
      if(i%2===0){
        rod(c,dish(.25,t),.006,brass,4);
        rod(dish(.25,t),dish(.48,t),.006,brass,4);
      }
      if(i%(n/4)===0)rod(dish(.47,t),plus(c,a,.36),.005,steel,4);
    }
    drum(plus(c,a,.36),a,.041,.096,al,7);
  }

  function alsep(g,o){
    const {box,drum,rod,plus,Y,sides,detailed}=g;
    const a=earth(o),hub=[0,1.573,0];
    // Insulated electronics pallet and raised sunshield.
    box([0,.097,0],.61,.161,.53,al,.021);
    box([0,.11,0],.618,.098,.54,white,.021);
    box([0,.19,0],.645,.035,.561,steel);
    box([0,.462,0],.674,.045,.615,white);
    box([0,.493,0],.683,.019,.617,al);
    for(const s of sides){
      for(const t of sides){
        box([s*.25,.023,t*.215],.114,.046,.116,steel,.012);
        rod([s*.254,.202,t*.214],[s*.294,.453,t*.26],.014,al,5);
        box([s*.316,.137,t*.135],.047,.067,.095,carbon);
        if(detailed)rod([s*.249,.199,t*.21],[s*.115,.445,t*.26],.006,bright,4);
      }
      rod([s*.239,.498,0],[0,.911,0],.012,al,5);
      if(detailed)for(let k=0;k<8;k++)box([s*.171,.509,-.245+.07*k],.263,.014,.012,bright);
    }
    drum([0,.54,0],Y,.074,.076,steel,9);
    rod([0,.51,0],hub,.021,bright,6);
    drum([0,1.039,0],Y,.033,.047,black,7);
    drum(hub,a,.124,.054,al,10);
    drum(plus(hub,a,.166),a,.082,.28,cream,10);
    drum(plus(hub,a,.313),a,.085,.022,steel,9);
    if(detailed)for(let i=0;i<7;i++)drum(plus(hub,a,.054+i*.035),a,.085,.005,al,9);
  }

  function solar(g,x,y,z,w,d){
    const {box,detailed}=g;
    box([x,y,z],w,.021,d,al);
    box([x,y+.012,z],w-.025,.006,d-.019,glass);
    if(detailed){
      const nx=Math.ceil(w/.078),nz=Math.ceil(d/.068);
      for(let i=1;i<nx;i++)box([x+w*(i/nx-.5),y+.016,z],.002,.002,d-.01,al);
      for(let i=1;i<nz;i++)box([x,y+.016,z+d*(i/nz-.5)],w-.015,.002,.002,steel);
    }
  }

  function psep(g,o){
    const {box,drum,rod,plus,group,Y,sides}=g;
    box([0,.114,0],.64,.228,.7,white,.023);
    box([0,.059,0],.654,.04,.715,al,.027);
    box([0,.22,0],.664,.029,.723,al,.023);
    drum([0,.374,0],Y,.115,.28,gold,12);
    drum([0,.519,0],Y,.125,.025,brass,12);
    drum([0,.566,0],Y,.007,.075,steel,5);
    for(const s of sides){
      // Measured top and bottom edge separations of 1.463 and 1.793 m.
      group([s*.814,.235,0],0,()=>{
        for(let i=-1;i<=1;i++)solar(g,0,0,i*.622,.33,.62);
      },-s*60*deg);
      for(const t of sides){
        rod([s*.295,.109,t*.29],[s*.814,.235,t*.31],.012,steel,5);
        rod([s*.295,.222,t*.29],[s*.746,.35,t*.31],.008,al,4);
      }
      box([s*.229,.252,.084],.132,.043,.256,cream);
      drum([s*.239,.257,-.221],Y,.041,.054,black,7);
    }
    const antenna=[-.236,.666,.23],a=earth(o);
    rod([-.236,.228,.23],antenna,.014,al);
    drum(antenna,a,.05,.044,steel,7);
    rod(antenna,plus(antenna,a,.17),.009,al);
  }

  function pse(g){
    const {drum,rod,triangle,Y,tau,detailed}=g;
    drum([0,.178,0],Y,.116,.285,al,12);
    drum([0,.326,0],Y,.132,.028,bright,12);
    drum([0,.35,0],Y,.045,.022,steel,9);
    rod([0,.355,0],[0,.475,0],.006,bright,5);
    // Faceted thermal skirt with a low irregular outer hem.
    const n=detailed?48:16;
    const ring=(i,r,y,amp)=>{
      const a=i*tau/n;
      return [r*Math.cos(a),y+amp*Math.cos(19*a),r*Math.sin(a)];
    };
    for(let i=0;i<n;i++){
      const bands=[[.132,.33,0],[.166,.202,.025],[.216,.056,.019],[.49,.04,.016],[.75,.014,.014]];
      for(let j=1;j<bands.length;j++){
        const a=ring(i,...bands[j-1]),b=ring(i+1,...bands[j-1]);
        const c=ring(i+1,...bands[j]),d=ring(i,...bands[j]);
        triangle(a,b,c,(i+j)%3?bright:al);
        triangle(a,c,d,(i+j)%2?al:white);
      }
    }
  }

  function sep(g){
    const {box,rod,sides,Y,drum}=g;
    box([0,.368,0],.25,.118,.233,cream,.014);
    box([0,.337,0],.26,.053,.243,al);
    for(const s of sides)for(const t of sides){
      rod([s*.1,.337,t*.09],[s*.211,.012,t*.19],.011,al,5);
      drum([s*.211,.01,t*.19],Y,.026,.02,steel,6);
      box([s*.135,.365,t*.069],.047,.034,.049,black);
    }
    for(let i=-1;i<=1;i++)solar(g,i*.2,.446,0,.197,.25);
  }

  function lrrr(g,o){
    const {rod,shell,rect,norm,cross,plus,Z,sides,detailed,quad,triangle,tau}=g;
    const large=o.id==='apollo15lrrr',a=earth(o),u=norm(cross(a,Z)),v=cross(u,a);
    const w=large?1.05:.46,d=large?.64:.46;
    const c=[0,large?.251:.183,0];
    const at=(x,z,h=0)=>plus(plus(plus(c,u,x),v,z),a,h);
    shell(c,a,[[-.033,rect(w,d)],[.009,rect(w,d)]],[al]);
    // A folded rim surrounds the optical block. The glazing is below
    // the retaining rings by half the 38 mm corner-cube diameter.
    const block=(x,z,W,D,color)=>shell(at(x,z),a,[[.009,rect(W,D)],[.029,rect(W,D)]],[color]);
    if(!detailed)block(0,0,w,d,steel);
    for(const s of sides){
      block(s*(w/2-.003),0,.006,d,bright);
      block(0,s*(d/2-.003),w-.012,.006,bright);
    }
    for(const s of sides){
      const left=at(s*w*.435,-d*.405,-.03),right=at(s*w*.435,d*.405,-.03);
      const foot=p=>[p[0],.011,p[2]];
      rod(left,foot(left),.012,al,5);
      rod(right,foot(right),.012,al,5);
      rod(foot(left),foot(right),.011,al,5);
      rod(left,foot(right),.007,bright,4);
    }
    // Apollo 15 has a hinge between its 204- and 96-cube sections.
    const nx=large?25:10,nz=large?12:10;
    if(large)rod(at(.18,-.312,.029),at(.18,.312,.029),.008,bright,6);
    if(!detailed)return;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const x=large?(i-12)*.0405+(i<17?-.01:.01):(i-4.5)*.044;
      const z=(j-(nz-1)*.5)*(large?.049:.044);
      const point=(t,r,h)=>at(x+Math.cos(t)*r,z+Math.sin(t)*r,h);
      const center=at(x,z,.010),n=12;
      const boundary=t=>{
        const u=Math.cos(t),v=Math.sin(t),scale=1/Math.max(Math.abs(u),Math.abs(v));
        return at(x+u*scale*(large?.02025:.022),z+v*scale*(large?.0245:.022),.0288);
      };
      const glass=[0x4b636b,0x9daeb1,0x2f434b,0x778c94,0xb9c5c2,0x59717a];
      for(let k=0;k<n;k++){
        const t=tau*(k+.5)/n,f=tau*(k+1.5)/n;
        const low=point(t,.019,.010),next=point(f,.019,.010);
        const lip=point(t,.019,.029),edge=point(f,.019,.029);
        triangle(center,next,low,glass[Math.floor(k/2)]);
        quad(low,next,edge,lip,k<6?carbon:steel);
        const outer=point(t,.0201,.029),outerNext=point(f,.0201,.029);
        quad(lip,edge,outerNext,outer,bright);
        quad(outer,outerNext,boundary(f),boundary(t),al);
      }
    }
  }

  registerHardware({refs,models:{lm,lrv,alsep,psep,pse,sep,lrrr},objects});
})();
