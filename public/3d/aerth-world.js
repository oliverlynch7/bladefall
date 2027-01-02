import * as T from './three.module.js';
import {paintJourney} from './expedition-art.js?v=2432';
import {enemyActionState} from './enemy-action-state.js?v=2339';
// Reuse a bounded set of batches. These objects never enter the physics, targeting or save lists.
const {sin,cos,PI,max,min,abs}=Math,clamp=x=>max(0,min(1,x));
const o=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
let group,stone,wood,glint,haze,time,still,budget,pottery,round,water;
function batch(geo,mat,cap){
 const mesh=new T.InstancedMesh(geo,mat,cap);
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.count=0;group.add(mesh);return mesh;
}
import {welcomeEffects} from './welcome-effects.js?v=2438';
function prepare(scene){
 if(!group){
  group=new T.Group();group.name='Aerth • weather, wildlife and impacts';
  const lathe=new T.LatheGeometry([[8,0],[15,8],[17,17],[16,23],[9,27],[8,31],[10,32],[10,34],[7,34],[6,26],[0,19]].map(p=>new T.Vector2(...p)),14);
  pottery=batch(lathe,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.57}),24);
  round=batch(new T.CylinderGeometry(1,1,2,14),new T.MeshLambertMaterial(),110);
  water=batch(new T.CylinderGeometry(1,1,1,27),new T.MeshStandardMaterial({roughness:.19,metalness:.22}),36);
  stone=batch(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,roughness:.82}),720);
  wood=batch(new T.BoxGeometry(2,2,2),new T.MeshLambertMaterial(),440);
  glint=batch(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),680);
  haze=batch(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({transparent:true,opacity:.19,depthWrite:false}),110);
 }
 if(group.parent!==scene)scene.add(group);
 for(const b of group.children)b.count=0;
}
function put(b,c){
 if(b.count>=b.instanceMatrix.count)return;
 o.updateMatrix();b.setMatrixAt(b.count,o.matrix);b.setColorAt(b.count++,color.set(c));
}
function dab(b,c,x,y,z,w,h=w,d=w,rz=0,ry=0,rx=0){
 o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,h,d);put(b,c)
}
function line(b,c,x,y,z,X,Y,Z,width,depth=width){
 dir.set(X-x,Y-y,Z-z);const l=dir.length();if(l<.01)return;
 o.position.set((x+X)/2,(y+Y)/2,(z+Z)/2);o.quaternion.setFromUnitVectors(up,dir.multiplyScalar(1/l));
 o.scale.set(width,l*.52,depth);put(b,c);
}
// A short, local animation tells the player which passage has opened.
// Use the existing instanced batches. No new materials or per-site draw calls.
function waymark(g,v,q,t){
 const {x,y,z}=q,c=v.color,back=q===v.z;
 if(Math.hypot(x-g.p.x,z-g.p.z)>1230)return;
 const u=v.opened?back||still||v.openTime==null?1:clamp((g.time-v.openTime)/.72):0;
 const drop=u*u,flint='#474452',rim='#d59b54',pale='#ffe2a4',dark='#2b2530';
 // Leave a clear landing. A pair of flush brass chevrons marks the
 // return, not a duplicate solid wall, ladder or stone around the rider.
 if(back){
  for(const s of [-1,1]){
   for(const offset of [-18,-5])line(wood,pale,x+s*19,y+2,z+offset,x,y+2,z+offset+11,3);
   dab(wood,dark,x+s*37,y+5,z,6,5,12);
   dab(glint,c,x+s*37,y+11,z,4,3,7);
  }
  return;
 }
 if(v.kind==='warrior'){
  // The braces fall toward the trail, the two wedges kick out to the sides.
  const split=(v.cracked?4:0)+drop*25;
  for(const s of [-1,1]){
   const X=x+s*(19+split),h=1-drop*.75;
   dab(stone,'#745956',X,y+32*h,z,27,43*h,24,s*(.09+drop*.92));
   dab(stone,'#ad8a6b',X+s*5,y+45*h,z-3,19,27*h,18,s*.22);
   dab(wood,'#593327',X,y+30*h,z+11,5,31*h,6,s*(.22+drop));
   dab(wood,rim,X,y+45*h,z+13,7,4,7,s*(.22+drop));
   for(let j=0;j<2;j++)dab(stone,'#a47f65',X+s*(j?12:-8),y+6,z+17-j*29,14,10,12,j);
  }
  if(u<1)for(let j=0;j<5;j++){
   const k=j%2?1:-1;
   dab(wood,dark,x+k*2,y+12+j*10,z+16,4,8,3,k*.6);
   dab(glint,v.cracked?pale:rim,x+k*2,y+12+j*10,z+19,1.7,7,1.5,k*.6);
  }
  const fall=drop*PI*.48;
  for(let i=0;i<7;i++){
   const d=7+10*i;
   dab(wood,i%2?'#a47140':'#896040',x,y+6+cos(fall)*d,z-13-sin(fall)*d,17,4.6,3,0,0,-fall);
  }
  for(const s of [-1,1])line(wood,'#54392a',x+s*13,y+5,z-17,x+s*13,y+5+cos(fall)*72,z-17-sin(fall)*72,3);
  if(u>0&&u<1)for(let i=0;i<9;i++)dab(stone,'#988476',x+sin(17*i)*u*62,y+4+sin(PI*u)*(24+2*i),z+cos(i)*25,5,6,4,i+u*5);
 }else if(v.kind==='ranger'){
  // A cord under tension, bronze eye, and a bound ladder that pays out from the top.
  dab(wood,'#714732',x-29,y+51,z,5,54,6);
  dab(wood,'#bf9256',x-6,y+97,z,34,4,5);
  line(wood,'#7d502c',x-28,y+66,z,x+3,y+96,z,4);
  const off=drop*27,Y=y+65-drop*51;
  if(u<1)line(wood,pale,x+8,y+95,z+4,x+8+off,Y+15,z+4,1.4);
  for(let j=0;j<16;j++){
   const a=j*PI/8;
   dab(wood,j%2?'#c77d38':pale,x+8+off+cos(a)*15,Y+sin(a)*15,z+5,3.4,3,3,a+PI/2);
  }
  if(!v.opened){
   line(wood,pale,x+8,y+50,z+5,x-26,y+18,z,1.4);
   if(v.phase){
    const k=v.phase,m=v.origin,dx=x+8-m.x,dz=z-m.z;
    line(wood,'#e4b676',m.x+dx*max(0,k-.26),m.y+39+26*k,m.z+dz*max(0,k-.26),m.x+dx*k,m.y+44+26*k,m.z+dz*k,1.6);
   }
  }
  const toe=z-7-42*drop;
  for(const s of [-1,1])line(wood,'#d6c190',x+s*14,y+95,z-7,x+s*14,y+83-drop*77,toe,2);
  for(let j=0;j<7;j++)dab(wood,j%2?'#be9351':'#83562e',x,y+88-j*(1.8+11.2*drop),z-7-(j+1)*6*drop,17,2.2,3);
 }else{
  const lift=clamp(u*3);
  dab(round,flint,x,y+5,z,35,5,35);
  dab(round,rim,x,y+11,z,29,2,29);
  // Three split glyphs join one at a time as the channel completes.
  for(let j=-1;j<=1;j++){
   const a=j*.27,l=v.opened?1:clamp(v.phase*3-j-1),X=x+j*(18+23*lift),h=j?42:59-54*lift;
   dab(wood,'#34455a',X,y+12+h/2,z,8,h/2,8,-a);
   dab(wood,dark,X+j*4,y+14+h*.55,z+9,5,min(16,h*.4),1.6,-a);
   if(j||lift<.8)for(const s of [-1,1])dab(l?glint:wood,l?c:'#c4ada0',X+j*4+s*(1-l)*2,y+14+h*.55+s*(9-l*3),z+11,2,6,2,-a);
   if(j===0)dab(lift?glint:stone,lift?c:dark,x,y+73-58*lift,z-29*lift,9,12-5*lift,8,0,t);
   if(v.opened){
    const h=clamp(u*3-j-1);
    dab(wood,'#344e69',x,y+2+h*(j+2)*6,z-52-j*20,22,3,9);
    dab(glint,c,x,y+5+h*(j+2)*6,z-44-j*20,22,1,1);
   }
  }
 }
 if(v.opened){
  for(const s of [-1,1])line(wood,pale,x+s*11,y+4,z+35,x,y+4,z+22,1.6);
  for(let j=0;j<5;j++)dab(glint,c,x+sin(t+j*3)*29,y+14+(t*22+j*15)%70,z-27+cos(j*3)*12,1.8,3,1.8);
 }
}
function spark(c,x,y,z,r){
 dab(glint,c,x,y,z,r*.22,r,r*.22);dab(glint,c,x,y,z,r*.71,r*.18,r*.2);
}
function impact(f,t){
 const {type,kind,x,y,z,h,yaw:a=0,color:c,crit}=f;
 const u=clamp(t/f.life),k=1-u,s=sin(a),d=cos(a),p=crit?1.42:1;
 if(type==='hit'){
  const v=clamp(t/.32),a1=1-v,Y=y+h;
  if(kind==='fire'||kind==='frost'||kind==='crush'){
   const frost=kind==='frost',n=kind==='crush'?6:11;
   for(let i=0;i<n;i++){
    const l=i*2.4,r=7+((i*17)%27),X=x+r*sin(l),Z=z+r*cos(l);
    if(frost){
     const m=(9+i%4*6)*min(1,t*12)*min(1,k*3);
     dab(stone,i%2?'#54b3e7':'#d2ffff',X,y+m*.65,Z,4*k,m,5*k,.43,l);
     dab(glint,'#e3ffff',X-m*.38*cos(l),y+m*1.42,Z+m*.38*sin(l),1.5*k);
    }else{
     dab(stone,kind==='fire'?'#36222a':'#7d644c',X,y+.74,Z,(6+i%6)*k,.63,5*k,0,l);
     if(kind==='fire'){const q=(i*.38+t*1.6)%1;dab(glint,i%2?'#ff5a23':'#ffd66a',X+q*4,y+q*25*k,Z,(1-q)*k*2.5,(1-q)*k*6,2*k)}
    }
   }
  }
  if(v>=1)return;
  if(kind==='cut'||kind==='guard'){
   for(let i=0;i<14;i++){
    const q=i/14,ang=(q-.5)*2.38+v*.74,offset=sin(ang)*42*p,front=cos(ang)*16;
    dab(glint,crit?'#ffe19c':c,x+offset*d-front*s,Y+offset*.55,z-offset*s-front*d,a1*(1.5+2*sin(q*PI)),7,a1*1.8,-1.07,a);
   }
  }
  if(kind==='bolt'){
   for(let b=0;b<3;b++){let X=x,Y1=Y,Z=z;
    for(let i=1;i<7;i++){const m=x+sin(i*8+b*2+Math.floor(v*5))*11+b*i*3-3*i,n=Y+i*(b===1?16:-5),q=z+cos(i*4+b)*9;
     line(glint,i%2?c:'#efffff',X,Y1,Z,m,n,q,2.7*a1);X=m;Y1=n;Z=q}
   }
  }
  if(kind==='pierce')line(glint,'#fff3da',x-s*40*a1,Y-6,z-d*40*a1,x+s*75*v,Y+8,z+d*75*v,4*a1);
  if(kind==='arcane'||crit)dab(haze,c,x,Y,z,24*a1*p);
  if(crit)spark('#fff1b8',x,Y,z,29*a1);
  for(let i=0;i<(crit?17:8);i++){
   const r=p*v*(25+(17*i)%38),l=i*2.39,X=x+sin(l)*r*.69+s*r*.48,Z=z+cos(l)*r*.69+d*r*.48;
   const smash=kind==='crush';
   dab(smash?stone:glint,smash?'#815d46':i%3?crit?'#ffd76b':c:'#fffbdf',X,Y+sin(l+.6)*r*.56+v*(22-26*v),Z,(smash?5:1.65)*a1,6*a1,2*a1,l,l,v*3);
  }
 }else if(type==='dodge'){
  for(let i=0;i<8;i++){const l=(i-4)*4;line(glint,c,x+d*l,y+9+i*4,z-s*l,x+d*l-s*68*k,y+14+i*4,z-s*l-d*68*k,1.4*k)}
 }else{
  if(type==='break'&&['wood','feather','blade','ice','cinder','stone'].includes(f.form)){
   // The dust front follows the impact. Embers rise out of the furnace,
   // loose plumage drifts and pieces of stone and ice fall under gravity.
   const fire=f.form==='cinder',feather=f.form==='feather',rock=f.form==='stone'||f.form==='wood';
   const v=clamp((u-.29)/.71),size=Math.min(2,Math.max(.7,h/110)),gain=Math.min(1,v*9)*(1-v);
   if(!v||still)return;
   for(let i=0;i<39;i++){
    const l=i*2.399,r=(23+v*(68+i*17%123))*size,X=x+sin(l)*r,Z=z+cos(l)*r;
    const lift=fire?v*(115+i*47%165):feather?(1-v)*95+sin(v*6+l)*16:Math.max(0,v*(225+i*43%193)-465*v*v);
    const b=y+3+lift*size,w=(3+i%6)*gain*size;
    if(fire||i%5===0)spark(i%3?c:'#fff2c4',X,b,Z,w);
    else dab(rock?stone:glint,rock&&i%3?'#967764':c,X,b,Z,w*(feather?.25:.88),w*(rock?.85:2.1),w*.56,l+v*5,l);
   }
   return;
  }
  const big=type==='break'||type==='turn'||type==='wreck',rise=type==='turn'||type==='treasure';
  const v=still?.18:u;
  for(let i=0;i<(big?37:14);i++){
   const l=i*2.399,r=(6+(i*29)%43)*(big?2.12:1)*(rise?1-v:v*1.8),X=x+sin(l)*r,Z=z+cos(l)*r;
   const b=rise?y+v*h*(1.07+.72*(i%11)/11)+h*.095*(i%4):y+max(1,(.3+i%7*.09)*h+(big?170:75)*v-(big?285:136)*v*v);
   const size=k*(big?(rise?1.1+i%4:3+i%6):2.5);
   if(i%3===0)spark(c,X,b,Z,size*1.72);
   else dab(big&&!rise?stone:glint,i%2?c:big&&!rise?'#554754':'#fff4cf',X,b,Z,size*.55,size*1.44,size*.6,l+v*4,l);
  }
 }
}
function feathers(g,e,th,t){
 const h=e.h||80,y=e.y||0,hot=e.hp/e.maxHp<=.48||e.phase>=2,a=e.yaw||0;
 if(!hot||e.untargetable||e.hydraChain||e.dead)return;
 const royal=th.form==='crown',ice=th.form==='ice'||th.form==='stone',fire=th.form==='cinder';
 if(royal||ice||th.form==='feather'||th.form==='blade'){
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const r=h*(.19+.031*i)*s,back=h*.12;
   const X=e.x+cos(a)*r-sin(a)*back,Z=e.z-sin(a)*r-cos(a)*back,Y=y+h*(.73-i*.044);
   const length=h*(.14-i*.021);
   dab(stone,i===1?th.color:royal?'#663398':ice?'#b6d8db':'#6a737b',X,Y,Z,h*.044,length,h*.048,-s*(.34+i*.41),a,-.45);
  }
 }else{
  for(let i=0;i<11;i++){
   const k=(i*.42+t*(fire?.9:.54))%1,l=i*1.83;
   dab(glint,fire&&i%2?'#ffce6b':th.color,e.x+sin(l)*h*.29,y+h*(.35+.68*k),e.z+cos(l)*h*.29,2*(1-k),5*(1-k),2*(1-k),.42*sin(t+l));
  }
 }
}
const lastState=new WeakMap();
function actors(g,api){
 for(const e of g.enemies||[]){
  if(e.dead||e.hp<=0||(!e.active&&!e.boss)||Math.hypot(e.x-g.p.x,e.z-g.p.z)>1500)continue;
  const th=api.theme(e);
  if(e.boss||e.frostOfficer)feathers(g,e,th,time);
  if(!e.boss&&!e.ceKind&&!e.prisonFoe&&!e.frostOfficer)continue;
  const state=enemyActionState(e),prev=lastState.get(e);lastState.set(e,state.phase);
  const prefix=e.frostOfficer?'off':e.furnaceColossus?'fc':e.marbleGuardian?'mc':e.finalKing?'ak':e.ceKind?'ce':'pc';
  const x=e[prefix+'X'],z=e[prefix+'Z'],y=e[prefix+'Y']||0,key=state.move||state.key;
  if(state.phase==='Attack'&&prev==='Windup'&&/slam|stomp|hammer|crush|burst|wave|mark/.test(key)){
   api.wreck(g,{x:Number.isFinite(x)?x:e.x,y,z:Number.isFinite(z)?z:e.z},th.color);
  }
  // An incoming object physically falls toward the committed spot. No projection on the ground.
  if(state.phase!=='Windup'||!Number.isFinite(x)||!Number.isFinite(z)||!(/mark|vents|ice|meteor|fall|ember/.test(key)||e.finalKing&&key==='burst'||e.furnaceColossus&&key==='slam'))continue;
  const ice=e.frostOfficer==='caster',high=min(1,state.remaining/(ice?1.22:1.5));
  for(let i=0;i<(e.offTwin||e.fcVent&&key==='vents'?2:1);i++){
   const X=x+i*(ice?240:280),Y=y+31+high*118;
   if(key==='fall')dab(stone,'#e5d3b7',X,Y,z,22,25,16,time*.56);
   else if(ice)dab(stone,'#aeedff',X,Y,z,14,30,14,time*.14);
   else dab(glint,window.BFCampaignElites?.kits?.[e.ceKind]?.color||th.color,X,Y,z,8+10*(1-high),13,9,time);
   for(let j=0;j<5;j++)dab(glint,ice?'#cbfeff':th.color,X+sin(j+time)*9,Y+7*j,z+cos(j+time)*10,1.3,5,1.3);
  }
 }
}
function drops(g,wall){
 for(const p of g.pickups||[]){
  const item=p.weapon||p.armor||p.trinket;
  if(!item||Math.hypot(p.x-g.p.x,p.z-g.p.z)>900)continue;
  const rank=({rare:1,epic:2,legendary:3,mythic:4})[item.rarity];if(!rank){
   if(p.weapon)spark(item.rarity==='uncommon'?'#98ffbe':'#e9f5fc',p.x,(p.y0||0)+61,p.z,4);
   continue;
  }
  const c=['','#79d2ff','#e29aff','#ffcc57','#f87562'][rank],y=p.y0||0;
  const h=44+rank*14;
  dab(haze,c,p.x,y+h*.53,p.z,5,h*.6,5);
  for(let i=0;i<rank*3;i++){const a=i*2.39+wall,q=(i*.38+wall*.43)%1;spark(c,p.x+cos(a)*11,y+8+h*q,p.z+sin(a)*11,sin(q*PI)*4)}
  if(rank>=3)for(let i=-1;i<2;i++)dab(glint,c,p.x+i*6,y+h-abs(i)*3,p.z,2.4,7,2,-i*.4);
 }
}
function pennant(x,y,z,c,scale=1){
 dab(wood,'#6e4329',x,y+48*scale,z,1.7,48*scale,1.7);
 dab(stone,'#dba852',x,y+98*scale,z,3.4,6,3.4);
 for(let i=0;i<10;i++){
  const q=i*.1,Y=y+(82-q*(5+sin(time*3-q*5)*3))*scale,Z=z+q*sin(time*4-q*6+x)*6*scale;
  const h=(12-5*q*q)*scale;
  dab(wood,i===1||i===8?'#e4b771':c,x+(i+1)*3.3*scale,Y,Z,2.06*scale,h,1,0,.18*cos(time*4-q*6));
 }
}
// The arena keeps all of its existing cover and collision rules. Shattering boards and spent screens
// are keyed to successful counters, so the visible damage persists until this arena resets.
function arena(g){
 for(const q of g.bruteArena?.props||[]){
  const {x,z,w,d}=q,broken=q.flashUntil>0||!!(g.boss?.bruteBreaks&(1<<g.bruteArena.props.indexOf(q))),hot=q.flashUntil>g.time;
  const brass=hot?'#fff0ac':'#deb16a';
  if(broken&&q.kind==='cart'){
   // Flatten the basket so the stunned Brute stays visible behind the wreck.
   for(let j=-2;j<3;j++)dab(wood,j%2?'#764826':'#94542e',x,13+Math.abs(j)*3,z+j*17,71,5,8,j*.04,0,j*.095);
   for(let s of [-1,1])for(let i=0;i<9;i++){
    const a=i*2*PI/9;dab(wood,'#482b21',x+s*50+cos(a)*22,11+sin(a)*7,z+s*44+sin(a)*18,8,4,5,0,-a+PI/2);
   }
   for(let i=0;i<16;i++)dab(stone,i%2?'#af3024':'#e38a38',x+sin(i*14)*94,6+(i%4)*3,z+cos(i*27)*61,6,7,6);
  }else if(q.kind==='cart'){
   for(const side of [-1,1]){
    const Z=z+side*43;
    for(const i of [-1,1]){
     const X=x+i*48;
     for(let j=0;j<10;j++){
      const a=j*PI/5;dab(wood,'#432f2b',X+sin(a)*20,21+cos(a)*20,Z,7,3,5,-a);
      if(j%2===0)line(wood,'#b18453',X,21,Z,X+sin(a)*19,21+cos(a)*19,Z,1.65);
     }
     dab(wood,brass,X,21,Z,5,5,6);
    }
    for(let i=0;i<3;i++){
     if(broken&&i===2){dab(wood,'#78472d',x+34,67,Z,32,5,3,-.24*side);continue}
     dab(wood,i===2?'#c78843':'#955332',x,50+i*13,Z,75,5.75,4);
    }
    for(const i of [-1,1])dab(wood,'#443534',x+i*58,58,Z+side*4,4,25,3);
    dab(wood,'#76402b',x+side*71,55,z,5,24,43);
   }
   for(let i=0;i<4;i++)dab(wood,'#c69c55',x-46+i*31,59,z,14,17,35,0,.03*i);
   dab(wood,'#5e3930',x,36,z,76,7,43);
   if(q.id==='last-cart'){
    for(let i=-2;i<=2;i++)dab(wood,i?'#ffdfaa':'#ba3724',x+i*26,78,z,12,9,36);
    dab(wood,'#ba3724',x,58,z+49,15,22,2);
    dab(wood,'#ffedcd',x,58,z+52,4,13,2);
    dab(wood,'#ffedcd',x,58,z+53,11,4,2);
   }else for(let i=0;i<10;i++)dab(stone,i%3?'#ba4224':'#df8930',x+sin(i*13)*50,79+i%4,z+cos(i*7)*24,7,7,7);
  }else{
   for(let j=0;j<3;j++)dab(wood,['#575d54','#777968','#97957c'][j],x,j*27+14,z,w/2-j*5,13,d/2-j*3,0,.027*j);
   for(const sign of [-1,1]){
    dab(wood,'#504c41',x+sign*w*.28,40,z,6,39,d/2+1);
    for(const side of [-1,1])dab(wood,brass,x+sign*14,49,z+side*(d*.5+2),3,17,3,sign*.71);
   }
   if(broken)for(let i=0;i<4;i++)dab(wood,'#343837',x+8*sin(i*4),14+i*17,z+d/2+2,2,12,2,i%2?.67:-.69);
  }
  if(broken)for(let i=0;i<12;i++){
   const a=i*2.4;dab(stone,q.kind==='cart'?i%2?'#9b4829':'#db9f57':'#6a6653',x+sin(a)*(w*.6+i),2,z+cos(a)*(d*.58+i*1.4),4+i%4,3,5,0,a);
  }
 }
 // Three cast-iron valve wheels. The face rotates through the actual refill,
 // including the instant reset when the hammer strikes a valve.
 if(g.colossusArena&&g.boss?.furnaceColossus){
  const cd=g.boss.fcValveCd||0,steel='#4a5964',bronze='#dc9251',lit=cd>0?'#8b6954':'#73eef5';
  for(const q of g.storyObjects||[]){
   if(!q.key?.startsWith('fc.valve.'))continue;
   const {x,z,y}=q,a=still?0:cd*.45;
   dab(round,'#372f31',x,y+8,z,42,8,42);
   dab(round,bronze,x,y+17,z,34,4,34);
   dab(round,steel,x,y+40,z,27,23,27);
   dab(round,'#be7146',x,y+57,z,30,5,30);
   dab(round,steel,x,y+75,z,15,22,15,0,0,PI/2);
   dab(round,bronze,x,y+75,z+21,11,7,11,0,0,PI/2);
   dab(glint,lit,x,y+75,z+29,8,8,5);
   for(let j=0;j<16;j++){
    const t=a+j*PI/8,X=x+32*cos(t),Y=y+75+32*sin(t);
    line(round,j%4===0?bronze:lit,X,Y,z+20,x+32*cos(t+PI/8),y+75+32*sin(t+PI/8),z+20,4);
    if(j%4===0)line(round,bronze,x,y+75,z+20,X,Y,z+20,3);
   }
   if(!cd&&!still)for(let i=0;i<3;i++){
    const t=(time*.7+i/3)%1;
    dab(haze,'#baf8ff',x+20+sin(i+t*3)*8,y+50+t*64,z-10,5+t*6,5+t*7,5+t*6);
   }
  }
 }
 if(g.marbleArena&&g.boss?.mcScreens){
  for(const [i,p] of window.BFMarbleGuardian.stations.entries()){
   const b=g.boss,x=p.x,z=p.z,on=b.mcScreens[i]%2===1,spent=b.mcUsed[i]===b.mcScreens[i];
   const a=(i<2?on:!on)?PI/2:0,S=sin(a),C=cos(a),gold=spent?'#736b65':'#d29f54';
   dab(wood,'#7e705e',x,14,z,58,14,54);
   dab(wood,'#c2b293',x,48,z,48,25,44);
   dab(wood,gold,x,73,z,58,6,49);
   dab(wood,spent?'#625e59':'#52647a',x,139,z,85,72,15,0,a);
   for(const sign of [-1,1]){
    const X=x+sign*C*81,Z=z-sign*S*81;
    dab(wood,'#ded1ad',X,144,Z,8,81,20,0,a);
    dab(wood,gold,X,216,Z,12,7,24,0,a);
    dab(wood,gold,x,144+sign*63,z,85,5,19,0,a);
    dab(wood,gold,x+sign*S*16,147,z+sign*C*16,29,29,4,PI/4,a);
    dab(on&&!spent?glint:stone,on&&!spent?'#ffe7a2':'#91bbd4',x+sign*S*21,147,z+sign*C*21,20,26,9,0,a);
    if(spent)for(let j=0;j<3;j++)dab(wood,'#323643',x+sign*S*22+(j*12-15)*C,99+j*18,z+sign*C*22-(j*12-15)*S,2,17,2,j%2?.7:-.8,a);
   }
  }
 }
 if(g.bruteArena){
  // Conceal the sky gap under the far hedge in the high entrance shot.
  // Leave the two side terraces and both gates clear.
  dab(wood,'#73603e',0,-55,-90,1620,37,1320);
  for(const s of [-1,1]){
   for(let i=0;i<13;i++){
    const x=s*(305+i*49),z=-914-32*sin(i*2.15+s),h=42+15*cos(i*9);
    dab(stone,i%2?'#787d39':'#8c903e',x,h*.42,z,96,h*1.46,97,.18*sin(i));
    dab(stone,i%2?'#b39c40':'#a3ab4b',x-9,h*.96,z+17,62,h,60,.18*cos(i));
    if(!budget)for(let j=0;j<3;j++)dab(stone,j?'#b13820':'#eb8532',x+sin(j+i)*31,h*1.32+10*cos(j+i),z+46,5,6,5);
   }
  }
  for(const d of g.deco||[]){
   if(d.kind!=='tree'||!d.lead)continue;
   const h=d.trunkH||d.y0||0;
   dab(wood,'#64422c',d.x,h*.48,d.z,12,h*.53,12,.03);
   for(const s of [-1,1])line(wood,'#765137',d.x,h*.54,d.z,d.x+35*s,h*.96,d.z+s*13,6);
  }
  for(const [x,z,w]of [[-520,590,240],[550,100,170],[-430,-760,280],[480,-730,220]]){
   dab(wood,'#846546',x,9,z,w*.5+2,7.6,6);
   for(const s of [-1,1])dab(wood,'#69472e',x+s*w*.5,16,z,6,17,7);
  }
 }
 if(g.hydraArena){
  for(const p of window.BFHydra.covers){
   for(let i=0;i<4;i++)dab(wood,i%2?'#606e72':'#708185',p.x,141+i*42,p.z,66,20.5,71,0,.017*i);
   for(const s of [-1,1])dab(wood,'#49575e',p.x+s*44,205,p.z,6,85,74);
   dab(wood,'#879596',p.x,292,p.z,71,6,75);
   for(let i=0;i<6;i++)dab(stone,'#708967',p.x+sin(i*13)*52,298,p.z+cos(i*2)*57,17,6,19);
  }
 }
}
// One transparent, depth-tested skydome over the region's own painted horizon.
let veil,rootFog,baseFog;
const midnight=new T.Color('#3d547a'),sunset=new T.Color('#e19368'),lowCloud=new T.Color('#586a83');
function weatherPass(scene,g){
 const w=g._wild,open=!!(w?.sky&&w.scene===g.enemies&&!g.hub&&g.area>=0);
 if(!veil){
  const mat=new T.ShaderMaterial({uniforms:{weather:{value:new T.Vector4()}},transparent:true,depthWrite:false,side:T.BackSide,
  vertexShader:'varying vec3 ray;void main(){ray=position;vec4 v=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=v.xyww;}',
  fragmentShader:`varying vec3 ray;uniform vec4 weather;
   float hash(vec2 s){return fract(sin(dot(s,vec2(37.71,29.83)))*4321.41);}
   float field(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(hash(i),hash(i+vec2(1.,0.)),k.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),k.x),k.y);}
   void main(){
    vec3 n=normalize(ray);float h=max(0.,n.y),time=weather.w;
    vec2 v=n.xz/(h+.22);vec2 uv=v*1.8+vec2(.017*time,.032*time);
    float a=field(uv)*.62+field(uv*2.12)*.29+field(uv*4.3)*.09;
    float cloud=smoothstep(.48,.76,a)*smoothstep(.016,.22,h);
    vec2 f=v*56.;float star=step(.979,hash(floor(f)))*(1.-smoothstep(.015,.1,length(fract(f)-.5)))*smoothstep(.04,.26,h);
    float moon=length(n-normalize(vec3(.45,.34,-.87)));
    vec3 c=mix(vec3(.85,.32,.12),vec3(.24,.13,.35),smoothstep(.04,.4,h));
    c=mix(c,mix(vec3(.048,.093,.19),vec3(.006,.013,.056),smoothstep(.0,.6,h))+vec3(.73,.87,1.)*(star+.3*exp(-moon*10.)+1.-smoothstep(.047,.05,moon)),weather.x);
    c=mix(c,vec3(.085,.142,.208),weather.z*.9);
    c=mix(c,mix(vec3(.90,.87,.82),vec3(.11,.16,.28),max(weather.x,weather.z)),cloud*.62);
    gl_FragColor=vec4(c,max(max(weather.x*.94,weather.y*.45),max(weather.z*.55,cloud*.29)));
    #include <colorspace_fragment>
   }`});
  veil=new T.Mesh(new T.SphereGeometry(1,32,18),mat);veil.frustumCulled=false;veil.renderOrder=-300;
 }
 if(veil.parent!==scene)scene.add(veil);
 veil.visible=open;
 if(scene.fog&&rootFog!==scene.fog){rootFog=scene.fog;baseFog=scene.fog.color.clone()}
 const k=open?w.night:0,r=open?w.rain:0,d=open?w.dusk:0;
 const grade=document.getElementById('legacyLight');
 if(grade){
  const a=clamp(k*.65+r*.2+d*.26);
  const opacity=String(Math.round(100*a)/100),dusk=d>k&&d>r;
  if(grade.style.opacity!==opacity)grade.style.opacity=opacity;
  if(grade._dusk!==dusk){
   grade._dusk=dusk;
   grade.style.background=dusk?'linear-gradient(#fd935faa,#9d4d7733)':'linear-gradient(180deg,#05113cd8,#101a42b0 65%,#131634dc)';
  }
 }
 if(scene.fog)scene.fog.color.copy(baseFog).lerp(sunset,d*.4).lerp(midnight,k*.92).lerp(lowCloud,r*.56);
 if(open)veil.material.uniforms.weather.value.set(k,d,r,still?0:w.clock);
 for(const light of scene.children){
  if(!light.isAmbientLight&&!light.isDirectionalLight)continue;
  const base=light.userData.legacyBase||(light.userData.legacyBase=light.color.clone());
  light.color.copy(base).lerp(sunset,d*.44).lerp(midnight,k*(light.isAmbientLight?.62:.83)).lerp(lowCloud,r*.47);
  if(open&&w.flash)light.color.addScalar(w.flash);
 }
}
function den(g,w,q,t){
 const {x,y,z,color:c,kind:k}=q;
 if(Math.hypot(g.p.x-x,g.p.z-z)>960)return;
 function post(x,z,c){
  dab(wood,'#563c32',x,y+35,z,3,36,3);dab(wood,'#d4ad68',x,y+61,z,15,2,2);
  dab(wood,c,x-5,y+45,z,9,15,1,.04);dab(glint,'#ffe8a7',x-5,y+46,z+1.3,4,6,1,.3);spark(c,x,y+75,z,5)
 }
 if(w.found&&!w.party){post(x,z,'#288baf');return}
 if(w.done||w.party&&k!=='pair')return;
 if(k==='fox'){
  if(w.fled>g.time)return;
  const a=w.animal,X=a.x,Y=y+10+abs(sin(t*6))*2,Z=a.z;
  const fur='#d67022',tip='#ffdda0';
  const face=Math.atan2(g.p.x-X,g.p.z-Z),l=sin(face),b=cos(face);
  const part=(col,i,j,h,u,v,f,r=0)=>dab(stone,col,X+i*b+j*l,Y+h,Z+j*b-i*l,u,v,f,r,face);
  part(fur,0,0,0,8,9,18);part(fur,0,12,10,10,10,10);part(tip,0,17,7,7,5,8);
  part('#271820',0,23,9,2,2,2);
  for(const s of [-1,1]){
   part(fur,6*s,10,18,5,9,4,-s*.26);part('#392636',5*s,18,12,1.5,2,1.4);
   for(const v of [-1,1])part('#4e2a22',s*4,v*7,-6,2.5,6,2.5);
  }
  part(fur,4*sin(t*3),-17,6,8,7,16);part(tip,6*sin(t*3),-27,8,6,6,9);
  part('#503021',0,1,7,9,5,6);spark('#ffdc65',X,Y+30,Z,5);
  for(let j=0;j<9;j++)dab(glint,c,x+sin(j*.69)*28,y+.7,z+87+j*18,2.5,.6,3.1);
 }else if(k==='falls'){
  const on=w.rung>g.time;
  for(let i=0;i<17;i++){
   const a=i*PI/16,dx=cos(a)*147;
   dab(stone,i%2?'#506570':'#374655',x+dx,y+sin(a)*162,z-29,53,62,68,a*.5,0,.07*i);
   dab(stone,'#527559',x+dx,y+sin(a)*166+33,z-6,48,24,37,a*.17);
  }
  for(let i=0;i<17;i++){
   const X=x+(i-8)*9,phase=(t*1.35+i*.317)%1;
   if(!on||i<4||i>12){
    dab(haze,'#7feafa',X,y+72,z+8,11,100,15);
    dab(haze,'#a3ecff',X,y+154-phase*144,z+9+phase*12,5,37,5);
    dab(glint,'#bae7ef',X,y+143-phase*132,z+14+phase*14,.95,9,2);
   }
   dab(haze,'#d1efff',X,y+6,z+17+phase*24,13,6,12);
   dab(glint,'#99d2dd',X,y+2,z+21+phase*30,7,.5,1.45);
  }
  for(const s of [-1,1]){
   const X=x+s*20;
   dab(wood,'#56382b',X,y+25,z+68,3,25,4);
   dab(wood,'#efbd6e',X,y+39,z+68,3.4,2,4.4);
   dab(stone,'#586875',X,y+4,z+68,10,7,11);
  }
  dab(wood,'#74422d',x,y+51,z+68,28,3,5);
  const swing=on?sin(12*t)*5:0;
  dab(wood,'#e6b35d',x,y+44,z+68,2,6,2);
  dab(stone,'#f7c565',x+swing,y+33,z+68,11,14,11,swing*.046);
  dab(stone,'#e2a341',x+swing*1.5,y+25,z+68,16,5,16,swing*.046);
  dab(stone,'#573626',x+swing*2,y+20,z+68,4,6,4);
  spark(c,x,y+61,z+68,6);
 }else if(k==='pair'){
  for(let i=0;i<2;i++){
   const X=x+(2*i-1)*111,on=w.flags[i]>g.time;
   dab(wood,'#493e49',X,y+2,z,33,2,33,0,.785);
   dab(wood,on?c:'#99836a',X,y+4,z,26,1,26,0,.785);
   dab(wood,'#473b46',X,y+5,z,23,1,23,0,.785);
   const hue=w.zone===3?'#ffad55':i?'#a2d9ff':'#ffe394';
   if(w.zone===3){
    dab(wood,'#543932',X,y+17,z-40,5,16,5);
    dab(wood,'#946344',X,y+29,z-40,13,4,13,0,.785);
    for(let j=-1;j<=1;j++)dab(glint,on?'#fff2b9':hue,X+j*6,y+36+(on?7:0),z-40,5,(on?18:9)+sin(t*7+j*2)*3,6,j*-.21);
   }else{
    dab(stone,'#6d6b78',X,y+11,z-38,15,13,15);
    dab(on?glint:stone,hue,X,y+39,z-38,10,21,10,.1,t);
   }
   for(let j=0;j<8;j++){
    const a=PI*j*.25,sz=i&&w.zone===6?1.7:3.4;
    dab(glint,on?'#fffbd6':hue,X+sin(a)*13,y+6.5,z+cos(a)*13,sz,.65,5,0,a);
   }
   if(on){dab(haze,hue,X,y+39,z-38,34,44,34);line(glint,hue,X,y+41,z-38,x,y+40,z,1.4)}
  }
  post(x,z,c);
 }else if(!w.foe){
  post(x,z,'#973a2c');
  const iron='#575364',brass='#ca9643';
  for(let i=0;i<5;i++)dab(stone,iron,x+29+sin(i*1.24)*17,y+4,z+cos(i*1.24)*13,14,9,12);
  if(w.zone===4){
   dab(wood,iron,x+30,y+20,z,21,11,12);
   for(const s of [-1,1])dab(wood,brass,x+30+s*17,y+20,z,3,12,13);
   line(wood,'#743d24',x+30,y+31,z,x+45,y+80,z,4);
   for(let j=0;j<7;j++)dab(glint,c,x+25+sin(j*9)*21,y+29+((t*.76+j*.4)%1)*43,z+cos(j*7)*13,1,3,1);
  }else{
   line(wood,'#c3af9a',x+21,y+5,z,x+41,y+56,z,4);
   dab(wood,brass,x+37,y+44,z,14,2,4,-.4);
   for(let j=0;j<8;j++){
    const a=PI*j*.25;dab(wood,brass,x+44+cos(a)*10,y+64+sin(a)*10,z,2.5,4.5,3,a)
   }
   dab(wood,brass,x+19,y+19,z,8,3,4,-.4);
  }
 }else if(!w.foe.dead){
  const e=w.foe;
  for(let j=-1;j<=1;j++)dab(glint,c,e.x+j*11,e.y+e.h+6,e.z,4,11-abs(j)*3,4,-.25*j);
 }
}
// Small soil shelves, leaf clusters and reeds stay on the actual surface of the current cell.
function verges(g,w,t){
 const p=g.p;if(budget||(!w.sky&&w.zone!==4))return;
 const i=Math.floor(p.x/154),j=Math.floor(p.z/154),v=Math.floor(p.y/65);
 const dry=w.zone===1||w.zone===4,ice=w.zone===3;
 const tone=ice?'#accce1':dry?'#a77952':w.zone===7?'#725a84':'#7b9741';
 if(!w.fringe||i!==w.i||j!==w.j||v!==w.v){
  w.i=i;w.j=j;w.v=v;w.fringe=[];
  for(let xx=i-3;xx<=i+3;xx++)for(let zz=j-3;zz<=j+3;zz++){
   const a=xx*85+zz*41,u=sin(a*47.34),b=cos(a*7.12);
   if(u<-.16)continue;
   const x=xx*154+70+u*47,z=zz*154+78+b*58;
   // Lantern Bend has authored verge plants. Keep generated soil off its wooden deck and landing.
   if(g.briarDistrict?.oldStone&&(window.BFOldStone?.outside(x,z)||x< -500&&Math.abs(z+4220)<115))continue;
   if(g.blackWoods?.bend&&window.BFLanternBend?.contains(g,z))continue;
   if(g.peaks&&window.BFSnowbound?.onDeck(x,z))continue;
   const y=window.__BF3.floorAt(x,z,6,v*65+66);
   if(!Number.isFinite(y)||abs(y-p.y)>64||abs(window.__BF3.floorAt(x+19,z,4,y+11)-y)>8)continue;
   if(!w.zone&&g.area===0&&abs(x)<95)continue;
   w.fringe.push({x,y,z,a,b});
  }
 }
 for(const {x,y,z,a,b} of w.fringe){
  if(Math.hypot(x-p.x,z-p.z)>513)continue;
  const size=1+.4*b,angle=Math.atan2(x-p.x,z-p.z),d=clamp(1-Math.hypot(p.x-x,p.z-z)/70);
  dab(stone,dry?'#937056':ice?'#cee3ec':'#74684b',x,y-.6,z,19*size,3.5,12,0,a);
  for(let k=0;k<5;k++){
   const b=a+k*2.4,X=x+sin(b)*12,Z=z+cos(b)*10,H=(5+2*k)*size;
   const tilt=.37*sin(b)+.15*sin(t*1.7+b)+sin(angle)*d*.93;
   dab(stone,k%2?tone:ice?'#cbe2f4':dry?'#be9357':'#587543',X,y+H*.59,Z,2.8,H,2.4,tilt,b,.29+d*cos(angle));
   if(!dry&&k===3)dab(stone,ice?'#87d5ff':w.zone===6?'#f6ba93':'#f5cd7d',X-H*tilt,y+H*1.42,Z,3,3.8,3,b);
  }
 }
}
function seasons(g,w){
 const t=still?0:w.clock,p=g.p;
 verges(g,w,t);
 if(w.place){
  den(g,w,w.place,t);
  const a=w.home,x=a.x,y=a.y,z=a.z;
  if(w.resettled&&!w.party&&!w.repaired){
   const X=x+95,Z=z-89;
   for(const s of [-1,1]){
    dab(wood,'#664435',X+s*48,y+37,Z,3,37,4);
    dab(wood,'#ae7c49',X+s*48,y+76,Z,5,4,6);
    dab(wood,'#875933',X+s*54,y+12,Z+15,12,12,10);
    dab(wood,'#513830',X+s*54,y+17,Z+15,13,2,11);
   }
   for(let j=-4;j<=4;j++){
    const dye=j%2?'#f8d49c':w.place.color;
    dab(wood,dye,X+j*12,y+73,Z,6,2,25,0,0,.19);
    dab(wood,dye,X+j*12,y+65,Z+23,6,5,2);
   }
   dab(wood,'#513630',X,y+12,Z,41,12,13);dab(wood,'#bf8d58',X,y+25,Z,44,2,16);
   for(let j=0;j<6;j++)dab(stone,j%2?'#d76b41':'#dda245',X+j*6-25,y+31,Z+sin(j)*4,5,5,5);
   spark('#ffda7e',X+28,y+38,Z,8);
  }
  if(!w.party){
   dab(wood,'#645142',x,y+29,z,3,30,3);dab(wood,w.visit?'#158bac':'#96683f',x,y+43,z,15,11,3,-.06);
   spark(w.visit?'#b0f6ff':w.place.color,x,y+45,z+3,6)
  }
 }
 if(w.repaired){
  dab(wood,'#706859',-65,6,211,23,6,19);
  dab(wood,'#908778',-65,22,211,16,14,14);
  dab(wood,'#e9be68',-65,31,226,12,6,1);
  dab(stone,'#bf8c45',-65,53,211,21,21,13,-.25);
  for(let j=0;j<9;j++)dab(stone,'#fff0ae',-85+5*j,9,233,4,5,4);
  for(const X of [-197,228])pennant(X,0,165,'#23706c',1.45);
 }
 if(!w.sky)return;
 if(w.night>.12&&w.place){
  for(const f of w.folk)if(f.task==='trade')spark('#ffbf6c',f.x,f.y+38,f.z,5);
  if(!g.zone)for(const [x,z]of [[-196,153],[202,127],[-120,335],[145,-163],[-218,-226]]){
   dab(wood,'#574130',x,41,z,2.6,41,2.6);dab(wood,'#614027',x,81,z,10,2.5,10);
   dab(glint,'#ffd279',x,72,z,6,9,6);dab(haze,'#ffb352',x,72,z,24,32,24);
   dab(haze,'#ffb965',x,2,z,64,2,53)
  }
 }
 if(still||budget)return;
 if(w.rain>.13){
  const blockX=Math.round(p.x/170),blockZ=Math.round(p.z/170);
  if(!w.pools||w.blockX!==blockX||w.blockZ!==blockZ){
   w.pools=[];w.blockX=blockX;w.blockZ=blockZ;
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const u=blockX+i,v=blockZ+j,X=u*170+sin(v*67)*33,Z=v*170+cos(u*38)*60;
    const Y=window.__BF3.floorAt(X,Z,13,p.y+14);
    if(abs(Y-p.y)<21)w.pools.push([X,Y,Z,u*32+v*17]);
   }
  }
  for(const [X,Y,Z,j]of w.pools){
   const a=w.rain*(19+7*cos(j));
   dab(haze,'#badbfa',X,Y+1,Z,a*2,1,a,0,j);
   dab(haze,'#55799c',X+4,Y+.8,Z+1,a*1.85,1,a*.91,0,j);
   const u=(t*1.6+abs(sin(j)))%1;
   dab(glint,'#c9e9fb',X+cos(j)*6,Y+2,Z+sin(j)*4,u*7,.23,.6,0,j);
  }
  for(let i=0;i<46*w.rain;i++){
   const X=p.x+sin(i*8.12)*278,Z=p.z+cos(i*13.18)*283;
   dab(haze,'#a3cafb',X,p.y+310*(1-(t*1.92+i*.357)%1),Z,.55,12,.5,.24);
  }
 }
 if((!g.zone||g.zone===5)&&w.place){
  const a=w.home;
  for(let i=0;i<4;i++){
   const u=t*.8+i*11.17,X=a.x-100+sin(u)*275,Z=a.z-136+cos(u)*144;
   const run=clamp((165-Math.hypot(X-p.x,Z-p.z))/150+(p.atkTimer>0?.6:0));
   const Y=a.y+15+run*80+abs(sin(u))*14;
   dab(stone,'#b5a091',X,Y,Z,5,4,7,0,u);
   for(const s of [-1,1])line(stone,'#e5d5bb',X,Y,Z,X+s*12,Y+sin(t*14)*8,Z,1,3);
  }
 }
}
function bladeScene(g){
 const partner=window.BFAerth?.partner,q=partner?.sword;
 if(!partner||still)return;
 if(q&&q.phase>.02){
  const {x,y,z,dx,dz,phase:u}=q;
  line(glint,'#fff2be',x,y-6,z,x+dx*32*u,y+28*u,z+dz*32*u,2.1);
  line(wood,'#7e4f32',x,y-6,z,x-dx*9,y-16,z-dz*9,2);
  line(glint,'#efa84e',x+dx*8,y-14,z+dz*8,x-dx*8,y+2,z-dz*8,1.5);
  spark('#fff5da',x+dx*u*32,y+u*28,z+dz*u*32,5);
 }
 if(partner.active.n.id==='ian'&&partner.nx!=null){
  const t=performance.now()*.001;
  for(let i=0;i<22;i++){
   const a=i*6.45+t*.36,b=(i*.225+t*.22)%1,r=38+b*51;
   dab(glint,i%3?'#9bebe2':'#ffe8a3',partner.nx+sin(a)*r,(partner.active.n.y||0)+b*98,partner.nz+cos(a)*r,1,2,1);
  }
 }
}
function archway(g,t){
 const b=window.__BF3,R=window.BFRefuge;
 if(!R||!b||g._wild?.party||b.MP?.active)return;
 const at=R.door(g,b.meta);if(!at)return;
 const {x,y}=at,home=at===R.lodge,z=at.z-(home?26:5),c=home?'#ffc578':R.rooms[g.zone][4];
 if(Math.hypot(g.p.x-x,g.p.z-z)>1320)return;
 const trim=home?'#94643d':'#736564',roof=home?'#175568':'#36434a';
 dab(wood,'#272331',x,y+41,z-16,37,41,6);
 for(let j=-3;j<=3;j++)dab(wood,j%2?'#432b27':'#563a30',x+j*9,y+38,z-9,4.2,38,2);
 for(const s of [-1,1]){
  const X=x+s*39;
  dab(wood,trim,X,y+40,z,6,40,9);dab(wood,'#4d4142',X,y+9,z,9,9,12);
  for(const h of [21,60,76])dab(wood,'#ba905c',X,y+h,z,7,2,10);
  line(wood,'#492f28',X,y+61,z+6,x+s*14,y+85,z+6,3,4);
  dab(wood,roof,x+s*28,y+96,z-5,34,6,31,-s*.46);
  dab(wood,'#bb9257',x+s*28,y+96,z+25,34,2,2,-s*.46);
  dab(wood,'#392932',x+s*34,y+55,z+13,5,10,5);
  dab(glint,c,x+s*34,y+56,z+17,3,6,3);dab(haze,c,x+s*34,y+56,z+19,11,14,11);
 }
 dab(wood,trim,x,y+83,z,45,6,12);
 dab(wood,roof,x,y+92,z,17,11,6);dab(glint,c,x,y+91,z+9,6,10,4);
 dab(wood,trim,x,y+32,z-6,24,2,2);dab(glint,c,x+12,y+40,z-5,2,2,2);
 if(home){
  pennant(x+64,y,z-20,'#18847e',1.22);
  for(const s of [-1,1]){
   dab(wood,'#795338',x+s*59,y+9,z+5,10,10,10);
   for(let j=0;j<4;j++)dab(stone,j%2?'#577b45':'#386456',x+s*59+sin(j*4)*6,y+21+j*3,z+5+cos(j)*6,6,9,6);
  }
 }
}
function homeEffects(g,t){
 const ghost=g._echo?.pose;
 if(ghost&&(g.bossRush||g.bonusActive)&&!window.__BF3.meta?.fieldBook?.road?.hideEcho){
  const {x,y,z,yaw:a,walk:k}=ghost,c='#91efff',l='#cbe5ff';
  const blob=(col,i,j,h,w,b,d,r=0)=>dab(haze,col,x+i*cos(a)+j*sin(a),y+h,z-i*sin(a)+j*cos(a),w,b,d,0,a,r);
  blob(c,0,0,36,13,16,9);blob(l,0,1,57,10,12,10);blob(c,0,-5,61,12,9,11);
  blob('#72afff',0,-12,31,15,19,4,.42);
  for(const s of [-1,1]){
   blob(l,s*6,k*s*7,14,5,15,5,k*s*.64);
   blob(c,s*14,-k*s*7,35,5,13,5,-k*s*.66);
   blob(l,s*13,0,46,7,5,7);
   blob('#ceffff',s*4,10,58,2,1,2);
  }
 }

 const pet=g.pet;
 if(pet?._happy>g.time)for(let i=0;i<6;i++){
  const a=t*4+i*1.047;dab(glint,'#ffd983',pet.x+sin(a)*17,pet.y+34+(1.5-pet._happy+g.time)*14+i%2*6,pet.z+cos(a)*17,2,4,2,a)
 }
 const r=g._road;
 if(r&&r.scene===g.enemies&&!g.hub){
  for(const {x,y,z,tint:c} of r.camps){
   for(const s of [-1,1]){
    for(const j of [-1,1])dab(wood,'#594034',x+s*46,y+39,z+j*40,3,39,3);
    dab(wood,c,x+s*26,y+89,z,31,3,54,-s*.48);
    dab(wood,'#e6bb70',x+s*26,y+89,z+52,32,4,2,-s*.48);
    dab(wood,c,x+s*46,y+53,z-40,9,26,2);
   }
   dab(wood,'#f4d28a',x,y+105,z,3,3,56);dab(glint,'#9effd2',x,y+63,z+41,5,8,5);
  }
  const v=r.path;
  if(v){
   waymark(g,v,v.a,t);
   if(v.other)waymark(g,v.other,v.other.a,t);
   if(v.opened)waymark(g,v,v.z,t);
  }
  if(r.lift){
   const [a,b]=r.lift;
   for(const q of r.lift)for(const s of [-1,1]){
    dab(wood,'#493133',q.x+s*34,q.y+56,q.z,5,56,6);
    dab(wood,'#d89749',q.x+s*34,q.y+96,q.z,7,9,9);
    dab(wood,'#ac7c47',q.x,q.y+108,q.z,43,4,4);
    line(wood,'#ac8f60',a.x+s*34,97,a.z,b.x+s*34,247,b.z,2);
   }
  }
  if(r.snare&&g.time-r.shot<3.2)for(const e of r.snare)if(!e.dead){
   const a=Math.max(0,1-(g.time-r.shot)*3);
   line(wood,'#92f6bd',e.x-90*a-7,e.y+12+115*a,e.z-12,e.x+16,e.y+25,e.z+12,1.3);
   for(let i=0;i<4;i++)dab(glint,'#9ddfb6',e.x+sin(t*4+i*1.57)*16,e.y+7+i*4,e.z+cos(t*4+i*1.57)*16,2,2,2)
  }
 }

 archway(g,t);
 const b=window.__BF3,aura=b?.meta?.fieldBook?.attire?.aura;
 if(aura&&aura!=='none'&&!g.p.dead&&!g.p.downed&&!g.p.dragonRide&&!g.kingFinal&&!g.arena&&!g.p.disguise){
  const c=window.BFAttire?.light?.[aura];
  if(c)for(let i=0;i<(budget?4:10);i++){
   const s=still?0:t,angle=i*2.4+s*.67,phase=(i*.381+s*.43)%1,k=Math.sin(phase*PI);
   const r=20+k*(aura==='gloam'?12:6),mote=aura==='spark';
   const x=g.p.x+sin(angle)*r+(mote?sin(s*3+i)*6:0),z=g.p.z+cos(angle)*r,y=g.p.y+6+(aura==='frost'?1-phase:phase)*38;
   dab(haze,c,x,y,z,5*k,6*k,5*k);
   if(aura==='frost')spark(c,x,y,z,3.1*k);
   else if(aura==='dawn')dab(glint,i%3?c:'#ffe592',x,y,z,k,4.3*k,k,sin(angle)*.25);
   else if(mote)dab(glint,'#eeffab',x,y+sin(s*4+i)*4,z,1.7*k,1.8*k,1.7*k);
   else line(glint,c,x,y,z,x+cos(angle)*6*k,y-4*k,z-sin(angle)*6*k,.95*k);
  }
 }
 const p=g.p;
 if(g.trial&&['warrior','mage','ranger'].includes(g.trial)){
  g._edgeLights??=window.BFHearth?.edges(g,window.__BF3.floorAt)||[];
  for(const {x,y,z} of g._edgeLights)if(Math.hypot(x-p.x,z-p.z)<510){
   dab(wood,'#544244',x,y+5,z,3,6,3);dab(wood,'#cfa261',x,y+11,z,5,1,5);
   dab(glint,'#ffdf88',x,y+16,z,3,6,3);dab(haze,'#ffc46f',x,y+16,z,12,16,12);
  }
 }
 if(g._answer?.until>g.time&&g._answer.scene===g.enemies){
  const h=clamp((g._answer.until-g.time)*2);
  for(const s of [-1,1])for(let i=0;i<4;i++){
   const a=p.yaw+s*(1.5+.13*i);dab(glint,'#99f3ee',p.x+sin(a)*21,p.y+32+i*4,p.z+cos(a)*21,h*1.8,h*5,h,s*.48)
  }
 }
 const a=g._answered,u=a?(g.time-a.at)/.36:2;
 if(a&&u>=0&&u<1&&!still){
  for(let side of [-1,1])for(let j=0;j<9;j++){
   const k=u-j*.046;if(k<0)continue;
   const h=k*PI,dx=side*sin(h)*24;
   dab(glint,j<3?'#fffbe0':'#7cebdd',p.x+(a.x-p.x)*k+dx,p.y+22+(a.y-p.y-22)*k+sin(h)*27,p.z+(a.z-p.z)*k,3-j*.26,4,3);
  }
 }
 const n=g._burstNote;
 if(n&&g.time-n.at<.56&&!still)for(let i=0;i<10;i++){
  const u=(g.time-n.at)/.56;
  dab(glint,n.kind===3?'#87efff':'#ffc383',n.x+cos(i*2.4)*u*65,n.y+8+sin(PI*u)*(15+4*i),n.z+sin(i*2.4)*u*65,2,5,2,i+u);
 }
}
function teamwork(g,t){
 const b=window.__BF3,mp=b.MP,p=g.p;
 if(!mp?.active||mp.pvp||!b.isCampaignAdventure?.())return;
 const u=g._duet,a=u?(g.time-u.t)/(u.finish?1.28:.72):2;
 for(const q of Object.values(mp.peers)){
  if(q.zone!==mp.zone||q.area!==g.area||q.last>2||q.spectating)continue;
  const h=q.y+77+sin(t*3)*2,col=q.downed?'#ff845f':q.def?.shield?'#8effcb':'#78dafa';
  for(const s of [-1,1])line(glint,col,q.x,q.downed?q.y+43:h,q.z,q.x+s*7,(q.downed?q.y+43:h)+6,q.z,1.35);
 }
 if(!u||a>=1||a<0)return;
 for(const [j,id]of [u.a,u.b].entries()){
  const q=id===mp.myId?p:mp.peers[id];if(!q)continue;
  const bend=j?1:-1;
  for(let i=0;i<15;i++){
   const k=still?i/15:Math.min(1,a*2.1)-i*.026;
   if(k<0||k>1)continue;
   const x=q.x+(u.x-q.x)*k+sin(k*PI)*25*bend,y=q.y+39+(u.y-q.y-39)*k+sin(k*PI)*34,z=q.z+(u.z-q.z)*k;
   dab(glint,i%4===0?'#fff7de':u.color,x,y,z,2.1,4.4,1.8,k*3*bend,a*PI);
  }
 }
 if(a>.39){
  const r=(1-a)*32;
  spark(u.color,u.x,u.y,u.z,r);
  if(u.finish)for(const sign of [-1,1])line(glint,sign<0?'#ffffff':u.color,u.x-r*sign,u.y-r,u.z,u.x+r*sign,u.y+r,u.z,1.5)
 }
}
function signatureArt(g){
 const s=g._artState,p=g.p;
 if(!s||p.dead||s.owner!==p||s.enemies!==g.enemies||s.area!==g.area||s.zone!==g.zone)return;
 const t=g.time,x=p.x,y=(p.y||0)+44,z=p.z;
 if(s.glint){
  const a=p.yaw||0;
  spark('#ffe184',x+Math.sin(a)*34,y+7,z+Math.cos(a)*34,13);
  spark('#fffacd',x,y+36,z,6);
 }
 if(s.anchor){
  const q=s.anchor;
  for(let i=0;i<12;i++){
   const a=i*PI/6;dab(glint,'#f6c266',q.x+sin(a)*14,q.y+23+cos(a)*14,q.z,1.2,2,1,-a)
  }
  line(glint,'#ffebc7',q.x,q.y+23,q.z,q.x+sin(t*2)*12,q.y+23+cos(t*2)*12,q.z,1.1)
 }
 const count=s.id==='reaper'?s.souls:s.id==='pyromancer'?min(s.stacks,3):s.id==='necromancer'&&s.corpse&&t-s.corpse.t<10?1:0;
 for(let i=0;i<count;i++){
  const a=i*2.09+(still?0:t*1.5),X=x+sin(a)*29,Y=y+cos(a*2)*7,Z=z+cos(a)*29;
  const c=s.id==='reaper'?'#c29bff':s.id==='necromancer'?'#76ffca':'#ff792c';
  dab(haze,c,X,Y,Z,7,10,7);dab(glint,c,X,Y,Z,3.4,5,3.4);
  for(let j=1;j<5;j++)dab(glint,c,X+cos(a)*j,Y+2*j,Z-sin(a)*j,2/j,2,2/j);
 }
 if(still)return;
 for(const f of s.fx){
  const u=(t-f.t)/.54;if(u>=1||u<0)continue;
  const arc=f.kind==='spark'||f.kind==='stormcaller'||f.kind==='recall';
  let X=f.x,Y=f.y,Z=f.z;
  for(let i=1;i<=9;i++){
   const a=i/9,w=sin(a*PI),x1=f.x+(f.X-f.x)*a+sin(i*11)*w*11,y1=f.y+(f.Y-f.y)*a+w*(arc?cos(i*13)*14:23),z1=f.z+(f.Z-f.z)*a;
   if(arc&&u<.55)line(glint,f.color,X,Y,Z,x1,y1,z1,1.7-2*u);
   else if(!arc&&abs(u-a)<.19)dab(glint,f.color,x1,y1,z1,3.5,4,3.5);
   X=x1;Y=y1;Z=z1;
  }
  for(let j=0;j<8;j++){
   const a=j*2.4,r=(8+u*37)*(j%2?.7:1);
   dab(f.kind==='hammer'?stone:glint,f.color,X+sin(a)*r,Y+u*44-38*u*u+cos(j)*r*.5,Z+cos(a)*r,2*(1-u),7*(1-u),2*(1-u),a+u,0,u);
  }
 }
}
function life(g,zone){
 const town=(g.briarDistrict&&g.area===0)||g.hub&&!g.riftHall,fields=!g.hub&&g.area>=0&&!g.escape&&!g.delve&&!g.arena&&!g.endless&&!g.bonusActive;
 const green=town||fields&&/outskirts|hollow/.test(zone),snow=!town&&zone==='frost'&&!g.iceCaves&&!g.frostOfficers,hot=!town&&zone==='ember';
 const wet=fields&&/hollow|keep/.test(zone),sea=!!(g.shore||g.voyage);
 const p=g.p;
 if(green&&!still){
  for(let i=0;i<(budget?3:8);i++){
   const a=time*.23+i*2.29,X=sin(a)*(330+32*i),Y=185+13*i+sin(a*2)*26,Z=cos(a)*410+50;
   const wing=sin(time*8+i)*.58;
   dab(stone,'#25373f',X,Y,Z,3,2,7,0,a+1.57);
   for(const s of [-1,1])line(stone,'#28323a',X,Y,Z,X+s*sin(a)*16,Y+wing*12,Z+s*cos(a)*16,1.15,4.1);
  }
  for(let i=0;i<(budget?4:20);i++){
   const a=i*14.65+time*.81,X=sin(i*13.1)*325+sin(a)*29,Z=cos(i*21.2)*385+70+cos(a*.6)*44,Y=20+sin(a*2)*9+12*cos(a*.7);
   for(const s of [-1,1])dab(glint,i%3?'#ffcf62':'#89eae2',X+s*1.7,Y,Z,2.6,2.55,.72,s*(.3+sin(time*18+i)*.83),a);
  }
 }
 if(green&&!budget&&!g.hubArt?.city){
  // A passing gust bends neighbouring stalks in sequence rather than moving the entire meadow at once.
  for(let i=0;i<68;i++){
   const x=(i%2?1:-1)*(84+48*cos(i*5.47)+30*abs(sin(i))),z=340-13*i;
   const dx=x-p.x,dz=z-p.z,push=clamp(1-Math.hypot(dx,dz)/38);
   const breeze=sin(time*2.35+.025*x+.017*z),bend=2+sin(time*1.34+z*.05)*1.4+breeze*2.3;
   const height=7+i%7;
   for(let j=-1;j<=1;j++)line(stone,j?'#637d38':'#8d9a46',x+j*2,0,z,x+j*4+bend+dx*push,(height-abs(j)*2)*(1-push*.56),z+2*j+dz*push,1.25,.79);
   if(i%5===2)dab(stone,i%2?'#ffce65':'#f2c1a4',x+bend,height,z,2.6,2.2,2.6);
  }
 }
 if(g.briarDistrict&&g.area===0){
  const flags=g.storyState?.flags||{};
  if(flags['thomas.ready'])pennant(80,0,325,'#995035',.82);
  if(flags['mara.healing']){
   pennant(-236,0,185,'#287462',.77);
   for(let i=0;i<12;i++){
    const x=-235+i*4,z=172+sin(i*46)*7;
    dab(stone,'#3d7d48',x,5,z,2,6,2);
    dab(stone,i%3?'#f8dabb':'#f6ac79',x,10,z,3,3,3);
   }
   for(let i=0;i<3;i++)dab(wood,i===1?'#85a39d':'#ddd3bd',-169+i*9,29,128,6,3,4);
  }
  if(flags['briar.water'])for(let i=0;i<18;i++){
   const x=110+(i*23)%163,z=-2200+((time*50+i*37)%96);
   dab(glint,'#b9efea',x,2+sin(i+time),z,6,.42,2);
  }
  if(flags['briar.bridge'])for(const s of [-1,1])pennant(188+s*105,0,-2010,'#377375');
 }
 if(g.hub&&!g.riftHall&&!g.arena)for(const s of [-1,1])pennant(s*176,0,140,s<0?'#ab6445':'#386791',1.16);
 if(town&&!still&&!budget)for(const [X,Z,H] of (g.hub?[[-610,145,95]]:[[440,-220,145],[-340,55,128]])){
  for(let i=0;i<7;i++){const q=(time*.19+i/7)%1;dab(haze,'#edeada',X+sin(q*11)*4+q*q*60,H+q*112,Z,4+sin(q*PI)*11,8,5+sin(q*PI)*11)}
 }
 if(still||budget)return;
 if(wet||hot||snow||green){
  const gust=sin(time*.48),weather=.64+.32*sin(time*.069+g.zone*2);
  for(let i=0;i<weather*(wet?112:64);i++){
   const X=p.x+((i*187.3+7000+time*(wet?62:16)-p.x)%780+780)%780-390,Z=p.z+((i*291.7+cos(time*.75+i)*9-p.z)%780+780)%780-390;
   const v=(i*.297+time*(wet?1.56:snow?.17:.16))%1,Y=(p.y||0)+(hot?v:1-v)*(green?120:266);
   if(wet)dab(haze,'#caf7ff',X,Y,Z,.51,9,.52,.16+gust*.045);
   else dab(glint,snow?'#e3f6ff':hot?'#ff9e52':'#f6dea1',X+sin(i+time)*8,Y,Z,snow?1.6:1.28,hot?2:.82,.8,time,i);
  }
 }
 if(sea)for(let i=0;i<47;i++){const l=i*17+time;dab(glint,'#a6e5ee',p.x+sin(i)*400,1.4+sin(l),p.z+cos(i*22)*410+sin(l)*4,9+sin(l)*5,.4,1.8)}
}
// Bind held props to the posed hand, never to the world yaw alone.
const jointPos=new T.Vector3();
function joint(e,name){
 const b=window.BFField?.joints.get(e)?.[name];
 if(!b)return;
 b.getWorldPosition(jointPos);
 return jointPos;
}
function orchardClub(g,e){
 const pt=joint(e,'weapon');if(!pt)return;
 const x=pt.x,y=pt.y,z=pt.z,a=e.yaw||0;
 const wind=e.bruteState==='slam'?clamp(1-e.bruteClock/1.18):0;
 const strike=e.bruteCleave&&e.bruteState==='recover'?clamp((1.1-e.bruteClock)*4):0;
 const yaw=a+1.08+wind*.84-strike*1.34;
 const lift=wind*.89+.36-strike*.25,dx=sin(yaw)*cos(lift),dz=cos(yaw)*cos(lift),dy=sin(lift);
 const limb=(start,end,c,r)=>line(wood,c,x+dx*start,y+dy*start,z+dz*start,x+dx*end,y+dy*end,z+dz*end,r);
 limb(-16,44,'#694026',4.6);limb(37,86,'#6f462a',9);limb(83,89,'#dfae6c',8.8);
 for(let i=0;i<4;i++)limb(6+i*4,9+i*4,i%2?'#ae8851':'#d5b783',5.4);
 for(const s of [-1,1]){
  const X=x+dx*69+cos(yaw)*s*18,Z=z+dz*69-sin(yaw)*s*18,Y=y+dy*69+12;
  line(wood,'#79502c',x+dx*52,y+dy*52,z+dz*52,X,Y,Z,3.8);
  dab(stone,'#9aaa42',X,Y,Z,6,9,4,-.64*s,yaw);dab(stone,'#54723a',X+dx*6,Y+3,Z+dz*6,8,5,6);
 }
 if(wind>.2&&!still)for(let j=0;j<5;j++)dab(stone,'#84633f',x+dx*82+sin(j*17)*10,y+dy*82-((time*86+j*19)%52),z+dz*82+cos(j*11)*12,1+j*.3,2,2,j);
}
function battleground(g,e){
 if(!e||!e.active||e.dead)return;
 const yaw=e.yaw||0;
 if(e.bruteClub)orchardClub(g,e);
 if(e.bruteOrchard&&e.bruteState==='charge'&&!still){
  for(let j=0;j<14;j++){
   const t=(j/14+time*2)%1,d=26+t*148,l=(j%2?1:-1)*(16+t*28);
   dab(haze,'#e7bd86',e.x-sin(yaw)*d+cos(yaw)*l,6+t*15,e.z-cos(yaw)*d-sin(yaw)*l,10+t*11,6+t*11,12);
  }
 }
 if(e.furnaceColossus||e.marbleGuardian){
  const fire=e.furnaceColossus;
  if(!fire&&!e.mcFractures)return;
  for(const s of ['R','L']){
   const pt=joint(e,'forearm'+s);if(!pt)continue;
   const {x,y,z}=pt;
   for(let i=0;i<7;i++){
    const u=(i/7+time*.86)%1,D=y*u;
    if(fire&&e.fcExposed<=0){
     const X=x+sin(17*i)*24,Z=z+cos(7*i)*22;
     line(glint,i%2?'#ff7124':'#ffe588',X,y-D*.8,Z,X,y-D*.8-10-u*12,Z,e.fcHeat?2.5:1.4);
    }else if(s==='L')dab(stone,fire?'#597687':'#cfb583',x+sin(i)*32,y-D,z+cos(i)*25,4,3,5,i+time);
   }
  }
 }
 if(e.finalKing&&e.phase>=2){
  // The upper walls tear away. Keep the four pieces of usable cover exactly where they stand.
  for(let i=0;i<26;i++){
   const t=time*.33+i*4.14,a=i*2.4,X=sin(a)*974,Z=cos(a)*1070,Y=148+i%6*73+sin(t)*56;
   dab(wood,i%2?'#3b3357':'#53486d',X,Y,Z,27+i%4*11,24+i%7*8,39,t*.42,a,t*.26);
   dab(glint,'#b297fc',X,Y-23,Z,3,19,4,a);
   if(i%3===0)line(haze,'#a676fb',X,8,Z,X+cos(a)*88,Y+360,Z,14,17);
  }
  for(const X of [-430,430])for(const Z of [-170,440]){
   for(let j=0;j<6;j++)line(glint,'#c6abff',X+sin(j*3)*25,j*37,Z+48,X+sin((j+1)*3)*25,j*37+37,Z+48,1.9);
  }
 }
}
let castLamp,groundLamp;
function lamps(scene,g){
 if(!castLamp){
  castLamp=new T.PointLight(0xffffff,0,360,1.65);castLamp.name='Field light';
  groundLamp=new T.PointLight(0xff9844,0,335,1.7);groundLamp.name='Ember light';
 }
 if(castLamp.parent!==scene)scene.add(castLamp,groundLamp);
 // Keep the light count stable between casts to avoid compiling materials during a fight.
 const f=g._castLight;
 castLamp.intensity=0;groundLamp.intensity=0;
 if(budget)return;
 if(f?.strength>.01&&Number.isFinite(f.y)){
  castLamp.position.set(f.x,f.y,f.z);
  castLamp.color.setRGB(f.r,f.g,f.b);castLamp.intensity=f.strength*950;
 }
 const b=g.boss;
 if(b?.furnaceColossus&&!b.dead){
  groundLamp.position.set(b.x,124,b.z+128);
  groundLamp.color.set(b.fcExposed>0?'#8aefff':'#ff6316');
  groundLamp.intensity=b.fcHeat?4200:2400;
 }
}
const handByRig=new WeakMap();
function aftermath(g,api){
 const p=g.p,t=g.time,meta=window.__BF3?.meta;
 if(!still)for(const cue of g._strokeCues||[]){
  const {e,contact,angle:a,finish}=cue,u=(t-cue.at)/(finish?.48:.23);
  if(u<0||u>=1||Math.hypot(e.x-p.x,e.z-p.z)>840)continue;
  const sn=sin(a),cs=cos(a),r=Math.min(50,e.r||18),guard=contact==='guard';
  const X=e.x-sn*r*.85,Y=e.y+e.h*.51,Z=e.z-cs*r*.85;
  if(guard||contact==='cut'){
   let prev;
   for(let j=0;j<=6;j++){
    const f=j/6,h=guard?f*4-1.2+u*.9:(f-.5)*1.9+u-.4,
     v=guard?sin(h)*r*1.15:h*r*1.8,k=guard?cos(h)*r*1.15:h*r*.95;
    const point=[X+cs*v,Y+k,Z-sn*v];
    if(prev)line(glint,j<4?cue.color:'#fffbdd',...prev,...point,2.15*(1-u));
    prev=point;
   }
  }else if(contact==='pin'||contact==='pierce'){
   line(glint,cue.color,X+sn*r*u,Y,Z+cs*r*u,X-sn*r*(2-2*u),Y,Z-cs*r*(2-2*u),1.85*(1-u));
  }else{
   const ice=contact==='freeze',burn=contact==='burn';
   for(let i=0;i<(budget?4:9);i++){
    const h=2.4*i,l=r*(.42+(burn?.5:2)*u);
    dab(ice?glint:stone,ice?'#a5f5ff':burn?(i%2?'#ff8225':'#ffcf61'):'#b9966c',
     e.x+sin(h)*l,e.y+6+(burn?(i%3+1)*22*u:sin(u*PI)*(12+i*3)),e.z+cos(h)*l,3*(1-u),(ice?12:burn?8:4)*(1-u),3*(1-u),ice?sin(h)*u:u*4,h);
   }
  }
 }
 const ev=g._assist;
 if(ev&&!still&&t-ev.at>.31&&t<ev.end){
  const u=clamp((t-ev.at-.31)/.56),v=1-u;
  dab(stone,'#8c817a',ev.from.x*v+ev.x*u,((ev.from.y||0)+43)*v+ev.y*u+sin(PI*u)*45,ev.from.z*v+ev.z*u,4,3,4,u*4,u*7);
 }
 for(const m of g._marks||[]){
  const {x,y,z,dx,dy,dz}=m,age=t-m.at;
  if(age<0||age>7||Math.hypot(p.x-x,p.z-z)>630)continue;
  const u=Math.min(1,7-age);
  if(m.arrow){
   const l=31*u;
   line(wood,'#b99a69',x,y,z,x-dx*l,y-dy*l,z-dz*l,1);
   line(wood,'#dae4c9',x-dx*l*.77,y-dy*l*.77,z-dz*l*.77,x-dx*l,y-dy*l,z-dz*l,2.45,1.15);
  }else{
   dab(round,'#332429',x,y+.67,z,22*u,.43,16*u);
   if(age<1.4&&!still)for(let j=0;j<6;j++)dab(glint,j%2?'#ffa533':'#ff6935',x+sin(j)*15,y+1.25,z+cos(j)*11,1,1,2,0,-j);
  }
 }
 for(const q of g._brittle||[]){
  const {x,y,z,kind:k}=q;
  if(Math.hypot(x-p.x,z-p.z)>610)continue;
  const c=['#985d31','#cc8458','#9a9388','#acddec','#ac5a32','#8c7150'][k];
  if(q.broken){
   const age=t-q.at,plank=q.shape==='barrel'||q.shape==='stall'||q.shape==='crate';
   if(age>12)continue;
   const fade=Math.min(1,12-age);
   for(let j=0;j<(q.shape==='stall'?11:6);j++){
    const u=still?1:clamp(age*(1.28+j*.06)),a=2.4*j,v=1-(1-u)*(1-u);
    const h=2+(1-u)*(q.shape==='stall'?58:13)+4*u*(1-u)*(13+j*3);
    dab(plank?wood:stone,j%2?c:plank?'#734327':c,x+sin(a)*v*(19+j*4),y+h,z+cos(a)*v*(19+j*4),3*fade,1.8*fade,(plank?14:7)*fade,u*PI*(j%3+1),a,PI*u);
   }
   if(q.gold&&age<.8&&!still)for(let i=0;i<4;i++)dab(glint,'#ffd558',x+sin(i*4)*11,y+27+sin(age*3.9)*(25+i*8),z+cos(i*4)*11,3.5,1.1,3.5,age*12+i);
  }else if(q.shape==='stall'){
   for(const h of [-37,37]){
    dab(wood,'#734128',x+h,y+41,z-10,3,41,3);
    dab(wood,'#734128',x+h,y+15,z+12,3,15,3);
   }
   for(let j=-4;j<=4;j++){
    const hue=j%2?'#bd5537':'#ffe2a4';
    dab(wood,hue,x+j*9,y+79,z,4.55,1.5,23,0,0,.16);
    dab(wood,hue,x+j*9,y+71,z+22,4.55,5,1);
    dab(round,j%2?'#ffad34':'#ab3024',x+j*8,y+37,z+sin(j)*7,5,5,5);
   }
   dab(wood,'#a97543',x,y+30,z,43,2,18);
  }else if(q.shape==='barrel'){
   for(let i=0;i<10;i++){
    const a=i*.628319;
    dab(wood,i%2?'#a06436':'#98542c',x+sin(a)*13,y+17,z+cos(a)*13,4.45,16,2,0,a);
    for(const h of [6,28])dab(wood,'#424351',x+sin(a)*14,y+h,z+cos(a)*14,4.94,2,1.7,0,a);
   }
   dab(round,'#694129',x,y+31,z,12.6,1,12.6);
   for(const h of [-4,0,4])dab(wood,'#a5663c',x,y+32,z+h,11,1,1.7);
  }else if(q.shape==='pot'){
   dab(pottery,'#ae4c27',x,y,z,1,1,1);
   dab(round,'#edb762',x,y+21,z,17,.88,17);
   dab(round,'#36576f',x,y+17,z,17.25,2.1,17.25);
   dab(round,'#edb762',x,y+13,z,16.9,.8,16.9);
   dab(round,'#341923',x,y+31,z,7,.5,7);
  }else if(k===3||k===2&&!q.shape){
   for(let j=-1;j<=1;j++){
    dab(stone,c,x+j*9,y+12,z,8,j?13:24,8,-j*.41);
    if(k===3)dab(glint,'#dbf4ff',x+j*10,y+20,z+4,2,7,2,-j*.4);
   }
  }else if(!q.shape&&(k===1||k===4)){
   dab(stone,c,x,y+15,z,16,22,16);dab(wood,'#683a2f',x,y+31,z,8,3,8);
   dab(wood,'#b58b62',x,y+19,z,12,2,12);
  }else{
   dab(wood,c,x,y+15,z,15,15,14);
   for(const s of [-1,1]){
    dab(wood,'#714126',x,y+15+s*11,z,16,2,15);
    dab(wood,'#c9965a',x,y+15,z+15*s,2,16,1.6,.86);
   }
  }
 }
 if(still||budget)return;
 const f=g._flare;
 if(f&&t<f.until){
  const u=clamp((t-f.at)/.42),r=sin(Math.PI*u);
  for(let i=0;i<16;i++){
   const a=i*2.4,u2=(u+i%4*.09),d=12+u2*52;
   const X=f.x+sin(a)*d,Z=f.z+cos(a)*d;
   if(f.kind==='magic')line(glint,i%2?f.color:'#fffce7',X,f.y-23,Z,X,f.y+65*r,Z,2*r);
   else if(f.kind==='ranged')line(glint,f.color,X,f.y+i*2-21,Z,X+sin(a)*29*r,f.y+i*2-21,Z+cos(a)*29*r,1.65*r);
   else dab(glint,i%2?f.color:'#fff7d2',X,f.y+cos(a)*r*51,Z,2,11*r,3,a+u*3);
  }
 }
 const weapon=p.weapon;
 if(!weapon||window.BFHubDialogue?.active||p.dead||p.downed)return;
 const rich=weapon.lineage||['legendary','mythic'].includes(weapon.rarity);
 const tint=({ice:'#a2eaff',fire:'#ff8038',lightning:'#a7baff',holy:'#ffe58e',poison:'#a9f6a1',shadow:'#c698ff'})[weapon.el];
 const color=tint||(rich?'#ffdb81':null);
 if(!color)return;
 const rig=window.HERO3D?._wrap;
 if(!rig||!rig.visible)return;
 const hand=handByRig.get(rig)||rig.getObjectByName('WeaponR')||rig.getObjectByName('FistR');
 if(hand){
  if(!handByRig.has(rig))handByRig.set(rig,hand);
  const origin=hand.getWorldPosition(jointPos);
  if(Math.hypot(origin.x-p.x,origin.z-p.z)>96)return;
  const x=origin.x,y=origin.y,z=origin.z;
  if(rich&&weapon.deeds>=15){
   const grade=weapon.deeds>=50?2:1,c=window.BFArts?.relics[window.BFArts.kind(weapon)]?.[2]||color;
   for(let k=0;k<grade*4;k++){const a=k*1.57+t*1.6;dab(glint,c,x+cos(a)*(9+k),y+sin(a)*8+k,z+sin(a)*(8+k),1.35,3.7,1.35,a)}
   dab(haze,c,x,y,z,grade*9,grade*11,grade*9);
  }
  for(let j=0;j<(rich?9:4);j++){
   const u=(t*1.56+j*.217)%1,a=j*13+t;
   dab(glint,color,x+cos(a)*6,y+u*22,z+sin(a)*6,1-u,(1-u)*3.5,1-u,a);
  }
  if(rich)dab(haze,color,x,y+4,z,9,10,9);
 }
}

function traces(g,zone){
 if(g.hub&&g.riftHall||g.trial||g.side||g.arena||g.bonusActive||g.escape)return;
 const p=g.p,wet=g.hydraArena||g.voyage||g.shore,snow=zone==='frost',field=zone==='outskirts';
 const a=p.yaw||0,x=p.x,z=p.z,y=(p.y||0)+.8;
 // Contact and cast shadows use the same ground height as each actor, including terraces.
 const shadow=(q,r)=>{
  const Y=(q.y||0)+.82;
  dab(haze,'#21182a',q.x,Y,q.z,r,.55,r*.7);
  dab(haze,'#272333',q.x-r*.53,Y+.04,q.z-r*.66,r*.86,.47,r*1.72,0,.57);
 };
 if(p.onGround&&!p.dragonRide)shadow(p,13);
 let count=0;
 for(const e of g.enemies||[]){
  if(e.dead||!e.active||e.kind==='fly'||e.hydraChain||(e.x-x)**2+(e.z-z)**2>(e.boss?2500000:722500))continue;
  if(e.boss||e.frostOfficer)battleground(g,e);
  if(e._gilded){
   const H=(e.y||0)+(e.h||40);
   for(let s=-1;s<=1;s++)dab(glint,s?'#faac32':'#fff8bc',e.x+cos(e.yaw||0)*s*8,H+3-abs(s)*2,e.z-sin(e.yaw||0)*s*8,3,7,3,-s*.36,e.yaw||0);
  }
  if(count++<13&&!(e.dropT>0))shadow(e,max(9,(e.r||16)*.95));
 }
 if(g.marksmanArena)for(const q of g.marksmanArena.cover)if(q.hits){
  for(let i=0;i<7;i++)dab(stone,'#a07852',q.x+sin(i*18)*q.w*.65,(q.y0||0)+4,q.z+cos(i*12)*q.d*.69,6+i,5,7,i);
 }
 if(budget||still||!Number.isFinite(time))return;
 if(!g._tracks||g._tracks.p!==p||g._tracks.area!==g.area)g._tracks={p,area:g.area,x,z,t:time,foot:1,list:[]};
 const tr=g._tracks;
 if(p.onGround&&!p.dragonRide&&hypot2(x-tr.x,z-tr.z)>24&&time-tr.t>.09){
  tr.foot*=-1;tr.t=time;tr.x=x;tr.z=z;
  const heading=Math.hypot(p.vx||0,p.vz||0)>4?Math.atan2(p.vx,p.vz):a;
  if(window.__BF3.meta.particles!==false)tr.list.push({x:x+cos(heading)*5*tr.foot,y,z:z-sin(heading)*5*tr.foot,a:heading,t:time,side:tr.foot});
  if(tr.list.length>16)tr.list.shift();
 }
 for(const q of tr.list){
  const d=time-q.t;
  if(d<0||d>3.8)continue;
  if(snow&&!window.BFFieldLife?.get(g)){
   const u=clamp(4-d);
   dab(wood,'#8caabb',q.x,q.y,q.z,2.8*u,.36,5.5*u,0,q.a);
   dab(haze,'#d4f3ff',q.x-2,q.y+.25,q.z,5*u,.58,7*u,0,q.a);
  }
  // Brief heel and toe contacts. Kick material backwards, close to the surface.
  if(d<.4){
   const u=d/.4,fade=(1-u)*(1-u),sx=sin(q.a),sz=cos(q.a);
   dab(haze,wet?'#a7dbea':snow?'#7999ac':'#392e31',q.x,q.y+1.8,q.z,2.7*(1-u),.27,4.8*(1-u),0,q.a);
   if(wet){
    for(const sign of [-1,1])dab(haze,'#d5faff',q.x+sign*sz*u*12,q.y+2,q.z-sign*sx*u*12,1.4*fade,.35,3+u*5,0,q.a+sign*.37);
   }else for(let j=0;j<2;j++){
    const kick=u*(6+6*j),side=q.side*(1+j*3)*u;
    dab(haze,snow?'#deefff':field?'#d1bd81':'#bea693',q.x-sx*kick+sz*side,q.y+1.7+3*Math.sin(u*PI),q.z-sz*kick-sx*side,2.5*fade,1.3*fade,4.4*fade,0,q.a)
   }
  }
 }
 if(wet){
  const h=g.hydraArena,level=h?34+sin(time*.84)*17+(h.broken?.length||0)*7:1;
  for(let j=0;j<42;j++){
   const u=time*.85+j,r=h?420:250;
   dab(haze,j%2?'#d6f5ff':'#57949c',x+sin(j*12)*r+sin(u)*8,level+cos(u*.52),z+cos(j*19)*r,8+j%11,.62,2+sin(u));
  }
  if(h)for(const anchor of window.BFHydra.heads){
   for(let j=0;j<7;j++)dab(haze,'#529699',anchor.x+sin(time+j)*11,level+1,anchor.z+25+j*17,44-j*4,.8,7+cos(j+time));
  }
 }
 if((field||g.hub)&&!g.bruteArena&&!g.sparringRoom){
  const strength=sin(time*.098)*.45+.54;
  for(let i=0;i<3;i++){
   const X=245+i*57,Z=62-i*37;
   line(haze,'#fff5bb',X+74,356,Z-48,X-88,6,Z,5+10*strength,10);
   for(let j=0;j<7;j++){
    const u=(time*.091+j/7)%1;
    dab(glint,'#fff0ac',X-86+u*160+sin(i*81+j+time)*14,u*336,Z+cos(i+u*6)*18,.74,.96,.74);
   }
  }
 }
}
const hypot2=Math.hypot;

// One reusable strip follows the shore breaker. Roll the lip over the face,
 // taper the ends and keep the foam attached to the same moving edge.
let breaker;
function surf(scene,g){
 const s=g?._siege,f=s?.wave;
 if(breaker)breaker.visible=false;
 if(!f||f.t>=f.life||s.run!==g.expedition||g.voyage||s.run.active)return;
 const cols=72,rows=11,n=cols*rows;
 if(!breaker){
  const geo=new T.BufferGeometry(),index=[],position=new T.BufferAttribute(new Float32Array(n*3),3),colors=new T.BufferAttribute(new Float32Array(n*3),3);
  const palette=['#207080','#236982','#1b6b87','#278e9e','#34aabe','#59cddb','#c6fffb','#e2ffff','#95eceb','#42bcc9','#237a93'];
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const v=i*rows+j;
   color.set(palette[j]).multiplyScalar(.91+.12*sin(i*.5+j*.9));
   colors.setXYZ(v,color.r,color.g,color.b);
   if(i&&j)index.push(v-rows-1,v-1,v,v-rows-1,v,v-rows);
  }
  geo.setIndex(index);geo.setAttribute('position',position.setUsage(T.DynamicDrawUsage));geo.setAttribute('color',colors);
  breaker=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
  breaker.name='Storm Coast • curling breaker';breaker.frustumCulled=false;
 }
 if(breaker.parent!==scene)scene.add(breaker);
 breaker.visible=true;breaker.position.set(f.x,f.y,f.z);
 const pos=breaker.geometry.attributes.position;
 for(let i=0;i<cols;i++){
  const u=i/(cols-1)*2-1,k=clamp((1-abs(u))*5.8)*min(1,f.t*2,(f.life-f.t)*3);
  const a=u*9+time*3.1,b=u*19-time*2.6;
  const h=(71+sin(a)*10+cos(b)*7)*k,z=cos(a)*7+sin(b)*3;
  const lip=8*sin(b)+4*cos(a*2);
  const profile=[[-141,0],[-95,.21],[-60,.51],[-35,.72],[-8,.9],[7,.98],[21,1],[33+lip,.91],[39+lip,.72],[36+lip,.56],[24+lip*.5,.01]];
  for(let j=0;j<rows;j++){
   const q=profile[j];pos.setXYZ(i*rows+j,u*238,1.4+h*q[1],q[0]+z);
  }
  if(i%2===0&&k>.3){
   const v=(time*1.56+i*.439)%1;
   dab(glint,i%4?'#c7fffe':'#8fd8eb',f.x+u*238,f.y+(1-v*v)*h+9+sin(i)*4,f.z+34+lip+z+v*25,2+v,4,3);
   dab(haze,'#d0f5f8',f.x+u*238,f.y+5,f.z+48+z+lip,21,7+5*sin(b),15);
  }
 }
 pos.needsUpdate=true;
}

function siegeArt(g){
 const flag=g.hubArt?.city?.muster;if(!flag||g._visit)return;
 const w=g._bellWar,now=still?0:g.time;
 function banner(x,y,z,victory){
  const hue=victory?'#107264':'#ae2f29';
  dab(wood,'#71482f',x,y+60,z,2.7,60,2.7);
  dab(glint,'#ffc060',x,y+123,z,4,8,4);
  for(let i=0;i<9;i++){
   const u=i*5,s=sin(now*3-i*.5),v=y+94-3*Math.sin(i*.39);
   dab(wood,i===0||i===8?'#f3c26a':hue,x+u,v,z+s*3,2.65,18,1.6);
   if(i>1&&i<7)dab(wood,'#fff4ad',x+u,v,z+s*3,2.66,10-Math.abs(4-i)*3.9,2);
  }
 }
 if(Math.hypot(g.p.x-flag.x,g.p.z-flag.z)<1040)banner(flag.x,0,flag.z,flag.won&&!w);
 if(!w)return;
 for(const [x,z]of [[1690,72],[1870,-366],[1160,-199],[906,6],[-187,-495],[410,182]]){
  if(Math.hypot(g.p.x-x,g.p.z-z)>950)continue;
  for(let i=0;i<(budget?4:8);i++){
   const u=(now*.5+i*.35)%1;
   dab(haze,'#534444',x+u*52,46+u*235,z+i*3,18+u*20,29,27,i);
   dab(glint,i%2?'#ffb538':'#fd782a',x+sin(i*3)*16,18+u*20,z+cos(i)*17,9,14+13*u,10,u*.4);
  }
 }
 if(w.volley&&w.t-w.volley.t<.25){
  const {x,z}=w.volley;line(glint,'#bde6ff',x,26,z,x+155,271,z+45,1.4);
 }
 if(w.phase===1)for(let i=0;i<3;i++)dab(glint,'#7bd7e2',w.x+37*i,81,-97+(i-1)*32,4,7,4,.24,now,.2);
 const e=w.marshal;
 if(!e||e.dead)return;
 const a=e.yaw||0,s=sin(a),c=cos(a);
 for(const sign of [-1,1]){
  const x=e.x-s*18+c*20*sign,z=e.z-c*18-s*20*sign;
  line(wood,'#aa7442',x,48,z,x+c*14*sign,136,z-s*14*sign,2.4);
  for(let i=0;i<6;i++)dab(wood,i===0?'#ffbc49':'#af2824',x+c*sign*(11+i*2)-s*i*5,117-i*2,z-s*sign*(11+i*2)-c*i*5,4,14-i,4,0,a);
 }
 if(w.wind>0)for(let i=-2;i<=2;i++){
  const a=w.dir+i*.24,r=53-w.wind*23;
  dab(glint,'#ffac48',e.x+sin(a)*r,46+w.wind*34,e.z+cos(a)*r,6,9,6);
 }
}
export function syncLife(scene){
 if(breaker)breaker.visible=false;
 const b=window.__BF3,g=b?.G,api=window.BFAerth;
 if(!api||!g?.p){const grade=document.getElementById('legacyLight');if(grade)grade.style.opacity=0;if(veil)veil.visible=false;if(group)group.visible=false;if(castLamp)castLamp.intensity=groundLamp.intensity=0;return}
 prepare(scene);group.visible=true;weatherPass(scene,g);
 still=document.body.classList.contains('ae-still');budget=b.meta?.quality==='low'||b.meta?.particles===false;
 const now=performance.now()*.001;time=still?0:g.time||0;
 siegeArt(g);lamps(scene,g);actors(g,api);paintJourney(scene,g,time);surf(scene,g);
 if(!still&&!budget)for(let i=api.events.length-1;i>=max(0,api.events.length-16);i--){const f=api.events[i];if(f.g===g)impact(f,now-f.at)}
 if(g._wild&&g._wild.scene===g.enemies&&!g.hub)seasons(g,g._wild);bladeScene(g);homeEffects(g,time);teamwork(g,time);signatureArt(g);traces(g,api.zone);welcomeEffects(g,{glint,stone,dab,line},still,budget);aftermath(g,api);window.BFSiegeArt?.draw(g,{dab,line,stone,wood,haze,glint,round},still,budget);window.BFFieldLife?.draw(g,{dab,line,stone,wood,haze,glint,water},still,budget);arena(g);drops(g,time);life(g,api.zone);
 for(const m of group.children){m.visible=!!m.count;if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
}
