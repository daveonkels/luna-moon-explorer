'use strict';
// Early missions have continuous, timed paths. Clip only the map view.
// Rendering still follows the complete original lines in walks.js.
function walkSeconds(time){
  const [h,m,s]=time.split(':').map(Number);
  return h*3600+m*60+s;
}
function walkBounds(stop,margin){
  const points=[stop.p,...(stop.landmarks||[]).map(([,p])=>p)];
  return [0,1].map(d=>{
    const values=points.map(p=>p[d]);
    return [Math.min(...values)-margin,Math.max(...values)+margin];
  });
}
function walkFragments(site,eva,bounds,interval){
  const paths=[];
  const lines=site.routes[0].paths;
  const clocks=walkLocations[site.mission].clocks;
  for(let k=0;k<lines.length;k++){
    if(eva&&Math.floor(k/2)+1!==eva)continue;
    const line=lines[k];
    let start=0,end=line.length-1,part;
    if(interval){
      // Include the legs bracketing both times. The fixes are irregular,
      // and there is no evidence of a constant walking speed between them.
      const clock=clocks[k];
      if(interval[0]>clock.at(-1)[1]||interval[1]<clock[0][1])continue;
      for(const [index,time] of clock){
        if(time<interval[0])start=index;
        if(time>interval[1]){end=index;break}
      }
    }
    for(let i=start;i<end;i++){
      const a=line[i],b=line[i+1];
      let lo=0,hi=1;
      for(let d=0;d<2;d++){
        const [min,max]=bounds[d],v=b[d]-a[d];
        if(!v){if(a[d]<min||a[d]>max)hi=-1;continue}
        const u=(min-a[d])/v,w=(max-a[d])/v;
        lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w));
      }
      if(hi<=lo){part=null;continue}
      const at=t=>a.map((x,d)=>x+(b[d]-x)*t);
      if(!part||lo>0){part=[lo?at(lo):a];paths.push(part)}
      part.push(hi<1?at(hi):b);
      if(hi<1)part=null;
    }
  }
  return paths;
}

function registerWalkStops(mission,stops){
  const site=trailFrame(mission);
  const {records,groups}=walkLocations[mission];
  const crew={11:['Armstrong','Aldrin'],12:['Conrad','Bean'],14:['Shepard','Mitchell']}[mission];
  site.records=records.map(([eva,time,p,kind,source,role,id,list],index)=>{
    const isSample=kind==='sample',ids=list.split(',');
    const prefix=isSample?'':'AS'+mission+'-'+source+'-';
    const name=!isSample?prefix+id.replaceAll('-','–'):id==='N/A'?'Unreturned sample':
      ids.length===1?'Sample '+id:'Samples '+ids[0]+' + '+(ids.length-1);
    const by=isSample?source:crew[role==='CDR'?0:1];
    const region=isSample?groups.find(([bag,type])=>bag===source&&type===role)?.[2]:null;
    return {index,eva,time,t:walkSeconds(time),p,kind,isSample,name,ids,by,role,prefix,region};
  });
  site.stops=stops;
  site.landing={name:'Landing area',p:[0,0]};
  site.stationByLine=new Map();
  for(const stop of [site.landing,...stops]){
    const margin=stop.eva?(mission===11?4:8):(mission===11?16:38);
    const bounds=walkBounds(stop,margin);
    const interval=stop.time?.map(walkSeconds);
    stop.paths=walkFragments(site,stop.eva,bounds,interval);
    for(const path of stop.paths)site.stationByLine.set(path,stop);
    stop.records=site.records.filter(r=>(!stop.eva||r.eva===stop.eva)&&
      (!interval||r.t>=interval[0]&&r.t<=interval[1])&&
      r.p.every((x,d)=>x>=bounds[d][0]&&x<=bounds[d][1]));
  }
}

// Mapped samples with individual entries in the LPI Lunar Sample Atlas.
// https://www.lpi.usra.edu/lunar/samples/atlas/
const walkAtlas=new Set([
  10002,10003,10004,10005,10009,10010,10015,10017,10018,10019,10020,10021,10022,10023,10024,
  10025,10026,10027,10028,10029,10030,10031,10032,10044,10045,10046,10047,10048,10049,10050,
  10056,10057,10058,10059,10060,10061,10062,10063,10064,10065,10066,10067,10068,10069,10070,
  10071,10072,10073,10074,10075,10082,10084,10085,10092,10093,10094,12001,12003,12004,12006,
  12007,12008,12010,12014,12015,12016,12017,12019,12020,12021,12022,12023,12024,12025,12027,
  12028,12030,12031,12032,12033,12034,12035,12036,12037,12038,12039,12040,12041,12042,12043,
  12044,12045,12046,12047,12051,12052,12053,12054,12062,12063,12064,12065,12070,12072,12073,
  12075,12076,12077,14006,14008,14041,14042,14045,14046,14047,14048,14049,14051,14052,14053,
  14054,14055,14056,14057,14058,14059,14060,14061,14063,14064,14066,14067,14068,14069,14070,
  14071,14072,14073,14074,14075,14076,14077,14078,14079,14080,14081,14082,14083,14084,14140,
  14141,14142,14143,14144,14148,14149,14156,14163,14165,14166,14167,14168,14169,14170,14171,
  14172,14173,14174,14175,14176,14177,14178,14179,14180,14181,14182,14183,14184,14185,14186,
  14187,14188,14189,14194,14195,14196,14197,14198,14199,14200,14201,14210,14211,14220,14230,
  14240,14250,14251,14252,14253,14254,14255,14256,14257,14258,14259,14260,14261,14263,14264,
  14265,14266,14267,14268,14269,14270,14271,14272,14273,14274,14275,14276,14277,14278,14279,
  14280,14281,14282,14283,14284,14285,14286,14287,14288,14289,14290,14291,14292,14293,14294,
  14295,14296,14297,14298,14299,14300,14301,14302,14303,14304,14305,14306,14307,14309,14310,
  14311,14312,14313,14314,14315,14316,14317,14318,14319,14320,14321,14411,14414,14421,14426,
  14427,14428,14429,14430,14431,14434,14435,14436,14437,14438,14439,14440,14441,14442,14443,
  14444,14445,14446,14447,14448,14449,14450,14451,14452,14453,
]);

function walkQuery(s){
  return s.toLowerCase().replace(/[\s–-]/g,'');
}
function walkMatch(r,q){
  if(!q)return true;
  // A bag's published first and last IDs do not imply the intervening
  // specimens were collected here. Match the enumerated members only.
  return r.ids.some(id=>walkQuery(id).startsWith(q)||(!r.isSample&&walkQuery(r.prefix+id).startsWith(q)))||
    walkQuery(r.by+' '+r.role+' '+r.kind).includes(q);
}
function walkMember(r,q){
  if(!q||r.ids[0]==='N/A')return;
  const exact=v=>walkQuery(v)===q||walkQuery(r.prefix+v)===q;
  const id=r.ids.find(exact);
  if(!id&&r.kind==='stereo')return r.ids.map(v=>v.replace(/[AB]$/,'')).find(exact);
  return id;
}
function walkLabel(r,id){
  return id?(r.isSample?'Sample ':r.prefix)+id:r.name;
}
function walkObservation(site,r,query){
  const {mission}=site;
  const id=walkMember(r,walkQuery(query)),name=walkLabel(r,id);
  const bounds=walkBounds(r,mission===11?4:8);
  let paths=walkFragments(site,r.eva,bounds,[r.t-35,r.t+35]);
  // Window photos, distant camera estimates and some bag candidates have
  // no contemporary surface leg. Show local context without inventing one.
  const hit=trailHit({routes:[{kind:'boots',paths}]},'boots',r.p);
  const context=!hit||Math.hypot(hit.x-r.p[0],hit.y-r.p[1])>4;
  if(context)paths=walkFragments(site,r.eva,bounds);
  const refs=[site.routes[0].refs[0]];
  const journal='https://www.apollojournals.org/alsj/a'+mission+'/';
  let evidence,note='EVA '+r.eva+' · '+r.time+' elapsed · ';
  if(r.isSample){
    note+=[r.by,r.role].filter(Boolean).join(' · ')+'. ';
    if(r.ids[0]!=='N/A'){
      note+=r.ids.length>1?'Possible collection point for '+r.ids.join(', ')+'. ':'Mapped collection site for '+r.ids[0]+'. ';
    }
    if(r.region)note+='The outline shows the mapped collection area. ';
    if(r.ids.includes('10004')||r.ids.includes('10005'))note+='The two core assignments are disputed. This map uses LROC’s numbering. ';
    if(r.ids.includes('12003'))note+='LROC also lists 12003 as unlocated. This position is uncertain. ';
    if(r.ids[0]==='N/A'&&r.p[0]>0)note+='The mapped time places the crew at Halo, away from this Surveyor site. ';
    if(r.ids.includes('12060'))note+='LROC gives three possible locations. The Block crater point conflicts with the recorded time. ';
    if(mission===11&&r.by==='Contingency sample bag')refs.unshift(['Surface Journal · Five scoops',journal+'a11ContingencySample.html']);
    const atlas='https://www.lpi.usra.edu/lunar/samples/atlas/';
    const members=r.ids.filter(v=>walkAtlas.has(+v));
    if(id&&members.includes(id))members.sort((a,b)=>Number(b===id)-Number(a===id));
    for(const v of members){
      const url=atlas+'detail/?mission=Apollo+'+mission+'&sample='+v;
      refs.push(['Lunar Sample Atlas · '+v+(v==='14321'?' · Big Bertha':''),url]);
      if(v===id||(!id&&r.ids.length===1))evidence=['Sample '+v,url];
    }
    if(!members.length&&r.ids[0]!=='N/A')refs.push(['Lunar Sample Atlas',atlas]);
  }else{
    const image=id||r.ids[0];
    const frame=r.kind==='stereo'?image.replace(/[AB]$/,''):image;
    const anchor=['6711','10374'].includes(frame)?'':'#'+frame;
    refs.unshift([anchor?'Surface Journal · '+r.prefix+frame:'Surface Journal · Image library',journal+'images'+mission+'.html'+anchor]);
    evidence=[anchor?'Mission photo':'Image library',refs[0][1]];
    note+=r.by+' · '+(r.kind==='stereo'?'Stereo close-up':'Hasselblad')+'. Estimated camera position for '+r.name+'. ';
    if(frame==='5904')note+='The exact camera position is unknown. ';
    if(frame==='6714')note+='The journal suggests a different site near the reflector. ';
    if(r.ids.includes('6715'))note+='Photographed from inside Intrepid. ';
    if(r.ids.includes('9229'))note+='Photographed from inside Antares. ';
  }
  if(context)note+='Lines show nearby parts of the walk for context.';
  return {name,p:r.p,eva:r.eva,paths,refs,note,record:r,evidence};
}
