'use strict';
// Source maps use different control networks. Project local offsets in
// metres about the catalog lander on the 1,737,400 m lunar sphere.
const surfaceTrails=new Map();
const roboticRovers={luna17:'lunokhod1',luna21:'lunokhod2',change3:'yutu',change4:'yutu2',chandra3:'pragyan'};
function trailFrame(mission){
  if(surfaceTrails.has(mission))return surfaceTrails.get(mission);
  const apollo=typeof mission==='number';
  const lander=moonHardware.find(o=>o.id===(apollo?'apollo'+mission:mission));
  const rover=moonHardware.find(o=>o.id===(apollo?lander.id+'lrv':roboticRovers[mission]));
  const name=apollo?'Apollo '+mission:rover.name;
  const profile=apollo?wheelProfiles.lrv:wheelProfiles[rover.model==='yutu2'?'yutu':rover.model];
  const a=lander.lat*Math.PI/180,b=lander.lon*Math.PI/180;
  const east=[Math.cos(b),0,-Math.sin(b)];
  const north=[-Math.sin(a)*Math.sin(b),Math.cos(a),-Math.sin(a)*Math.cos(b)];
  const site={mission,lander,rover,name,profile,east,north,routes:[],reach:0};
  surfaceTrails.set(mission,site);
  return site;
}
function trailForItem(o){
  const match=o.id.match(/^apollo(\d+)/);
  if(match)return surfaceTrails.get(Number(match[1]));
  for(const site of surfaceTrails.values())if(o===site.lander||o===site.rover)return site;
}
function trailXY(site,p){
  const project=v=>1737400*(p[0]*v[0]+p[1]*v[1]+p[2]*v[2]);
  return [project(site.east),project(site.north)];
}
function trailPoint(mission,id){
  return trailXY(trailFrame(mission),moonHardware.find(o=>o.id===id).p);
}
function registerTrails({mission,kind,refs,note,paths,coords,stops}){
  const site=trailFrame(mission);
  if(coords==='degrees')paths=paths.map(line=>line.map(([lat,lon])=>{
    const a=lat*Math.PI/180,b=lon*Math.PI/180;
    return trailXY(site,[Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b)]);
  }));
  for(const line of paths)for(const [x,y] of line)site.reach=Math.max(site.reach,Math.hypot(x,y));
  site.routes.push({kind,paths,note,refs});
  if(stops?.length){
    // Station paths are references into this same set of traces. Never
    // connect successive visits across a drive or stamp a walk twice.
    site.stops=stops;
    site.stationByLine=new Map();
    for(const stop of stops)for(const line of stop.paths)site.stationByLine.set(line,stop);
    site.landing={name:'Landing area',p:[0,0],paths:paths.filter(line=>
      line.every(([x,y])=>Math.hypot(x,y)<300))};
  }
}
function trailSite(p,margin){
  for(const site of surfaceTrails.values()){
    if(dot(p,site.lander.p)>1-.5*((site.reach+margin)/1737400)**2)return site;
  }
}

// A fixed realization along each measured polyline. Never restart the
// stride at a vertex, tile edge, camera move or change of terrain detail.
function trailMesh(site){
  let seed=3791;
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const far=[],near=[];
  const {gauge,width:wheelWidth,pitch}=site.profile;
  const halfSpan=gauge/2+wheelWidth/2+.13;
  function quad(arr,a,b,c,d){
    arr.push(...a,...b,...c,...a,...c,...d);
  }
  for(const {kind,paths} of site.routes)for(const line of paths){
    const wheels=kind==='wheels';
    let s=0,next=.12+random()*.37,side=random()>.5?1:-1;
    let right;
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i-1],[u,v]=line[i];
      const length=Math.hypot(u-x,v-y);
      if(length<.001)continue;
      const a=(u-x)/length,b=(v-y)/length;
      // Miter a pair of continuous tracks around bends. Limit the join
      // at sharp corners and reversals in the source map.
      const start=right||[b,-a];
      right=[b,-a];
      if(i+1<line.length){
        const [f,g]=line[i+1],d=Math.hypot(f-u,g-v);
        if(d>.001){
          const c=(f-u)/d,h=(g-v)/d,k=1+a*c+b*h;
          if(k>.60)right=[(b+h)/k,-(a+c)/k];
        }
      }
      const from=t=>[x+start[0]*t,y+start[1]*t,t,s,wheels?1:0];
      const to=t=>[u+right[0]*t,v+right[1]*t,t,s+length,wheels?1:0];
      const width=wheels?1.1+gauge/2:1.6;
      quad(far,from(-width),from(width),to(width),to(-width));
      if(wheels){
        quad(near,from(-halfSpan),from(halfSpan),to(halfSpan),to(-halfSpan));
      }else{
        while(next<s+length){
          const stride=next-s,lateral=side*(.116+random()*.055)+(random()-.5)*.09;
          const cx=x+a*stride+b*lateral,cy=y+b*stride-a*lateral;
          const turn=side*.13+(random()-.5)*.24;
          const tx=a*Math.cos(turn)+b*Math.sin(turn),ty=b*Math.cos(turn)-a*Math.sin(turn);
          const strength=.65+random()*.34;
          const toe=(r,t)=>[cx+ty*r+tx*t,cy-tx*r+ty*t,r,t,-strength];
          quad(near,toe(-.14,-.235),toe(.14,-.235),toe(.14,.235),toe(-.14,.235));
          side=-side;next+=.49+random()*.33;
        }
      }
      s+=length;
      // Long Lunokhod legs need millimetre precision at the far end.
      // Reduce the running phase only at whole pairs of staggered lugs.
      if(wheels&&s>1024)s%=pitch*2;
    }
  }
  return {far:new Float32Array(far),near:new Float32Array(near)};
}

// Bake the marks into the surface material. R/G encode the local tilt of
// compressed soil, B the reflectance change and A the coverage. There is
// no extra ground mesh to float off slopes or fight for depth.
const trailGLSL=`
  uniform sampler2D trailNear,trailFar;
  uniform vec3 trailEast,trailNorth,trailWide;
  uniform vec3 trailClose;
  uniform bool trailDetail;
  vec3 moonMarks(vec3 p){
    if(trailWide.z==0.)return vec3(0.);
    vec2 en=vec2(dot(trailEast,p),dot(trailNorth,p));
    vec2 wide=(en+trailWide.xy)*trailWide.z;
    float range=max(abs(wide.x),abs(wide.y));
    float farMark=texture(trailFar,wide+.5).b*(1.-smoothstep(.43,.5,range));
    if(!trailDetail)return vec3(0.,0.,farMark);
    vec2 close=(en+trailClose.xy)*trailClose.z;
    float fade=1.-smoothstep(.32,.475,max(abs(close.x),abs(close.y)));
    vec4 mark=texture(trailNear,close+.5);
    vec2 slope=(mark.rg-.5*mark.a)*fade;
    // Preserve some scuffing between impressions, especially where the
    // astronauts crossed the same work area many times.
    float scuff=farMark*.23*(1.-mark.a);
    return vec3(slope,mix(farMark,1.36*mark.b-.34*mark.a+scuff,fade));
  }
`;

function trailPainter(g){
  const prog=g.createProgram();
  function attach(type,source){
    const shader=g.createShader(type);
    g.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source);g.compileShader(shader);
    if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader));
    g.attachShader(prog,shader);g.deleteShader(shader);
  }
  attach(g.VERTEX_SHADER,`
    layout(location=0)in vec2 pos;
    layout(location=1)in vec3 coords;
    uniform vec3 frame;
    out vec3 uv;
    void main(){uv=coords;gl_Position=vec4((pos-frame.xy)*frame.z,0.,1.);}`);
  attach(g.FRAGMENT_SHADER,`
    in vec3 uv;
    uniform float pitch;
    // Half gauge, half tread width, longitudinal pitch and pattern.
    uniform vec4 wheel;
    uniform bool detail;
    out vec4 result;
    float noise(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    void main(){
      vec2 p=uv.xy;
      float grit=noise(floor(p*82.))-.5;
      float z=0.,shade=0.,alpha=0.;
      if(!detail){
        // Under-resolved tracks merge into a disturbed band as in NAC
        // imagery. Average down the contrast when a pixel spans the band.
        float w=max(.22,pitch*.7),x=abs(p.x);
        float wheels=1.-smoothstep(.3*wheel.y,1.66*wheel.y+w,abs(x-wheel.x));
        float walking=1.-smoothstep(.14,.74+w,x);
        alpha=uv.z>.5?wheels*.36*min(1.,wheel.y/.1145):walking*.23;
        alpha*=clamp(.29/w,.04,1.)*(.96+.18*grit);
        result=vec4(.5,.5,.94,1.)*alpha;return;
      }
      if(uv.z<0.){
        // Rounded overboot with a fuller toe, narrower heel, transverse
        // tread bars, a pressed floor and a ragged rim of displaced dust.
        vec2 q=vec2(abs(p.x),abs(p.y));
        float width=.073+.006*sin(21.*p.y)-.009*exp(-1300.*(p.y+.04)*(p.y+.04));
        vec2 d=q-vec2(width,.169)+.038;
        float dust=noise(floor(p*460.)+floor(uv.z*1013.))-.5;
        float edge=length(max(d,0.))+min(0.,max(d.x,d.y))-.038+.007*grit+.003*dust;
        float inside=1.-smoothstep(-.009,.008,edge);
        float ribs=smoothstep(-.77,.79,cos(6.2831853*(p.y+.006+.002*grit)/.038));
        ribs*=1.-smoothstep(.046,.067,q.x);
        float rim=1.-smoothstep(.003,.021,abs(edge-.012));
        z=(-.019*inside+.006*rim+.009*inside*ribs+.0007*dust)*(-uv.z);
        shade=.10+inside*(.63-.44*ribs)-.32*rim+.14*grit+.23*dust;
        alpha=(1.-smoothstep(.019,.046,edge))*(-uv.z);
      }else{
        float crossTrack=abs(p.x)-wheel.x;
        float x=abs(crossTrack),k=wheel.y/.1145;
        float dust=noise(floor(p*280.))-.5;
        float edge=(x-wheel.y)/k+.010*grit+.004*dust;
        float inside=1.-smoothstep(-.018,.014,edge);
        float rib=0.,hoops=0.,mesh=0.;
        float cycle=(p.y+.004*k*grit)/wheel.z;
        if(wheel.w<.5){
          // Apollo's full-width titanium chevrons.
          rib=smoothstep(-.26,.51,cos(6.2831853*(cycle+.58*x/wheel.z)));
          mesh=cos(460.*p.y)*cos(460.*p.x);
        }else if(wheel.w<1.5){
          // Lunokhod and Yutu: half-width lugs alternate between the
          // outer hoops and a slightly larger central hoop.
          float halfRow=smoothstep(-.002,.002,crossTrack);
          rib=smoothstep(.38,.95,cos(3.14159265*(cycle+halfRow)));
          hoops=1.-smoothstep(.001,.010*k,min(x,abs(x-.91*wheel.y)));
          mesh=cos(1580.*p.y)*cos(1580.*p.x);
        }else{
          // Pragyan: close transverse grooves. No legible symbols
          // can be resolved in the photographed soil.
          rib=smoothstep(-.16,.72,cos(6.2831853*cycle));
        }
        float rim=1.-smoothstep(.006,.035,abs(edge-.019));
        z=k*(inside*(-.011-.007*rib-.005*hoops)+rim*.005);
        shade=.10+inside*(.17+.38*rib+.17*hoops+.07*mesh)-.23*rim+.12*grit+.12*dust;
        alpha=1.-smoothstep(.026,.105,edge);
      }
      vec2 slope=-vec2(dFdx(z),dFdy(z))/pitch;
      result=vec4(.5+clamp(slope,-.49,.49),clamp((shade+.34)/1.36,0.,1.),1.)*alpha;
    }`);
  g.linkProgram(prog);
  if(!g.getProgramParameter(prog,g.LINK_STATUS))throw Error(g.getProgramInfoLog(prog));
  const loc=name=>g.getUniformLocation(prog,name);
  const frame=loc('frame'),detail=loc('detail'),pitch=loc('pitch');
  const wheel=loc('wheel');
  const target=g.createFramebuffer(),vao=g.createVertexArray(),buffer=g.createBuffer();
  g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buffer);
  for(let i=0;i<2;i++){
    g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i?3:2,g.FLOAT,false,20,i*8);
  }
  const zero=new Float32Array(4);
  let cached;
  return (map,site,close,size,span,x,y)=>{
    const step=span*.25;
    const cx=Math.round(x/step)*step,cy=Math.round(y/step)*step;
    if(map.site===site&&map.span===span&&map.x===cx&&map.y===cy)return;
    if(!cached||cached.site!==site){
      const {far,near}=trailMesh(site);
      g.bindBuffer(g.ARRAY_BUFFER,buffer);
      g.bufferData(g.ARRAY_BUFFER,far.byteLength+near.byteLength,g.STATIC_DRAW);
      g.bufferSubData(g.ARRAY_BUFFER,0,far);g.bufferSubData(g.ARRAY_BUFFER,far.byteLength,near);
      cached={site,far:far.length/5,near:near.length/5};
    }
    Object.assign(map,{site,span,x:cx,y:cy});
    g.activeTexture(g.TEXTURE0+map.slot);g.bindTexture(g.TEXTURE_2D,map.texture);
    if(!map.size){
      map.size=size;
      g.texStorage2D(g.TEXTURE_2D,1+Math.log2(size),g.RGBA8,size,size);
      for(const key of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,key,g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
    }
    g.bindFramebuffer(g.FRAMEBUFFER,target);
    g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,map.texture,0);
    g.viewport(0,0,size,size);g.clearBufferfv(g.COLOR,0,zero);
    g.useProgram(prog);g.bindVertexArray(vao);
    g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);
    g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    const {gauge,width,pitch:spacing,tread}=site.profile;
    g.uniform4f(wheel,gauge/2,width/2,spacing,tread==='chevron'?0:tread==='staggered'?1:2);
    g.uniform1i(detail,+close);g.uniform1f(pitch,span/size);
    g.uniform3f(frame,cx,cy,2/span);
    g.drawArrays(g.TRIANGLES,close?cached.far:0,close?cached.near:cached.far);
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.generateMipmap(g.TEXTURE_2D);
    g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.bindVertexArray(null);
  };
}

// Rasterize onto a fixed lattice, only on entering a new area. Sampling
// always uses small offsets from a double-precision center on the CPU.
function bindTrails(g,program,orbit){
  const loc=name=>g.getUniformLocation(program,name);
  const [east,north,wide,close,detail]=['trailEast','trailNorth','trailWide','trailClose','trailDetail'].map(loc);
  const broad={slot:9,texture:g.createTexture()},fine={slot:10,texture:g.createTexture()};
  const sampler=loc('trailNear');
  g.uniform1i(loc('trailFar'),broad.slot);g.uniform1i(sampler,fine.slot);
  const size=software?1024:2048;
  let paint;
  return (D,span,world,r,camera)=>{
    const site=span<=8192&&trailSite(D,span);
    if(!site){g.uniform3f(wide,0,0,0);return}
    const [x,y]=trailXY(site,D);
    paint??=trailPainter(g);
    paint(broad,site,false,size,span,x,y);
    if(!orbit){
      const [a,,b]=r.p;
      const target=camera.anchor||r.p;
      const [cx,cy]=trailXY(site,world.direction(target[0],target[2]));
      // A dedicated close-up covers just a few metres. Keep the same
      // stamps and a finer sampling lattice while the camera turns.
      const window=camera.markSpan||24;
      paint(fine,site,true,size,window,cx,cy);
      const X=mul3(plus3(world.direction(a+.5,b),world.direction(a-.5,b),-1),lunarMetres);
      const Z=mul3(plus3(world.direction(a,b+.5),world.direction(a,b-.5),-1),lunarMetres);
      g.useProgram(program);
      g.uniform3f(east,dot(X,site.east),0,dot(Z,site.east));
      g.uniform3f(north,dot(X,site.north),0,dot(Z,site.north));
      g.uniform3f(close,x-fine.x,y-fine.y,1/window);
    }else{
      g.enable(g.CULL_FACE);g.useProgram(program);
      g.uniform3fv(east,site.east);g.uniform3fv(north,site.north);
      g.uniform1i(sampler,broad.slot);
    }
    g.uniform3f(wide,x-broad.x,y-broad.y,1/span);
    g.uniform1i(detail,+!orbit);g.activeTexture(g.TEXTURE0);
  };
}

// North-up route overlays on the existing rover charts. Cull off-chart
// sections and preserve the gap between independent records.
function chartTrails(ctx,geo,cx,cy,scale){
  const range=Math.hypot(cx,cy)/scale;
  const site=trailSite(geo.D,range);
  if(!site||range>50000)return;
  const [x,y]=trailXY(site,geo.D);
  ctx.save();
  ctx.translate(cx,cy);ctx.rotate(Math.atan2(dot(site.north,geo.U),dot(site.north,geo.V)));
  drawTrailPaths(ctx,site,x,y,scale,range,'all');
  ctx.restore();
}
function drawTrailPaths(ctx,site,x,y,scale,range,kind,segments){
  for(const route of site.routes){
    if(kind!=='all'&&route.kind!==kind)continue;
    ctx.beginPath();
    for(const path of route.paths){
      // A sparse segment can cross the viewport even when both ends
      // lie outside it. Preserve that segment without joining gaps.
      let last,drawn=false;
      for(const point of path){
        if(last){
          const ax=last[0]-x,ay=y-last[1],bx=point[0]-x,by=y-point[1];
          if(Math.max(ax,bx)<-range||Math.min(ax,bx)>range||
             Math.max(ay,by)<-range||Math.min(ay,by)>range)drawn=false;
          else{
            if(!drawn)ctx.moveTo(ax*scale,ay*scale);
            ctx.lineTo(bx*scale,by*scale);drawn=true;
            // Only the interactive catalog chart needs label clearance.
            segments?.push([Math.min(ax,bx)*scale,Math.min(ay,by)*scale,
              Math.max(ax,bx)*scale,Math.max(ay,by)*scale]);
          }
        }
        last=point;
      }
    }
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.lineWidth=2.8;ctx.strokeStyle='#100f1690';ctx.stroke();
    ctx.lineWidth=1.45;ctx.strokeStyle=route.kind==='boots'?'#ffd29a':'#84e2cd';ctx.stroke();
  }
}

// Locate the closest point on a segment, including between widely spaced
// fixes. Resolve the layer before checking clearance, so a walk near the
// lander never turns into a rover visit just because a footpad is nearby.
function trailHit(site,kind,[e,n]){
  let best=Infinity,hit;
  for(const route of site.routes){
    if(kind!=='all'&&kind!==route.kind)continue;
    for(const line of route.paths)for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],dx=line[i][0]-a,dy=line[i][1]-b,d2=dx*dx+dy*dy;
      if(d2<1e-6)continue;
      const t=clamp(((e-a)*dx+(n-b)*dy)/d2,0,1),x=a+t*dx,y=b+t*dy;
      const dist=(x-e)**2+(y-n)**2;
      if(dist<best){best=dist;hit={kind:route.kind,x,y,dx,dy,line}}
    }
  }
  return hit;
}

// A visit is a camera target, never a collision obstacle. A map click
// targets the nearest mapped point. For a catalog button, favour a clear
// view a few metres from the selected item. Keep the camera off the gear.
function trailStop(source,site,kind,target,focus){
  const hit=target&&trailHit(site,kind,target);
  if(hit)kind=hit.kind;
  const [e,n]=target||trailXY(site,source.p),wheels=kind==='wheels';
  const radius=wheels?site.profile.gauge*.74:.47;
  const bodies=moonHardware.filter(o=>dot(o.p,site.lander.p)>1-.5*((site.reach+100)/1737400)**2).map(o=>{
    const [x,y]=trailXY(site,o.p);
    const r={lm:5,lrv:2,flag:1,carrier:3.9,lunokhod:2.1,ce3:3.6,ce4:3.6,vikram:3.1,yutu:1.4,yutu2:1.4};
    return {x,y,r:r[o.model]||.7};
  });
  function camera(x,y,dx,dy){
    const k=Math.sqrt(1737400**2-x*x-y*y);
    const p=unit(plus3(plus3(mul3(site.lander.p,k),site.east,x),site.north,y));
    const station=focus||site.stationByLine?.get(hit?.line);
    // Show the adjacent walk when a scoop or camera was off the path.
    // Keep clearance independent of framing.
    const gap=focus&&hit&&x===e&&y===n?Math.hypot(x-hit.x,y-hit.y):0;
    return {name:[site.name,station?.name,focus?null:wheels?'Rover tracks':'Bootprints'].filter(Boolean).join(' · '),
      viewRadius:focus?Math.min(4.5,.68+gap):radius,evidence:focus?.evidence,
      offset:focus?Math.hypot(x-e,y-n):0,
      source,route:kind,p,angle:Math.atan2(-dx,dy),year:source.year,
      geometry:{radius,height:0,feet:[[0,0,0]]}};
  }
  const blocked=(x,y)=>bodies.some(q=>(q.x-x)**2+(q.y-y)**2<(q.r+2*radius)**2);
  // A camera or a scoop can be beside a walk. Look at that exact location
  // when clear, without extending the walk or moving any of its prints.
  if(focus&&!blocked(e,n))return camera(e,n,hit?.dx||0,hit?.dy||0);
  // Around the ladder another pass may offer a closer clear vantage.
  if(focus&&site.fullWalk)return trailStop(source,trailFrame(site.mission),kind,target,focus);
  if(hit&&!blocked(hit.x,hit.y))return camera(hit.x,hit.y,hit.dx,hit.dy);
  let best=Infinity,stop;
  for(const route of site.routes)if(route.kind===kind)for(const path of route.paths){
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[u,v]=path[i],dx=u-a,dy=v-b,d=Math.hypot(dx,dy);
      if(d<.05)continue;
      const t=clamp(((e-a)*dx+(n-b)*dy)/(d*d),target?0:.18,target?1:.82);
      function consider(f){
        const x=a+f*dx,y=b+f*dy,dist=Math.hypot(x-e,y-n);
        const cost=target?dist:Math.abs(dist-(wheels?Math.max(6,9*radius):7))+Math.max(0,3-d)*.7;
        if(cost<best&&!blocked(x,y)){best=cost;stop=camera(x,y,dx,dy)}
      }
      consider(t);
      // A point under a vehicle may lie on a long segment. Check where
      // that same segment emerges from each overlapping safety radius.
      if(target&&blocked(a+t*dx,b+t*dy))for(const q of bodies){
        const along=((q.x-a)*dx+(q.y-b)*dy)/d;
        const across=((q.x-a)*dy-(q.y-b)*dx)/d;
        const span=(q.r+2*radius+.01)**2-across**2;
        if(span<=0)continue;
        const edge=Math.sqrt(span);
        consider(clamp((along-edge)/d,0,1));consider(clamp((along+edge)/d,0,1));
      }
    }
  }
  // The entire short visit can be inside the lander's clearance envelope
  // (e.g. the first panorama). Find the nearest safe view on that EVA.
  if(!stop&&site.fullWalk&&target){
    const paths=site.fullWalk.slice(2*(site.eva-1),2*site.eva);
    const fallback=trailStop(source,{...site,fullWalk:null,routes:[{kind,paths}]},kind,target,focus);
    if(fallback)fallback.name=[site.name,site.stationByLine?.get(hit?.line)?.name,'Bootprints'].filter(Boolean).join(' · ');
    return fallback;
  }
  return stop;
}

let routeObserver;
function trailInfo(o,dialog){
  routeObserver?.disconnect();
  const site=trailForItem(o),notes=$('trailNotes');
  notes.replaceChildren();
  $('historyControls').hidden=!site;
  $('routePreview').hidden=true;
  $('modelStage').hidden=false;
  if(!site)return [];
  const refs=[];
  for(const route of site.routes){
    const p=document.createElement('p');
    p.textContent=route.note;notes.append(p);refs.push(...route.refs);
  }
  const visit=(kind,target,routeView,visible=site,focus)=>{
    const stop=trailStop(o,visible,kind,target,focus);
    if(!stop)return;
    if(routeView)stop.routeView=routeView;
    dialog.close();
    if(driveSession)exitRover();
    launchRover(stop.p,false,stop);
  };
  for(const [kind,id] of [['boots','seeBoots'],['wheels','seeWheels']]){
    const button=$(id);
    button.hidden=!site.routes.some(t=>t.kind===kind);
    button.onclick=()=>visit(kind);
  }
  const robotic=typeof site.mission==='string';
  $('seeRoute').onclick=()=>toggleTrailPreview(site,visit,o);
  $('seeRoute').textContent='Traverse map';
  $('seeRoute').setAttribute('aria-pressed',false);
  if(robotic){
    const {width,tread}=site.profile;
    const p=document.createElement('p');
    p.textContent=site.name+' · '+(width*1000)+' mm wide wheels. '+
      (tread==='staggered'?'The two halves of each wheel leave alternating marks. ':'The wheels leave narrow transverse grooves. ')+
      (site.rover.model==='lunokhod'?'':'The wheel spacing is estimated from the vehicle and its ramp. ')+
      'Individual impressions and soil disturbance are simulated.';
    notes.append(p);
    $('trailSummary').textContent=site.name+' · '+(width*1000)+' mm tire width · Reconstructed tread';
    if(tread==='staggered')refs.push(['Solar System Research · Wheel rims and staggered lugs, table 4','https://doi.org/10.1134/S0038094621040018']);
  }else{
    $('trailSummary').textContent='Reconstructed impressions along mapped and estimated routes.';
    refs.push(['NASA · Aldrin’s bootprint, AS11-40-5878','https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/a11_h_40_5878.html']);
    refs.push(['NASA · Regolith impressions and boot photograph, figure 3-12','https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/as11psr.pdf#page=45']);
    if(site.mission>=15)refs.push(['Smithsonian · Lunar rover wheel and chevron tread','https://www.si.edu/object/nasm_A19750830000']);
  }
  return refs;
}

// Give picking, drawing and camera clearance the same set of paths.
// Other visits can cross this walk, especially near the experiments.
function stationChart(site,stop){
  if(!stop)return site;
  const routes=site.routes.map(r=>r.kind==='boots'?{...r,paths:stop.paths}:r);
  if(site.records&&stop.eva)return {...site,routes,fullWalk:site.routes[0].paths,eva:stop.eva};
  return {...site,routes};
}

// Use station-scale offsets directly. A tiny geology stop may cover just
// one pixel on the overview, several kilometres from the descent stage.
function stationView(site,stop,w,h){
  let [left,bottom]=stop.p,right=left,top=bottom;
  function include(x,y){
    left=Math.min(left,x);right=Math.max(right,x);
    bottom=Math.min(bottom,y);top=Math.max(top,y);
  }
  for(const line of stop.paths)for(const [x,y] of line)include(x,y);
  for(const [,p] of stop.landmarks||[])include(...p);
  const approach=trailHit(site,'wheels',stop.p);
  if(approach)include(approach.x,approach.y);
  const scale=Math.min(24,(w-48)/Math.max(1,right-left),(h-62)/Math.max(1,top-bottom));
  return {east:(left+right)/2,north:(bottom+top)/2,scale};
}

// Keep the catalog chart and its pointer inverse in the same local metre
// frame. A single pixel in the full view can cover the entire landing site.
function toggleTrailPreview(site,visit,source){
  const preview=$('routePreview'),canvas=$('routeChart'),toggle=$('seeRoute');
  const show=preview.hidden;
  preview.hidden=!show;$('modelStage').hidden=show;
  toggle.textContent=show?'3D model':'Traverse map';
  toggle.setAttribute('aria-pressed',show);
  $('artifactInfo').scrollTop=0;
  routeObserver?.disconnect();
  if(!show)return;

  const cursor=$('routeCursor'),hint=$('routeHintText');
  const mixed=site.routes.some(r=>r.kind==='boots')&&site.routes.some(r=>r.kind==='wheels');
  const single=site.routes[0].kind;
  $('routeLayers').hidden=!mixed;
  $('routeLegend').hidden=mixed;
  $('routeLegend').dataset.kind=single;
  $('routeLegend').textContent=single==='boots'?'Astronaut walks':'Rover route';
  const inspected=driveSession?.inspect?.o;
  const previous=inspected?.source===source?inspected:null;
  const saved=previous?.routeView;
  const modes={all:$('routeAll'),boots:$('routeWalks'),wheels:$('routeRover')};
  let kind=saved?.kind||(mixed?'all':single);
  const picker=$('routeStation'),stops=site.stops||[];
  const areas=[null,site.landing,...stops];
  let area=saved?.area||0;
  let visible=site,focus,record=site.records?.[saved?.record],matches=[];
  const targets=[];
  const find=$('routeFind'),locations=$('routeRecord'),go=$('routeVisit');
  $('routeLocations').hidden=!site.records;
  find.value=saved?.query||'';
  $('routeStations').hidden=!stops.length;
  $('routeEvidence').hidden=true;
  function relatedArea(r){
    // Prefer the closest matching activity when both astronauts are busy.
    // Leave records with conflicting locations and times unassigned.
    let best=Infinity,index=0;
    for(const stop of stops){
      if(!stop.records.includes(r))continue;
      for(const [x,y] of [stop.p,...stop.landmarks.map(([,p])=>p)]){
        const distance=Math.hypot(x-r.p[0],y-r.p[1]);
        if(distance<best){best=distance;index=areas.indexOf(stop)}
      }
    }
    return index;
  }
  function listRecords(auto=false){
    if(!site.records)return;
    const q=walkQuery(find.value);
    matches=q?site.records.filter(r=>walkMatch(r,q)):areas[area]?.records||site.records;
    const label=q?(matches.length===1?'1 match':matches.length+' matches'):matches.length?'Photos & samples · '+matches.length:'No mapped photos or samples';
    locations.replaceChildren(new Option(label,''));
    locations.disabled=!matches.length;
    for(const isSample of [false,true]){
      const items=matches.filter(r=>r.isSample===isSample);
      if(!items.length)continue;
      const group=document.createElement('optgroup');
      group.label=isSample?'Sample locations':'Camera positions';
      for(const [i,r] of items.entries()){
        const suffix=items[i-1]?.time===r.time||items[i+1]?.time===r.time?' · '+r.p.join(', ')+' m':'';
        const title=walkLabel(r,walkMember(r,q));
        group.append(new Option(title+' · '+r.time+suffix,String(r.index)));
      }
      locations.append(group);
    }
    if(auto){
      record=q&&matches.length===1?matches[0]:null;
      if(record)area=relatedArea(record);
    }
    locations.value=record?String(record.index):'';
  }
  function showArea(){
    picker.selectedIndex=area;
    $('prevStop').disabled=area===0;
    $('nextStop').disabled=area===areas.length-1;
    const stop=record?walkObservation(site,record,find.value):areas[area];
    focus=stop;
    go.disabled=!focus;
    visible=stationChart(site,stop);
    $('routeEvidence').hidden=!stop?.note;
    if(!stop?.note)return;
    $('routeNote').textContent=stop.note;
    const links=$('routeRefs');
    links.replaceChildren();
    for(const [label,url] of stop.refs){
      const a=document.createElement('a');
      a.href=url;a.textContent=label+' ↗';a.target='_blank';a.rel='noopener noreferrer';
      links.append(a);
    }
  }
  function jump(index){
    area=index;record=null;find.value='';listRecords();
    if(area&&kind==='wheels')kind='all';
    showArea();fit();
  }
  if(stops.length){
    picker.replaceChildren(new Option('Full traverse','0'),new Option(site.landing.name,'1'));
    for(const stop of stops)picker.add(new Option('EVA '+stop.eva+' · '+stop.name));
    picker.onchange=()=>jump(picker.selectedIndex);
    $('prevStop').onclick=()=>jump(area-1);
    $('nextStop').onclick=()=>jump(area+1);
    find.oninput=()=>{
      area=0;
      listRecords(true);showArea();fit();
    };
    find.onkeydown=e=>{
      if(e.key==='Enter'){
        e.preventDefault();
        if(record)go.click();
        else if(matches.length)locations.focus();
      }
    };
    locations.onchange=()=>{
      record=site.records[locations.value];
      if(record&&(!area||find.value.trim())){
        area=relatedArea(record);
        if(!find.value.trim())listRecords();
      }else if(!record&&find.value.trim())area=0;
      showArea();fit();
    };
    go.onclick=()=>visit('boots',focus.p,viewState(),visible,focus);
    listRecords();
    showArea();
  }
  let w,h,cx,cy,scale,base,zoom=1,east,north,plot,plotKey,home,drag;
  const viewState=()=>({kind,zoom,east,north,area,record:record?.index,query:find.value});
  const xy=(x,y)=>[east+(x-cx)/scale,north+(cy-y)/scale];
  const pixel=(x,y)=>[cx+(x-east)*scale,cy-(y-north)*scale];
  function point(e){
    const box=canvas.getBoundingClientRect();
    return [e.clientX-box.left,e.clientY-box.top];
  }
  function resetHint(){
    cursor.hidden=true;
    hint.textContent=record?'Visit the marked location':site.records&&(focus||find.value.trim())&&matches.length?'Blue camera · Pink sample · Gold walk':
      kind==='boots'?'Select a walk to see bootprints':kind==='wheels'?'Select a track to inspect':'Select a walk or rover route';
  }
  function visibleHit(x,y){
    if(!scale)return;
    let pin,best=8;
    for(const t of targets){
      const d=Math.hypot(t.a-x,t.b-y);
      if(d<best){pin=t;best=d}
      else if(!pin&&t.box&&x>=t.box[0]&&x<=t.box[2]&&y>=t.box[1]&&y<=t.box[3])pin=t;
    }
    if(pin)return pin;
    const hit=trailHit(visible,kind,xy(x,y));
    if(!hit)return;
    const [a,b]=pixel(hit.x,hit.y);
    if(a>=0&&b>=0&&a<=w&&b<=h)return {a,b,kind:hit.kind,stop:site.stationByLine?.get(hit.line)};
  }
  function hover(x,y){
    const hit=visibleHit(x,y);
    if(!hit)return resetHint();
    cursor.dataset.kind=hit.kind;
    cursor.style.left=hit.a+'px';cursor.style.top=hit.b+'px';cursor.hidden=false;
    hint.textContent=hit.label||hit.stop?.name||(hit.kind==='boots'?'Inspect bootprints':'Inspect rover tracks');
  }
  function inspect(x,y){
    const hit=visibleHit(x,y);
    if(hit?.action){hit.action();return}
    if(hit)visit(hit.kind,xy(x,y),viewState(),visible);
  }
  function draw(){
    if(!w||!h)return;
    resetHint();
    const ctx=context2D(canvas);
    scale=base*zoom;
    // Keep the viewport within the cached relief, including after a resize.
    east=clamp(east,home[0]-cx/base,home[0]+cx/base);
    north=clamp(north,home[1]-cy/base,home[1]+cy/base);
    const [px,py]=pixel(...home);
    ctx.drawImage(plot,px-w*zoom,py-h*zoom,2*w*zoom,2*h*zoom);
    ctx.fillStyle='#070b16a8';ctx.fillRect(0,0,w,h);
    const bar=[5000,2000,1000,500,200,100,50,20,10,5,2,1,.5].find(x=>x*scale<w*.18)||.25;
    const step=bar*scale;
    ctx.strokeStyle='#a2b6c219';ctx.lineWidth=1;ctx.beginPath();
    for(let i=px%step;i<w;i+=step){ctx.moveTo(i,0);ctx.lineTo(i,h)}
    for(let j=py%step;j<h;j+=step){ctx.moveTo(0,j);ctx.lineTo(w,j)}
    ctx.stroke();
    const segments=[];
    targets.length=0;
    if(record?.region){
      ctx.beginPath();
      for(const p of record.region)ctx.lineTo(...pixel(...p));
      ctx.closePath();ctx.fillStyle='#ff9dca22';ctx.fill();
      ctx.lineWidth=1.25;ctx.strokeStyle='#ffb9d8aa';ctx.stroke();
    }
    ctx.save();ctx.translate(cx,cy);
    drawTrailPaths(ctx,visible,east,north,scale,Math.hypot(cx,cy)/scale,kind,segments);
    ctx.restore();

    ctx.font='12px Arial';ctx.textBaseline='middle';
    const boxes=[[0,0,32,33],[0,h-31,step+75,h]];
    const selected=previous&&(kind==='all'||kind===previous.route)?pixel(...trailXY(site,previous.p)):null;
    if(selected&&!record){
      const [x,y]=selected;
      boxes.push([x-9,y-9,x+9,y+9]);
    }
    function mark(position,label,color,action){
      const [x,y]=pixel(...position);
      if(x<4||x>w-4||y<4||y>h-4)return;
      const bw=ctx.measureText(label).width+14;
      const free=(l,t,r,b)=>!boxes.some(([a,c,d,f])=>r>a&&b>c&&l<d&&t<f);
      if(!free(x-7,y-7,x+7,y+7))return;
      // Prefer a clear patch on either side, above or below the marker.
      // In the full traverse the lander can sit on several short walks.
      const sides=[x+12,x-bw-12];
      if(x>cx)sides.reverse();
      let best=Infinity,place;
      for(const dy of [0,-22,22])for(const left of dy?[x-bw/2,...sides]:sides){
        const mid=y+dy,right=left+bw;
        if(!best||left<2||right>w-2||mid<13||mid>h-13||!free(left,mid-12,right,mid+12))continue;
        let count=0;
        for(const [l,t,r,b] of segments){
          if(r+cx>left-3&&l+cx<right+3&&b+cy>mid-14&&t+cy<mid+14)count++;
        }
        if(count<best){best=count;place=[left,mid]}
      }
      if(place){
        const [left,mid]=place;
        ctx.fillStyle='#0b1017';ctx.beginPath();ctx.roundRect(left,mid-11,bw,22,6);ctx.fill();
        ctx.fillStyle=color;ctx.fillText(label,left+7,mid);
        boxes.push([left,mid-12,left+bw,mid+12]);
      }
      boxes.push([x-6,y-6,x+6,y+6]);
      if(action)targets.push({a:x,b:y,kind:'boots',label,action,
        box:place&&[place[0],place[1]-11,place[0]+bw,place[1]+11]});
      ctx.beginPath();ctx.arc(x,y,3.6,0,Math.PI*2);
      ctx.lineWidth=2;ctx.strokeStyle='#0b1017';ctx.stroke();ctx.fillStyle=color;ctx.fill();
    }
    if(record){
      const color=record.isSample?'#ffadd2':'#92d3ff';
      const [a,b]=pixel(...record.p);
      mark(record.p,focus.name,color,()=>go.click());
      ctx.beginPath();ctx.arc(a,b,8,0,2*Math.PI);
      ctx.strokeStyle='#080c17';ctx.lineWidth=5;ctx.stroke();
      ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
    }
    const gear=(item,color)=>mark(trailXY(site,item.p),item.name.split(' · ').at(-1),color);
    gear(site.lander,'#ffc478');
    if(site.rover)gear(site.rover,'#84e2cd');
    if(source!==site.lander&&source!==site.rover)gear(source,'#e7edf7');
    if(!record&&kind!=='wheels'&&scale>=.65)for(const [label,p] of focus?.landmarks||[]){
      mark(p,label,'#e2edf8');
    }
    if(!focus&&!find.value.trim()&&kind!=='wheels'&&(scale<.65||site.records))for(const stop of stops){
      const label=stop.name.split(' · ')[0].replace(/^Station /,'');
      if(site.records)mark(stop.p,label,'#ffd29a',()=>jump(areas.indexOf(stop)));
      else if(label.length<=6)mark(stop.p,label,'#ffd29a');
    }
    if(!record&&site.records&&(focus||find.value.trim())){
      for(const r of matches){
        const [a,b]=pixel(...r.p);
        if(a<4||a>w-4||b<4||b>h-4||targets.some(t=>Math.hypot(t.a-a,t.b-b)<6))continue;
        ctx.beginPath();
        if(r.isSample)ctx.rect(a-3.5,b-3.5,7,7);
        else ctx.arc(a,b,4,0,2*Math.PI);
        ctx.strokeStyle='#081224';ctx.lineWidth=2;ctx.stroke();
        ctx.fillStyle=r.isSample?'#ffadd2':'#92d3ff';ctx.fill();
        targets.push({a,b,label:r.name,kind:'boots',action:()=>{
          locations.value=String(r.index);locations.onchange();
        }});
      }
    }
    if(selected){
      const [x,y]=selected;
      ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);
      ctx.strokeStyle='#11161f';ctx.lineWidth=4;ctx.stroke();
      ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.stroke();
    }
    ctx.fillStyle=ctx.strokeStyle='#edf2fc';ctx.lineWidth=1.4;
    ctx.font='bold 12px Arial';ctx.fillText('N',15,16);
    ctx.beginPath();ctx.moveTo(14,h-13);ctx.lineTo(14,h-18);ctx.lineTo(14+step,h-18);ctx.lineTo(14+step,h-13);ctx.stroke();
    ctx.font='12px Arial';ctx.fillText(bar<1?bar*100+' cm':mapDistance(bar),20+step,h-17);
    $('routeMinus').disabled=zoom<=1;
    $('routePlus').disabled=scale>=35;
  }
  function fit(state){
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    cx=w/2;cy=h/2;
    const {center,range}=traverseView(site,frame(site.lander.p),canvas,kind);
    home=trailXY(site,center.D);
    base=Math.min(cx,cy)/range;
    const results=!focus&&find.value.trim()&&matches.length?
      {p:matches[0].p,paths:[matches.map(r=>r.p)]}:null;
    if(!state&&(focus||results)){
      const view=stationView(site,focus||results,w,h);
      state={...view,zoom:view.scale/base};
    }
    zoom=state?clamp(state.zoom,1,Math.max(1,36/base)):1;
    [east,north]=state?[state.east,state.north]:home;
    // Reuse the shaded background when panning and zooming.
    const key=[w,h,kind].join('/');
    if(plotKey!==key){
      plot=regionalPlot(center,2*w/base,2*h/base);
      plotKey=key;
    }
    for(const [key,button] of Object.entries(modes))button.setAttribute('aria-pressed',kind===key);
    draw();
  }
  function magnify(factor,x=cx,y=cy){
    if(!scale)return;
    const before=xy(x,y);
    zoom=clamp(zoom*factor,1,Math.max(1,36/base));
    east=before[0]-(x-cx)/(base*zoom);north=before[1]+(y-cy)/(base*zoom);
    if(zoom===1){
      [east,north]=home;
      if(area||record||find.value){area=0;record=null;find.value='';listRecords();showArea()}
    }
    else if(factor>1&&x===cx&&y===cy){
      // Repeated + presses should follow the nearest route even if the
      // midpoint of the bounding box falls in the space between loops.
      const hit=trailHit(visible,kind,[east,north]);
      if(hit&&(Math.abs(hit.x-east)*base*zoom>cx-16||Math.abs(hit.y-north)*base*zoom>cy-16)){
        east=hit.x;north=hit.y;
      }
    }
    draw();
  }
  for(const [key,button] of Object.entries(modes))button.onclick=()=>{kind=key;fit()};
  $('routeFit').onclick=()=>fit();
  $('routeMinus').onclick=()=>magnify(.5);
  $('routePlus').onclick=()=>magnify(2);
  canvas.onwheel=e=>{
    e.preventDefault();
    const [x,y]=point(e);
    magnify(Math.exp(clamp(-e.deltaY*(e.deltaMode?.04:.006),-.72,.72)),x,y);
    hover(x,y);
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,east,north};
  };
  canvas.onpointermove=e=>{
    if(!drag){hover(...point(e));return}
    if(e.pointerId!==drag.id)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(x,y)<4)return;
    drag.moved=true;canvas.classList.add('dragging');
    east=drag.east-x/scale;north=drag.north+y/scale;draw();
  };
  canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const moved=drag.moved;
    drag=null;canvas.classList.remove('dragging');
    if(!moved)inspect(...point(e));
  };
  canvas.onlostpointercapture=()=>{drag=null;canvas.classList.remove('dragging')};
  canvas.onpointerleave=canvas.onblur=resetHint;
  canvas.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();inspect(cx,cy);return}
    if(e.key==='+'||e.key==='=')magnify(2);
    else if(e.key==='-')magnify(.5);
    else if(e.key==='0')fit();
    else if(e.key.startsWith('Arrow')){
      east+=(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*25/scale;
      north+=(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*25/scale;
      draw();
    }else return;
    e.preventDefault();hover(cx,cy);
  };
  resetHint();
  routeObserver=new ResizeObserver(()=>fit(scale?{zoom,east,north}:saved));
  routeObserver.observe(canvas);
}
