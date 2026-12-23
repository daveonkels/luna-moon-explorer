// Surface hardware, modelled in metres. Published dimensions set the scale.
// Foil folds, instrument housings, deployment angles and surviving poses
// are interpretations of mission illustrations and photographs.
(()=>{
  const foil=0xd59839,amber=0xac6320,gold=0xf4c362,cream=0xf5f1e4,
    pale=0xc9ced1,steel=0x8f969b,carbon=0x33353d,black=0x121724,
    cell=0x1e3560,glass=0x477aaa,copper=0x944727;

  // A panel is specified by a centre and two orthogonal directions.
  // The photovoltaic face lies on the positive side of their cross product.
  function panel(g,p,u,v,w,h,n,m){
    const {plus,cross,quad,detailed}=g,N=cross(u,v);
    const at=(x,y,t)=>plus(plus(plus(p,u,x),v,y),N,t);
    function face(x,y,a,b,t,color){
      quad(at(x,y,t),at(a,y,t),at(a,b,t),at(x,b,t),color);
    }
    const x=w/2,y=h/2,f=.014;
    face(-x,-y,x,y,.009,pale);
    face(-x,y,x,-y,-.009,amber);
    for(const s of g.sides){
      quad(at(s*x,-y,-.009),at(s*x,y,-.009),at(s*x,y,.009),at(s*x,-y,.009),steel);
      quad(at(-x,s*y,-.009),at(x,s*y,-.009),at(x,s*y,.009),at(-x,s*y,.009),steel);
    }
    face(-x+f,-y+f,x-f,y-f,.010,cell);
    const gap=detailed?.002:.0035;
    for(let i=1;i<n;i++){
      const t=-x+f+(w-2*f)*i/n;
      face(t-gap,-y+f,t+gap,y-f,.011,i%4?glass:pale);
    }
    for(let i=1;i<m;i++){
      const t=-y+f+(h-2*f)*i/m;
      face(-x+f,t-gap,x-f,t+gap,.012,i%3?glass:steel);
    }
    if(detailed)for(let i=0;i<n;i++){
      const t=-x+f+(w-2*f)*(i+.5)/n;
      face(t-.0007,-y+f,t+.0007,y-f,.0115,steel);
    }
  }
  function dish(g,p,d,r){
    const {round,drum,plus,cross,norm,rod}=g;
    const n=norm(d),u=norm(cross(n,g.X)),v=cross(n,u);
    round(p,n,[[-.21*r,.17*r],[-.16*r,.46*r],[-.09*r,.76*r],[0,r],[.04*r,r]],
      [steel,cream,pale,cream],16,false);
    round(p,n,[[.04*r,r],[-.04*r,.76*r],[-.115*r,.47*r],[-.16*r,.12*r]],
      [cream,cream,cream],16,false);
    drum(plus(p,n,-.2*r),n,.2*r,.12*r,steel);
    const head=plus(p,n,r*.44);
    for(let i=0;i<3;i++){
      const angle=i*g.tau/3;
      rod(plus(plus(p,u,.9*r*Math.cos(angle)),v,.9*r*Math.sin(angle)),head,r*.017,steel,4);
    }
    drum(head,n,.081*r,.16*r,black,8);
  }
  function nozzle(g,p,axis,r,length){
    g.round(p,axis,[[0,r*.54],[.2*length,r*.42],[.73*length,.84*r],[length,r],[length,r*.91],[.4*length,r*.35]],
      [steel,copper,carbon,steel,black],12,false);
    g.drum(g.plus(p,axis,.38*length),axis,.37*r,.015,black);
  }
  function gear(g,x,z,y,dx,dz,pad){
    const {Y,round,rod,box,plus,sides}=g;
    const a=[x,y,z],b=[dx,.108,dz],r=[dx,.045,dz];
    round(r,Y,[[-.045,pad*.72],[-.012,pad],[.016,pad],[.046,pad*.54],[.057,pad*.29]],
      [amber,gold,foil,steel],12);
    rod(a,b,.048,steel);
    const axis=plus(b,a,-1),place=t=>plus(a,axis,t);
    rod(place(.03),place(.49),.078,foil);
    rod(place(.49),place(.55),.083,cream);
    rod(place(.72),place(.91),.059,gold);
    for(const s of sides){
      const v=s<0?[x*.37,y*.61,z]:[x,y*.61,z*.37];
      rod(v,place(.7),.029,pale);
      rod(v,g.plus(v,g.plus(place(.7),v,-1),.48),.038,amber);
      box(v,.11,.11,.11,steel,.018);
    }
    box(a,.18,.14,.18,foil,.03);
    if(g.detailed)for(let i=1;i<=4;i++)rod(place(i*.085),place(i*.085+.014),.081,gold);
  }
  function ramp(g,start,end,span,width){
    const {box,rod,quad,sides,plus}=g;
    const d=plus(end,start,-1);
    for(const s of sides){
      const at=(t,u,y=0)=>plus([s*span+u,start[1]+y,start[2]],d,t);
      const w=width/2;
      quad(at(0,-w),at(1,-w),at(1,w),at(0,w),pale);
      for(const j of sides)rod(at(0,w*j),at(1,w*j),.019,steel,4);
      const n=g.detailed?24:12;
      for(let i=0;i<n;i++){
        const t=i/n;
        quad(at(t,-w,.005),at(t+.32/n,-w,.005),at(t+.32/n,w,.005),at(t,w,.005),carbon);
      }
      box(at(.5,0,-.028),width+.04,.05,.11,amber);
    }
    for(const t of [.04,.5,.95]){
      const p=plus(start,d,t);
      rod(plus(p,g.X,-span),plus(p,g.X,span),.021,steel);
    }
  }
  function insignia(g,x,y,z,scale=1){
    g.box([x,y,z],.30*scale,.20*scale,.006,0xd2221c);
    for(const [cx,cy,size] of [[-.10,.05,.03],[-.05,.08,.01],[-.03,.06,.01],[-.03,.03,.01],[-.05,.01,.01]]){
      const p=[x+cx*scale,y+cy*scale,z-.004],r=size*scale;
      const tip=i=>[p[0]+r*Math.sin(i*g.tau/5),p[1]+r*Math.cos(i*g.tau/5),p[2]];
      for(let i=0;i<5;i++)g.triangle(tip(i),tip(i+2),tip(i+3),0xffda36);
    }
  }

  // Chang'e 3 and 4 share their landing gear, bus and rover transfer
  // mechanism. On 5 and 6 a central launch interface replaces the rover.
  function change(g,flight){
    const {box,rod,round,drum,shell,rect,X,Y,Z,sides,plus,norm}=g;
    const sample=flight>=5;
    const deck=sample?1.91:1.96;
    shell([0,0,0],Y,[[.83,rect(1.74,1.66,.39)],[.93,rect(2.13,2.04,.42)],
      [1.01,rect(2.22,2.12,.45)],[deck-.07,rect(2.22,2.12,.45)],[deck,rect(2.15,2.09,.41)]],
      [carbon,amber,foil,gold]);
    nozzle(g,[0,.86,0],[0,-1,0],.34,.56);
    for(const s of sides){
      for(const t of sides){
        gear(g,s*.857,t*.825,1.62,s*1.68,t*1.68,.196);
        box([s*.91,1.78,t*.80],.21,.22,.20,steel,.035);
        nozzle(g,[s*.99,1.82,t*.81],[s,0,0],.055,.16);
        nozzle(g,[s*.93,1.82,t*.9],[0,0,t],.052,.13);
        drum([s*.74,1.085,t*.81],Y,.137,.31,gold);
        rod([s*.89,1.94,t*.48],[s*1.42,1.87,t*.29],.024,pale);
        box([s*.61,deck+.053,t*.66],.33,.104,.28,t===1?cream:steel,.032);
      }
      // Flat fold-out photovoltaic wings, two hinged leaves per side.
      rod([s*1.05,1.88,0],[s*1.58,1.88,0],.052,steel);
      for(const i of [0,1])panel(g,[s*(1.93+i*1.135),1.895,0],Z,X,1.57,1.115,12,8);
      for(const z of [-.60,0,.60]){
        drum([s*2.497,1.889,z],Z,.029,.16,foil,8);
        box([s*2.497,1.865,z],.128,.029,.109,steel);
        if(g.detailed)rod([s*1.46,1.875,z],[s*3.55,1.875,z],.012,pale,4);
      }
      for(let i=0;i<5;i++){
        const z=-.49+.245*i;
        box([s*1.113,1.415,z],.019,.765,.219,i%2?gold:foil,.004);
        if(g.detailed)rod([s*1.126,1.12,z-.09],[s*1.126,1.715,z+.085],.006,amber,4);
      }
      box([s*.53,1.46,-1.065],.20,.70,.074,amber,.02);
      for(const j of [0,1,2])box([s*.53,1.24+.22*j,-1.107],.17,.16,.022,cream);
    }
    box([0,1.34,-1.078],.68,.45,.085,cream,.035);
    insignia(g,0,1.34,-1.124,1.55);
    drum([0,1.79,-1.08],Z,.118,.17,pale);
    drum([0,1.79,-1.18],Z,.085,.037,black);
    drum([0,1.79,-1.204],Z,.058,.016,glass);
    if(!sample){
      // The local +Z rails point north on Chang’e 3 and south on Chang’e 4.
      for(const s of sides){
        box([s*.43,deck+.043,.01],.17,.079,2.02,pale);
        rod([s*.43,deck+.08,1],[s*.43,.40,2.38],.046,amber);
        rod([s*.53,1.08,1.03],[s*.43,.41,2.38],.028,pale);
      }
      ramp(g,[0,.40,1.73],[0,.035,3.12],.43,.29);
      rod([-.72,deck,-.55],[-.72,2.31,-.55],.058,steel);
      dish(g,[-.72,2.37,-.55],[-.37,.91,-.34],.408);
      box([.80,deck+.24,.06],.22,.51,.24,cream,.035);
      box([.80,deck+.55,.06],.32,.17,.23,steel,.028);
      for(const x of [.715,.885])drum([x,deck+.55,-.075],Z,.054,.065,black);
      if(flight===4){
        const p=[.12,deck+.24,-.83];
        drum([p[0],deck+.12,p[2]],Y,.11,.27,cream);
        for(let i=0;i<3;i++){
          const a=i*g.tau/3,axis=norm([Math.SQRT2*Math.cos(a),1,Math.SQRT2*Math.sin(a)]);
          rod(p,plus(p,axis,5),.013,pale,5);
          rod(p,plus(p,axis,.22),.031,steel);
        }
      }else{
        box([.71,deck+.17,.65],.36,.32,.52,pale,.043);
        drum([.71,deck+.37,.65],Y,.134,.112,carbon);
        drum([.71,deck+.436,.65],Y,.104,.035,glass);
      }
      return;
    }
    // Only the stage left on the surface. Keep the exhaust path and
    // the four ascender supports exposed, with sampling tools to one side.
    drum([0,deck+.008,0],Y,.602,.022,carbon,20);
    round([0,deck,0],Y,[[.013,.635],[.12,.58],[.12,.515],[.02,.49]],
      [steel,pale,black],20,false);
    for(const s of sides)for(const t of sides){
      const p=[s*.611,deck+.13,t*.61];
      drum(p,Y,.089,.25,steel,8);
      drum(plus(p,Y,.128),Y,.105,.026,cream,8);
    }
    box([-.76,1.47,.75],.41,1.29,.48,gold,.08);
    drum([-.77,1.28,.995],Y,.097,1.97,pale,8);
    rod([-.77,.05,.995],[-.77,2.41,.995],.044,steel);
    for(const y of [.58,1.18,1.85])box([-.77,y,.995],.29,.12,.27,amber,.05);
    const joints=[[.89,1.73,-.55],[1.32,1.575,-1.01],[.95,1.065,-1.48],[.19,1.09,-1.56]];
    joints.forEach((p,i)=>{
      if(i)rod(joints[i-1],p,.054,cream);
      drum(p,Z,.105,.185,steel,9);
      drum(plus(p,Z,-.095),Z,.068,.021,gold,8);
    });
    box([.07,1.055,-1.56],.24,.14,.16,carbon,.029);
    rod([-.80,deck,-.46],[-.80,deck+.28,-.46],.045,steel);
    dish(g,[-.8,deck+.3,-.46],[-.15,.91,-.38],.26);
    rod([.21,deck,-.94],[.21,deck+.55,-.94],.011,pale);
    insignia(g,.36,deck+.43,-.94);
    if(flight===6){
      box([.87,deck+.084,.19],.26,.19,.345,cream,.03);
      drum([.87,deck+.20,.19],Y,.092,.065,black,8);
      for(const s of sides)rod([s*.2,1.45,1.06],[s*.2,1.45,1.20],.05,steel);
    }
  }
  function rover(g,india,second=false){
    const {box,drum,rod,sides,X,Y,Z}=g;
    const {radius:r,gauge,width,lugs}=india?wheelProfiles.pragyan:wheelProfiles.yutu;
    const x=gauge/2,z=india?.352:.515;
    const y=india?.305:.555,w=india?.565:.836,h=india?.18:.34,d=india?.788:1.24;
    const top=y+h/2;
    box([0,y,0],w,h,d,second?pale:foil,.052);
    box([0,top-.011,0],w+.016,.025,d+.017,cream,.045);
    for(const s of sides){
      const hub=[s*x*.88,.96*y,0];
      drum(hub,X,.40*r,.086,steel,8);
      for(const i of [-1,0,1]){
        const p=[s*x,r,z*i],k=[s*x*.96,y*.77,z*i*.85];
        rod(hub,k,.156*r,gold);rod(k,p,.145*r,steel);
        drum(p,X,.964*r,width,carbon,16);
        drum(p,X,.84*r,r*1.12,steel,14);
        drum(p,X,.65*r,r*1.15,black,12);
        drum(p,X,.31*r,r*1.25,foil,10);
        const n=g.detailed?lugs:lugs/2;
        for(let j=0;j<n;j++){
          const theta=j*g.tau/n,b=Math.sin(theta),c=Math.cos(theta);
          const tread=t=>[x*s+t*width,r+r*.97*c,z*i+r*.97*b];
          if(india)rod(tread(-.5),tread(.5),.04*r,pale,4);
          else rod(tread(0),tread(j%2?-.5:.5),.04*r,pale,4);
          if(j%2===0)rod([x*s+s*.59*r,r,z*i],
            [x*s+s*.59*r,r+r*.79*c,z*i+r*.79*b],.032*r,steel,4);
        }
      }
      // Front navigation cameras.
      const eye=[s*w*.29,top-.084,-d/2-.032];
      box(eye,.099,.095,.087,cream,.018);
      drum(g.plus(eye,Z,-.059),Z,.036,.041,black,10);
      drum(g.plus(eye,Z,-.082),Z,.024,.012,glass,10);
      box([s*w*.47,y,.17],.069,.16,d*.4,amber,.017);
    }
    if(india){
      // A single upright array hinged along the rover's starboard edge.
      const v=g.norm([.14,1,0]);
      panel(g,[.286,.66,0],[0,0,-1],v,.83,.514,12,7);
      for(const s of sides){
        rod([.05,top,s*.26],[.291,.689,s*.26],.009,pale);
        drum([.25,top,s*.26],Z,.028,.083,steel,6);
        box([s*.089,top+.008,.073],.152,.02,.52,cream,.01);
      }
      box([0,.163,.281],.128,.12,.109,steel,.016);
      drum([0,.095,.281],Y,.048,.04,carbon);
    }else{
      for(const s of sides){
        panel(g,[s*.716,top+.022,.019],Z,X,1.15,.572,13,7);
        for(const j of sides)rod([s*.388,top,j*.32],[s*.872,top,j*.32],.016,steel);
        rod([s*.348,y,.61],[s*.42,y+.075,1.22],.009,pale,4);
      }
      drum([0,1.061,-.32],Y,.056,.71,foil,9);
      for(const elev of [.807,1.27,1.366])drum([0,elev,-.32],Y,.078,.06,steel,8);
      box([0,1.429,-.32],.36,.142,.136,cream,.022);
      for(const s of sides){
        drum([s*.132,1.43,-.406],Z,.047,.079,carbon,9);
        drum([s*.132,1.43,-.451],Z,.031,.016,glass,8);
      }
      rod([-.18,top,.286],[-.18,.942,.286],.038,pale);
      dish(g,[-.18,.992,.286],[.4,1,.27],.204);
      box([.23,top+.043,.28],.26,.085,.37,cream,.03);
      rod([.26,top,.18],[.26,.98,.18],.012,carbon);
      if(!second){
        // The first Yutu carried an articulated spectrometer arm.
        const pivot=[-.156,.465,-.639],elbow=[.112,.421,-.753],probe=[-.089,.298,-.825];
        for(const p of [pivot,elbow])drum(p,Z,.061,.094,pale,9);
        rod(pivot,elbow,.026,amber);
        rod(elbow,probe,.023,steel);
        drum(probe,Y,.065,.099,cream,10);
        drum(g.plus(probe,Y,-.055),Y,.051,.016,black);
      }
    }
  }
  function vikram(g){
    const {sides,rod,box,drum,shell,rect,X,Y,Z}=g;
    shell([0,0,0],Y,[[.52,rect(1.86,1.86,.24)],[.64,rect(2,2,.32)],
      [.88,rect(2,2,.32)],[1.63,rect(1.32,1.32,.18)],[1.686,rect(1.28,1.28,.15)]],
      [amber,foil,gold,cream]);
    for(const s of sides){
      for(const t of sides){
        gear(g,s*.718,t*.718,1.09,s*1.32,t*1.32,.177);
        nozzle(g,[s*.6,.545,t*.6],[0,-1,0],.142,.314);
        box([s*.585,1.506,t*.585],.112,.158,.124,steel,.02);
        rod([s*.603,1.52,t*.61],[s*.87,.801,t*.816],.018,cream);
        nozzle(g,[s*.835,.852,t*.64],[s,0,0],.049,.15);
      }
      panel(g,[.848*s,1.255,0],[0,0,-s],g.norm([-.46*s,1,0]),1.075,.792,16,9);
      box([s*.738,.737,0],.554,.14,1.156,amber,.022);
      for(let i=-2;i<=2;i++)box([s*1.024,.735,i*.208],.044,.097,.153,cream,.01);
      box([s*.526,1.035,.966],.22,.346,.11,pale,.031);
      drum([s*.526,1.061,1.044],Z,.061,.077,black);
      rod([s*.349,.82,1],[s*.349,.527,2.019],.019,steel);
      box([s*.36,1.731,.31],.305,.128,.278,foil,.038);
    }
    panel(g,[0,1.255,-.846],[-1,0,0],g.norm([0,1,.46]),1.12,.791,16,9);
    box([0,1.05,.922],.856,.753,.17,carbon,.048);
    box([0,1.06,1.017],.746,.598,.024,black);
    ramp(g,[0,.728,1.03],[0,.027,3.02],.315,.251);
    drum([0,1.735,0],Y,.344,.109,pale,16);
    drum([0,1.804,0],Y,.281,.032,cream,16);
    for(const s of sides){
      drum([s*.424,1.816,-.33],Y,.085,.31,steel);
      drum([s*.424,1.976,-.33],Y,.114,.043,cream);
    }
    // RAMBHA probe boom, ChaSTE probe and the small retroreflector.
    const p=[.363,2.31,.886];
    rod([.36,1.7,.35],p,.017,steel);
    g.sphere(p,.035,pale,8);
    rod([-1,.714,.04],[-1.561,.04,.04],.023,pale);
    drum([-1.56,.097,.04],Y,.044,.189,steel,8);
    g.sphere([-.42,1.804,.321],.051,cream,8);
  }
  function slim(g){
    // The nose is down and the remaining nozzle points into the sky.
    // The power-generating face looks west from this attitude.
    const {rod,box,drum,round,Y,Z,X,sides,plus,norm}=g;
    const up=norm([.104,1,0]),across=[up[1],-up[0],0];
    const at=(x,y,z)=>plus(plus([0,.037,z],up,y),across,x);
    const tank=at(0,1.143,0);
    round(tank,Z,[[-.855,.22],[-.79,.51],[-.593,.741],[-.453,.779],
      [.453,.779],[.593,.741],[.79,.51],[.855,.22]],[gold,foil,gold,foil,gold,foil,gold],18);
    for(const z of [-.53,-.18,.18,.53])drum(at(0,1.143,z),Z,.778,.051,amber,16);
    for(const s of sides){
      rod(at(-.568,.231,s*.643),at(-.568,1.98,s*.643),.052,pale);
      rod(at(-.57,1.91,s*.66),at(.593,1.873,s*.657),.048,steel);
      rod(at(-.51,.304,s*.631),at(.671,.469,s*.708),.053,foil);
      rod(at(.61,.442,s*.685),at(.621,1.891,s*.658),.041,steel);
      for(const y of [.548,1.729]){
        const p=at(.854,y,s*.985);
        rod(at(.431,y,s*.503),p,.032,pale);
        rod(at(.511,y+s*.292,s*.541),p,.021,steel);
        g.sphere(p,.116,gold,9);
        box(at(-.301,y,s*.781),.302,.231,.195,amber,.029);
        for(const n of [-1,1])nozzle(g,at(-.292+n*.084,y,s*.857),[0,0,s],.043,.101);
      }
      rod(at(0,.515,s*.462),at(-.43,.055,s*.433),.068,steel);
      box([-.395,.076,s*.44],.29,.152,.31,gold,.032);
      box(at(.09,.301,s*.19),.419,.421,.31,foil,.061);
      drum(at(.402,1.96,s*.541),up,.154,.29,gold,10);
    }
    // Open launch adapter ring, opposite the thin-film array.
    round(at(.697,1.166,0),across,[[0,.717],[.166,.691],[.199,.717],[.199,.646],[0,.629]],
      [amber,cream,pale,steel],24,false);
    for(const z of [-.353,.353]){
      panel(g,at(-.801,1.147,z),Z,up,.684,1.564,9,22);
      rod(at(-.8,1.896,z),at(-.428,1.84,z),.032,steel);
      rod(at(-.8,.408,z),at(-.429,.442,z),.032,steel);
    }
    // One ceramic engine bell separated during the descent.
    rod(at(-.524,1.917,-.618),at(-.524,1.917,.618),.067,pale);
    for(const s of sides){
      const p=at(-.181,1.951,s*.473);
      rod(at(.403,1.939,s*.551),p,.072,foil);
      drum(p,up,.163,.34,steel);
      if(s>0)nozzle(g,plus(p,up,.148),up,.241,.49);
      else drum(plus(p,up,.178),up,.109,.043,black);
    }
    box(at(-.53,.744,-.778),.261,.304,.18,cream,.029);
    drum(at(-.527,.745,-.888),Z,.086,.097,black);
    drum(at(-.527,.745,-.94),Z,.072,.021,glass);
    drum(at(.078,1.151,.901),Z,.155,.123,cream);
    rod(at(.038,1.77,-.061),at(.163,2.272,-.074),.025,pale);
    drum(at(.163,2.272,-.074),Y,.093,.083,cream,8);
  }
  // Anchor approximate rover locations to the lander on the local DEM.
  const degree=1737400*Math.PI/180;
  function offset(lat,lon,east,north){
    return {lat:lat+north/degree,lon:lon+east/(degree*Math.cos(lat*Math.PI/180))};
  }
  registerHardware({
    refs:{
      ce3:['LROC · 2016 surface coordinates and uncertainties','https://lroc.im-ldi.com/data/support/downloads/2016_LROC_Coordinates_of_Human_Features.pdf#page=2'],
      gear:['China Space Report · Landing gear span and clearance','https://chinaspacereport.wordpress.com/spaceflight/change3/'],
      fixes:['Liu et al. · Yutu navigation fixes, table 3','https://doi.org/10.1007/s11433-014-5612-0'],
      pair:['CNSA · Chang’e 3 and Yutu photograph one another','https://www.cnsa.gov.cn/english/n6465652/n6465653/c6479371/content.html'],
      rabbits:['NASA / LROC · Yutu and Yutu-2 drawings','https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/l/LROC_rovers_of_the_solar_system.pdf#page=11'],
      ce4:['LROC · Chang’e 4 stereo landing map','https://lroc.im-ldi.com/images/1100'],
      radio:['ISSI Beijing · Three deployed antennas, figure 5','https://issibj.ac.cn/publications/taikong/202201/P020240923508086211312.pdf#page=13'],
      sighting:['LROC · Yutu-2 positions, frame M1523008474','https://lroc.im-ldi.com/geojson/luna_change_4_rover_points.geojson'],
      frames:['LROC · Chang’e 4 orbital imagery and traverse','https://lroc.im-ldi.com/featured_sites/chang-e-4-landing-site/zoomable-traverse'],
      traverse:['Zhang et al. · Yutu-2 traverse through March 2024, figure 2','https://yuqiqian.com/wp-content/uploads/2025/07/2025_zhang_subsurface-structure-of-a-buried-eratosthenian-crater-on-the-far-side-of-the-moon.pdf#page=3'],
      ce5:['LROC · Chang’e 5 orbital image and location','https://lroc.im-ldi.com/images/1172'],
      liftoff:['CNSA · Chang’e 5 ascent from the landing stage','https://www.cnsa.gov.cn/n6758823/n6758844/n6760243/n6760244/c6810747/content.html'],
      return5:['Science China · Sample-return spacecraft design','https://www.sciengine.com/doi/10.1360/SST-2021-0111'],
      ce6:['LROC · Chang’e 6 after the ascent','https://lroc.im-ldi.com/images/1374'],
      portrait:['CNSA · Chang’e 6 on the surface before liftoff','https://www.cnsa.gov.cn/n6758823/n6758844/n10518102/n10518147/c10543444/content.html'],
      flags:['Wuhan Textile University · Flags of Chang’e 5 and 6','https://english.wtu.edu.cn/info/1018/2152.htm'],
      hop:['The Astrophysical Journal · Vikram’s post-hop position','https://doi.org/10.3847/1538-4357/ae5228'],
      isro:['ISRO · Lander and rover specifications and images','https://www.isro.gov.in/NSPD2025/assets/pdf/CH3_Landing_Brochure.pdf'],
      route:['P. J. Stooke · Pragyan’s final stop, figures 1 and 2','https://www.hou.usra.edu/meetings/lpsc2025/pdf/1025.pdf#page=2'],
      reflector:['NASA Goddard · Lunar laser retroreflector locations','https://pgda.gsfc.nasa.gov/products/101'],
      jaxa:['JAXA · SLIM configuration and dimensions','https://global.jaxa.jp/countdown/slim/SLIM-mediakit-EN_2310.pdf#page=8'],
      attitude:['ISAS / JAXA · Surface photograph and nozzle separation','https://cosmos.isas.jaxa.jp/landing-on-the-moon-behind-the-scenes-of-the-night-when-slim-made-history/'],
      landing:['JAXA · Descent and final attitude','https://global.jaxa.jp/press/2024/01/file/jaxa_doc01_20240125_e.pdf'],
      laser:['NASA and JAXA · Locating the tilted reflector','https://science.nasa.gov/solar-system/nasa-jaxa-bounce-laser-beam-between-moons-surface-and-lunar-orbit/']
    },
    models:{
      ce3(g){change(g,3)},ce4(g){change(g,4)},ce5(g){change(g,5)},ce6(g){change(g,6)},
      yutu(g){rover(g,false)},yutu2(g){rover(g,false,true)},pragyan(g){rover(g,true)},vikram,slim
    },
    objects:[
      {id:'change3',name:'Chang’e 3',country:'China',year:2013,lat:44.1214,lon:-19.5117,
        model:'ce3',heading:180,location:'LROC · ±9.1 m',
        note:'The lander and its empty rover cradle remain in Mare Imbrium. The deployment mechanism is shown lowered.',
        refs:['ce3','pair','gear']},
      {id:'yutu',name:'Yutu',country:'China',year:2013,estimateDigits:4,...offset(44.1214,-19.5117,-13.26,-11.85),
        model:'yutu',heading:55,location:'N0209 · ≈13.3 m W, 11.9 m S of Chang’e 3',
        note:'The final navigation fix is registered to the LROC lander position. The heading follows the last drive segment and the arrays are shown open.',
        refs:['ce3','fixes','rabbits','pair']},
      {id:'change4',name:'Chang’e 4',country:'China',year:2019,lat:-45.4561,lon:177.5885,
        model:'ce4',location:'LROC stereo map · ±3 m',
        note:'The first soft landing on the far side took place in Von Kármán crater. Three five-metre antennas extend from the radio instrument.',
        refs:['ce4','radio']},
      {id:'yutu2',estimateDigits:5,name:'Yutu-2',country:'China',year:2019,lat:-45.43550966206751,lon:177.55175757214016,
        model:'yutu2',heading:306,location:'14 January 2026 · LROC M1523008474',
        note:'The last sighting on this map places Yutu-2 about 782 m west and 624 m north of Chang’e 4. Its heading is inferred from the two latest mapped sightings. Its final location remains unknown.',
        refs:['sighting','frames','ce4','traverse','rabbits']},
      {id:'change5',name:'Chang’e 5',country:'China',year:2020,lat:43.0576,lon:-51.9161,
        model:'ce5',location:'LROC · ±20 m',
        note:'The descent stage served as a launch platform in Oceanus Procellarum. The ascent vehicle departed with samples. The arm’s resting angle is estimated.',
        refs:['ce5','liftoff','return5','flags']},
      {id:'change6',name:'Chang’e 6',country:'China',year:2024,lat:-41.6385,lon:-153.9852,
        model:'ce6',location:'LROC · ±30 m',
        note:'The descent stage remains in Apollo basin after the first sample return from the far side. The model shows the basalt-fibre flag as deployed before liftoff.',
        refs:['ce6','portrait','flags']},
      {id:'chandra3',name:'Chandrayaan-3 · Vikram',country:'India',year:2023,lat:-69.373464,lon:32.319811,
        model:'vikram',location:'Post-hop orbital identification',
        note:'Vikram made a short hop after releasing Pragyan. The position comes from post-hop imaging. Its ramp and temperature probe were redeployed.',
        refs:['hop','reflector','isro']},
      {id:'pragyan',estimateDigits:4,name:'Pragyan',country:'India',year:2023,...offset(-69.37345,32.319845,-24.6,11.7),
        model:'pragyan',heading:59,location:'Final stop · map estimate',
        note:'Pragyan parked northwest of Vikram on 2 September 2023. The map places it about 24.6 m west and 11.7 m north of the original landing point. Its heading follows the final approach.',
        refs:['route','isro','hop']},
      {id:'slim',name:'SLIM',country:'Japan',year:2024,lat:-13.31549,lon:25.24889,
        model:'slim',location:'NASA laser reflector catalogue',
        note:'After losing one engine nozzle, SLIM came to rest on its nose with the solar cells facing west. The tilt is approximate.',
        refs:['reflector','attitude','landing','jaxa','laser']}
    ]
  });
})();
