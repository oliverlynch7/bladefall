/* The three lantern codes work in daylight and with all sound disabled. */
(function(root){
 'use strict';
 const {hypot,min,max,abs,atan2,cos,sin,PI}=Math;
 const pt=(x,z)=>({x,y:0,z}),distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const name='Whispering Marsh',dock=pt(2346,120),start=pt(-312,985);
 const skiff=[pt(-312,864),pt(-312,453)],rope=[pt(506,21),pt(506,-408)];
 const shore=pt(0,-820),center=pt(0,-1390),home=pt(0,-1744);
 const patterns=['short, long','two short','long, short'],digits=[[1,2],[1,1],[2,1]];
 const islands=[
  {x:-312,z:279,who:'Pike',place:'Rushbank',pattern:1,call:'Both our lanterns went out. Two quick knocks!'},
  {x:414,z:212,who:'North',place:'Fallen Willow',pattern:0,call:'One tap, then hold it. We’re in the loft.'},
  {x:403,z:-578,who:'Bell',place:'Chapel Reach',pattern:2,call:'The chapel is speaking in my daughter’s voice.'}
 ];
 const unlocked=m=>m.zoneMax>=5||!!m.zoneDone?.ember;
 function restore(s){
  const won=s?.won===true;
  return {saved:won?3:Number.isInteger(s?.saved)?min(3,max(0,s.saved)):0,won};
 }
 function record(m){m.frontier||={};return m.frontier.marsh||=restore()}
 function build(g,m,api){
  const s=record(m);
  const r=g.frontier={id:'marsh',passage:'MAIL BOAT · THE LOWLANDS',state:s,water:-23,clock:0,walks:[],streets:[],posts:[],houses:[],ride:null,
   chambers:[pt(-285,-1422),pt(0,-1650),pt(285,-1422)],skiff:0,rope:0,lastBeat:-1,callTime:0};
  function floor(x,z,w,d,surface='marsh'){
   const q={x,z,w,d,surface,h:0};g.segments.push(q);r.streets.push(q);
  }
  function wall(x,z,w,d,h,kind){
   const q={x,z,w,d,h,kind,cameraSolid:false,invisible:true};g.walls.push(q);r.posts.push(q);return q;
  }
  floor(-312,970,305,194,'landing');floor(-312,848,109,50,'deck');
  for(const [i,v] of islands.entries()){
   floor(v.x,v.z,486,324);
   for(const k of [-1,0,1]){
    const x=v.x+157*k,z=v.z-96+13*abs(k);
    wall(x,z,106,75,154,'stilt');
    const pattern=(k+1+i)%3;
    r.houses.push({...pt(x,z+49),i,pattern,doorZ:z});
   }
  }
  floor(-312,458,126,34,'deck');
  // A windfall with a broad flat crown joins the two banks.
  floor(14,294,166,103,'tree');floor(134,294,74,103,'tree');
  floor(506,25,121,50,'deck');floor(506,-401,118,30,'deck');
  floor(76,-571,168,115,'boardwalk');floor(0,-746,146,235,'boardwalk');
  floor(0,-923,208,119,'boardwalk');floor(0,-1390,870,815,'chapel');
  for(const x of [-397,397])for(const z of [-1100,-1390,-1690])wall(x,z,52,52,185,'arch');
  Object.assign(g,{areaName:name,vertical:true,bounds:{minX:-714,maxX:792,minZ:-1890,maxZ:1160},
    startPos:{...start},lastSafe:{...start},goalPos:skiff[0],progressEnd:-1795,portal:null,portalPos:null,killGoal:0,haz:null,
    camYaw:PI,camPitch:.12,cityDistrict:'The mail landing'});
  Object.assign(g.p,start,{vx:0,vz:0,vy:0,yaw:PI,onGround:true,invuln:1.5});Object.assign(g.cam,start);
  if(s.saved===3&&!s.won)choir(g,api);
  return r;
 }
 function choir(g,api){
  const r=g.frontier;if(r.beast)return;
  const e=api.spawn('sporeback',center.x,center.z,0,5180,29);
  Object.assign(e,{label:'THE FALSE CHOIR',boss:true,active:false,role:null,spec:null,kind:'walk',r:46,h:113,speed:140,yaw:0,
   choir:{phase:'listen',time:1.5,dx:0,dz:1,broken:0,lash:0}});
  for(const q of r.chambers){
   q.wall={x:q.x,z:q.z,w:76,d:76,h:96,cameraSolid:false,invisible:true};
   g.walls.push(q.wall);
  }
  g.boss=r.beast=e;
 }
 function signal(pattern,clock){
  const t=(clock+3.2)%3.2,[a,b]=digits[pattern];
  return t<.31*a||t>=.95&&t<.95+.31*b;
 }
 function tasks(g){
  const s=g.frontier.state;
  return [...islands.map((a,i)=>({title:a.place+' · The '+a.who+' family',done:s.saved>i})),
    {title:'Silence the False Choir',done:s.won},{title:'Bring the letters home',done:s.won}];
 }
 function objective(g){
  const r=g.frontier,s=r.state,f=islands[s.saved],a=r.beast?.choir;
  if(r.ride)return [r.ride.line==='skiff'?'Crossing by skiff':'Hauling the rope ferry','Follow the white mail flags'];
  if(s.won)return ['Mail service restored','Take the post boat from either landing'];
  if(g.p.z>663)return ['Board the post skiff','Follow the creek past the white flags'];
  if(f){
   if(s.saved===1&&g.p.x<100)return ['Cross the fallen willow','Find the North family on the east bank'];
   if(s.saved===2&&g.p.z>-200)return ['Pull the ferry across','Follow the rope to Chapel Reach'];
   return ['Find the '+f.who+' family · '+(s.saved+1)+'/3','Match the window flashes · '+patterns[f.pattern]];
  }
  if(g.p.z>-990)return ['Follow the causeway west','Draw the mimic’s song into the bronze mouths'];
  if(a.broken===3)return ['Finish the False Choir','The voices are gone. Its throat is exposed.'];
  return ['Break the echo chambers · '+a.broken+'/3','Stand by a bronze mouth. Dodge as the throat turns white.'];
 }
 function interact(g,api){
  const r=g.frontier,p=g.p;
  function use(q,label,act,range=89){
   if(distance(q,p)<range&&abs(p.y)<51)return {...q,y:50,label,act};
  }
  if(!r)return g.hubArt?.mailBoat?use(dock,'Postmaster Ina · '+name,api.mail,105):null;
  if(r.ride)return null;
  const s=r.state;
  const exit=use(pt(-423,1001),'Mail boat · Bellbridge',api.leave,81)||s.won&&use(home,'Deliver the letters to Bellbridge',api.leave,117);
  if(exit)return exit;
  for(const [line,ends] of [['skiff',skiff],['rope',rope]])for(const i of [0,1]){
   const blocked=line==='rope'&&s.saved<2;
   const q=use(ends[i],blocked?'Find the first two families':(i?'Return by ':'Cross by ')+(line==='rope'?'rope ferry':'skiff'),()=>{
    if(blocked||r.ride||!p.onGround||g.frontier!==r||p.dead)return;
    r.ride={line,from:i,a:{...pt(p.x,p.z)},b:ends[1-i],t:0};
    g.interact=null;
   },line==='rope'?74:68);
   if(q)return q;
  }
  for(const h of r.houses){
   const f=islands[h.i];if(h.i!==s.saved)continue;
   const q=use(h,'Window · '+patterns[h.pattern]+' · Knock',()=>{
    if(h.i!==s.saved||g.frontier!==r||r.ride||p.dead)return;
    if(h.pattern!==f.pattern){
     api.tell('That knock came back from under the floor. Look for '+patterns[f.pattern]+'.','A hollow echo');
     r.falseDoor=h;r.falseTime=1.5;
     return;
    }
    s.saved++;r.callTime=0;
    if(s.saved===3)choir(g,api);
    api.save();api.bell();
    api.tell(['Take the willow east. The Norths are stranded across it.','The rope ferry still works. I’ll get everyone aboard.','Break the three bronze echoes in the chapel. It stole our voices and our mail.'][h.i],f.who+' family · Safe');
   });
   if(q)return q;
  }
  return null;
 }
 // The living throat aims at the player until it turns white. Once the jaw
 // closes, a pressure wave continues along that line even if the player moves.
 function cue(e){
  const a=e.choir;
  if(a.phase==='wind')return {text:'Move aside · the note is set'};
  if(a.phase==='inhale')return {text:a.broken===3?'Watch its throat':['“Two quick knocks!”','“We’re in the loft!”','“My daughter’s voice…”'][a.broken]+' · Move to a horn'};
  if(a.phase==='reel')return {text:'Throat exposed',safe:true};
  return null;
 }
 function defend(g,e,dt,speed,api){
  const r=g.frontier,a=e.choir,p=g.p;
  e.kx=e.kz=e.vx=e.vz=0;e.x=center.x;e.z=center.z;e.y=0;
  const d=distance(p,e);
  if(p.z>-972||d>590){a.phase='listen';a.time=.85;a.lash=e.windT=0;return}
  a.time-=dt;
  if(a.phase==='inhale'&&a.echo&&(a.echoIn-=dt)<=0){api.knock(a.echo[1]);a.echo=null}
  if(a.phase==='listen'||a.phase==='inhale'){
   if(d>1){a.dx=(p.x-e.x)/d;a.dz=(p.z-e.z)/d}
   e.yaw=atan2(a.dx,a.dz);
   if(a.phase==='listen'&&a.time<=0){
    a.phase='inhale';a.time=1.52-a.broken*.16;
    api.growl();
    if(a.broken<3){a.echo=digits[islands[a.broken].pattern];api.knock(a.echo[0]);a.echoIn=.61}
   }else if(a.phase==='inhale'&&a.time<=0){
    a.phase='wind';a.time=.63;
   }
  }else if(a.phase==='wind'&&a.time<=0){
   a.phase='wave';a.lash=0;a.hit=false;a.time=.84;
   api.sound('wallbreak');
  }else if(a.phase==='wave'){
   const old=a.lash;
   a.lash+=dt*765;
   const crosses=(o,radius)=>{
    const dx=o.x-e.x,dz=o.z-e.z,along=a.dx*dx+a.dz*dz;
    return along>=old-radius&&along<a.lash+radius&&abs(dx*a.dz-dz*a.dx)<radius;
   };
   if(!a.hit&&crosses(p,54)&&p.y<67){
    a.hit=true;api.hurt(e.dmg,e.x,e.z,e);
   }
   const q=r.chambers.find(o=>!o.broken&&crosses(o,74));
   if(q){
    g.walls=g.walls.filter(w=>w!==q.wall);
    q.broken=true;a.broken++;a.phase='reel';a.time=1.93;a.lash=0;
    e.hp=max(1,e.hp-Math.round(e.maxHp*.28));
    api.burst(q.x,56,q.z,'#fee28c',22);
    api.burst(e.x,65,e.z,'#a4ffec',18);api.bell();
    api.tell(a.broken===3?'All three voices are free. Strike the throat!':'Another stolen voice falls quiet.','Echo chamber · '+a.broken+'/3');
   }else if(a.time<=0){a.phase='listen';a.time=.73;a.lash=0}
  }else if(a.phase==='reel'&&a.time<=0){a.phase='listen';a.time=.42}
  e.windT=a.phase==='wind'?a.time:a.phase==='inhale'?a.time+.63:0;
  e.lunge=a.phase==='wave'?.23:0;
 }
 function step(g,dt,api){
  const r=g.frontier,s=r.state,p=g.p;
  if(p.dead)return false;
  r.clock+=dt;r.falseTime=max(0,(r.falseTime||0)-dt);
  const c=r.ride;
  if(c){
   c.t=min(1,c.t+dt/(c.line==='skiff'?2.14:2.65));
   const t=max(0,(c.t-.15)/.85),board=min(1,c.t/.15),k=t*t*(3-2*t);
   const q=(c.line==='skiff'?skiff:rope)[c.from];
   const x=c.a.x+(q.x-c.a.x)*board,z=c.a.z+(q.z-c.a.z)*board+(c.b.z-q.z)*k;
   Object.assign(p,{x,z,y:0,vx:0,vz:0,vy:0,onGround:true,yaw:c.from?0:PI});
   r[c.line]=c.from?1-k:k;
   Object.assign(g.cam,{x,z,y:0});
   if(c.t===1){
    r.ride=null;g.lastSafe={...c.b};
    if(!c.from&&s.saved<3){const v=islands[s.saved];api.tell(v.call,v.who+' family · '+patterns[v.pattern]);r.callTime=s.saved+1}
   }
   return true;
  }
  const f=islands[s.saved];
  if(f&&distance(p,f)<272){
   if(r.callTime!==s.saved+1){api.tell(f.call,f.who+' family · '+patterns[f.pattern]);r.callTime=s.saved+1}
   const beat=r.clock%3.2;
   if(beat<dt||beat>=.95&&beat<.95+dt)api.knock(digits[f.pattern][beat<.95?0:1]);
  }
  const e=r.beast;
  if(e?.dead&&!s.won){
   s.won=true;
   api.winMarsh();
  }
  g.cityDistrict=p.z>675?'Post Landing':p.z>-225?(p.x<120?'Rushbank':'Fallen Willow'):p.z>-982?'Chapel Reach':'Sunken Choir';
  if(p.z>675)g.goalPos=s.won?pt(-423,1001):skiff[0];
  else if(s.won)g.goalPos=p.z<-850?home:p.z<-220?rope[1]:skiff[1];
  else if(f)g.goalPos=s.saved===2&&p.z>-225?rope[0]:s.saved===1&&p.x<105?pt(18,294):pt(f.x,f.z);
  else g.goalPos=p.z>-970?shore:r.chambers.find(q=>!q.broken)||center;
  return false;
 }
 function fallback(g,box){
  const r=g.frontier;
  box(0,-31,-440,6000,14,6300,'#305758');
  for(const h of r.houses){
   box(h.x,62,h.doorZ,103,124,73,'#8f5746');
   if(signal(h.pattern,r.clock)||r.state.saved>h.i&&h.pattern===islands[h.i].pattern)
    box(h.x,60,h.z,38,26,8,'#fff1a5');
  }
  for(const q of r.chambers)if(!q.broken)box(q.x,47,q.z,73,94,73,'#db983f');
  for(const [line,ends] of [['rope',rope],['skiff',skiff]]){
   const z=ends[0].z+(ends[1].z-ends[0].z)*r[line];
   box(ends[0].x,-7,z,89,12,127,'#966137');
  }
 }
 const api={name,dock,unlocked,restore,record,build,interact,signal,skiff,rope,patterns,digits,islands,home,start,center,step,tasks,cue,objective,defend,fallback};
 root.BFMarsh=api;
 if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
