// Run with Node 20+ to check the data assets and the production coordinate transforms.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const page = read('../index.html');
function section(from, to) {
  const i = page.indexOf(from), j = page.indexOf(to, i);
  assert(i !== -1 && j > i, 'Missing ' + from);
  return page.slice(i, j);
}
const geometry = section('const R=1737.4, rad=', "const canvas=$('moon')");
const ephemeris = section('function lunarEphemeris(', '// IAU/USGS Gazetteer');
const decoder = section('function binary(s)', '// Invert lossless') +
                section('async function decodeRelief', '// Decode the global pyramid');
const sky = read('sky.js');
const {decodeStars, decodeRelief, project, radians, lunarEphemeris, skyAxes, dot, cross} =
  Function(geometry + ephemeris + decoder + sky + `
    return {decodeStars,decodeRelief,radians:rad,lunarEphemeris,skyAxes,dot,cross,
      project(star,T) {
        starList=[star];starVectors=new Float64Array(3);moveStars(T);return [...starVectors];
      }};
  `)();
function data(id){
  const source=read(id+'.js').trim();
  assert(source.startsWith('lunarPayload(')&&source.endsWith(');'));
  const [key,...parts]=JSON.parse('['+source.slice(13,-2)+']');
  assert.equal(key,id);
  return parts;
}
// Exercise the real footprint planner and sampler without fetching tiles.
async function checkRefinement(dem){
  const env={onLine:true};
  const {dir,frame,orbitalArea,fits,lunarSampler,surveys,decimation,unpack,stillTileBudget,orbitPatchSize,bands,regionalOrigin}=Function('navigator','driveSession',
    geometry+section('const plus3=', 'const neg3=')+section('const surveys=[','function lunarPayload')+
    section('function surveyXY(', 'const requests=new Map()')+section('function lunarSampler(', 'const nativeSurface=')+
    section('function fits(job,', 'function patch(cam,')+section('async function unpack(', 'async function luminance(')+
    section('function orbitPatchSize(', 'function regionalProjector(')+
    'return {dir,frame,orbitalArea,fits,lunarSampler,surveys,decimation,unpack,stillTileBudget,orbitPatchSize,bands,regionalOrigin}')(env,null);
  function view(p,kmPerPixel){
    const scale=1737.4/kmPerPixel;
    return {...frame(p),scale,tilt:0,extentX:512/scale,extentY:360/scale};
  }
  const equator=dir(0,0);
  // The GPU gets float32 uniforms. Preserve sub-metre motion within a
  // Copernicus post, including the change of stride between polar rows.
  for(const dec of bands.slice(1)){
    const rows=360*dec.length;
    for(const [lat,lon] of [[9.6174,-20.0920],[9.6199,-20.0967],[87.1875,179.999999],[-89.9,-179.999999]]){
      const [i,j,u,v]=Float32Array.from(regionalOrigin(lat*radians,lon*radians,dec));
      assert(Number.isInteger(j));
      for(const stride of new Set(dec)){
        assert.equal(i%stride,0,'longitude base must be integral on both rows');
        for(const metres of [-250,-.125,0,.125,250]){
          const shift=metres*rows/(Math.PI*1737400);
          const x=i/stride+Math.fround(Math.fround(u+shift)/stride-.5);
          const y=j+Math.fround(Math.fround(v-shift)-.5);
          assert(Math.abs((x+.5)*stride-((1+lon/180)*rows+shift))<3e-6,'subpost longitude drift');
          assert(Math.abs(y+.5-((.5-lat/180)*rows-shift))<3e-6,'subpost latitude drift');
        }
      }
    }
  }
  for(const [km,level] of [[1,1],[.5,2],[.2,3]]){
    const plan=orbitalArea(view(equator,km));
    assert.equal(plan.level,level);
    assert.equal(plan.keys[0],plan.center(level),'center tile should load first');
  }
  // Reproduce the full 1710 × 986 Retina viewport around Celsius, including
  // the off-centre globe, tilt and padding for terrain normals and shadows.
  const celsius=dir(-34.25*radians,20.61*radians);
  for(const [zoom,level] of [[5,2],[9,3],[16.03,3]]){
    const scale=325.30390625*zoom,tilt=Math.max(0,Math.log2(zoom/9)*7)*radians;
    const cam={...frame(celsius),scale,tilt,extentX:855/scale,extentY:568.74609375/scale};
    const plan=orbitalArea(cam,false,2);
    assert.equal(plan.level,level);
    assert(plan.keys.length>0&&plan.keys.length<=stillTileBudget);
    if(zoom!==16.03)continue;
    const half=1.315*cam.extentX,aspect=(1+tilt*.48)*cam.extentY/(Math.cos(tilt)*cam.extentX);
    const pitch=1737400/(scale*2);
    const size=(moving,interim=false)=>orbitPatchSize(half,aspect,237,pitch,moving,8192,false,interim);
    const full=size(false),interim=size(true,true),moving=size(true);
    assert(2*half*1737400/full.w<=pitch*1.001,'settled map should sample every drawing pixel');
    assert(full.w*full.h<=14500000&&moving.w*moving.h<=128000);
    assert(interim.w>moving.w&&interim.w<full.w);
    const planMoving=orbitalArea(cam,true,2,true);
    assert.equal(planMoving.level,3,'GPU zoom should retain the 237 m layer over Celsius');
    assert.equal(planMoving.keys[0],planMoving.center(3));
    assert(planMoving.keys.length<=96);
    const preview=orbitPatchSize(1.43*cam.extentX,aspect,237,pitch,true,8192,false,false,4200000);
    assert(preview.w*preview.h<=4200000&&preview.w>moving.w*5);
    assert(1.43*2*cam.extentX*1737400/preview.w<340,'moving patch should sample at least once per CSS pixel');
    const held={...cam,half,...full,padding:1.315};
    assert(fits(held,{...cam,extentX:cam.extentX*.95,extentY:cam.extentY*.95},false,true),
      'keep the settled map on a small zoom');
    assert(!fits(held,{...cam,extentX:cam.extentX*1.5,extentY:cam.extentY*1.5},false,true),
      'replace a map with insufficient coverage');
    assert(!fits({...cam,half,...full,padding:1.315},{...cam,extentX:cam.extentX*.95}),
      'small zoom changes should refresh an otherwise valid patch');
  }
  for(const aspect of [.37,1,2.7]){
    const {w,h}=orbitPatchSize(.6,aspect,237,150,false,2048,false);
    assert(Math.max(w,h)<=2048&&Math.min(w,h)>0);
  }
  // Also cover adjacent window sizes and different control tray heights.
  for(const km of [40/118,.441]){
    const cam=view(celsius,km);
    Object.assign(cam,{extentX:828.5/cam.scale,extentY:468/cam.scale,tilt:5.83*radians});
    const fast=orbitalArea(cam,true,2),settled=orbitalArea(cam,false,2);
    assert(fast.level<3&&fast.keys.length<=32,'moving footprint exceeded preview budget');
    assert.equal(settled.level,3,'stationary view should resolve the 237 m layer');
    assert(settled.keys.length>27&&settled.keys.length<=stillTileBudget);
    assert.equal(settled.keys[0],settled.center(3));
    assert.equal(new Set(settled.keys).size,settled.keys.length);
  }
  for(const km of [.03,.3,.65,1.2,2]){
    const cam=view(dir(-54*radians,179.99*radians),km);
    const plan=orbitalArea(cam,false,2);
    assert(plan.keys.length>0&&plan.keys.length<=stillTileBudget,'bounded footprint at date line');
    assert.equal(plan.keys[0],plan.center(plan.level));
  }
  const pole=orbitalArea(view(dir(-Math.PI/2,0),.02));
  assert.deepEqual(new Set(pole.keys),new Set(Array.from({length:8},(_,i)=>63*128+i)));
  env.onLine=false;
  const offline=orbitalArea(view(equator,.5),false,2);
  assert(offline.localOnly&&offline.level===3);
  assert(offline.keys.length>0&&offline.keys.every(k=>fs.existsSync(path.join(__dirname,'tiles',k+'.js'))),
    'offline view should retain bundled coverage without remote tile requests');
  env.onLine=true;

  const site=surveys.find(s=>s.id==='apollo11');
  const point=row=>dir((site.lat0+row*site.dlat)*radians,(site.lon0+1024*site.dlon)*radians);
  const middle=view(point(1024),.0003),plan=orbitalArea(middle);
  assert.equal(plan.site,site);
  assert.deepEqual(plan.keys,[],'a view inside the survey needs no regional requests');
  const job={...middle,half:1.43*middle.extentX,w:1024,h:720};
  assert(fits(job,middle)&&!fits(job,view(point(-200),.0003),true),'discard stale previews');

  const grid=await unpack(Buffer.from(data(site.id)[0],'base64'),site.cols,site.rows);
  const db={dem,gray:new Uint8Array(4096*2048),regional:{},surveys:[]};
  const base=lunarSampler(db,decimation),sample=lunarSampler({...db,surveys:[{...site,grid}]},decimation);
  const out=sample(...point(1024),[]);
  assert(Math.abs(out[0]-(site.zero+grid[1024*site.cols+1024]*site.scale))<1e-6);
  assert.equal(out[4],1);
  // The visual mask extends beyond the survey. Elevations there stay global.
  for(const row of [-200,-410]){
    sample(...point(row),out);
    assert.deepEqual(out.slice(0,4),base(...point(row),[]).slice(0,4));
    assert(row===-200?out[4]>0&&out[4]<1:out[4]===0);
  }
  console.log('Orbital refinement and survey mask passed.');
}
// Use the production field and contact solver, including the phase
// rebasing used when orbit and rover choose different origins.
function checkHybrid(){
  const hybrid=Function(geometry+
    section('const reliefSize=', 'const reliefGLSL=')+
    section('function contactField(', 'const blockSide=')+
    section('function createRoverMotion(', 'function buildRover(')+
    'return {reliefBands,reliefAt,contactField,groundRings,ringOrigin,sameRingCell,createRoverMotion,dir}')();
  const {dir,reliefBands,reliefAt,contactField,groundRings,createRoverMotion}=hybrid;
  const R=1737400,start=dir(0,0),bands=reliefBands(start,2);
  const direction=(x,z)=>dir(-z/R,x/R);
  const field=contactField(bands,direction,start,()=>1);
  const sample=(x,z)=>reliefAt(reliefBands(direction(x,z),2),0,0,0,1);
  assert.equal(reliefBands(start,2,2000).length,0);
  assert.equal(reliefAt([],0,0,0,1),0);
  assert.equal(reliefBands([1,1,1].map(x=>x/Math.sqrt(3)),2).length,21);
  const first=field(0,0);
  for(const [x,z] of [[0,0],[-1.25,.375],[32,-32],[64,0],[-80,80]]){
    assert(Math.abs(sample(x,z)-field(x,z))<1e-5,'anchor drift at '+[x,z]);
  }
  assert.equal(field(0,0),first,'cache eviction changed a rock');
  // Copernicus descent. A short move can switch the caster grid while a
  // longer diagonal move can stay inside it. Elevation alone never shifts it.
  const {ringOrigin,sameRingCell}=hybrid;
  const startPoint=[-227.2,-3417.3,88];
  assert.equal(ringOrigin(startPoint[0]),-228);
  assert(sameRingCell(startPoint,[-226.01,-3420,89.99]));
  assert(!sameRingCell(startPoint,[-225.99,-3417.3,88]));
  assert(!sameRingCell(startPoint,[-227.2,-3417.3,85.99]));
  assert(sameRingCell([-229.9,0,86.1],[-226.1,0,89.9]));
  for(const boundary of [-230,-226,-2,2,86,90]){
    assert(!sameRingCell([boundary-.001,0,0],[boundary+.001,0,0]));
    assert(!sameRingCell([0,0,boundary-.001],[0,0,boundary+.001]));
  }
  for(const [x,z] of [[.25,.25],[.75,.75]]){
    const h=x+z<=1?(1-x-z)*field(0,0)+x*field(.125,0)+z*field(0,.125):
      (x+z-1)*field(.125,.125)+(1-x)*field(0,.125)+(1-z)*field(.125,0);
    assert.equal(field(x/8,z/8),h,'wheel triangle mismatch');
  }
  for(const parked of [false,true]){
    const {indices,vertices}=groundRings(parked);
    let area=0;
    for(let k=0;k<indices.length;k+=3){
      const a=indices[k]*3,b=indices[k+1]*3,c=indices[k+2]*3;
      const twice=(vertices[b+2]-vertices[a+2])*(vertices[c]-vertices[a])-
        (vertices[b]-vertices[a])*(vertices[c+2]-vertices[a+2]);
      assert(twice>=0,'reversed terrain triangle');
      area+=twice/2;
    }
    assert.equal(area,512*512,'ground rings do not cover the footprint');
    const stride=parked?257:129,center=(stride*stride-1)/2;
    assert.equal(vertices[(center+1)*3],.125);
    assert.equal(vertices[(center+stride)*3+2],.125);
  }
  const rover=createRoverMotion(field);
  for(let i=0;i<1200;i++)rover.step(1/120,i>=480?1:0,0,false);
  assert(rover.landed&&rover.travel>1&&rover.up[1]>.5&&rover.p.every(Number.isFinite));
  console.log('Hybrid registration, ring coverage, wheel contact and traverse passed.');
}
checkHybrid();
function checkParked(){
  const {createRoverMotion,parkedView}=Function(
    section('function createRoverMotion(', 'function buildRover(')+
    section('function parkedView(', 'function driveTick(')+
    'return {createRoverMotion,parkedView}')();
  const r=createRoverMotion(()=>0),s={r,clock:0,world:{far:{}},marks:{airborne:false}};
  const parked=(input=0,turn=0,settled=true)=>parkedView(s,input,turn,{settled});
  assert(!parked(),'no still frame in free fall');
  for(let i=0;i<1600&&!r.sleeping;i++)r.step(1/120,0,0,false);
  assert(r.sleeping&&r.landed&&r.contacts>=3);
  s.clock=.25;
  assert(!parked(0,0,false),'camera still converging');
  assert(parked());
  for(let i=0;i<40;i++)r.step(1/120,0,1,false);
  assert(!parked(0,1));
  for(let i=0;i<30;i++)r.step(1/120,0,0,false);
  s.clock+=.25;
  assert(!parked(),'wheel angles still centering');
  for(let i=0;i<8;i++)r.step(1/120,0,0,false);
  assert(parked());
  for(const change of [()=>s.changed=true,()=>s.world.far={},()=>s.marks.airborne=true]){
    s.samples=3;s.parkCamera={};s.crisp=true;
    change();
    assert(!parked()&&!s.crisp&&!s.parkCamera&&s.samples===0);
    s.marks.airborne=false;
    assert(!parked(),'input debounce');
    s.clock+=.25;assert(parked());
  }
  s.samples=2;
  assert(!parked(1)&&!s.samples,'acceleration cancels progressive sampling immediately');
  r.step(1/120,1,0,false);
  assert(!r.sleeping&&!parked());
  console.log('Rover settling, steering, camera and refinement cancellation passed.');
}
checkParked();
function checkRendering(){
  const {frameBudget,motionBudget,orbitDensity,previewPixels,mesh}=Function(
    section('function frameBudget()', 'const orbitBudget=')+
    section('function orbitDensity(', 'function bindTerrainMode(')+
    'const height=800,side=32,software=false,shadowPass=null;'+
    section('let triangles=new Uint32Array(', 'function dispose(t)')+
    `return {frameBudget,motionBudget,orbitDensity,previewPixels,mesh(t,x,visible,moving){
      movingTerrain=moving;highDetail=!moving;
      const n=tessellate(t,{p:[x,0,0]},{eye:[0,0,0],project:[1,2]},visible);
      return triangles.slice(0,n);
    }}`)();
  const budget=frameBudget(),initial=budget(true,100);
  budget(false,200);
  assert.equal(budget(true,8000),initial,'idle time reduced the resolution');
  for(let t=8200;t<13000;t+=200)budget(true,t);
  const low=budget(true,13000);
  assert(low<initial&&low>=.6,'slow rendering must reduce the moving resolution');
  let high=low;
  for(let t=13016;t<=17000;t+=16)high=budget(true,t);
  assert(high>initial&&high<=1,'resolution should recover after a slowdown');

  const orbit=motionBudget(),area=1710*986;
  let zoomScale=1;
  for(let i=1;i<=96;i++)zoomScale=orbit(true,i*64,1000/60);
  const pixels=area*orbitDensity(area,2,zoomScale)**2;
  assert(pixels>4100000&&pixels<=4200001,'sparse zoom events are not missed frames');
  assert(orbitDensity(area,2,zoomScale,true)<orbitDensity(area,2,zoomScale));
  assert.equal(previewPixels(area,zoomScale,false),4200000);
  assert(previewPixels(area,zoomScale,true)<1600000,'low Sun shadow budget');
  assert(previewPixels(320*500,zoomScale,false)<450000,'small viewport preview cap');
  const held=orbit(false,7200);
  assert.equal(held,zoomScale,'a settled patch must not lower zoom quality');
  for(let i=1;i<=48;i++)zoomScale=orbit(true,7200+i*20,20);
  assert(zoomScale<held,'reduce zoom detail after repeated slow frames');
  assert(50000000*orbitDensity(50000000,2,held)**2<=4200001,'wide orbit pixel cap');
  const drive=motionBudget();
  assert.equal(drive(true,1),1,'rover and orbit budgets should be independent');
  let time=1,scale=1;
  function frames(count,interval){
    for(let i=0;i<count;i++)scale=drive(true,time+=interval);
    return scale;
  }
  const peak=frames(144,1000/60);
  assert(Math.abs(3.1*peak**2-4.2)<1e-6,'sustained 60 fps should enable the higher driving resolution');
  drive(false,time+=10);
  assert.equal(drive(true,time+=5000),peak,'parking should preserve the driving resolution');
  frames(2,33.33);
  assert.equal(frames(22,1000/60),peak,'one slow window should not cause a resize');
  frames(48,1000/60);
  const reduced=frames(48,20);
  assert(reduced<peak,'a sustained 50 fps should lower driving resolution');
  assert.equal(frames(96,1000/60),reduced,'avoid immediately retrying an expensive setting');
  assert.equal(frames(144,1000/60),peak,'healthy frames should restore detail');
  assert(frames(6,33.33)<peak,'rapid response to repeated missed frames');
  assert(frames(60,33.33)>=.61,'bounded resolution under load');
  assert.equal(frames(480,1000/120),peak,'fast displays should recover from the floor after the cooldown');

  const t={x:-960,z:-250,w:65,step:5,error:Float32Array.from({length:65*33},(_,k)=>k%13*.093)};
  const visible=[{i:0,j:0},{i:32,j:0}];
  const first=mesh(t,0,visible,true),cached=t.cache;
  assert.deepEqual(mesh(t,.2,visible,true),first);
  assert.equal(t.cache,cached);
  assert.deepEqual(mesh(t,20,visible,true),first,'short turns should reuse the protected terrain');
  assert.equal(t.cache,cached);
  const next=mesh(t,28,visible,true);
  assert.notEqual(t.cache,cached);
  t.cache=null;
  assert.deepEqual(mesh(t,28,visible,true),next,'cached triangles differ after a camera move');
  const driving=t.cache,sharp=mesh(t,28,visible,false);
  assert(sharp.length>=next.length&&next.length>0);
  assert.equal(t.cache,driving,'parked mesh evicted the driving cache');
  assert.deepEqual(mesh(t,28,visible,true),next,'first moving frame after parking');
  console.log('Adaptive resolution and terrain mesh reuse passed.');
}
checkRendering();
function checkTracks(){
  const roverTracks=Function(section('function roverTracks(', 'function driveSky(')+'return roverTracks')();
  let reads=0;
  const world={far:{},ground(x,z){reads++;return x-z}};
  const tracks=roverTracks(world);
  const r={p:[0,0,0],right:[1,0,0],up:[0,1,0],forward:[0,0,-1],speed:1,
    wheels:[-1,1].map(x=>({contact:true,x,y:0,z:1,rimSpeed:0}))};
  for(let i=0;i<210;i++){r.p[2]=i*.125;tracks.tick(r,1/120,false)}
  const [strip]=tracks.vertices(r);
  assert.equal(strip.length,2*169*6*9);
  assert(strip.every(Number.isFinite));
  const first=strip[1],cost=reads;
  r.p[1]+=1;
  assert.equal(tracks.vertices(r)[0][1],first-1,'marks should stay on the ground as the rover moves');
  assert.equal(reads,cost,'old tire prints should reuse measured heights');
  world.far={};tracks.vertices(r);
  assert(reads>cost,'resample after terrain refresh');
  tracks.clear();
  assert.equal(tracks.vertices(r)[0].length,0);
  console.log('Tire track placement and height reuse passed.');
}
checkTracks();
function checkLandmarks({catalog,isCrater,landmarkGroups,placeTypes,matchingLandmarks,landmarkKey,landmarkDetail,featureKinds,moonHardware,surfaceTrails,trailForItem}){
  const groups=landmarkGroups();
  const find=(query='',category='All')=>matchingLandmarks(groups,category,query).flatMap(([,items])=>items);
  const all=find(),objects=all.filter(item=>item.hardware).map(item=>item.hardware);
  const places=find('','Places'),named=places.filter(item=>item.feature);
  assert.equal(catalog.length,9087);
  assert.equal(places.length,catalog.length+7,'Six mission overviews and South Pole–Aitken');
  assert.equal(named.length,catalog.length);
  assert.deepEqual(new Set(named.map(item=>item.feature)),new Set(catalog));
  assert.equal(new Set(named.map(item=>item.key)).size,catalog.length,'Distinct feature names');
  const types=placeTypes(groups),entries=[...types.values()].flat();
  assert.equal(entries.length,places.length);
  assert.deepEqual(new Set(entries),new Set(places),'Every place belongs to exactly one type');
  assert.deepEqual(Object.fromEntries(Array.from(types,([type,items])=>[type,items.length])),{
    Craters:1621,'Satellite craters':7064,'Crater chains':20,Basins:1,Mountains:58,Seas:22,
    Valleys:14,Rilles:112,Ridges:39,Scarps:8,Lakes:21,Bays:12,Plains:4,Oceans:1,
    Promontories:9,'Albedo features':1,'Landing sites':6,'Apollo overviews':6,'Astronaut-named features':75
  });
  const browse=(type,q='',largest=false)=>matchingLandmarks([['Places',type,types.get(type)]],'Places',q,largest)
    .flatMap(([,items])=>items);
  for(const [type,items] of types){
    const original=items.map(o=>o.key);
    assert.deepEqual(original,[...original].sort(),type);
    if(!items[0].feature)continue;
    const sizes=browse(type,'',true).map(o=>o.feature.diameter);
    assert.deepEqual(sizes,[...sizes].sort((a,b)=>b-a),type);
    assert.deepEqual(browse(type).map(o=>o.key),original,'Size sort must preserve the alphabetical index');
  }
  assert.equal(browse('Craters','Copernicus').length,1);
  assert.equal(browse('Satellite craters','Copernicus').length,13);
  assert.equal(browse('Mountains','Copernicus').length,0);
  assert.equal(browse('Seas','Sea of Tranquility')[0].name,'Mare Tranquillitatis');
  assert.equal(browse('Craters','Little West')[0].name,'Little West');
  assert.equal(browse('Craters','Bay',true)[0].name,'Bay');
  const filteredSizes=browse('Mountains','mon',true).map(o=>o.feature.diameter);
  assert.deepEqual(filteredSizes,[...filteredSizes].sort((a,b)=>b-a));
  assert.equal(browse('Astronaut-named features','Plain')[0].name,'Plain');
  assert.equal(browse('Basins')[0].name,'South Pole–Aitken');
  assert(browse('Apollo overviews').every(item=>item.route));
  assert.equal(find('promontories','Places').length,9);
  for(const item of named){
    const {feature}=item;
    assert.equal(item.lat,feature.lat);
    assert.equal(item.lon,feature.lon);
    assert(item.zoom>=.55&&item.zoom<=16000,feature.name);
    assert(featureKinds[feature.code],feature.name);
    assert.equal(item.key,landmarkKey(feature.name));
    assert(!/undefined|NaN|· 0 m ·/.test(landmarkDetail(item)),feature.name);
  }
  assert.equal(objects.length,moonHardware.length);
  assert.deepEqual(new Set(objects),new Set(moonHardware));
  const maps=all.filter(item=>item.route).map(item=>trailForItem(item.route));
  assert.deepEqual(new Set(maps),new Set(surfaceTrails.values()));
  for(const site of surfaceTrails.values()){
    const craft=find('','Landers').find(item=>item.hardware===site.lander);
    assert.equal(craft?.route,site.lander);
    if(site.rover)assert.equal(find('','Rovers').find(item=>item.hardware===site.rover)?.route,site.rover);
  }
  for(const item of all.filter(item=>!item.feature))assert.equal(find(item.name)[0],item,'First match for '+item.name);
  for(const [q,name] of [
    ['Copernicus H','Copernicus H'],['schrodinger','Schrödinger'],['Al Khwarizmi','Al-Khwarizmi'],
    ['C Herschel','C. Herschel'],['Mee S','Mee S'],['Mees','Mees'],['8 Homeward','8 Homeward'],
    ['Mare Imbrium','Mare Imbrium'],['Sinus Iridum','Sinus Iridum'],['Oceanus Procellarum','Oceanus Procellarum'],
    ['Sea of Tranquility','Mare Tranquillitatis'],['Ocean of Storms','Oceanus Procellarum'],
    ['Statio Shiv Shakti','Statio Shiv Shakti'],['Mons Agnes','Mons Agnes'],['Halo','Halo'],['Surveyor','Surveyor']
  ])assert.equal(find(q)[0]?.feature?.name,name,q);
  assert(find('Crater','Places').length>8600);
  assert.deepEqual(find('Craters','Places'),named.filter(o=>isCrater(o.feature)));
  assert.equal(find('Copernicus','Places').filter(o=>o.name==='Copernicus').length,1);
  assert.equal(find('Little West')[0].zoom,16000);
  assert(find('Oceanus Procellarum')[0].zoom<2);
  assert.deepEqual(find("Chang'e 4").map(item=>item.hardware.id),['change4','yutu2']);
  assert.deepEqual(find('Luna 17').map(item=>item.hardware.id),['luna17','lunokhod1']);
  assert.equal(find('Vikram')[0].hardware.id,'chandra3');
  assert.equal(find('apollo 11 flag','Equipment')[0].hardware.id,'apollo11flag');
  assert.equal(find('Pragyan','Places').length,0);
  assert.equal(find('Copernicus')[0].zoom,14);
  console.log(all.length+' landmark destinations including '+named.length+' named features, '+types.size+' place types, hardware search and '+surfaceTrails.size+' traverse maps passed.');
}
// Load the real registries in script order and invert the actual rolling
// terrain projection, both on survey rasters and on the global tangent grid.
function checkHardware(){
  const scripts=['hardware','apollo','flags','heritage','modern','commercial',
    'trails','walks','walk-locations','walk-stops','stops11','stops12','stops14','drives','walk15','walk16','walk17',
    'lunokhod-tracks','yutu-tracks','pragyan-tracks','artifacts'];
  const entryScripts=Array.from(page.matchAll(/<script src="moon-data\/([\w-]+)\.js"><\/script>/g),m=>m[1]);
  assert.deepEqual(entryScripts.filter(key=>scripts.includes(key)),scripts,'Hardware and map load order');
  const src=scripts.map(key=>read(key+'.js')).join('\n');
  const api=Function(src+'\n'+geometry+section('const plus3=', '// Keep the complete local elevation')+
    read('names.js')+';const landmarks=lunarCatalog;'+section('const catalog=landmarks.map(', 'const namedCraters=')+
    section('const widthText=', 'function identify(')+
    section('const surveys=[','function lunarPayload')+section('function surveyXY(', '// Tile ID =')+
    section('function createRoverMotion(', 'function buildRover(')+
    section('function traverseView(', 'function paintRoverMap(')+
    section('function mapPosition(', 'function roverFix(')+
    section('const sites=[','const regions=')+section('function formatPoint(', 'function coordinates(')+
    section('const regionAliases=', 'function bindLandmarks(')+
    'const lunarMetres=1000*R;function makeWorld(p,ground){'+
    'const start=unit(plus3(p,frame(p).V,-12/lunarMetres)),fine=nearSurvey(start,8000),step=fine?.step||2;'+
    section('  const [cu,cv]=fine?', '  const b=basis(0,0);')+
    'return {direction,basis,ground}};return {moonHardware,hardwareMesh,hardwareGeometry,fitGear,hardwarePlacements,makeWorld,createRoverMotion,'+
    'catalog,isCrater,featureKinds,landmarkGroups,placeTypes,matchingLandmarks,landmarkKey,landmarkDetail,walkLocations,walkObservation,walkMatch,walkQuery,walkMember,walkAtlas,walkSeconds,'+
    'surfaceTrails,trailForItem,trailSite,trailXY,trailPoint,trailMesh,trailStop,trailHit,stationChart,stationView,traverseView,mapPosition,frame}')();
  checkLandmarks(api);
  const {moonHardware,hardwareMesh,hardwareGeometry,fitGear,hardwarePlacements,makeWorld,createRoverMotion}=api;
  const {surfaceTrails,trailForItem,trailSite,trailXY,trailPoint,trailMesh,trailStop,traverseView,mapPosition,frame}=api;
  const ids=new Set(),models=new Set(),urls=new Set();
  const ground=(x,z)=>.045*x-.085*z+.035*Math.sin(x);
  for(const o of moonHardware){
    assert(!ids.has(o.id)&&/^[a-z0-9]+$/.test(o.id),o.id);
    ids.add(o.id);models.add(o.model);
    assert(o.location&&o.note&&o.sources.length>=2&&o.country&&o.name,o.id);
    assert(Math.abs(o.lat)<=90&&Math.abs(o.lon)<=180&&Math.abs(Math.hypot(...o.p)-1)<1e-12,o.name);
    for(const [name,url] of o.sources){
      assert(name&&new URL(url).protocol==='https:',o.name);urls.add(url);
    }
    const mesh=hardwareMesh(o);
    for(const {data,height,radius,feet} of [mesh,hardwareGeometry(o,false)]){
      assert(data.length>0&&data.length%27===0&&data.every(Number.isFinite),o.id);
      assert(feet.length&&height>(o.id==='apollo11flag'?.05:.12)&&height<6&&radius>.1&&radius<6,o.id);
      let min=Infinity;
      for(let i=0;i<data.length;i+=9){
        assert(Math.abs(Math.hypot(data[i+3],data[i+4],data[i+5])-1)<1e-6,o.id);
        min=Math.min(min,data[i+1]);
      }
      assert.equal(min,0);
    }
    const world=makeWorld(o.p,ground);
    const placed=hardwarePlacements(world,0,0).find(item=>item.o===o);
    assert(placed,o.id);
    const [x,y,z]=placed.p;
    assert(Math.abs(y-ground(x,z))<.3&&Math.abs(Math.hypot(x,z)-12)<.1,o.id);
    const actual=world.direction(x,z);
    assert(Math.hypot(...actual.map((n,i)=>n-o.p[i]))*1737400<.001,o.id);
    assert(dot(cross(placed.axes[0],placed.axes[1]),placed.axes[2])>.99999,o.id);
    if(placed.fit){
      const fitted=fitGear(mesh,placed.fit);
      assert(fitted.every(Number.isFinite),o.id);
      if(o.model==='lrrr'){
        for(let i=1;i<fitted.length;i+=9)if(mesh.data[i]>.033)assert.equal(fitted[i],mesh.data[i]);
      }
    }
    if(o.id==='apollo11'){
      assert.equal(mesh.feet.length,4);
      assert(Math.abs(mesh.radius*2-9.398)<.01);
      assert(Math.abs(mesh.height-3.31)<.01);
      const rover=createRoverMotion(()=>0,0,{hardware:[placed]});
      for(let i=0;i<1500;i++)rover.step(1/120,i>=460?1:0,0,false);
      const gap=Math.hypot(rover.p[0]-x,rover.p[2]-z)-mesh.radius;
      assert(gap>2.09&&gap<2.2,'rover stops outside the descent stage');
    }
  }
  const flags=[[11,-7.053,7.30],[12,-5.06,15.88],[14,-6.87,4.10],
    [15,5.5,9.53],[16,-10.2,11],[17,-5.41,18.19]];
  const stations={15:[1288.3,-4747.7],16:[-166.1,4394.7],17:[-6875.9,-2780.4]};
  // PDS Apollo15_vec layer 3, 16/17 layer 5, in lander-relative metres.
  // For 16 use the layer 1 first parking at 8 and the two Station 10
  // parking fixes instead of the station centroid west of the work sites.
  const geology={
    15:[[-754.4,-3101.5],[-1252.3,-3627.4],[-458.6,-1852.5],[1288.3,-4747.7],
        [1013.2,-4737.6],[932.9,-4527.4],[763.2,-3130.2],[-69.8,38.7],
        [-1677,-42.4],[-1877.7,-48.5],[-2031.6,142]],
    16:[[-1453.1,-87.5],[-797.5,-50.8],[391.7,-3819.6],[320,-3271.7],[51.8,-2874.6],
        [-696.8,-2769.7],[-510.2,-2420.9],[-41.8,-44.8],[-166.1,4394.7],[225,3726.7],[-65.2,-31.5]],
    17:[[414.8,-1036.4],[-6875.9,-2780.4],[-6362.6,-2452.7],[-5872.8,-512.8],[-4198.2,724.7],
        [-1291.7,-176.1],[791.7,3010.4],[1287.7,3060.6],[3025.4,2599],[1750.4,1230.8]]
  };
  // Intersections of mapped foot and tire paths, clear of the parked hardware.
  const crossings={15:[-73.0791,40.6916],16:[-16.0783,-12.7018],17:[107.7958,24]};
  // First ground contact relative to the catalog lander, expected polyline
  // count (including retraces and parking marks), length bounds and tread.
  const robotics={
    luna17:['lunokhod1',3.83,0,2,9440,9460,1.6,.2,'staggered'],
    luna21:['lunokhod2',-2.708,2.708,9,39100,39130,1.6,.2,'staggered'],
    change3:['yutu',0,3.12,1,112,114,.92,.15,'staggered'],
    change4:['yutu2',0,-3.12,22,1780,1795,.92,.15,'staggered'],
    chandra3:['pragyan',.363,-2.575,7,99,101,.644,.08,'straight']
  };
  // LROC rover locations [lat, east longitude], independent of line data.
  const checkpoints={
    luna17:[[38.23372893,-34.99750835]],
    luna21:[[25.97351,30.4379],[25.76436,30.47531],[25.82145,30.84048],[25.82212,30.91493]],
    change4:[[-45.45545273,177.58752911],[-45.43571398,177.55216494],[-45.43550966,177.55175757]]
  };
  assert.equal(surfaceTrails.size,flags.length+Object.keys(robotics).length);
  for(const [mission,site] of surfaceTrails){
    const id=site.lander.id,robot=robotics[mission],flag=flags.find(f=>f[0]===mission);
    if(robot){
      const [rover,x,y,count,min,max,gauge,width,tread]=robot;
      assert.equal(site.rover.id,rover);
      assert.deepEqual(site.routes.map(t=>t.kind),['wheels']);
      assert.deepEqual([site.profile.gauge,site.profile.width,site.profile.tread],[gauge,width,tread]);
      assert.equal(trailSite(site.rover.p,10),site);
      const {paths}=site.routes[0];
      assert.equal(paths.length,count,id+' separated paths');
      assert.deepEqual(paths[0][0],[x,y]);
      let length=0;
      for(const line of paths)for(let i=1;i<line.length;i++){
        length+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);
      }
      assert(length>min&&length<max,id+' route length '+length);
    }else{
      const [x,y]=trailPoint(mission,id+'flag');
      assert(Math.hypot(x-flag[1],y-flag[2])<.01,id+' planting point');
      assert.deepEqual(site.routes.map(t=>t.kind).sort(),mission<15?['boots']:['boots','wheels']);
    }
    if([11,12,14].includes(mission)){
      const [visits,photos,stereo,samples]=({11:[32,68,18,47],12:[43,228,15,41],14:[38,112,7,39]})[mission];
      assert.equal(site.stops.length,visits);
      assert.deepEqual(['photo','stereo','sample'].map(k=>site.records.filter(r=>r.kind===k).length),[photos,stereo,samples]);
      const lines=site.routes[0].paths,clocks=api.walkLocations[mission].clocks;
      assert.equal(lines.length,mission===11?2:4);
      for(const [i,line] of lines.entries()){
        const clock=clocks[i];
        assert.equal(clock[0][0],0);
        assert.equal(clock.at(-1)[0],line.length-1);
        assert(clock.every(([index,t],j)=>!j||(index>=clock[j-1][0]&&t>=clock[j-1][1])));
      }
      const matches=q=>site.records.filter(r=>api.walkMatch(r,api.walkQuery(q)));
      const atlasIDs=new Set();
      for(const r of site.records)for(const member of r.ids){
        if(member==='N/A')continue;
        const q=api.walkQuery(r.prefix+member);
        assert(api.walkMatch(r,q)&&api.walkMember(r,q)===member,id+' find '+member);
        if(r.isSample&&api.walkAtlas.has(+member))atlasIDs.add(member);
      }
      assert.equal(atlasIDs.size,({11:56,12:52,14:187})[mission]);
      for(const member of atlasIDs){
        const r=site.records.find(r=>r.isSample&&r.ids.includes(member));
        const {evidence}=api.walkObservation(site,r,member);
        assert.equal(new URL(evidence[1]).searchParams.get('sample'),member);
      }
      if(mission===11){
        assert.deepEqual(matches('AS11-40-5878').map(r=>r.p),[[-10.7,2.6]]);
        assert.deepEqual(matches('10022').map(r=>r.time),['109:34:38']);
        assert.equal(matches('10021').length,5);
        const panorama=api.walkObservation(site,matches('AS11-40-5956')[0],'AS11-40-5956');
        assert(panorama.evidence[1].endsWith('#5956'));
        assert.equal(api.walkLocations[11].groups.length,4);
      }else if(mission===12){
        assert.equal(matches('12060').length,3);
        assert(!matches('12064').some(r=>r.ids.includes('12060')));
      }else{
        assert.deepEqual(matches('14321').map(r=>r.p),[[1268.6,445]]);
        assert.equal(matches('AS14-68-9465').length,1);
        assert.equal(api.walkMember(matches('10372')[0],'10372'),'10372');
      }
      const unassigned=site.records.filter(r=>!site.stops.some(t=>t.records.includes(r)));
      assert.deepEqual(unassigned.map(r=>r.time),mission===12?['133:39:12','134:31:15']:[]);
      const observations=site.records.map(r=>api.walkObservation(site,r,r.ids[0]));
      for(const stop of [...site.stops,...observations]){
        const key=id+' '+stop.name;
        assert(stop.name&&stop.note&&stop.paths.length&&stop.refs.length,key);
        for(const [label,url] of stop.refs)assert(label&&new URL(url).protocol==='https:',key);
        const visible=api.stationChart(site,stop);
        const visit=trailStop(site.lander,visible,'boots',stop.p,stop);
        assert(visit?.name.includes(stop.name)&&visit.offset<5,key+' clear viewpoint');
        const [x,y]=trailXY(site,visit.p);
        assert(Math.abs(Math.hypot(x-stop.p[0],y-stop.p[1])-visit.offset)<1e-5,key+' reported offset');
        const hit=api.trailHit(visible,'boots',stop.p);
        assert(hit&&Math.hypot(hit.x-stop.p[0],hit.y-stop.p[1])<4,key+' local walk');
        if(!visit.offset)assert(visit.viewRadius>Math.hypot(hit.x-stop.p[0],hit.y-stop.p[1]),key+' walk in frame');
        if(stop.record)continue;
        const [a,b]=stop.time.map(api.walkSeconds);
        assert(a<=b&&stop.landmarks.length,key+' time interval');
        assert(stop.records.every(r=>r.eva===stop.eva&&a<=r.t&&r.t<=b),key+' timed observations');
        // Midpoints of every clipped leg must still lie on the original
        // walk from this EVA. This catches accidental bridges across gaps.
        const eva={routes:[{kind:'boots',paths:lines.slice(2*stop.eva-2,2*stop.eva)}]};
        for(const line of stop.paths){
          assert(line.length>1&&site.stationByLine.get(line)===stop,key);
          for(let i=1;i<line.length;i++){
            const p=line[i].map((v,d)=>(v+line[i-1][d])/2);
            const h=api.trailHit(eva,'boots',p);
            assert(Math.hypot(h.x-p[0],h.y-p[1])<1e-5,key+' original segment');
          }
        }
      }
      console.log(id,visits,'walking stops and',observations.length,'photo and sample locations passed.');
    }
    if(geology[mission]){
      const walks=site.routes.find(r=>r.kind==='boots').paths;
      const distance=([a,b],[x,y])=>Math.hypot(a-x,b-y);
      assert(site.landing.paths.length&&site.stops.length>=geology[mission].length,id+' walking stops');
      assert.deepEqual(new Set(site.stops.map(s=>s.eva)),new Set([1,2,3]),id+' covers three EVAs');
      for(const p of geology[mission]){
        const hit=api.trailHit(site,'boots',p);
        assert(distance(p,[hit.x,hit.y])<10,id+' station walk near '+p);
        assert(site.stops.some(s=>distance(p,s.p)<12),id+' station entry near '+p);
      }
      const seen=new Set();
      for(const stop of site.stops){
        const key=id+' '+stop.name;
        assert(stop.name&&stop.note&&stop.paths.length&&stop.refs.length,key);
        const focused=api.stationChart(site,stop);
        assert.equal(focused.routes.find(r=>r.kind==='boots').paths,stop.paths,key+' isolated walk');
        assert.equal(focused.routes.find(r=>r.kind==='wheels'),site.routes.find(r=>r.kind==='wheels'));
        for(const [label,link] of stop.refs)assert(label&&new URL(link).protocol==='https:',key);
        for(const [label,p] of stop.landmarks||[]){
          const hit=api.trailHit(focused,'boots',p);
          assert(label&&distance(p,[hit.x,hit.y])<2,key+' mapped feature '+label);
        }
        for(const line of stop.paths){
          assert(walks.includes(line)&&!seen.has(line),key+' unique walk');
          seen.add(line);
          assert.equal(site.stationByLine.get(line),stop);
          for(const p of line)assert(distance(stop.p,p)<300,key+' no drive between stops');
        }
        const visit=trailStop(site.lander,focused,'boots',stop.p);
        assert(visit?.name.includes(stop.name)&&visit.route==='boots'&&
          distance(stop.p,trailXY(site,visit.p))<18,key+' ground view');
      }
    }
    for(const [w,h] of [[400,400],[310,230],[480,180]]){
      const geo=frame(site.lander.p),canvas={clientWidth:w,clientHeight:h};
      const all=traverseView(site,geo,canvas);
      assert.deepEqual(traverseView(site,geo,canvas,'all'),all,id+' default map shows all routes');
      for(const route of site.routes){
        const layer=traverseView(site,geo,canvas,route.kind);
        if(site.stops&&route.kind==='boots')for(const stop of [site.landing,...site.stops]){
          const {east,north,scale}=api.stationView(site,stop,w,h);
          assert(scale>Math.min(w,h)/(2*all.range),id+' zoom into '+stop.name);
          const approach=api.trailHit(site,'wheels',stop.p);
          const markers=(stop.landmarks||[]).map(([,p])=>p);
          if(approach)markers.push([approach.x,approach.y]);
          for(const [x,y] of [stop.p,...markers,...stop.paths.flat()]){
            assert(Math.abs(x-east)*scale<w/2-20&&Math.abs(y-north)*scale<h/2-28,id+' frame '+stop.name);
          }
        }
        for(const {center,range} of [all,layer])for(const path of route.paths)for(const [east,north] of path){
          const k=Math.sqrt(1737400**2-east**2-north**2);
          const p=site.lander.p.map((v,i)=>(v*k+site.east[i]*east+site.north[i]*north)/1737400);
          const point=mapPosition(center,{p}),scale=Math.min(w,h)/(2*range);
          assert(Math.abs(point.x)*scale<w/2-20&&Math.abs(point.y)*scale<h/2-28,id+' traverse bounds');
        }
      }
    }
    const {near,far}=trailMesh(site);
    for(const data of [near,far])assert(data.length>0&&data.length%30===0&&data.every(Number.isFinite));
    for(const {kind,paths,note,refs} of site.routes){
      assert(note&&refs.length>=2);
      for(const [label,url] of refs)assert(label&&new URL(url).protocol==='https:');
      for(const line of paths)assert(line.length>1&&line.every(p=>p.length===2&&p.every(Number.isFinite)));
      // The longest segment on each map has an unobstructed midpoint.
      // A nearest-vertex picker would miss it, especially on the long drives.
      let longest=0,mid;
      for(const line of paths)for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],[x,y]=line[i],length=Math.hypot(x-a,y-b);
        if(length>longest){longest=length;mid=[(a+x)/2,(b+y)/2]}
      }
      function click(layer,target){
        const stop=trailStop(site.rover||site.lander,site,layer,target);
        assert(stop&&site.routes.some(r=>r.kind===stop.route),id+' '+layer+' selected route');
        const [x,y]=trailXY(site,stop.p);
        assert(Math.hypot(x-target[0],y-target[1])<.001,id+' '+layer+' map click');
        return stop.route;
      }
      assert.equal(click(kind,mid),kind);
      assert.equal(click('all',mid),kind);
      const overlap=crossings[mission];
      if(overlap){
        const first=click('all',overlap);
        assert.equal(click(kind,overlap),kind);
        assert.equal(click('all',overlap),first,id+' repeat click after layer switch');
      }
      function gap([x,y]){
        let d=Infinity;
        for(const line of paths)for(let i=1;i<line.length;i++){
          const [a,b]=line[i-1],u=line[i][0]-a,v=line[i][1]-b;
          const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
          d=Math.min(d,Math.hypot(x-a-t*u,y-b-t*v));
        }
        return d;
      }
      if(kind==='wheels'){
        // A click under the parked rover should move clear along that track.
        const target=trailXY(site,site.rover.p),stop=trailStop(site.rover,site,'all',target);
        assert.equal(stop.route,'wheels',id+' parking click');
        const [x,y]=trailXY(site,stop.p);
        assert(gap([x,y])<.001&&Math.hypot(x-target[0],y-target[1])>2*stop.geometry.radius,id+' camera clearance');
      }
      if(kind==='boots'){
        // Independent sample and camera controls. Use the later McInall
        // photo grid and Haase station frames where the older maps differ.
        if(mission===15)assert(gap([917,-4525.1])<1,'Spur crater, sample 15415');
        if(mission===16)assert(gap([-24.5,4491.5])<1,'North Ray, House Rock 67940');
        if(mission===17){
          assert(gap([-4161.7,723.2])<1,'Shorty east panorama');
          assert(gap([65.5,7.1])<1,'70215 pickup');
          assert(gap([185.5,17.8])<1,'EP-2 deployment');
        }
        assert(gap(flag.slice(1))<1.5,id+' flag walk');
        if(mission===12)assert(gap(trailPoint(12,'survey3'))<3,'Surveyor 3 visit');
      }else if(robot){
        assert.equal(click(kind,paths[0][Math.floor(paths[0].length/2)]),'wheels');
        assert(gap(trailPoint(mission,site.rover.id))<.01,id+' rover position');
        for(const [lat,lon] of checkpoints[id]||[]){
          const a=lat*Math.PI/180,b=lon*Math.PI/180;
          const p=[Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b)];
          assert(gap(trailXY(site,p))<(id==='luna21'?8:1.5),id+' location '+lat);
        }
      }else{
        if(mission===15)assert(gap([1033.6,-4725.7])<1,'6A second parking');
        if(mission===17)assert(gap([-205.2,23.4])<3,'ALSEP drop-off');
        assert(gap(stations[mission])<6,id+' remote station');
        assert(gap(trailPoint(mission,id+'lrv'))<.001,id+' final parking');
      }
      const items=robot?[site.lander,site.rover]:moonHardware.filter(o=>o.id.startsWith(id));
      for(const source of items){
        assert.equal(trailForItem(source),site);
        const stop=trailStop(source,site,kind);
        assert(stop&&stop.source===source&&gap(trailXY(site,stop.p))<.001,source.id+' '+kind+' camera');
        const world=makeWorld(stop.p,ground);
        assert(hardwarePlacements(world,0,0,[stop])[0].p.every(Number.isFinite));
      }
    }
  }
  console.log('Apollo, Lunokhod, Yutu and Pragyan routes, map projections, parking, treads and cameras passed.');
  for(const id of ['apollo11','apollo17lrv','survey3','lunokhod2','luna23','change6','yutu2','slim','chandra3','blueghost1','im2'])assert(ids.has(id),id);
  console.log(ids.size+' hardware locations, '+models.size+' model types, '+urls.size+' reference URLs, ground placement and rover clearance passed.');
}
checkHardware();
const stars=decodeStars(zlib.gunzipSync(Buffer.from(data('stars')[0],'base64')));
assert.equal(stars.length,8920);
assert.equal(new Set(stars.map(s=>s.id)).size,8920);
assert.equal(new Set(stars.map(s=>s.constellation)).size,88);
assert(stars.every(s=>s.name&&s.id&&s.mag<=6.5&&s.ra>=0&&s.ra<2*Math.PI&&Math.abs(s.dec)<=Math.PI/2));
const sirius=stars.find(o=>o.id==='HIP 32349');
assert.equal(sirius.name,'Sirius');
assert(Math.abs(sirius.ra/radians-101.287215)<.00001);
assert(Math.abs(sirius.dec/radians+16.716118)<.00001);
const motion=Math.acos(dot(project(sirius,0),project(sirius,.5)))*3600/radians;
assert(Math.abs(motion-66.971)<.01);
const inverse=(axes,p)=>axes.map(axis=>dot(axis,p));
const separation=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
for(const date of ['1900-01-01','1969-07-20','2000-01-01','2026-12-23','2100-01-01']){
  const e=lunarEphemeris(new Date(date));
  const axes=skyAxes(e,true),off=skyAxes(e,false);
  assert(separation(cross(axes[0],axes[1]),axes[2])<1e-10);
  assert(separation(inverse(axes,e.earth),inverse(off,[0,0,1]))<1e-10);
}
const epoch=lunarEphemeris(new Date('2000-01-01T11:58:50.816Z'));
const pole=inverse(skyAxes(epoch),[0,1,0]);
// J2000 lunar pole is near RA 266.9 degrees, Dec +65.65 degrees.
assert(Math.abs(Math.atan2(pole[1],pole[0])/radians+93.10)<.03);
assert(Math.abs(Math.asin(pole[2])/radians-65.65)<.03);
console.log('Star IDs, proper motion, lunar pole and libration passed.');
(async()=>{
  const preview=await decodeRelief(data('relief'));
  const {dem}=await decodeRelief(data('detail'),preview.base);
  assert.equal(dem.length,5760*2880);
  assert.equal(dem[1440*5760+2880],-1437);
  await checkRefinement(dem);
  for(const key of JSON.parse(read('sources.json')).regional.bundledTiles){
    const [row,col]=key.split('-').map(Number);
    const tile=Buffer.from(data('tiles/'+(128*row+col))[0],'base64');
    assert.equal(tile.toString('ascii',0,4),'LDT1');
    assert.equal(zlib.inflateSync(tile.subarray(10)).length,360*360*2);
  }
  console.log('Elevation registration and bundled regional tiles passed.');
})().catch(error=>{console.error(error);process.exitCode=1});
