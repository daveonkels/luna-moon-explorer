'use strict';

// The viewer and the two live cameras all draw the same metre-scale meshes.
function hardwarePreview(canvas){
  const g=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true});
  if(!g)return ()=>{};
  const paint=hardwarePainter(g);
  g.enable(g.DEPTH_TEST);
  let item,az,el,drag;
  function draw(){
    if(!item||!canvas.clientWidth)return;
    let {radius,height}=hardwareMesh(item);
    const center=item.model==='flag'?flagCenter(item):[0,height*.5,0];
    if(item.model==='flag')radius=item.mission===11?1.42:item.mission===16?1.36:Math.min(radius,1);
    const w=canvas.width=Math.round(canvas.clientWidth*2),h=canvas.height=Math.round(canvas.clientHeight*2);
    g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    const eye=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)];
    const right=[Math.cos(az),0,-Math.sin(az)],up=cross(eye,right);
    const scale=.85*Math.min(w/radius,h/Math.max(height*.5*Math.cos(el)+radius*Math.sin(el),radius*.60));
    const depth=2*Math.hypot(radius,height);
    const matrix=[0,1,2].flatMap(i=>[scale*right[i]/w,scale*up[i]/h,-eye[i]/depth,0]);
    matrix.push(-scale*dot(center,right)/w,-scale*dot(center,up)/h,0,1);
    paint(item,matrix,unit(plus3(plus3(mul3(eye,.7),right,-.72),up,.73)),eye);
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointermove=e=>{
    if(!drag)return;
    az-=(e.clientX-drag[0])*.012;el=clamp(el+(e.clientY-drag[1])*.01,.04,1.54);
    drag=[e.clientX,e.clientY];draw();
  };
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    az+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;
    el=clamp(el+(e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0),.04,1.54);
    draw();
  };
  new ResizeObserver(draw).observe(canvas);
  return o=>{
    item=o;az=o.model==='flag'?.28:2.47;
    el=o.id==='apollo11flag'?1.18:o.model==='flag'?.16:o.model==='lrrr'?1.1:.37;draw();
  };
}

function flagCenter(o){
  if(o.mission===11)return [.59,.045,-1.28];
  if(o.mission===16)return [1.16,.97,0];
  return [o.mission===12?.15:o.mission===17?.91:.76,1.14,0];
}

function hardwarePoint(o){
  if(o.estimateDigits)return '≈ '+formatPoint(o.p,o.estimateDigits);
  // Preserve the precision supplied by each source without padding rough
  // fixes with spurious zeroes. Some landers have sub-metre coordinates.
  const digits=x=>String(x).split('.')[1]?.length||0;
  return formatPoint(o.p,Math.max(digits(o.lat),digits(o.lon)));
}
let selectedHardware;
// Both Landmarks and the archive frame the exact catalog position.
// Prioritize the chosen object's label when multiple instruments overlap.
function orbitAtHardware(o){
  clearTimeout(dropTimer);
  if(playing)play(false);
  if(driveSession)exitRover();
  selectedHardware=o;
  Object.assign(model,{lat:o.lat*rad,lon:o.lon*rad,zoom:16000,panX:0,panY:0,tilt:28});
  hover=null;manual();redraw(true);scene.refine();
}
function hardwareCatalog(){
  const dialog=$('artifacts'),list=$('artifactList'),search=$('findArtifact'),country=$('agency');
  let preview;
  const entries=[...moonHardware].sort((a,b)=>a.year-b.year||a.name.localeCompare(b.name,undefined,{numeric:true}));
  for(const c of [...new Set(entries.map(o=>o.country))].sort())country.add(new Option(c,c));
  function choose(o){
    $('artifactInfo').hidden=!o;
    $('artifactEmpty').hidden=!!o;
    if(!o)return;
    selectedHardware=o;
    for(const el of list.children)el.setAttribute('aria-pressed',el.dataset.id===o.id);
    $('artifactTitle').textContent=o.name;
    $('artifactYear').textContent=o.country+'   /   '+o.year;
    const alt=Math.asin(clamp(dot(o.p,lightDirection()),-1,1))/rad;
    $('artifactSun').textContent=alt>=0?'Sun '+alt.toFixed(1)+'°':'Lunar night';
    $('artifactPoint').textContent=hardwarePoint(o);
    $('artifactFix').textContent=o.location;
    $('artifactNote').textContent=o.note;
    $('artifactSize').textContent='Model height '+hardwareMesh(o).height.toFixed(2)+' m'+(o.id==='change4'?' incl. antennas':'');
    const refs=$('artifactSources');refs.replaceChildren();
    const sources=[...o.sources,...trailInfo(o,dialog)];
    for(const [url,title] of new Map(sources.map(([label,link])=>[link,label]))){
      const link=document.createElement('a');
      link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=title+' ↗';
      refs.append(link);
    }
    $('artifactInfo').scrollTop=0;
    (preview??=hardwarePreview($('artifactPreview')))(o);
  }
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
  function refresh(){
    const query=normalize(search.value);
    const items=entries.filter(o=>(!country.value||o.country===country.value)&&
      normalize([o.name,o.id,o.model,o.country,o.year,o.note].join(' ')).includes(query));
    $('artifactCount').textContent=items.length+' / '+entries.length;
    list.replaceChildren();
    for(const o of items){
      const button=document.createElement('button'),name=document.createElement('span'),date=document.createElement('small');
      button.dataset.id=o.id;name.textContent=o.name;date.textContent=o.year+'  ·  '+o.country;
      button.append(name,date);button.onclick=()=>choose(o);list.append(button);
    }
    choose(items.includes(selectedHardware)?selectedHardware:items[0]);
    const active=list.querySelector('[aria-pressed=true]');
    if(active){
      list.scrollTop=active.offsetTop-list.clientHeight*.36;
      list.scrollLeft=active.offsetLeft+(active.offsetWidth-list.clientWidth)/2;
    }
  }
  search.oninput=country.onchange=refresh;
  function open(o,showRoute=false){
    closeMenus();clearTimeout(dropTimer);
    if(playing)play(false);
    if(driveSession)clearDriveKeys();
    selectedHardware=o||selectedHardware||entries.find(v=>v.id==='apollo11');
    search.value=country.value='';
    dialog.showModal();refresh();
    if(showRoute&&trailForItem(selectedHardware)?.routes.length)$('seeRoute').click();
  }
  $('hardware').onclick=()=>open();
  $('artifactAbout').onclick=()=>{
    const o=driveSession.inspect.o;
    open(o.source||o,!!o.routeView);
  };
  $('artifactVisit').onclick=()=>{
    const o=selectedHardware;dialog.close();
    if(driveSession?.inspect?.o===o)return;
    if(driveSession)exitRover();
    launchRover(o.p,false,o);
  };
  $('artifactOrbit').onclick=()=>{
    const o=selectedHardware;dialog.close();
    orbitAtHardware(o);
  };
  $('resumeDrive').onclick=()=>focusHardware(driveSession,null);
  $('nearArtifact').onclick=()=>focusHardware(driveSession,driveSession.near);
  return open;
}

function focusHardware(s,item){
  clearDriveKeys();s.inspect=item;
  $('drive').classList.toggle('visiting',!!item);
  if(item){
    const {o}=item;
    $('visitName').textContent=o.name;
    const ref=$('visitSource');
    ref.hidden=!o.evidence;
    if(o.evidence){
      ref.textContent=o.evidence[0]+' ↗';
      ref.href=o.evidence[1];
    }
    const offset=o.offset>.1?'  ·  '+o.offset.toFixed(1)+' m from mapped point':'';
    $('visitPoint').textContent=o.route?'Reconstructed  ·  '+o.year+'  ·  '+formatPoint(o.p,5)+offset:
      o.country+'  ·  '+o.year+'  ·  '+hardwarePoint(o);
    const L=lightDirection(),b=s.world.basis(item.p[0],item.p[2]);
    s.angle=Math.atan2(dot(b.U,L),-dot(b.V,L))+.79;
    s.elevation=o.model==='lrrr'?1.02:item.height<.55?.53:.195;
    if(o.route){s.angle=o.angle+.18;s.elevation=o.route==='boots'?1.07:.86}
    if(o.model==='flag'){
      const a=o.heading*rad;
      s.angle=-a+.30;
      s.elevation=o.mission===11?1.1:.12;
    }
    s.magnification=1;
    s.nav.selected=o;
  }
  road.focus({preventScroll:true});
}
function closeCamera(s){
  const {r,inspect:item,angle,elevation}=s;
  const aspect=width/height,center=hardwareOffset(item,r);
  if(item.o.model!=='flag')center[1]+=item.height*.46;
  else{
    const shift=flagCenter(item.o);
    for(let k=0;k<3;k++)for(let j=0;j<3;j++)center[k]+=shift[j]*item.axes[j][k];
  }
  const right=[Math.cos(angle),0,-Math.sin(angle)];
  const away=cross(right,[0,1,0]);
  const fallen=item.o.id==='apollo11flag';
  const radius=fallen?1.32:item.o.model==='flag'?Math.min(item.radius,1.15):item.o.viewRadius??item.radius;
  const distance=s.magnification*Math.max(1.9*item.height,2.8*radius,3.1*radius/aspect,1.15);
  const eye=plus3(center,away,Math.cos(elevation)*distance);
  eye[1]+=Math.sin(elevation)*distance;
  eye[1]=Math.max(eye[1],s.world.ground(r.p[0]+eye[0],r.p[2]+eye[2])-r.p[1]+.21);
  const look=unit(plus3(center,eye,-1));
  const markSpan=item.o.route==='boots'?Math.max(3,3*radius):item.o.route==='wheels'?6*radius:distance<6?12:24;
  return {right,look,up:cross(right,look),eye,project:[2.1/aspect,2.1,.06],settled:true,inspect:true,anchor:item.p,markSpan};
}
function nearbyHardware(s){
  if(s.inspect)return;
  let near=null,range=60;
  for(const item of s.world.hardware){
    const p=hardwareOffset(item,s.r),d=Math.hypot(p[0],p[2]);
    if(item.o===s.nav.selected&&d<60){range=d;near=item;break}
    if(d<range){range=d;near=item}
  }
  s.near=near;
  $('nearArtifact').hidden=!near;
  if(near)$('nearArtifact').textContent='Inspect '+near.o.name+'  ·  '+mapDistance(range);
}
