// Pass uncompressed bytes from stars.gz. HYG v4.1, David Nash / Astronexus, CC BY-SA 4.0.
// Positions in radians at J2000.0, tangential proper motions in mas/year.
function decodeStars(bytes){
  const {columns,constellations}=JSON.parse(new TextDecoder().decode(bytes));
  const [catalog,labels,con,ra,dec,mag,pc,bv,spectral,pmra,pmdec]=columns;
  return catalog.map((key,i)=>{
    const hip=typeof key==='number'?key:null;
    const id=hip?'HIP '+hip:key;
    return {id,hip,name:labels[i]||id,con:con[i],constellation:constellations[con[i]],
      ra:ra[i]/1e7,dec:dec[i]/1e7,mag:mag[i]/100,pc:pc[i]===null?null:pc[i]/1000,
      bv:bv[i]===null?null:bv[i]/1000,spectral:spectral[i],pmra:pmra[i]/100,pmdec:pmdec[i]/100};
  });
}
// Return T,node,body alongside sun,earth from lunarEphemeris(). These
// columns map J2000 mean equatorial XYZ into the app's lunar XYZ axes.
function skyAxes({T,node,body,earth},libration=true){
  // IAU 1976 precession and mean obliquity of date (Meeus 21, 22).
  const {sin,cos}=Math,as=rad/3600;
  const a=as*T*(2306.2181+T*(.30188+.017998*T));
  const b=as*T*(2306.2181+T*(1.09468+.018203*T));
  const t=as*T*(2004.3109-T*(.42665+.041833*T));
  const e=as*(84381.448+T*(-46.815+T*(-.00059+.001813*T)));
  const spin=([x,y,z],w)=>[cos(w)*x-sin(w)*y,sin(w)*x+cos(w)*y,z];
  const {U,V,D}=frame(earth);
  function column(axis){
    const [x,y,z]=spin(axis,a);
    const [u,v,w]=spin([x*cos(t)-z*sin(t),y,x*sin(t)+z*cos(t)],b);
    const p=body(...spin([u,v*cos(e)+w*sin(e),w*cos(e)-v*sin(e)],-node));
    return libration?p:[dot(U,p),dot(V,p),dot(D,p)];
  }
  return [[1,0,0],[0,1,0],[0,0,1]].map(column);
}

// Directions in this array remain in the inertial frame. Change the three
// camera axes once per frame, and the catalog only when the epoch changes.
let starList=[],starEpoch,starVectors,starScreen=[],occulters=[],observer=null;
async function loadStars(){
  const [packed]=await payload('stars');
  const stream=new Blob([binary(packed)]).stream().pipeThrough(new DecompressionStream('gzip'));
  starList=decodeStars(new Uint8Array(await new Response(stream).arrayBuffer()));
  starVectors=new Float64Array(starList.length*3);
  const sprites=new Map();
  for(const star of starList){
    const bv=star.bv??.48;
    star.color=bv<-.08?'#a7caff':bv<.25?'#d0e2ff':bv<.62?'#f4f6ff':bv<.96?'#fff1d6':bv<1.4?'#ffd3a2':'#ffb781';
    // Compress the ~1,500:1 catalog flux range for small, bright points
    // on an sRGB display. Pre-render the point spread, including the halo.
    // Dim points stimulate little color perception in a dark-adapted eye.
    const color=star.mag<3.7?star.color:bv<.35?'#cedeff':bv>1.0?'#ffe7cf':'#e9edff';
    const key=color+Math.round(star.mag*5);
    if(sprites.has(key)){star.sprite=sprites.get(key);continue}
    const strength=10**(-.4*(star.mag-1.8));
    const radius=.60+Math.min(1.64,.73*strength**.28);
    const sprite=document.createElement('canvas');
    const size=star.mag<2.6?24:6;
    sprite.width=sprite.height=size*2;
    const g=sprite.getContext('2d');
    g.scale(2,2);g.translate(size*.5,size*.5);
    if(size>6){
      const gradient=g.createRadialGradient(0,0,0,0,0,5*radius);
      gradient.addColorStop(0,star.color+'78');gradient.addColorStop(.35,star.color+'19');gradient.addColorStop(1,star.color+'00');
      g.fillStyle=gradient;g.fillRect(-12,-12,24,24);
    }
    g.fillStyle=color;
    g.globalAlpha=clamp(.18+.8*strength**.3,.2,1);
    g.beginPath();g.arc(0,0,radius,0,2*pi);g.fill();
    star.sprite=sprite;sprites.set(key,sprite);
  }
  if(driveSession)driveSession.changed=true;
  redraw();
}
function moveStars(T){
  if(starEpoch===T)return;
  starEpoch=T;
  const t=T*100*rad/3600000; // centuries to years, mas to radians
  let k=0;
  for(const {ra,dec,pmra,pmdec} of starList){
    const a=Math.cos(ra),b=Math.sin(ra),c=Math.cos(dec),d=Math.sin(dec);
    // HYG μ_alpha already contains cos(delta).
    const x=c*a-t*(b*pmra+d*a*pmdec),y=c*b+t*(a*pmra-d*b*pmdec),z=d+t*c*pmdec;
    const r=1/Math.hypot(x,y,z);
    starVectors[k++]=x*r;starVectors[k++]=y*r;starVectors[k++]=z*r;
  }
}
function renderStars(ctx,right,up,look,focal,cx,cy,basis,exposure){
  hideStarHint();
  starScreen.length=occulters.length=0;observer=null;
  if(!starList.length)return;
  moveStars(ephem.T);
  const axes=skyAxes(ephem,model.libration);
  const inertial=p=>axes.map(a=>dot(a,p));
  const u=inertial(right),v=inertial(up),f=inertial(look);
  if(basis){
    const {D,U,V}=frame(basis.D);
    observer={up:inertial(D),east:inertial(U),north:inertial(V)};
  }
  ctx.globalAlpha=exposure;
  for(let i=0,k=0;i<starList.length;i++){
    const a=starVectors[k++],b=starVectors[k++],c=starVectors[k++];
    const z=a*f[0]+b*f[1]+c*f[2];
    if(z<=0)continue;
    const x=cx+focal*(a*u[0]+b*u[1]+c*u[2])/z;
    if(x<0||x>width)continue;
    const y=cy-focal*(a*v[0]+b*v[1]+c*v[2])/z;
    if(y<0||y>height)continue;
    const star=starList[i],size=star.sprite.width/2;
    ctx.drawImage(star.sprite,x-size/2,y-size/2,size,size);
    starScreen.push({star,x,y,i});
  }
  ctx.globalAlpha=1;
}
function drawSky(){
  const ctx=context2D(sky);
  if(!ephem||!starList.length)return;
  const {U,V,D,tilt,centerX,centerY,scale}=camera();
  const c=Math.cos(tilt),s=Math.sin(tilt);
  // The disk is an enlarged orthographic atlas. Surround it with a
  // wide-angle field, centred on the true viewing direction.
  if(scale>1.02*Math.hypot(Math.max(centerX,width-centerX),Math.max(centerY,height-centerY))){
    starScreen.length=0;hideStarHint();return;
  }
  renderStars(ctx,U,V.map((v,i)=>v*c+D[i]*s),D.map((d,i)=>-d*c+V[i]*s),
              .67*height*model.zoom,centerX,centerY,null,1);
}
function hideStarHint(){
  $('starHint').hidden=true;
  canvas.classList.remove('overStar');road.classList.remove('overStar');
}
// The rover's depth-tested surface and vehicle cover the background canvas.
// Only read a pixel on a potential hit, never on the animation loop.
function starBlocked(x,y){
  if(!driveSession)return !!position(x,y,true);
  if(!driveSession.r||occulters.some(o=>(x-o.x)**2+(y-o.y)**2<o.r*o.r))return true;
  const g=road.getContext('webgl2'),pixel=new Uint8Array(4);
  g.readPixels(Math.floor(x*road.width/width),road.height-1-Math.floor(y*road.height/height),1,1,g.RGBA,g.UNSIGNED_BYTE,pixel);
  return pixel[3]>96;
}
function nearStars(x,y,distance){
  const candidates=[];
  for(const mark of starScreen){
    const d=(x-mark.x)**2+(y-mark.y)**2;
    if(d<=distance*distance)candidates.push({mark,d});
  }
  if(!candidates.length||starBlocked(x,y))return [];
  return candidates.sort((a,b)=>a.d-b.d).map(c=>c.mark).filter(p=>!starBlocked(p.x,p.y));
}
function hoverStar(e){
  if(e.pointerType!=='mouse'||e.buttons)return;
  const [hit]=nearStars(e.clientX,e.clientY,8),tip=$('starHint');
  if(!hit){hideStarHint();return}
  const {x,y,star}=hit;
  (driveSession?road:canvas).classList.add('overStar');
  tip.style.left=x+'px';tip.style.top=y+'px';tip.hidden=false;
  tip.classList.toggle('left',x>width-175);
  tip.firstElementChild.textContent=star.name;
  tip.firstElementChild.hidden=!!driveSession?.gaze&&
    Array.from($('starLabels').children).some(label=>label.dataset.star===star.id);
}
function skyCoordinates(i){
  const p=starVectors.subarray(i*3,i*3+3);
  const az=(Math.atan2(dot(observer.east,p),dot(observer.north,p))/rad+360)%360;
  const alt=Math.asin(clamp(dot(observer.up,p),-1,1))/rad;
  return [alt.toFixed(2)+'°',az.toFixed(2)+'°'];
}
function starInfo(hit,group){
  const {star,i}=hit,dialog=$('starDetails');
  const other=group.filter(o=>o!==hit);
  $('starName').textContent=star.name;
  $('starId').textContent=(star.name!==star.id?star.id+'  ·  ':'')+star.constellation;
  $('starMedallion').style.color=star.color;
  $('starData').replaceChildren();
  const pad=n=>String(n).padStart(2,'0');
  function sexagesimal(a,hours){
    const t=Math.round(Math.abs(a)*3600);
    return (a<0?'−':hours?'':'+')+pad(Math.floor(t/3600))+(hours?'h ':'° ')+pad(Math.floor(t/60)%60)+(hours?'m ':'′ ')+pad(t%60)+(hours?'s':'″');
  }
  const rows=[['Apparent magnitude',star.mag.toFixed(2)],['Distance',star.pc?(star.pc*3.26156).toLocaleString('en-US',{maximumFractionDigits:1})+' light-years':'Unavailable'],
    ['Spectral type',star.spectral||'Unclassified'],['Right ascension',sexagesimal(star.ra/rad/15,true)],['Declination',sexagesimal(star.dec/rad,false)]];
  if(observer){
    const [alt,az]=skyCoordinates(i);
    rows.push(['Lunar altitude',alt],['Azimuth from north',az]);
  }
  for(const [label,value] of rows){
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;$('starData').append(dt,dd);
  }
  const links=$('otherStars');
  links.replaceChildren();
  if(other.length){
    links.append('Nearby ');
    for(const o of other){
      const button=document.createElement('button');
      button.textContent=o.star.name;button.onclick=()=>starInfo(o,group);
      links.append(button);
    }
  }
  if(!dialog.open)dialog.showModal();
}
function selectStar(e){
  const group=nearStars(e.clientX,e.clientY,e.pointerType==='touch'?18:9);
  if(!group.length)return false;
  hideStarHint();
  if(playing)play(false);
  if(driveSession)clearDriveKeys();
  starInfo(group[0],group);
  return true;
}

// Label only a handful of the brightest, unobscured stars once the view
// is stationary. Every projected star remains selectable with labels off.
let labelTimer;
function skyLabels(){
  const layer=$('starLabels');
  clearTimeout(labelTimer);
  layer.replaceChildren();
  if(!driveSession?.gaze||$('skyNames').getAttribute('aria-pressed')!=='true')return;
  labelTimer=setTimeout(()=>{
    if(!driveSession?.gaze||driveSession.drag.size)return;
    const placed=[];
    for(const hit of starScreen){
      if(placed.length>=(width<620?4:8))break;
      const {x,y,star}=hit;
      if(star.name===star.id||star.mag>4.5||x<16||x>width-16||y<Math.min(142,height*.25)||y>height-110)continue;
      if(placed.some(o=>Math.abs(x-o.x)<150&&Math.abs(y-o.y)<69)||starBlocked(x,y))continue;
      const btn=document.createElement('button');
      btn.dataset.star=star.id;
      btn.textContent=star.name;btn.style.left=x+'px';btn.style.top=y+'px';
      if(x>width-148)btn.classList.add('left');
      btn.onclick=()=>{hideStarHint();starInfo(hit,nearStars(x,y,9))};
      layer.append(btn);placed.push(hit);
    }
  },140);
}
