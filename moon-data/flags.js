// Load after apollo.js. Rebase each mapped offset on Luna's corresponding
// descent stage. Absolute coordinates differ between image control networks.
const fallenLength=2.35,fallenWidth=1.18;
// Each aluminium member is straight. Find the highest terrain along the
// staff and arm, supporting them above intervening bumps. Ease the fabric
// down to the regolith beyond the hoist and top sleeve.
function fitFallenFlag(data,level){
  const a=level(0,0),b=level(0,-fallenLength),c=level(fallenWidth,-fallenLength);
  let lift=0;
  for(let i=1;i<80;i++){
    const t=i/80;
    lift=Math.max(lift,level(0,-fallenLength*t)-a-(b-a)*t,
      level(fallenWidth*t,-fallenLength)-b-(c-b)*t);
  }
  const cloth=data.slice();
  for(let i=0;i<data.length;i+=9){
    const x=data[i],z=data[i+2];
    const support=a-(b-a)*z/fallenLength+(c-b)*x/fallenWidth+lift;
    const free=clamp(Math.min(x,z+fallenLength)/.19,0,1);
    cloth[i+1]+=free>0?support+(level(x,z)-.004-support)*free*free*(3-2*free):support;
  }
  return cloth;
}
(()=>{
  const refs={
    lroc:['LROC · Flag shadows from orbit','https://lroc.im-ldi.com/images/537'],
    status:['NASA · Evidence and uncertainties at all six sites','https://www.nasa.gov/wp-content/uploads/static/history/alsj/ApolloFlags-Condition.html'],
    assembly:['NASA · Lunar flag assembly, CR-188251','https://ntrs.nasa.gov/citations/19940008327'],
    pose11:['Apollo 11 · Flag measurements, §4.4','https://apollojournals.org/alsj/a11/a11Photogrammetry.html'],
    map15:['Apollo 15 · Figure 5-52 and post-ascent television','https://www.apollojournals.org/alsj/a15/a15FlagDeployment.html'],
    map16:['Apollo 16 · Landing site map','https://apollojournals.org/alsj/a16/D1_field_geo.pdf#page=2'],
    map17:['Haase et al. · Mission relics, table 3','https://elib.dlr.de/131963/1/Haase_et_al-2019-Earth_and_Space_Science.pdf#page=11']
  };
  for(const m of [11,12,14])refs['map'+m]=['LROC · Apollo '+m+' equipment map',
    'https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_APOLLO_'+m];
  for(const m of [12,14,16,17])refs['pose'+m]=['Apollo '+m+' · Site photographs and shadows',
    'https://www.apollojournals.org/alsj/a'+m+'/a'+m+'Flag'+(m===14?'Deployment':'StillAloft')+'.html'];

  // East and north are metres from the LM to the original planting point.
  // Heading rotates local -Z clockwise from north. The arm extends along +X.
  // For the fallen staff heading is the illustrative direction of its fall.
  const sites=[
    // LROC APOLLO_XX_EQUIPMENT.SHP, "Flag" minus "LM descent stage",
    // inverse equidistant cylindrical projection, R = 1,737,400 m.
    [11,-7.053,7.300,316,'LROC map',
      'Aldrin saw the flag fall at liftoff. The mapped planting point anchors this reconstruction. The direction of the fall and the fabric’s survival are unknown.'],
    [12,-5.06,15.88,235,'LROC map',
      'The crossbar latch failed, leaving the flag hanging alongside the pole. Orbital images show its shadow. The folds and direction of the droop are approximate.'],
    [14,-6.87,4.10,225,'LROC map',
      'Ascent footage shows the flag swinging northwest. LROC reported it standing, though the shadow is hard to distinguish from nearby equipment.'],
    // Preliminary Science Report, Fig. 5-52. Range 11 m at 030°,
    // post-ascent support arm azimuth about 067° from the rover TV.
    [15,5.50,9.53,337,'Mission map',
      'Rover television showed the flag standing after liftoff, pointing roughly east-northeast. Its later shadow is hard to resolve in orbital images.'],
    // Fig. 6-13 places the flag northwest, toward the solar wind experiment.
    // Approximate 15 m radial distance. Allow several metres of uncertainty.
    [16,-10.2,11,270,'Map estimate',
      'The pole tilted about 30° at liftoff. LROC recorded a shadow consistent with the flag still aloft. Its estimated position may differ by several metres.'],
    // Haase et al., table 3. LM 20.19091 N 30.77168 E, flag 20.19151 N
    // 30.77149 E. Use their *difference* in the same control network.
    [17,-5.41,18.19,270,'Haase et al.',
      'This larger flag came from Mission Control. Rover television shows it swinging north at liftoff. A shadow is visible in later orbital images.']
  ];
  const deg=Math.PI/180,metresPerDegree=1737400*deg;
  const objects=sites.map(([mission,east,north,heading,method,description])=>{
    const lm=moonHardware.find(o=>o.id==='apollo'+mission);
    const offset=Math.abs(east).toFixed(1)+' m '+(east<0?'W':'E')+' · '+north.toFixed(1)+' m N';
    return {id:lm.id+'flag',name:'Apollo '+mission+' · U.S. flag',country:lm.country,year:lm.year,
      lat:lm.lat+north/metresPerDegree,lon:lm.lon+east/(metresPerDegree*Math.cos(lm.lat*deg)),
      model:'flag',heading,mission,estimateDigits:mission===11||mission===14?5:4,
      location:method+' · ≈'+offset+' of LM',
      note:description+(mission===11?' Colors are illustrative.':' Cloth condition and colors today are unknown.'),
      refs:['map'+mission,mission===15?'status':'pose'+mission,'lroc',mission===17?'map15':'assembly',
        ...([11,14].includes(mission)?['status']:[])]};
  });

  function flag(g,o){
    const {group,rod,drum,triangle,quad,plus,X,Y,Z,tau,detailed}=g;
    const m=o.mission,down=m===11,limp=m===12;
    // Photogrammetry gives Eagle's partially extended arm as 1.18 m.
    // The other flights carried 3 × 5 ft flags except the larger MOCR flag.
    const size=m===17?1.2:1,width=down?fallenWidth:1.524*size,height=down?.83:.9144*size;
    const length=down?fallenLength:limp?2.10:2.21;
    const silver=0xd3d1c7,steel=0x7f8183,brass=0xa7865d;
    const white=down?0x1d3ccbc:0x1f2eddf,red=down?0x1b67e72:0x1ad4148,blue=down?0x1686d7b:0x1344667;
    const tip=down?[0,.023,-length]:[0,length,0],pole=down?[0,0,-1]:Y;
    const arm=limp?[.15,-Math.sqrt(1-.15*.15),0]:X;
    const end=plus(tip,arm,width);
    const poleAt=d=>plus(tip,pole,d-length);

    group([0,0,0],0,()=>{
      // Two-part, 7/8 inch aluminium staff, coupling, hinge and telescopic bar.
      rod(poleAt(0),tip,.0111,silver,9);
      drum(poleAt(.84),pole,.015,.122,steel,9);
      for(const y of [.786,.889])drum(poleAt(y),pole,.0157,.011,silver,8);
      drum(tip,down?Y:Z,.021,.035,steel,9);
      drum(tip,down?Y:Z,.012,.042,brass,8);
      rod(tip,plus(tip,arm,.56*width),.009,silver,7);
      rod(plus(tip,arm,.56*width),end,.006,steel,7);
      drum(end,arm,.009,.017,silver,7);
      drum(poleAt(length-height),pole,.016,.028,white,7);
      if(detailed){
        for(const h of [.047,.067,.086])drum(poleAt(h),pole,.0117,.006,steel,7);
        drum(plus(tip,arm,.56*width),arm,.011,.022,steel,7);
      }

      // No wind animation. The top sleeve and hoist constrain the cloth.
      // Fixed diagonal creases fan out from the corners and gather at folds.
      function fabric(u,v){
        const wrinkle=.56*Math.sin(tau*(3.7*u+.5*v))+.29*Math.sin(tau*(7*u-.81*v))
                     +.15*Math.sin(tau*(11*u+1.34*v));
        const ease=Math.min(1,6*u)*Math.min(1,4*v);
        if(down){
          // Represent a fallen assembly lying in shallow, rumpled folds.
          return [.012+u*(width-.018)+.024*ease*Math.sin(11*v+6*u),
            .029+ease*(.021+.042*wrinkle),-length+v*height+.027*ease*Math.sin(13*u+v)];
        }
        if(limp){
          // Failed pivot. The unsupported free edge collects beside the staff.
          const x=.012+arm[0]*width*u;
          return [x+ease*(.075+.08*Math.sin(11*u+5*v)+.024*Math.sin(27*u-6*v)),
            length+arm[1]*width*u-height*v*(1-.86*u),
            ease*(.087*Math.sin(10*u+8*v)+.041*wrinkle)];
        }
        const sag=.032*Math.sin(Math.PI*u)*v;
        return [.012+u*(width-.018)+.015*ease*Math.sin(6*u-4*v),
          length-.005-v*height-sag+.018*ease*wrinkle,.074*ease*wrinkle];
      }

      // The canton and stripes share the same piecewise-linear surface.
      // Merge the stripe cuts with the cell edges to avoid cracks at the fly.
      const union=7/13;
      const rows=[0,...Array.from({length:10},(_,i)=>(i+.5)*union/10),union];
      const columns=[0,...Array.from({length:12},(_,i)=>(i+.5)*.4/12),.4];
      const right=Array.from({length:detailed?36:15},(_,i)=>.4+.6*(i+1)/(detailed?36:15));
      const xs=columns.concat(right);
      const cuts=[...rows,...Array.from({length:12},(_,i)=>(i<6?i+1:i+2)/13)].sort((a,b)=>a-b);
      const grid=cuts.map(v=>xs.map(u=>fabric(u,v)));
      for(let j=0;j+1<cuts.length;j++){
        const color=Math.floor((cuts[j]+cuts[j+1])*6.5)%2?white:red;
        for(let i=cuts[j]<union?columns.length-1:0;i+1<xs.length;i++)
          quad(grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i],color);
      }
      // Inlay each star in its own patch. The 50 stars are opaque from
      // either side, with no overlapping decals or coplanar triangles.
      for(let j=0;j+1<rows.length;j++)for(let i=0;i+1<columns.length;i++){
        const x0=columns[i],x1=columns[i+1],y0=rows[j],y1=rows[j+1];
        const a=fabric(x0,y0),b=fabric(x1,y0),c=fabric(x1,y1),d=fabric(x0,y1);
        const star=i>=1&&i<=11&&j>=1&&j<=9&&(i+j)%2===0;
        if(star){
          const x=(x0+x1)/2,y=(y0+y1)/2,p=fabric(x,y);
          const points=Array.from({length:10},(_,k)=>{
            const t=k*tau/10,r=k%2?.382:.999;
            return fabric(x+.0142*r*Math.sin(t),y-.029*r*Math.cos(t));
          });
          for(let k=0;k<10;k++)triangle(p,points[k],points[(k+1)%10],white);
          for(let k=0;k<10;k+=2)triangle(points[k],points[(k+2)%10],points[k+1],blue);
          const [top,,r,,br,,bl,,l]=points;
          triangle(a,b,top,blue);triangle(top,b,r,blue);
          triangle(r,b,c,blue);triangle(r,c,br,blue);
          triangle(br,c,d,blue);triangle(br,d,bl,blue);
          triangle(bl,d,l,blue);triangle(l,d,a,blue);triangle(l,a,top,blue);
        }else if(i===columns.length-2){
          // Connect the canton border to the stripe vertices on the fly.
          let q=b;
          for(const v of cuts)if(v>y0&&v<y1){
            const next=fabric(.4,v);
            triangle(a,q,next,blue);
            q=next;
          }
          triangle(a,q,c,blue);triangle(a,c,d,blue);
        }else quad(a,b,c,d,blue);
      }
    },m===16?-30*deg:0);
  }
  registerHardware({refs,models:{flag},objects});
})();
