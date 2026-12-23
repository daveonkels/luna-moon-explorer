// CLPS landers. LROC positions, metre-scale reconstructions. The attachment
// points and damage are illustrative. No final azimuth is assumed as measured.
(()=>{
  const black=0x171a1e, carbon=0x33363b, steel=0x70777e, silver=0xc9cdd0,
    white=0xf1eee3, foil=0xe4ac46, amber=0xb87b2c, orange=0xb45431,
    cells=0x192942, bus=0x526782, glass=0x101821;

  // Rectangular arrays on the deck or on a vertical face looking toward +Z.
  function solar(g,p,w,h,top=false,trim=silver){
    const {Y,Z,X,shell,rect,plus,quad}=g,axis=top?Y:Z,t=top?Z:Y;
    const rim=rect(w,h),inner=rect(w-.035,h-.035);
    shell(p,axis,[[-.028,rim],[.018,rim]],[trim]);
    shell(p,axis,[[.018,inner],[.023,inner]],[cells]);
    if(!g.detailed)return;
    const at=(x,y)=>plus(plus(plus(p,X,x),t,y),axis,.024);
    const nx=Math.round(w/.064),ny=Math.round(h/.094);
    for(let i=1;i<nx;i++){
      const x=(i/nx-.5)*w,d=i%5?.001:.003,a=h/2-.019;
      quad(at(x-d,-a),at(x+d,-a),at(x+d,a),at(x-d,a),i%5?bus:silver);
    }
    for(let j=1;j<ny;j++){
      const y=(j/ny-.5)*h,a=w/2-.019;
      quad(at(-a,y-.001),at(a,y-.001),at(a,y+.001),at(-a,y+.001),bus);
    }
  }

  function engine(g,low,r,h){
    // Flared bell with a dark recessed throat, visible on the tipped Novas.
    g.round([0,low,0],g.Y,[[h,r*.49],[h*.72,r*.36],[h*.29,r*.84],[0,r],
      [0,r*.94],[h*.27,r*.76],[h*.69,r*.31],[h*.69,0]],
      [steel,carbon,steel,silver,carbon,black,black],16,false);
  }

  function blueghost(g){
    const {X,Y,Z,box,drum,rod,round,group,plus,sides,tau,detailed}=g;
    engine(g,.21,.227,.44);
    box([0,.59,0],1.47,.105,1.47,carbon,.35);
    box([0,.99,0],1.54,.78,1.54,foil,.33);
    box([0,1.4,0],1.59,.076,1.59,steel,.35);
    solar(g,[.16,1.466,0],.94,1.08,true);
    for(const s of sides){
      group([0,1,.8*s],s>0?0:Math.PI,()=>solar(g,[0,0,0],.91,.763));
      for(const y of [.67,1.29])box([.775*s,y,0],.015,.015,.83,amber);
      box([.797*s,.95,.28],.077,.39,.22,white,.02);
      drum([.82*s,.82,-.23],X,.091,.15,steel);
      drum([.9*s,.82,-.23],X,.066,.035,glass);
    }
    // Four shock-absorbing feet across a 3.5 m diagonal. Paired Spectre
    // thrusters sit below each corner, with the smaller cold gas jets above.
    for(let i=0;i<4;i++)group([0,0,0],(i+.5)*tau/4,()=>{
      const joint=[1.57,.14,0];
      round([1.57,0,0],Y,[[0,.135],[.04,.18],[.076,.18],[.11,.085],[.15,.07]],
        [carbon,steel,silver,amber],12);
      rod(joint,[.86,1.32,0],.052,carbon,8);
      rod(joint,[1.36,.49,0],.062,silver,8);
      box([.883,1.31,0],.135,.145,.18,amber,.018);
      for(const s of sides){
        rod(joint,[.76,.6,s*.35],.029,steel);
        box([.825,.59,.15*s],.16,.17,.15,amber);
        round([.83,.52,.15*s],Y,[[-.141,.074],[-.015,.029],[.036,.041]],[carbon,steel],8);
        if(detailed){
          rod([.9,1.31,.05*s],[1.38,.49,.05*s],.009,foil);
          drum([.93,1.32,.109*s],Z,.028,.059,carbon,8);
          drum([1.57,.155,.07*s],Z,.036,.049,silver,8);
        }
      }
      if(detailed)drum([.94,1.39,0],X,.029,.078,black,8);
      if(i!==1){
        rod([.51,1.41,0],[.6,1.56,0],.018,silver);
        drum([.6,1.56,0],Y,.068,.048,white);
      }
    });
    // Point the antenna and its laser reflector roughly Earthward from
    // Mare Crisium. Local -X is west, +Z south.
    const hub=[-.565,1.76,0],axis=g.norm([-.88,.45,.15]);
    drum([-.565,1.515,0],Y,.107,.16,foil);
    rod([-.565,1.58,0],hub,.053,steel);
    round(hub,axis,[[-.09,.066],[-.02,.213],[.014,.233],[.026,.223]],
      [amber,silver,white],16);
    rod(hub,plus(hub,axis,.146),.018,steel);
    const target=[-.565,1.753,.284];
    rod(hub,target,.026,steel);
    drum(target,axis,.074,.094,silver);
    drum(plus(target,axis,.05),axis,.058,.012,foil);
    // Compact surface sampler and mast on the opposite flank.
    box([.85,1.08,-.02],.17,.51,.18,amber,.02);
    rod([.85,.87,-.02],[1.14,.115,-.02],.036,silver);
    drum([1.14,.077,-.02],Y,.105,.136,steel);
    box([.595,1.58,-.288],.22,.29,.211,white,.02);
    drum([.595,1.734,-.288],Y,.081,.055,black);
  }

  function novaLeg(g,broken){
    const {Y,rod,round,sides}=g;
    g.box([.729,1.616,0],.159,.145,.144,steel,.02);
    const foot=broken?[1.39,.75,0]:[2.15,.132,0];
    rod([.75,1.63,0],foot,.049,carbon,8);
    rod([.75,1.63,0],[1.13,1.224,0],.057,silver,8);
    if(!broken){
      round([2.15,0,0],Y,[[0,.114],[.041,.15],[.073,.15],[.108,.089],[.15,.058]],
        [carbon,steel,silver,steel],12);
      rod(foot,[1.98,.315,0],.056,silver,8);
    }
    for(const s of sides){
      const lug=[.61,.91,.377*s];
      rod(lug,broken?[1.25,.582,.238*s]:foot,.027,carbon);
      rod(lug,[.82,.804,.326*s],.033,silver);
      if(g.detailed)g.drum([.76,1.61,.062*s],g.Z,.048,.04,amber,8);
    }
  }

  function prime(g){
    // Athena's PRIME-1 drill and instrument package, stowed on the flank.
    const {Y,Z,box,drum,rod,sides}=g;
    box([0,1.84,.83],.493,1.78,.172,silver,.02);
    box([0,1.85,.935],.32,1.71,.064,carbon);
    for(const s of sides)rod([.146*s,.965,.99],[.146*s,2.71,.99],.023,silver);
    box([0,2.353,.998],.376,.43,.231,foil,.025);
    drum([0,2.152,1.089],Y,.063,.27,steel);
    rod([0,.914,1.089],[0,2.121,1.089],.026,silver);
    if(g.detailed)for(let i=0;i<21;i++)drum([0,.966+i*.049,1.089],Y,.041,.013,steel,8);
    box([.34,1.282,.803],.21,.4,.27,amber);
    drum([.34,1.282,.98],Z,.087,.134,silver);
    drum([.34,1.282,1.05],Z,.054,.012,glass);
  }

  function novac(g,o){
    const {Y,Z,box,drum,rod,sphere,round,group,tau,sides,detailed}=g;
    const athena=o.id==='im2';
    // Nova-C is 4.3 m high with a 1.6 m hexagonal hull and 4.6 m gear.
    // Fit top edge and surviving feet to the *local* ground plane. IM-1's
    // reported 30° to horizontal includes the ~12° slope at touchdown.
    const roll=(athena?104.08:107.83)*Math.PI/180;
    group([2.15*Math.sin(roll),0,0],0,()=>{
      engine(g,.208,.319,.71);
      round([0,0,0],Y,[[.77,.671],[.86,.807],[.96,.8],[3.98,.8],[4.07,.746]],
        [black,steel,athena?carbon:white,steel],6);
      for(const y of [.98,1.601,2.746,3.949])drum([0,y,0],Y,.819,.055,black,6);
      for(let i=0;i<6;i++){
        group([0,0,0],i*tau/6,()=>{
          rod([.797,.88,0],[.797,4.08,0],.029,steel);
          box([.809,1.616,0],.14,.18,.19,steel,.02);
          box([.814,3.85,0],.132,.154,.183,amber,.012);
          if(detailed)for(const s of sides)drum([.837,3.861,.121*s],Z,.036,.084,carbon,8);
        });
        group([0,0,0],(i+(athena ? .5 : 0))*tau/6,()=>novaLeg(g,!athena&&i===2));
      }
      // Top and lateral photovoltaic panels. The front equipment bays carry
      // blanket insulation, two navigation cameras and an instrument shelf.
      box([0,4.082,0],1.8,.063,1.65,carbon,.32);
      solar(g,[0,4.141,0],1.97,1.837,true,orange);
      drum([.805,4.186,.705],Y,.074,.038,silver);
      sphere([.805,4.206,.705],.056,steel,8);
      for(const s of sides){
        group([s*.945,2.865,0],-s*tau/4,()=>{
          for(const y of [-.85,.85])box([0,y,-.13],.633,.044,.237,silver);
          solar(g,[0,0,0],1.113,2.286,false,orange);
        });
        sphere([.583*s,1.32,-.575],.253,foil);
        drum([.583*s,1.32,-.575],Y,.257,.028,amber);
        box([.289*s,3.622,.774],.219,.221,.22,white,.017);
        drum([.289*s,3.62,.911],Z,.079,.102,steel);
        drum([.289*s,3.62,.968],Z,.056,.021,glass);
        if(detailed)for(let j=0;j<3;j++){
          const z=s*(.694+j*.022);
          rod([-.381,1.58,z],[-.381,3.95,z],.01,j?amber:white);
        }
      }
      box([0,3.074,.812],.747,.648,.284,foil,.052);
      box([0,2.4,-.781],.705,1.42,.234,athena?foil:white,.031);
      box([0,3.553,-.731],.675,.764,.158,steel);
      if(athena)prime(g);
      else{
        box([0,1.973,.781],.7,1.359,.218,foil,.034);
        box([0,1.656,.952],.675,.403,.226,carbon);
        for(let j=-1;j<=1;j++){
          drum([j*.202,1.647,1.079],Z,.084,.119,silver);
          drum([j*.202,1.647,1.146],Z,.064,.028,glass);
        }
      }
    },roll);
  }

  const refs={
    bgsite:['LROC · Blue Ghost','https://lroc.im-ldi.com/images/1406'],
    bg:['Firefly · Blue Ghost hardware','https://fireflyspace.com/missions/blue-ghost-mission-1/'],
    im1site:['LROC · Odysseus','https://lroc.im-ldi.com/images/1360'],
    im2site:['LROC · Athena','https://www.lroc.im-ldi.com/featured_sites/im2/flip-book'],
    nova:['Intuitive Machines · Nova-C dimensions','https://sky-brokers.com/wp-content/uploads/2025/05/IM-1-Press-Kit.pdf#page=23'],
    im1:['NASA · IM-1 payloads','https://www.nasa.gov/wp-content/uploads/2024/01/np-2023-12-016-jsc-clps-im-press-kit-web-508.pdf'],
    tilt:['Space.com · IM-1 landing briefing','https://www.space.com/intuitive-machines-odysseus-moon-lander-broken-leg'],
    im2:['Intuitive Machines · IM-2 status','https://www.intuitivemachines.com/im-2'],
    drill:['NASA · PRIME-1 hardware','https://ntrs.nasa.gov/api/citations/20260003150/downloads/MSolo%20PRIME-1%20overview%20and%20results%20-%20LSSW.pdf']
  };
  const objects=[
    {id:'blueghost1',name:'Blue Ghost Mission 1',country:'USA',year:2025,lat:18.562,lon:61.810,model:'blueghost',
      location:'LROC identification',refs:['bgsite','bg'],
      note:'Firefly’s four-legged lander sits upright in Mare Crisium near Mons Latreille. The antenna pose and instrument layout are approximate.'},
    {id:'im1',name:'IM-1 · Odysseus',country:'USA',year:2024,lat:-80.13,lon:1.44,model:'novac',
      location:'LROC identification',refs:['im1site','nova','im1','tilt'],
      note:'Odysseus broke a leg near Malapert A and tipped to about 30° from horizontal on a slope. The damaged leg, lean and heading are reconstructed.'},
    {id:'im2',name:'IM-2 · Athena',country:'USA',year:2025,lat:-84.7906,lon:29.1957,model:'novac',
      location:'LROC identification',refs:['im2site','nova','im2','drill'],
      note:'Athena came to rest on its side in a 20 m crater. The final angle and heading are uncertain. The model shows the PRIME-1 drill on the hull.'}
  ];
  registerHardware({refs,models:{blueghost,novac},objects});
})();
