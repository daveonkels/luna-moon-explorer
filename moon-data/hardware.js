'use strict';
// Body-fixed planetocentric degrees, east positive. Models use metres, Y up,
// -Z forward. A heading, when known, turns clockwise from lunar north.
const moonHardware=[];
// Wheel centres, tread widths and imprint pitch in metres. The robotic
// rovers and their tracks share this geometry. Gauges for Yutu and
// Pragyan are estimates from the vehicle envelopes and ramp rails.
// Soviet and Chinese lug rows alternate on opposite halves of the rim.
// Source: Solar System Research 55 (2021), table 4, and LPSC 2024 #1180.
const wheelProfiles={
  lrv:{gauge:1.828,width:.229,pitch:.128,tread:'chevron'},
  lunokhod:{gauge:1.60,width:.20,pitch:.042,tread:'staggered',lugs:32,radius:.255},
  yutu:{gauge:.92,width:.15,pitch:.039,tread:'staggered',lugs:24,radius:.15},
  pragyan:{gauge:.644,width:.08,pitch:.0198,tread:'straight',lugs:24,radius:.075}
};
function registerHardware({refs,models,objects}){
  for(const o of objects){
    const a=o.lat*Math.PI/180,b=o.lon*Math.PI/180;
    o.p=[Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b)];
    o.sources=o.refs.map(key=>refs[key]);
    o.build=models[o.model];
    moonHardware.push(o);
  }
}

// Same flat triangle layout and construction primitives as the drivable rover.
// Keep dimensions and transforms in doubles until the last, local GPU upload.
function hardwareGeometry(object,detailed=true){
  let origin=[0,0,0],rotate=v=>v;
  function group(offset,angle,callback,roll=0){
    const old=origin,outer=rotate,c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(roll),v=Math.sin(roll);
    origin=plus(old,outer(offset));
    rotate=([x,y,z])=>outer([c*(x*u-y*v)-s*z,x*v+y*u,s*(x*u-y*v)+c*z]);
    callback(g);
    origin=old;rotate=outer;
  }
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],sides=[-1,1],tau=Math.PI*2;
  const plus=(p,v,k=1)=>p.map((x,i)=>x+k*v[i]),norm=v=>v.map(x=>x/Math.hypot(...v));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const vertices=[];
  function triangle(a,b,c,color){
    const n=norm(cross(plus(b,a,-1),plus(c,a,-1)));
    if(!Number.isFinite(n[0]))return; // collapsed poles
    const normal=rotate(n);
    // The high bit above RGB identifies translucent nylon on the flags.
    for(const v of [a,b,c])vertices.push(...plus(origin,rotate(v)),...normal,(color>>16&255)/255+(color>>24),(color>>8&255)/255,(color&255)/255);
  }
  function quad(a,b,c,d,color){triangle(a,b,c,color);triangle(a,c,d,color)}
  // Join successive profiles around the local y axis. Profiles run clockwise from above.
  function shell(origin,axis,profiles,colors,caps=true){
    axis=norm(axis);
    const u=norm(cross(axis,Math.abs(axis[2])<.99?Z:Y)),v=cross(u,axis);
    let prev;
    for(const [i,[y,rim]] of profiles.entries()){
      const center=plus(origin,axis,y);
      const loop=rim.map(([x,z])=>plus(plus(center,u,x),v,z));
      for(let j=0;j<loop.length;j++){
        const k=(j+1)%loop.length;
        if(i)quad(prev[j],loop[j],loop[k],prev[k],colors[i-1]);
        if(caps&&j>0&&k>0){
          if(!i)triangle(loop[0],loop[j],loop[k],colors[0]);
          if(i===profiles.length-1)triangle(loop[0],loop[k],loop[j],colors[i-1]);
        }
      }
      prev=loop;
    }
  }
  const rect=(w,d,c)=>{const a=w/2,b=d/2;return c?
    [[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c],[-a+c,-b]]:
    [[a,-b],[a,b],[-a,b],[-a,-b]]};
  function box(p,w,h,d,color,c=0){
    const rim=rect(w,d,c);
    shell(p,Y,[[-h/2,rim],[h/2,rim]],[color]);
  }
  function round(p,axis,profile,colors,n=12,caps=true){
    if(detailed&&n>=10)n=Math.min(n*2,Math.max(n,36));
    const circle=Array.from({length:n},(_,i)=>[Math.cos(tau*i/n),Math.sin(tau*i/n)]);
    shell(p,axis,profile.map(([y,r])=>[y,circle.map(([a,b])=>[a*r,b*r])]),colors,caps);
  }
  const drum=(p,axis,r,h,color,n=12)=>round(p,axis,[[-h/2,r],[h/2,r]],[color],n);
  function rod(a,b,r,color,n=6){
    const d=plus(b,a,-1);
    drum(plus(a,d,.5),norm(d),r,Math.hypot(...d),color,n);
  }
  function sphere(p,r,color,n=12){
    const m=Math.max(4,Math.ceil(n/2));
    const profile=Array.from({length:m+1},(_,i)=>{
      const t=Math.PI*(i/m-.5);
      return [r*Math.sin(t),i&&i<m?r*Math.cos(t):0];
    });
    round(p,Y,profile,Array(m).fill(color),n,false);
  }
  const g={X,Y,Z,sides,tau,plus,norm,cross,triangle,quad,shell,rect,box,round,drum,rod,sphere,group,detailed};
  object.build(g,object);
  let radius=0,top=-Infinity,base=Infinity;
  for(let i=0;i<vertices.length;i+=9){
    radius=Math.max(radius,Math.hypot(vertices[i],vertices[i+2]));
    top=Math.max(top,vertices[i+1]);base=Math.min(base,vertices[i+1]);
  }
  // Rest tipped landers on their lowest surviving contact.
  for(let i=1;i<vertices.length;i+=9)vertices[i]-=base;
  const data=new Float32Array(vertices);
  // Rigid optical blocks have very short feet. Keep the suspension
  // adjustment below the lowest corner of their inclined backplate.
  const joint=object.model==='lrrr'?.032:Math.min(1.1,(top-base)*.4);
  return {data,radius,height:top-base,feet:contactPatches(data,radius),joint};
}

// Cluster the lowest rim of each shoe or tire. A wheel may have separated
// tread blocks. Using the bounding center avoids weighting duplicated faces.
function contactPatches(data,radius){
  const gap=Math.min(.36,Math.max(.09,radius*.2)),groups=[];
  for(let i=0;i<data.length;i+=9){
    if(data[i+1]>.009)continue;
    const x=data[i],z=data[i+2];
    let left=x,right=x,front=z,back=z;
    for(let j=groups.length-1;j>=0;j--){
      const [a,b,c,d]=groups[j];
      if(x<a-gap||x>b+gap||z<c-gap||z>d+gap)continue;
      left=Math.min(left,a);right=Math.max(right,b);
      front=Math.min(front,c);back=Math.max(back,d);
      groups.splice(j,1);
    }
    groups.push([left,right,front,back]);
  }
  return groups.map(([a,b,c,d])=>[(a+b)*.5,(c+d)*.5,Math.max(b-a,d-c)*.5]);
}

// Keep the CPU mesh on hand for transitions between the catalog, orbit and
// surface. Lazy upload per WebGL context keeps distant sites off the GPU.
function hardwareMesh(o){
  return o.geometry??=hardwareGeometry(o);
}
function hardwareBuffer(g){
  const cache=new Map();
  return (o,fit=null)=>{
    const old=cache.get(o);
    if(old&&old.fit===fit)return old;
    const data=fit?fitGear(hardwareMesh(o),fit):hardwareMesh(o).data;
    const vao=old?.vao||g.createVertexArray(),buffer=old?.buffer||g.createBuffer();
    g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buffer);
    g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
    for(let a=0;a<3;a++){
      g.enableVertexAttribArray(a);g.vertexAttribPointer(a,3,g.FLOAT,false,36,a*12);
    }
    const part={vao,buffer,count:data.length/9,fit};
    cache.set(o,part);
    return part;
  };
}

// Short, intersecting creases in the multilayer insulation. Noise is anchored
// to the model and filtered with the projected pixel footprint.
const hardwareMaterial=`
vec3 metal(vec3 tint,vec3 at,vec3 N,vec3 L,vec3 V,float exposure,float day){
  if(dot(N,V)<0.)N=-N;
  if(tint.r>1.){
    tint.r-=1.;
    // The illuminated back of a fold transmits some sunlight. Filter
    // fine woven highlights with distance to keep the cloth steady.
    vec3 q=at*vec3(1420.,1580.,1470.);
    float weight=1.-smoothstep(1.,5.,length(fwidth(q)));
    float weave=dot(cos(q+sin(q.zxy)),vec3(.024))*weight;
    float nl=dot(N,L),light=exposure*(max(0.,nl)+.44*max(0.,-nl));
    float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
    return tint*(1.+weave)*sqrt(vec3(.044,.057,.08)+.15*day+vec3(1.,.97,.91)*light)
      +vec3(.12*rim*light);
  }
  float foil=step(.46,tint.r)*step(tint.b*1.58,tint.g)*step(tint.g*1.16,tint.r);
  float cells=step(tint.r*1.45,tint.b)*step(.24,tint.b);
  if(foil>.5){
    vec3 q=at*39.;
    float weight=1.-smoothstep(.48,2.6,length(fwidth(q)));
    q+=.85*sin(1.51*q.yzx+sin(q.zxy*1.32));
    vec3 folds=sin(q+1.7*sin(q.zxy*1.43+q.yzx*.73));
    folds+=.55*sin(q.zxy*3.17+2.*folds.yzx);
    N=normalize(N+.21*weight*folds);
    tint*=1.+weight*.085*folds.x;
  }
  float diffuse=exposure*max(0.,dot(N,L));
  float rim=pow(1.-clamp(dot(N,V),0.,1.),4.);
  float h=max(0.,dot(N,normalize(V+L)));
  float spec=pow(h,38.+cells*50.)*(.24+.31*foil+.55*cells)+pow(h,7.)*.15*foil;
  vec3 fill=vec3(.51,.63,.79)*(.11+.075*N.y)+day*vec3(.15,.14,.13);
  vec3 shade=tint*sqrt(fill+vec3(1.,.975,.925)*diffuse);
  return shade+vec3(1.,.95,.82)*spec*exposure+rim*(.054+cells*.16);
}`;

// Orthographic pass for the small silhouette in orbit and a freely rotatable
// studio view. The surface camera uses the rover's perspective and shadow maps.
function hardwarePainter(g){
  const prog=g.createProgram(),buffer=hardwareBuffer(g);
  function attach(type,source){
    const shader=g.createShader(type);
    g.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source);g.compileShader(shader);
    if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader));
    g.attachShader(prog,shader);g.deleteShader(shader);
  }
  attach(g.VERTEX_SHADER,`
    layout(location=0)in vec3 point;
    layout(location=1)in vec3 normal;
    layout(location=2)in vec3 tint;
    uniform mat4 clip;
    out vec3 N,color,p;
    void main(){p=point;N=normal;color=tint;gl_Position=clip*vec4(point,1.);}`);
  attach(g.FRAGMENT_SHADER,hardwareMaterial+`
    in vec3 N,color,p;
    uniform vec3 L,V;
    out vec4 result;
    uniform bool shadow;
    void main(){
      if(shadow){result=vec4(.07,.078,.095,1.);return;}
      result=vec4(metal(color,p,normalize(N),L,V,step(0.,L.y),smoothstep(-.08,.08,L.y)),1.);
    }`);
  g.linkProgram(prog);
  if(!g.getProgramParameter(prog,g.LINK_STATUS))throw Error(g.getProgramInfoLog(prog));
  const [clip,L,V,shadow]=['clip','L','V','shadow'].map(name=>g.getUniformLocation(prog,name));
  return (o,matrix,light,eye,shade=false)=>{
    const part=buffer(o);
    g.useProgram(prog);g.bindVertexArray(part.vao);
    g.uniformMatrix4fv(clip,false,matrix);g.uniform1i(shadow,+shade);
    g.uniform3fv(L,light);g.uniform3fv(V,eye);
    g.drawArrays(g.TRIANGLES,0,part.count);
  };
}

function orbitHardware(g,terrainProgram,heightAt){
  let paint;
  return (cam,crop,light)=>{
    const {D,U,V,scale,centerX,centerY,tilt,extentX,extentY}=cam;
    if(scale/lunarMetres<.13||!crop)return;
    const c=Math.cos(tilt),s=Math.sin(tilt);
    const spanY=crop*extentY*(1+tilt*.80)/c,span=Math.max(crop*extentX,spanY);
    let center;
    for(const o of moonHardware){
      if(dot(o.p,D)<.9998||Math.abs(dot(o.p,U))*scale>width+40||
        Math.abs(dot(o.p,V))*scale>height*2+40)continue;
      if(!center){
        center=mul3(D,lunarMetres+(tilt?1000*heightAt(D,true):0));
        paint??=hardwarePainter(g);
        g.disable(g.CULL_FACE);
      }
      const {U:e,V:n}=frame(o.p),a=(o.heading||0)*rad;
      // Fit the same footprint to the current orbit patch. Sample at the
      // actual model scale, including while the regional data is arriving.
      const d=Math.max(1,hardwareMesh(o).radius*.75);
      const sample=(v,k)=>heightAt(unit(plus3(o.p,v,k/lunarMetres)),true)*1000;
      const slope=v=>(sample(v,d)-sample(v,-d))/(2*d);
      const up=unit(plus3(plus3(o.p,e,-slope(e)),n,-slope(n)));
      const back=unit(cross(plus3(mul3(e,Math.cos(a)),n,-Math.sin(a)),up));
      const axes=[cross(up,back),up,back];
      const offset=plus3(mul3(o.p,lunarMetres+1000*heightAt(o.p,true)),center,-1);
      function column(p,w=0){
        const y=dot(V,p),z=w?clamp(dot(D,p),-.56*spanY*lunarMetres,.56*spanY*lunarMetres):dot(D,p);
        return [dot(U,p)*2*scale/(width*lunarMetres)+w*(centerX*2/width-1),
          (y*c+z*s)*2*scale/(height*lunarMetres)+w*(1-centerY*2/height),
          (y*s-z*c)/(lunarMetres*(2*span+.0001))-.4*w,w];
      }
      const view=plus3(mul3(D,c),V,-s);
      const L=axes.map(v=>dot(v,light)),eye=axes.map(v=>dot(v,view));
      const matrix=[...axes.flatMap(v=>column(v)),...column(offset,1)];
      // At orbital scale the shadow occupies only a few pixels. Project
      // the mesh onto its local tangent plane. Skip grazing, long shadows
      // where that plane would visibly diverge from the ground.
      if(L[1]>.15&&dot(o.p,light)>0){
        const shadow=matrix.slice();
        for(let i=0;i<3;i++)shadow[4+i]=-(L[0]*matrix[i]+L[2]*matrix[8+i])/L[1];
        shadow[14]-=.3/(lunarMetres*(2*span+.0001));
        g.depthMask(false);paint(o,shadow,L,eye,true);g.depthMask(true);
      }
      paint(o,matrix,L,eye);
    }
    if(center){g.bindVertexArray(null);g.useProgram(terrainProgram);g.enable(g.CULL_FACE)}
  };
}

// Invert the local survey transform numerically. A longitude delta alone
// fails at the seam, on polar grids and after a long rover traverse.
function hardwarePlacements(world,x,z,objects=moonHardware){
  const {direction,ground}=world,{D,U,V}=world.basis(x,z),result=[];
  for(const o of objects){
    if(dot(o.p,D)<1-.5*(520/lunarMetres)**2)continue;
    let a=x+lunarMetres*dot(o.p,U),b=z-lunarMetres*dot(o.p,V);
    for(let k=0;k<3;k++){
      const p=direction(a,b),delta=plus3(o.p,p,-1);
      const i=plus3(direction(a+1,b),p,-1),j=plus3(direction(a,b+1),p,-1);
      const det=dot(cross(i,j),D);
      a+=dot(cross(delta,j),D)/det;b+=dot(cross(i,delta),D)/det;
    }
    const {radius,height,feet}=hardwareMesh(o),d=Math.max(.14,radius*.66);
    const north=frame(o.p).V,basis=world.basis(a,b);
    const yaw=Math.atan2(dot(north,basis.U),dot(north,basis.V))+(o.heading||0)*rad;
    const right=[Math.cos(yaw),0,Math.sin(yaw)];
    let up=unit([ground(a-d,b)-ground(a+d,b),2*d,ground(a,b-d)-ground(a,b+d)]);
    let h=ground(a,b),axes,fit;
    // Fit the whole chassis to the contact plane first. Remaining travel is
    // taken up by the individual struts without changing the DTM.
    for(let pass=0;pass<3;pass++){
      const back=unit(cross(right,up));
      axes=[cross(up,back),up,back];
      let xx=.0001,zz=.0001,xz=0,xy=0,zy=0,total=0;
      fit=feet.map(([x,z,r])=>{
        const q=plus3(mul3(axes[0],x),axes[2],z);
        const u=a+q[0],v=b+q[2],k=Math.min(.27,r*.66);
        const level=(ground(u-k,v)+ground(u+k,v)+ground(u,v-k)+ground(u,v+k)+2*ground(u,v))/6;
        const dy=level-h-q[1];
        total+=dy;xx+=q[0]**2;zz+=q[2]**2;xz+=q[0]*q[2];xy+=q[0]*dy;zy+=q[2]*dy;
        return dy;
      });
      if(pass===2)break;
      h+=total/feet.length;
      const det=xx*zz-xz*xz;
      if(feet.length>=3&&det>.025*xx*zz){
        up=unit([up[0]/up[1]-(xy*zz-zy*xz)/det,1,up[2]/up[1]-(zy*xx-xy*xz)/det]);
      }
    }
    if(feet.length<3||['novac','slim','pse','psep'].includes(o.model))fit=null;
    if(o.model==='flag'){
      // A planted pole stands in the local vertical. The fallen Apollo 11
      // cloth follows the ground under the fabric, down to the contact grid.
      h=ground(a,b)-.008;
      axes=[right,[0,1,0],cross(right,[0,1,0])];fit=null;
      if(o.mission===11){
        const level=(x,z)=>ground(a+x*axes[0][0]+z*axes[2][0],b+x*axes[0][2]+z*axes[2][2])-h;
        fit={cloth:fitFallenFlag(hardwareMesh(o).data,level)};
      }
    }
    result.push({o,radius,height,axes,p:[a,h,b],fit});
  }
  return result;
}
function hardwareOffset(item,r){
  const p=plus3(item.p,r.p,-1);
  p[1]-=(p[0]**2+p[2]**2)/3474800;
  return p;
}
function updateHardware(world,x,z){
  const last=world.hardwareAnchor;
  if(last&&last.grid===world.far&&Math.hypot(x-last.x,z-last.z)<90)return;
  world.hardware=hardwarePlacements(world,x,z);
  world.hardwareAnchor={x,z,grid:world.far};
}

// Bake only the suspension travel, once per placement. The same adjusted
// vertices cast the shadow. Keep pads rigid and the upper deck untouched.
function fitGear({data,feet,joint},fit){
  if(fit.cloth)return fit.cloth;
  const out=data.slice(),limit=Math.min(.38,joint*.4);
  for(let i=0;i<data.length;i+=9){
    if(data[i+1]>=joint)continue;
    let min=Infinity,shift=0;
    for(let j=0;j<feet.length;j++){
      const [x,z]=feet[j],d=(x-data[i])**2+(z-data[i+2])**2;
      if(d<min){min=d;shift=fit[j]}
    }
    out[i+1]+=clamp(shift,-limit,limit)*clamp((joint-data[i+1])/(joint*.6),0,1);
  }
  return out;
}
