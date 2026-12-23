// The LROC team's ME coordinates are means of repeated sightings of the
// hardware. West longitudes use the signed equivalent of 0–360° E.
// Positions are measured. The meshes reconstruct the surviving equipment
// in metres, including the changes made during Apollo 12's visit.
(()=>{
  const ivory=0xeee9d9, white=0xfffcf2, dust=0xbcb497, aluminium=0xb9c2c9,
    nickel=0x929ba0, steel=0x626970, graphite=0x34383d, black=0x13171b,
    gold=0xd9ae59, brass=0x987348, cell=0x203950, glass=0x162536;

  // Both panels share an azimuth shaft but have independent inclinations.
  function panel(g,p,w,h,tilt,solar){
    const {shell,rect,plus,rod,X,detailed}=g;
    const normal=[0,Math.cos(tilt),-Math.sin(tilt)],up=[0,Math.sin(tilt),Math.cos(tilt)];
    const at=(x,y,z)=>plus(plus(plus(p,X,x),up,y),normal,z);
    shell(p,normal,[[-.026,rect(w,h)],[.026,rect(w,h)]],[aluminium]);
    const face=rect(w-.037,h-.037);
    shell(p,normal,[[.026,face],[.03,face]],[solar?cell:ivory]);
    if(!detailed)return;
    for(let i=1;i<12;i++){
      const x=(i/12-.5)*w;
      rod(at(x,-h/2,.031),at(x,h/2,.031),.0028,solar?nickel:dust,3);
    }
    for(let j=1;j<8;j++){
      const y=(j/8-.5)*h;
      rod(at(-w/2,y,.031),at(w/2,y,.031),.002,solar?aluminium:dust,3);
    }
    for(const s of g.sides)for(const t of g.sides)
      rod(at(0,0,-.055),at(s*w*.45,t*h*.45,-.03),.009,nickel);
  }

  function survey(g,o){
    const {round,rod,drum,box,sphere,X,Y,Z,sides,tau,detailed}=g;
    const recovered=o.id==='survey3',chemistry=o.year>=1967&&!recovered;
    const paint=recovered?0xd8d1bc:ivory;
    const vertex=(i,r,y)=>[r*Math.sin(i*tau/3),y,r*Math.cos(i*tau/3)];
    // Open centre after jettison of the solid retro motor. Each corner
    // carries a vernier bell and two small propellant tanks.
    for(let i=0;i<3;i++){
      const root=vertex(i,.74,.74),top=vertex(i,.58,1.08),foot=vertex(i,1.94,.105);
      round(foot,Y,[[-.11,.145],[-.079,.165],[-.01,.162],[.018,.092]],[steel,paint,aluminium]);
      rod(root,vertex(i+1,.74,.74),.032,paint);
      rod(top,vertex(i+1,.58,1.08),.021,aluminium);
      rod(top,root,.034,paint);
      rod(top,vertex(i+1,.74,.74),.017,paint);
      rod(top,[0,1.86,0],.023,paint);
      rod(root,foot,.045,paint);
      const knee=vertex(i,1.47,.35);
      rod(top,knee,.033,steel);
      rod(top,vertex(i,1.09,.66),.048,paint);
      sphere(foot,.058,nickel,6);
      for(const s of sides){
        rod(foot,vertex(i+s*.23,.72,.71),.017,aluminium);
        const tank=vertex(i+s*.135,.54,.594);
        sphere(tank,.135,aluminium,8);
        if(detailed){
          drum(tank,Y,.138,.024,steel);
          rod(tank,vertex(i,.7,.58),.012,brass);
        }
      }
      round(vertex(i,.72,.54),Y,[[-.205,.106],[-.17,.103],[-.03,.05],[.11,.079]],[black,steel,nickel]);
      if(i>0){
        const aerial=vertex(i,1.86,1.59);
        rod(top,aerial,.013,paint);
        drum(aerial,Y,.024,.23,white,8);
        rod(aerial,vertex(i,1.86,1.92),.005,aluminium);
      }
      if(chemistry&&i===1)box(vertex(i,1.96,.14),.15,.04,.036,black);
    }
    for(const s of sides){
      box([s*.454,.976,.156],.34,.304,.505,paint,.027);
      box([s*.63,.98,.156],.018,.238,.453,nickel);
      if(detailed)for(let k=-3;k<=3;k++)box([s*.645,1,.156+k*.05],.012,.178,.018,aluminium);
      rod([s*.25,1.1,.36],[0,2.33,0],.012,paint);
    }
    drum([0,.785,0],Y,.347,.052,steel,16);
    sphere([0,.981,.321],.164,aluminium);
    drum([0,1.905,0],Y,.042,1.78,paint);
    for(const h of [1.22,1.85,2.58])drum([0,h,0],Y,.068,.061,graphite);
    drum([0,2.65,0],X,.064,1.35,nickel);
    panel(g,[-.654,2.65,0],1.16,.737,.89,true);
    panel(g,[.601,2.65,0],1.03,.85,.39,false);
    // Rotating mirror over a vertical vidicon. On Surveyor 3 just the
    // mounting bracket remains. Apollo 12 took the camera and scoop home.
    box([.218,1.09,-.398],.269,.088,.205,steel);
    if(!recovered){
      const head=[.218,1.582,-.398];
      round(head,Y,[[-.46,.082],[-.36,.101],[-.095,.1],[-.076,.125],[.092,.122],[.148,.075]],
        [graphite,paint,nickel,paint,white]);
      drum([.218,1.607,-.51],Z,.079,.047,graphite);
      drum([.218,1.607,-.54],Z,.053,.021,glass);
      box([.218,1.694,-.535],.201,.014,.14,paint);
    }
    if(chemistry){
      const instrument=[-.294,.068,-1.256];
      rod([-.294,1.05,-.46],[-.294,1.03,-1.257],.024,paint);
      for(const s of sides)rod([-.294+s*.058,1.03,-1.257],[-.294+s*.058,.088,-1.257],.004,steel);
      box(instrument,.207,.145,.184,paint,.021);
      box([-.294,.153,-1.256],.176,.033,.13,gold);
    }
    if(recovered||o.id==='survey7'){
      const base=[.23,.824,-.445],elbow=[.265,.69,-1.092],end=[.268,.143,-1.85];
      drum(base,X,.112,.208,paint);
      for(const s of sides){
        const side=p=>g.plus(p,X,s*.062);
        rod(side(base),side(elbow),.024,paint);
        rod(side(elbow),side(end),.019,nickel);
        if(detailed)rod(side(base),[.266+s*.055,.818,-1.058],.012,steel);
      }
      drum(elbow,X,.077,.187,aluminium);
      if(!recovered){
        box([.268,.081,-1.92],.113,.12,.136,nickel);
        box([.268,.019,-2.005],.12,.018,.138,aluminium);
      }
    }
  }

  // KT descent module. Rotate Luna 23 as one assembly so that the two
  // low footpads and the retained return vehicle rest near the surface.
  function kt(g,o){
    const fallen=o.id==='luna23',carrier=o.model==='carrier';
    const angle=fallen?1.86:0,c=Math.cos(angle),s=Math.sin(angle);
    const axis=([x,y,z])=>[x,y*c-z*s,y*s+z*c];
    const at=p=>fallen?g.plus(axis(p),[0,1.37,-1.76]):p;
    const {X,Y,Z,sides,detailed}=g;
    const rod=(a,b,r,col,n)=>g.rod(at(a),at(b),r,col,n);
    const drum=(p,a,...rest)=>g.drum(at(p),axis(a),...rest);
    const round=(p,a,...rest)=>g.round(at(p),axis(a),...rest);
    const ball=(p,r,col)=>g.sphere(at(p),r,col,10);
    const box=(p,w,h,d,col)=>g.shell(at(p),axis(Y),[[-h/2,g.rect(w,d)],[h/2,g.rect(w,d)]],[col]);
    round([0,0,0],Y,[[.26,.31],[.32,.31],[.645,.156],[.72,.258]],[graphite,steel,aluminium],16);
    round([0,0,0],Y,[[.66,.51],[.802,.739],[1.22,.739],[1.322,.86],[1.555,.862],[1.62,.737]],
      [nickel,ivory,steel,aluminium,white],20);
    for(const a of sides)for(const b of sides){
      const foot=[a*1.228,.094,b*1.228],socket=[a*.626,1.293,b*.626];
      round(foot,Y,[[-.105,.155],[-.068,.208],[-.016,.205],[.027,.075]],[steel,aluminium,nickel]);
      rod(foot,socket,.051,aluminium);
      rod([a*.919,.704,b*.919],socket,.078,nickel);
      rod(foot,[a*.174,.873,b*.81],.028,steel);
      rod(foot,[a*.81,.873,b*.174],.028,steel);
      ball(socket,.108,graphite);
      ball([a*.50,1.521,b*.50],.153,ivory);
      if(detailed){
        drum([a*.958,.63,b*.958],g.norm([a,-2,b]),.073,.06,brass);
        rod([a*.736,1.264,b*.736],[a*1.24,.16,b*1.24],.009,gold);
        rod(socket,[a*.458,1.67,b*.458],.021,steel);
      }
    }
    for(const a of sides){
      for(const tank of [[a*.881,1.049,0],[0,1.049,a*.881]]){
        ball(tank,.344,0xe5d6ad);
        drum(tank,Y,.347,.046,nickel,16);
        drum(g.plus(tank,Y,.353),Y,.063,.065,steel);
        if(detailed)rod(g.plus(tank,Y,.383),[tank[0]*.68,1.528,tank[2]*.68],.016,brass);
      }
      // Soft-landing engines flank the central brake nozzle.
      round([a*.565,.548,0],Y,[[-.146,.092],[0,.053],[.175,.114]],[graphite,nickel]);
      box([a*.725,1.48,.318],.262,.21,.238,ivory);
    }
    if(carrier){
      box([0,1.693,0],1.811,.134,2.15,nickel);
      box([0,1.772,0],1.273,.047,1.67,0xc7c1ab);
      drum([0,1.82,0],Y,.41,.067,graphite);
      for(const side of sides){
        box([side*.80,1.81,0],.28,.109,2.29,ivory);
        for(const end of sides){
          // Two perforated wheel tracks at each end, at the 1.60 m gauge.
          const point=(u,dx=0)=>[side*.8+dx,1.847-1.829*u,end*(1.13+2.70*u)];
          for(const dx of [-.129,.129])rod(point(0,dx),point(1,dx),.028,aluminium,5);
          const steps=detailed?24:10;
          for(let i=0;i<=steps;i++)rod(point(i/steps,-.129),point(i/steps,.129),.018,ivory,4);
          drum(point(.5),X,.055,.32,steel);
          rod([side*.8,1.23,end*.8],point(.31),.022,nickel);
        }
      }
      return;
    }
    // Empty launch collar on the three successful sample returns.
    drum([0,1.65,0],Y,.526,.093,graphite,16);
    round([0,1.662,0],Y,[[0,.608],[.152,.557],[.152,.453],[0,.425]],[aluminium,ivory,steel],16,false);
    for(const a of sides){
      const mast=[a*.66,1.978,-.407];
      rod([a*.641,1.469,-.38],mast,.029,aluminium);
      drum(mast,Y,.069,.158,ivory);
      drum(g.plus(mast,Z,-.061),Z,.048,.037,glass);
      rod([a*.79,1.45,.204],[a*1.185,2.077,-.437],.017,aluminium);
      round([a*1.185,2.077,-.437],Y,[[0,.045],[.226,.112],[.239,.112]],[ivory,steel]);
    }
    if(o.id==='luna16'||o.id==='luna20'){
      const pivot=[0,1.548,-.84],joint=[0,1.012,-1.545];
      drum(pivot,X,.142,.269,aluminium);
      for(const a of sides)rod(g.plus(pivot,X,a*.085),g.plus(joint,X,a*.085),.027,nickel);
      drum(joint,X,.129,.264,ivory);
      drum([0,.742,-1.545],Y,.098,.473,aluminium);
      drum([0,.346,-1.545],Y,.034,.364,steel);
    }else{
      // The Ye-8-5M version had a long corer with a vertical guide.
      for(const a of sides)rod([a*.144,.2,-1.38],[a*.144,2.81,-1.38],.029,nickel);
      for(const y of [.252,1.245,1.713,2.766])box([0,y,-1.38],.353,.067,.176,ivory);
      rod([0,.131,-1.38],[0,2.736,-1.38],.065,aluminium);
      for(const a of sides)rod([a*.47,1.57,-.57],[a*.144,2.37,-1.38],.019,steel);
    }
    if(fallen){
      round([0,0,0],Y,[[1.65,.268],[1.93,.128],[2.125,.287],[2.664,.287],[2.867,.389],[3.285,.389],[3.487,.196]],
        [graphite,nickel,aluminium,steel,ivory,dust],16);
      for(const a of sides)for(const b of sides)ball([a*.263,2.408,b*.263],.228,ivory);
      ball([0,3.711,0],.25,brass);
      drum([0,3.708,0],Y,.252,.039,graphite);
    }
  }

  function lunokhod(g,o){
    const {rod,drum,round,box,plus,norm,X,Y,Z,sides,tau,detailed}=g;
    const second=o.id==='lunokhod2';
    const {gauge,width,lugs,radius}=wheelProfiles.lunokhod;
    // The NASA vehicle drawing gives 2.21 m over four 51 cm wheels.
    // Open rims, grousers, spokes and paired links avoid solid black tyres.
    box([0,.404,0],1.05,.214,1.637,graphite,.089);
    for(const side of sides){
      rod([side*.567,.391,-.88],[side*.567,.391,.88],.066,nickel);
      for(let j=0;j<4;j++){
        const z=(j-1.5)*1.7/3,w=[side*gauge/2,radius,z];
        const rim=(a,r,dx=0)=>[w[0]+dx,radius+Math.cos(a)*r,z+Math.sin(a)*r];
        rod([side*.49,.396,z-.096],w,.053,steel);
        rod([side*.592,.417,z+.095],w,.033,aluminium);
        drum(w,X,.085,.211,steel,8);
        drum(plus(w,X,side*.109),X,.053,.032,aluminium,8);
        round(w,X,[[-.093,.227],[-.093,.247],[.093,.247],[.093,.227],[-.093,.227]],
          [aluminium,graphite,aluminium,graphite],12,false);
        round(w,X,[[-.003,.23],[-.003,.248],[.003,.248],[.003,.23]], [nickel,aluminium,nickel],16,false);
        const count=detailed?lugs:lugs/2;
        for(let i=0;i<count;i++){
          const a=i*tau/count;
          const edge=(i%2?1:-1)*width/2;
          rod(rim(a,.247,0),rim(a,.244,edge),.009,aluminium,3);
          if(i%2===0)rod(rim(a,.053,side*.052),rim(a+.21,.235,side*.071),.009,nickel,3);
          if(detailed&&i%2===1)rod(rim(a,.067,-side*.043),rim(a-.21,.234,-side*.056),.006,steel,3);
        }
      }
    }
    // Sealed, flared tub, thermal blanket seams and a ribbed radiator.
    round([0,0,0],Y,[[.47,.542],[.56,.69],[.633,.753],[1.152,.836],[1.18,.857],[1.29,.86],[1.325,.847]],
      [steel,nickel,0xd0c9ac,aluminium,ivory,nickel],20);
    if(detailed)for(let i=0;i<24;i++){
      const a=i*tau/24;
      rod([.752*Math.sin(a),.628,.752*Math.cos(a)],[.842*Math.sin(a),1.17,.842*Math.cos(a)],.009,aluminium,4);
    }
    drum([0,1.33,0],Y,.812,.016,second?nickel:ivory,20);
    drum([0,1.34,.831],X,.044,.528,steel);
    if(second){
      for(let j=-7;j<=7;j++){
        const x=j*.097,d=Math.sqrt(.79**2-x*x);
        rod([x,1.341,-d],[x,1.341,d],.014,aluminium,4);
      }
      // LROC resolves a separate open solar lid behind the second rover.
      const tilt=.62,normal=[0,Math.cos(tilt),-Math.sin(tilt)],up=[0,Math.sin(tilt),Math.cos(tilt)];
      const p=plus([0,1.358,.827],up,.836);
      round(p,normal,[[-.11,.685],[-.052,.817],[-.021,.852],[.027,.852]],[ivory,aluminium,white],20);
      drum(plus(p,normal,.034),normal,.814,.018,cell,20);
      if(detailed)for(let j=-8;j<=8;j++){
        const x=j*.091,d=Math.sqrt(.81**2-x*x),q=plus(p,normal,.045);
        for(const [a,b] of [[X,up],[up,X]]){
          const mid=plus(q,a,x);
          rod(plus(mid,b,-d),plus(mid,b,d),.0035,nickel,3);
        }
      }
      for(const side of sides)rod([side*.43,1.19,.738],plus(plus(p,up,-.396),X,side*.43),.022,nickel);
    }else{
      round([0,1.33,0],Y,[[0,.848],[.043,.845],[.098,.683],[.118,.235]],[nickel,ivory,white],20);
    }
    // Side panoramas and the stereo TV pair ahead of the tub.
    for(const side of sides){
      for(const z of [-.335,.335]){
        const p=[side*.785,.957,z];
        drum(p,X,.081,.253,ivory);
        drum(plus(p,X,side*.131),X,.058,.022,glass);
      }
      const p=[side*.222,.912,-.812];
      drum(p,Z,.122,.277,aluminium);
      drum(plus(p,Z,-.139),Z,.11,.093,graphite);
      drum(plus(p,Z,-.192),Z,.067,.02,glass);
      box([side*.222,1.028,-.942],.24,.02,.178,ivory);
    }
    if(second){
      rod([-.372,1.014,-.701],[-.372,1.69,-.77],.029,nickel);
      drum([-.372,1.68,-.803],Z,.075,.213,ivory);
      drum([-.372,1.68,-.919],Z,.061,.033,glass);
      rod([.49,.747,-.631],[.49,.727,-3.12],.016,aluminium);
      drum([.49,.727,-3.119],Z,.057,.143,steel);
    }
    // Fourteen French laser reflectors in two rows, behind the low-gain horn.
    const p=[0,1.225,-.876],normal=norm([0,second?.77:.64,second?-.64:-.77]);
    const up=[0,-normal[2],normal[1]],face=g.rect(.44,.19);
    g.shell(p,normal,[[-.042,face],[.014,face]],[steel]);
    for(const row of sides)for(let i=-3;i<=3;i++){
      const corner=plus(plus(plus(p,X,i*.059),up,row*.045),normal,.02);
      drum(corner,normal,.026,.017,0xb4d1df,6);
    }
    rod([.54,.922,-.499],[.556,1.727,-.605],.023,aluminium);
    round([.556,1.67,-.605],Y,[[0,.034],[.24,.121],[.263,.121]],[ivory,steel]);
    rod([-.59,1.026,-.462],[-.697,1.717,-.556],.026,aluminium);
    const hub=[-.697,1.717,-.556],direction=norm([-.34,.74,-.716]);
    drum(hub,direction,.142,.055,ivory);
    rod(hub,plus(hub,direction,.612),.009,nickel);
    if(detailed){
      const a=norm(g.cross(direction,X)),b=g.cross(a,direction);
      const helix=t=>plus(plus(plus(hub,direction,t*.594),a,.051*Math.cos(t*5*tau)),b,.051*Math.sin(t*5*tau));
      for(let i=0;i<40;i++)rod(helix(i/40),helix((i+1)/40),.005,brass,3);
    }
    // Rear isotope heater and free-running odometer wheel.
    rod([0,.61,.64],[0,.58,1.032],.066,nickel);
    drum([0,.606,1.045],Y,.151,.237,steel);
    drum([0,.742,1.045],Y,.186,.035,ivory);
    rod([0,.389,.757],[0,.132,1.328],.022,aluminium);
    drum([0,.132,1.328],X,.131,.043,graphite);
    drum([0,.132,1.328],X,.075,.054,nickel);
  }

  const refs={
    lroc:['LROC · Wagner et al., surface coordinates','https://lroc.im-ldi.com/images/938'],
    survey:['NASA · Surveyor lander diagram','https://ntrs.nasa.gov/api/citations/19670028006/downloads/19670028006.pdf#page=12'],
    scale:['NASA · Surveyor dimensions','https://www.nasa.gov/wp-content/uploads/2023/04/sp-4012v2.pdf#page=332'],
    kt:['Luna 16 · Assembly and sample drill diagrams','https://www.drewexmachina.com/2020/09/12/luna-16-the-first-robotic-sample-return/'],
    sample:['LROC · Luna 23 and 24 in Mare Crisium','https://lroc.im-ldi.com/images/461'],
    first:['LROC · Luna 17 and Lunokhod 1','https://lroc.im-ldi.com/images/402'],
    second:['LROC · Luna 21 and Lunokhod 2','https://lroc.im-ldi.com/images/699'],
    drawing:['NASA · Lunokhod layout and wheel dimensions','https://ntrs.nasa.gov/api/citations/19890003491/downloads/19890003491.pdf#page=63'],
    optics:['NASA ILRS · Laser reflector arrays','https://ilrs.gsfc.nasa.gov/missions/satellite_missions/current_missions/ap11_general.html'],
    parking:['Lunokhod · Estimated parking directions','https://www.researchgate.net/publication/257528298_About_the_difference_in_performance_of_twin_retroreflector_arrays_mounted_on_the_Lunokhod_rovers']
  };
  const uncertainty={survey1:5.6,survey3:2.6,survey5:11.9,survey6:6.7,survey7:3.5,luna16:3.7,
    luna17:.5,lunokhod1:3.8,luna20:4.3,luna21:13.4,lunokhod2:7.5,luna23:3,luna24:3.7};
  const objects=[];
  function add(id,name,year,lat,lon,model,note,sources,heading){
    objects.push({id,name,year,lat,lon,model,country:model==='survey'?'USA':'USSR',
      location:'LROC · ±'+uncertainty[id]+' m',note,refs:['lroc',...sources],...(heading==null?{}:{heading})});
  }
  function lander(n,year,lat,lon,note){
    const id='survey'+n,name='Surveyor '+n;
    refs[id]=['NASA · '+name,'https://science.nasa.gov/mission/surveyor-'+n+'/'];
    add(id,name,year,lat,lon,'survey',note,[id,'survey','scale']);
  }
  lander(1,1966,-2.4745,-43.3398,'The first US soft lander sits in Oceanus Procellarum. Its mast carries a flat antenna and a solar panel. Their angles are illustrative.');
  lander(3,1967,-3.0162,-23.4180,'Apollo 12 astronauts removed the camera and soil scoop in 1969. The model shows the remaining frame and sampler arm.');
  lander(5,1967,1.4551,23.1943,'A small alpha-scattering instrument sampled soil in Mare Tranquillitatis. Its position beside the lander is approximate.');
  lander(6,1967,.4742,-1.4275,'The lander fired its engines again and hopped to a second spot in Sinus Medii. LROC mapped the final position.');
  lander(7,1968,-40.9812,-11.5127,'Near Tycho, the sampler helped deploy the chemistry instrument. The model approximates their final positions.');
  add('luna16','Luna 16',1970,-.5137,56.3638,'sample',
    'The descent stage and short sampling arm stayed in Mare Fecunditatis when the first robotic lunar sample left for Earth. The arm pose is approximate.',['sample','kt']);
  add('luna17','Luna 17',1970,38.23764,-35.00163,'carrier',
    'Two pairs of ramps extend from the empty landing platform. Lunokhod 1 used the eastern pair. The ramp heading is approximate.',['first'],90);
  add('lunokhod1','Lunokhod 1',1970,38.3150,-35.0081,'lunokhod',
    'The rover stopped north of Luna 17. Its laser reflector still faces outward. The eastward heading and closed night lid are reconstructed.',['first','drawing','optics','parking'],90);
  add('luna20','Luna 20',1972,3.7863,56.6242,'sample',
    'The descent stage remained in the highlands after the sample capsule departed. The drill position is illustrative.',['sample','kt']);
  add('luna21','Luna 21',1973,25.9994,30.4076,'carrier',
    'LROC shows ramps running northwest to southeast across the platform. Lunokhod 2 rolled down the northwest side.',['second'],315);
  add('lunokhod2','Lunokhod 2',1973,25.8323,30.9222,'lunokhod',
    'The rover stopped in Le Monnier crater with its solar lid open. Its approximate southeast heading follows the LROC image interpretation.',['second','drawing','optics'],135);
  add('luna23','Luna 23',1974,12.6667,62.1511,'sample',
    'The lander fell onto its side with its ascent stage and return capsule attached. Its tilt and the extent of damage are uncertain.',['sample','kt']);
  add('luna24','Luna 24',1976,12.7142,62.2129,'sample',
    'The descent stage stayed near a crater rim in Mare Crisium after the drill recovered a core. The coring assembly is approximate.',['sample','kt']);
  registerHardware({refs,models:{survey,sample:kt,carrier:kt,lunokhod},objects});
})();
