// Local surface reactions. Stable world positions from walkable ground, independent
// of reward RNG. Transient marks never change pathfinding or quest state.
window.BFFieldLife=(()=>{
 const {sin,cos,abs,hypot,PI}=Math;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const states=new WeakMap();
 function install(g,floor){
  const s={site:g.enemies,clumps:[],pools:[],flocks:[],tracks:[],last:null,foot:-1};
  states.set(g,s);
  // Keep a pool away from ledges, steps and buildings. A millrace is already
  // drawn by the terrain, so we only place the interactive surface there.
  function bed(x,z,y,r){
   const h=floor(x,z,0,y+6);
   if(!Number.isFinite(h)||abs(h-y)>15||g.walls.some(q=>abs(q.x-x)<q.w*.5+r&&abs(q.z-z)<q.d*.5+r&&q.h>h+4))return;
   for(const [a,b] of [[r,0],[-r,0],[0,-r],[0,r]])if(abs(floor(x+a,z+b,0,h+3)-h)>2)return;
   return {x,y:h+1.45,z};
  }
  if(!g.zone)for(const d of g.deco||[])if(d.c==='#496f71'&&d.w===108)s.pools.push({x:d.x,y:3.5,z:d.z,r:55,river:true});
  const green=[0,1,2,5,6].includes(g.zone);
  let i=0;
  for(const e of [g.p,...(g.enemies||[])]){
   if(e.boss||e.dummy||e.homeRaid||e.immobile||e.kind==='fly'||e===g.p&&g.zone===0&&g.area===0)continue;
   const y=e.y||0;
   if(y< -250)continue;
   const sign=++i%2?1:-1;
   if(green)for(const d of [1,-1]){
    const q=bed(e.x+d*43,e.z+sign*63,y,23);
    if(q&&s.clumps.length<80&&s.clumps.every(o=>hypot(o.x-q.x,o.z-q.z)>59))s.clumps.push({...q,seed:i*3+d});
   }
   if([0,1,3,5].includes(g.zone)&&s.pools.length<10&&i%3===1){
    const q=bed(e.x-sign*71,e.z-85,y,56);
    if(q&&s.pools.every(o=>hypot(q.x-o.x,q.z-o.z)>330))s.pools.push({...q,r:49});
   }
   if(green&&s.flocks.length<9){
    const q=bed(e.x+sign*20,e.z+99,y,25);
    if(q&&s.flocks.every(o=>hypot(q.x-o.x,q.z-o.z)>480))s.flocks.push(q);
   }
  }
 }
 function spell(g,x,y,z,el,r=61){
  const s=states.get(g);
  if(!s||s.site!==g.enemies||!el)return;
  const hot=/fire|flame|burn|ember|pyro|inferno/.test(el);
  if(!hot&&!/frost|ice|cold|blizzard|cryo/.test(el))return;
  function touch(list){
   for(const q of list){
    if(abs(y-q.y)>80||hypot(x-q.x,z-q.z)>r+(q.r||21))continue;
    if(q.hot===hot&&g.time<q.until-.65)continue;
    q.hot=hot;q.hit=g.time;q.until=g.time+(hot?4:6);
   }
  }
  touch(s.pools);touch(s.clumps);
 }
 function step(g){
  const s=states.get(g),p=g.p,t=g.time;
  if(!s||s.site!==g.enemies||p.dead||p.downed)return;
  for(const a of g.projectiles||[])if(a.owner==='player')spell(g,a.x,a.y,a.z,a.el||a.fxSkill,17);
  if(p.atkTimer>0&&p.weapon?.cls==='melee')spell(g,p.x+43*sin(p.yaw),p.y,p.z+43*cos(p.yaw),p.weapon.el,40);
  for(const q of s.flocks)if(q.away==null&&abs(p.y-q.y)<112&&hypot(p.x-q.x,p.z-q.z)<128){
   q.away=t;q.heading=Math.atan2(q.x-p.x,q.z-p.z);
  }
  if(!p.onGround||p.dragonRide)return;
  const dx=p.x-(s.last?.x??p.x),dz=p.z-(s.last?.z??p.z);
  if(!s.last||hypot(dx,dz)>94){s.last={x:p.x,z:p.z};return}
  if(hypot(dx,dz)<22)return;
  const yaw=Math.atan2(dx,dz);
  s.foot*=-1;s.last={x:p.x,z:p.z};
  const x=p.x+cos(yaw)*5*s.foot,z=p.z-sin(yaw)*5*s.foot;
  const pool=s.pools.find(q=>abs(q.y-p.y)<7&&hypot(q.x-x,q.z-z)<q.r);
  if(pool&&!pool.hot&&pool.until>t)return;
  const kind=pool?'water':g.zone===3?'snow':g.zone===1||g.zone===5?'sand':'';
  if(!kind)return;
  s.tracks.push({x,y:pool?pool.y+1:p.y+1.25,z,yaw,t,kind});
  if(s.tracks.length>24)s.tracks.shift();
 }
 function draw(g,{dab,line,stone,wood,haze,glint,water},still,low){
  const s=states.get(g);
  if(!s||s.site!==g.enemies||g.hub||g.bonusActive)return;
  const p=g.p,t=g.time||0,wind=still?0:t;
  for(const q of s.pools){
   const {x,y,z,r}=q;
   if(hypot(x-p.x,z-p.z)>680)continue;
   const ice=!q.hot&&t<q.until,steam=q.hot&&t<q.until;
   if(!q.river||ice)dab(water,ice?'#91ccdf':'#438e99',x,y,z,r,.67,r);
   if(!q.river)for(let j=0;j<7;j++){
    const a=2.41*j;
    dab(stone,j%2?'#8c8376':'#786751',x+sin(a)*r,y,z+cos(a)*r,5+j,2+j%3,4+j*.56,0,a);
   }
   for(let i=0;i<8;i++){
    const a=i*2.4,b=Math.cos(a)*r*.68;
    if(ice)line(glint,'#e0faff',x+sin(a)*10,y+.83,z+cos(a)*10,x+sin(a)*r*.8,y+.83,z+b,.55,.66);
    else{
     dab(glint,i%2?'#91cdcf':'#6ab8c6',x+sin(a)*r*.57,y+.77,z+b+sin(wind*2+i)*2,r*.19,.21,1);
     if(steam&&!still){const v=(t*.91+i*.143)%1;dab(haze,'#fff6e2',x+sin(a)*19,y+v*45,z+b,7*v,12*v,7*v)}
    }
   }
  }
  let n=0;
  for(const q of s.clumps){
   const {x,y,z,seed}=q;
   if(hypot(x-p.x,z-p.z)>485||n++>(low?5:13))continue;
   const fire=q.hot&&t<q.until,ice=!q.hot&&t<q.until;
   const grow=q.hot?clamp((t-q.until)/2):1;
   for(let i=0;i<(low?6:13);i++){
    const a=i*2.4+seed,r=5+i*1.55,X=x+cos(a)*r,Z=z+sin(a)*r;
    const dx=X-p.x,dz=Z-p.z,d=hypot(dx,dz),bend=clamp(1-d/28)*clamp(1-abs(y-p.y)/34);
    const H=(9+i%4*2.6)*(.25+.75*grow)*(1-bend*.62);
    const U=X+sin(wind*2+a)*1.2+14*bend*dx/(d||1),V=Z+14*bend*dz/(d||1);
    line(stone,ice?'#a6dffc':grow<.3?'#543429':i%2?'#61903e':'#8ca737',X,y,Z,U,y+H,V,1.7,1.3);
    if(i%3===0&&grow>.65)dab(stone,ice?'#e5fdff':i%2?'#ffd44a':'#ffd5c8',U,y+H,V,3.35,2.1,3.35);
    if(fire){
     const v=(wind*1.64+i*.29)%1;
     dab(glint,i%2?'#ff7131':'#ffcc42',X+v*3,y+6+v*18,Z,4*(1-v),10*(1-v),3*(1-v),-.2);
     if(!low&&i%3===0)dab(haze,'#443633',X+6*v,y+29*v,Z,5*v,8*v,5*v);
    }
   }
  }
  for(const q of s.flocks){
   if(hypot(p.x-q.x,p.z-q.z)>730)continue;
   const air=q.away!=null,u=air?t-q.away:0;
   if(u>3.6||air&&still)continue;
   for(let i=0;i<(low?2:4);i++){
    const a=air?q.heading+(i-1)*.41:i*4,x=q.x+sin(i*8)*19+sin(a)*u*135,z=q.z+cos(i*8)*15+cos(a)*u*135;
    const y=q.y+4+(64+i*19)*u,h=air?sin(22*wind+i)*9:0,c=g.zone===5?'#f3efe2':'#4b4556';
    dab(stone,c,x,y,z,4,4,8,0,a);dab(stone,c,x+5*sin(a),y+2,z+5*cos(a),3,3,3);
    for(const d of [-1,1])line(stone,c,x,y,z,x+cos(a)*(air?16:4)*d,y+h,z-sin(a)*(air?16:4)*d,1.2,3.2);
   }
  }
  for(const q of s.tracks){
   const u=t-q.t;
   if(u>6||still)continue;
   const {x,y,z,yaw,kind}=q;
   if(kind==='water'&&u<.78){
    const r=3+u*30;
    for(let i=0;i<13;i++){
     const a=i*PI*2/13;
     dab(glint,'#b9ecf3',x+r*sin(a),y,z+r*cos(a),r*.24,.22,(1-u/.78)*1.14,0,a);
    }
   }else if(kind!=='water'){
    const k=clamp(6-u);
    dab(wood,kind==='sand'?'#916847':'#7d9eb7',x,y,z,3*k,.27,5*k,0,yaw);
    dab(stone,kind==='sand'?'#c59660':'#cde4f3',x+sin(yaw)*4,y+.32,z+cos(yaw)*4,3.5*k,.29,2.9*k,0,yaw);
   }
  }
 }
 return {install,step,spell,draw,get:g=>states.get(g)};
})();
