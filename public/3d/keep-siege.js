/* Ruined Keep. Choices live in the shared story book. Motion and enemy
   reinforcements belong to this visit only, never to the character. */
(function(root){
'use strict';
const clamp=n=>Math.max(0,Math.min(1,n));
const alive=q=>q&&q.hp>0&&!q.dead&&!q.downed;
const flags=g=>g.storyState?.flags||{};
const near=(p,x,z,y,r)=>alive(p)&&Math.abs(p.y-y)<65&&Math.hypot(p.x-x,p.z-z)<r;
function install(g){
 const k=g.sortie={area:g.area,scene:g.enemies,age:0,push:0,bolt:0,volley:0,down:false,boards:[],posts:[],actors:[],seen:new Set(),march:0,defense:0,shelter:0,rescue:0};
 function add(key,label,x,z,y=0,range=93){g.storyObjects.push({key,label,x,y,z,range,kind:'sortie'})}
 // Both flights and the landing use a single longitudinal profile. A foot
 // overlaps several planks at once, but they agree on its height at that Z.
 function floor(x,z,h,w,d,deckProfile,pitch=0){
  k.boards.push({x,z,h,w,d,pitch});
  g.obstacles.push({kind:'plat',x,z,h,w,d,y0:h-15,slab:15,invisible:true,sortie:true,deckProfile});
 }
 function flight(profile,i,x,dx,width){
  const [z0,h0]=profile[i],[z1,h1]=profile[i+1],n=22;
  const dz=(z1-z0)/n,dh=(h1-h0)/n;
  for(let j=0;j<n;j++)floor(x+j*dx,z0+(j+.5)*dz,h0+(j+.5)*dh,width,Math.abs(dz),profile,dh/dz);
 }
 function cover(x,z,y,w,d,h){
  k.posts.push({x,z,y,w,d,h});
  g.obstacles.push({kind:'col',x,z,w,d,y0:y,h:y+h,invisible:true,sortie:true});
 }
 if(g.area===0){
  // The former west tent sits across the service door. Keep its model
  // and its collision out of the passage together.
  const atDoor=q=>q.x===-550&&q.z===-440;
  if(g.rooms421)g.rooms421.features=g.rooms421.features.filter(q=>q.kind!=='tent'||!atDoor(q));
  g.obstacles=g.obstacles.filter(q=>q.roomProp!=='tent'||!atDoor(q));
  add('rk.sapper','Read Nell’s breach plan',-132,-523,0,80);
  add('rk.ram','Push the ram · follow its wheels',44,-565);
  add('rk.inside','Cut the gate winch',-369,-912,333);
  // A grounded hearth, rising service stair, level parapet and inner descent.
  cover(-851,-568,0,75,118,104);
  cover(-584,-586,0,63,146,57);
  const profile=[[-566,3],[-852,333],[-976,333],[-1284,0]];
  floor(-728,-489,3,290,172);
  flight(profile,0,-727,0,141);
  floor(-574,-914,333,468,124,profile);
  flight(profile,2,-378,8,130);
  if(g.keep){
   // The two sloping decks and their flat lookout share one x profile.
   // Keep the alley on the inside of the bank clear in both directions.
   const profile=[[2425,140],[2090,140],[1510,0]];
   k.east={profile,ramps:[-1575,-2375]};
   for(const z of k.east.ramps){
    for(let j=0;j<20;j++){
     const x=1510+29*(j+.5),h=7*(j+.5);
     g.obstacles.push({kind:'plat',x,z,h,w:29,d:320,y0:-15,eastDeck:true,across:true,deckProfile:profile,invisible:true,sortie:true});
    }
   }
   g.obstacles.push({kind:'plat',x:2257.5,z:-1975,h:140,w:335,d:1120,y0:-15,invisible:true,sortie:true,eastDeck:true,across:true,deckProfile:profile});
   cover(1948,-1975,0,300,480,140);
   cover(2090,-1975,140,14,474,44);
  }
  if(g.keep)for(const ramp of root.BFBrokenWalls.ramps){
   const {profile,x,w}=ramp;
   for(let j=1;j<profile.length;j++){
    const [z0,h0]=profile[j-1],[z1,h1]=profile[j];
    if(ramp.gallery&&h0===h1)continue;
    const n=Math.ceil((z0-z1)/22),dz=(z1-z0)/n,dh=(h1-h0)/n;
    for(let i=0;i<n;i++)floor(x,z0+(i+.5)*dz,h0+(i+.5)*dh,w,-dz,profile,dh/dz);
   }
   if(!ramp.gallery){
    k.pen=ramp;
    cover(x,-1260,0,w,14,111);
    for(const side of [-1,1])cover(x+side*(w/2-7),-1351,0,14,198,111);
   }
  }
 }else if(g.area===1){
  add('kd.signal.blue','Hoist the blue fork',-470,-2035,180,85);
  add('kd.signal.red','Hoist the red square',-310,-2035,180,78);
  for(const side of [-1,1]){
   cover(side*149,-3225,360,99,44,82);
   cover(side*293,-3616,360,150,48,75);
  }
  add('kd.larder','Hide everyone in the larder',-282,-3536,360,89);
  add('kd.chapel','Hide everyone in the chapel',282,-3536,360,89);
 }
 g._obsDirty=true;
}
function show(g,o){
 const k=g.sortie,f=flags(g);
 if(!k||k.scene!==g.enemies)return true;
 if(k.area===0){
  if(['rk.gate','rk.arrow'].includes(o.key)&&f['rk.gate'])return false;
  if(o.kind==='sortie')return f['rk.help']&&!f['rk.gate']&&!f['rk.arrow'];
 }
 if(k.area===1&&o.kind==='sortie'){
  if(o.key.startsWith('kd.signal.'))return f['kd.free']&&!f['kd.signal']&&!f['kd.lift.open'];
  return f['kd.transfer']&&!f['kd.shelter']&&(!f['kd.alarm']||f['kd.stood']);
 }
 return true;
}
function wire(g){
 const k=g.sortie;
 return {push:k.push,down:k.down,march:k.march,defense:k.defense,shelter:k.shelter,rescue:k.rescue};
}
function apply(g,q){
 const k=g.sortie;
 if(k&&q)for(const id of Object.keys(wire(g)))if(q[id]!=null)k[id]=q[id];
}
function cue(g,api,who,msg,ttl=3){
 const s=g._siege;
 if(s)s.cue={msg,who,until:s.age+ttl};
 else api.toast(msg);
}
function once(k,id){if(k.seen.has(id))return false;k.seen.add(id);return true}
function ramZ(k){return -650-155*clamp(k.push/4)}
function yard(g,k,f,dt,a){
 if(f['rk.gate']||f['rk.arrow']||!f['rk.help'])return;
 if(once(k,'plan'))cue(g,a,'Nell · sapper','Ram straight ahead. Or climb through the kitchens to the west and cut the winch.',6);
 if(!f['rk.ram'])return;
 const z=ramZ(k);
 const q=a.players.find(p=>near(p,44,z+99,0,91)&&p.z>=z+32);
 if(!q){
  if(a.players.some(p=>near(p,44,z+99,0,240))&&k.age>(k.advice||0)){
   k.advice=k.age+3;cue(g,a,'Ram stopped','Stand behind the crossbar and walk with it.');
  }
  return;
 }
 k.push+=dt;
 // The east screen protects a player walking behind the bar. A player who
 // strays to the right is still in the line of fire from the bow slit.
 if(k.push>=k.bolt){
  k.bolt+=.89;k.volley++;
  const target=k.volley===1?{x:-132,z:-523,y:0,h:51}:{x:q.x,y:q.y,z:q.z,h:53};
  a.fire({type:'archer',label:'East bow crew',x:546,z:-876,y:148,h:64,dmg:11,shot:{count:1,speed:676,size:5,shape:'arrow',color:'#ffb265'}},target);
  if(k.volley===1)k.hitAt=k.age+1.1;
 }
 if(k.push>=4.45){
  a.burst(44,72,-913,'#f3b052',22);a.complete('rk.battered');
  cue(g,a,'Gate down','East watch is moving. Meet Grant at the breach bell.',4);
 }
}
function blockShot(g,p,burst){
 const k=g.sortie;
 if(k?.area!==0||!p.ramBolt||p.y>128||p.y<0||Math.abs(p.x-124)>18||Math.abs(p.z-ramZ(k)-49)>87)return false;
 p.life=0;burst(p.x,p.y,p.z,'#efbe71',4);return true;
}
function guard(g,k,f,a,dt){
 if(f['kd.free']&&!f['kd.signal']&&!f['kd.lift.open']&&once(k,f['kd.papers']?'order':'orders')){
  cue(g,a,'Signal gallery',f['kd.papers']?'The seal fits the blue fork. Hoist it in the west gallery to divert the reserve.':'Orders by the cells explain the two flags west of the lift.',5);
 }
 if(!f['kd.lift.open']||!f['kd.signal']||f['kd.stood'])return;
 if(!k.march&&!a.players.some(p=>alive(p)&&p.y>=311&&p.z<-2630&&p.z>-4000))return;
 if(!k.march)cue(g,a,'Legion reserve',f['kd.decoy']?'North Gate! Move out!':'To the lift! Take them alive!',3);
 k.march=Math.min(8,k.march+dt);
 if(!f['kd.alarm']||k.march<2.3)return;
 if(once(k,'reserve')){
  for(const side of [-1,1]){
   const e=a.spawn(side===1?'caster':'grunt',side*49,-3340,false);
   Object.assign(e,{y:360,active:true,dropT:0,sortieGuard:true});
  }
 }
 k.defense=Math.min(12,k.defense+dt);
 const left=g.enemies.filter(e=>e.sortieGuard&&alive(e));
 const n=Math.ceil(12-k.defense);
 if((!left.length||!n)&&f['kd.transfer']){
  for(const e of left){e.dead=true;e.active=false}
  a.complete('kd.stood');cue(g,a,'All clear','The reserve fell back. Take the group to either shelter.',4);
 }else if(left.length&&n&&once(k,'t'+n))cue(g,a,'Hold the landing · '+n+' s','Use the stone barricades for cover.',1.3);
}
// The rear ranks wheel toward the north arch. On a bad signal the leading
// pair breaks formation and enters the regular combat simulation above.
function column(k,f){
 const t=k.march;
 if(t>=8||!f['kd.signal']||f['kd.stood']){k.actors.length=0;return}
 if(!k.column)k.column=Array.from({length:8},(_,i)=>({type:i===1?'caster':i>5?'siegeknight':'grunt',active:true,h:i>5?61:53,r:17,hp:1,maxHp:1,y:360}));
 k.actors.length=0;
 for(const [i,e] of k.column.entries()){
  const row=i>>1,side=i%2?1:-1,u=Math.max(0,t-.32*row);
  if(f['kd.alarm']&&row===0){
   if(t>=2.3)continue;
   e.x=side*49;e.z=-3490+t*65;e.yaw=0;
  }else{
   const turn=clamp((u-1)/1.2),travel=Math.max(0,u-2.2);
   e.x=side*43+turn*154+travel*82;
   e.z=-3490-row*64+Math.min(1,u)*74+side*turn*42;e.yaw=turn*Math.PI/2;
   if(e.x>444)continue;
  }
  e.moving=u>0;e.walking=u>0;k.actors.push(e);
 }
}
function shelter(g,k,f,dt,a){
 if(!f['kd.transfer'])return;
 if(!f['kd.shelter']){
  if((!f['kd.alarm']||f['kd.stood'])&&once(k,'offer'))cue(g,a,'Shelter before the hall','Lead the four west to the larder or east to the chapel.',5);
  return;
 }
 k.shelter+=dt;
 const side=f['kd.chapel']?1:-1,u=clamp(k.shelter/3.75);
 // The nearest person leads around the inside of the barricade. Reflect
 // the order for the larder so no one crosses through another passenger.
 for(const [i,n] of g.keepPrisoners.entries()){
  const rank=side===1?i:3-i;
  const last=230+42*rank,depth=rank%2?-3746:-3694;
  // Leave headroom where the column bends and splits into two ranks.
  const along=44*rank+(shelterLength+last-204-44*rank)*u+rank*12*Math.sin(Math.PI*u);
  let j=1;
  while(j<shelterBend.length-1&&shelterBend[j][2]<along)j++;
  const [x,z,d]=shelterBend[j-1],[x1,z1,d1]=shelterBend[j];
  const f=clamp((along-d)/(d1-d)),spread=clamp((along-shelterLength+32)/(last-204+32));
  n.x=side*(x+(x1-x)*f);
  n.z=z+(z1-z)*f+(depth+3720)*spread;
  n._yaw=u===1?side*(rank%2?-.62:.62):Math.atan2(side*(x1-x),z1-z);n.walking=u>0&&u<1;
 }
}
const shelterBend=[[-66,-3470,0],[90,-3470],[149,-3529],[149,-3665],[204,-3720],[358,-3720]];
for(let j=1;j<shelterBend.length;j++){
 const [x,z,d]=shelterBend[j-1],v=shelterBend[j];
 v[2]=d+Math.hypot(v[0]-x,v[1]-z);
}
const shelterLength=shelterBend[4][2];
function tick(g,dt,a){
 const k=g.sortie,f=flags(g);
 if(!k||k.scene!==g.enemies||k.area!==g.area||g.hub)return;
 k.age+=dt;
 if(k.area===0){
  if(f['rk.ram']&&!k.cart){
   k.cart={x:44,z:ramZ(k),kind:'col',w:108,d:145,y0:0,h:98,invisible:true,cameraSolid:false,sortie:true};
   g.obstacles.push(k.cart);
  }
  if(a.host){
   if(k.hitAt&&k.age>=k.hitAt)k.down=true;
   yard(g,k,f,dt,a);
  }
  if(k.cart&&k.cart.z!==ramZ(k)){k.cart.z=ramZ(k);g._obsDirty=true}
 }else if(k.area===1){
  if(a.host)guard(g,k,f,a,dt);
  column(k,f);shelter(g,k,f,dt,a);
 }else if(f['kd.transfer']&&(g.portal||g.boss?.dead)){
  k.rescue+=dt;
 }
}
const api={install,wire,apply,show,tick,blockShot,ramZ};
root.BFKeepSiege=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
