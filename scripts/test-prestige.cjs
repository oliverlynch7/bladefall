const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const P=require('../public/3d/prestige.js'),T=require('../public/3d/class-training.js'),H=require('../public/3d/healer.js');
const html=fs.readFileSync('public/3d/index.html','utf8');
const ctx={BFHealer:H,classIcon:id=>id};
vm.createContext(ctx);
vm.runInContext(html.slice(html.indexOf('const CLASS2='),html.indexOf('const PASSIVE_ART='))+'\nthis.classes=CLASS2;',ctx);
assert.deepEqual(Object.keys(P.book).sort(),Object.keys(ctx.classes).sort());
const unique=new Set();
let tests=0;
for(const [id,def] of Object.entries(ctx.classes)){
 const cs={rank:10,xp:33,ch:{2:'old'},training:1};
 for(const i of [3,1,0,2]){
  const mask=P.marks(cs),before=JSON.stringify(cs);
  assert(!P.reset(cs,id,4,mask));assert(!P.reset(cs,id,i,mask+1));
  assert.equal(JSON.stringify(cs),before);
  assert(P.reset(cs,id,i,mask));assert(!P.reset(cs,id,i,mask));
  assert.equal(P.earned(cs),10);assert.equal(cs.rank,1);assert.equal(cs.xp,0);assert.deepEqual(cs.ch,{});
  assert(!P.active(cs,i));assert(!P.reset(cs,id,(i+1)%4,P.marks(cs)));
  const rank=P.rank(i);
  const {name,detail}=P.describe(id,i);assert(name&&detail.length>10);unique.add(name);
  for(let r=2;r<=10;r++){
   cs.xp+=T.award(cs,1,T.need(cs.rank));assert.equal(cs.xp,T.need(cs.rank));
   cs.rank++;cs.xp=0;
   assert.equal(P.active(cs,i),r>=rank);
  }
  assert(!P.reset(cs,id,i,P.marks(cs)),'duplicate');
  const persisted=JSON.parse(JSON.stringify(cs));
  for(let j=0;j<4;j++)assert.equal(P.active(persisted,j),P.has(cs,j));
  for(const side of ['a','b']){
   cs.ch[rank]=def['r'+rank][side].id;
   const p={x:0,z:0,onGround:false,hp:30,dodgeCdT:6,skillCd:[10,10,10,10]};
   const g={time:42,p,pet:{hp:30,maxHp:100}};
   const effect=P.book[id][i][1];
   const cast=P.prepare(g,id,cs,i,100,()=>({x:0,z:effect.far?350:60}),0);
   assert(cast);assert.equal(cast.name,name);
   const miss=P.prepare(g,id,cs,i,100,()=>({x:60,z:0}),0);
   assert.equal(miss.power,1);assert.equal(cast.power,1+(effect.aim||effect.far||0)*.01);
   assert.equal(P.prepare(g,id,{rank:10,prestige:15^(1<<i)},i,100,()=>null,0),null);
   let mana=0;const cd=P.finish(g,cast,10,n=>mana+=n);
   assert.equal(mana,effect.mana||0);assert.equal(p.hp,30+(effect.heal||0));assert.equal(g.pet.hp,30+(effect.pack||0));
   assert.equal(p.shieldHp||0,effect.ward||0);assert.equal(p.dodgeCdT,6-(effect.dodge||0));
   assert.equal(cd,10*((1-(effect.cd||0)/100)*(1-(effect.air||effect.low||0)*.01)));
   for(let j=0;j<4;j++)assert.equal(p.skillCd[j],j===i?10:10-(effect.others||(effect.trim?.[0]===j?effect.trim[1]:0)));
   for(const [stat,v] of Object.entries(effect))if(['haste','speed','power'].includes(stat)){
    assert.equal(P.factor(p,g,id,stat),1+v[0]*.01);assert.equal(P.factor(p,g,'other',stat),1);
    assert.equal(P.factor(p,{...g},id,stat),1);g.time+=v[1];assert.equal(P.factor(p,g,id,stat),1);g.time=42;
   }
   tests++;
  }
 }
 assert.equal(P.marks(cs),15);
 for(let i=0;i<4;i++)assert(!P.reset(cs,id,i,15));
}
assert.equal(unique.size,72);assert.equal(tests,144);
assert(!P.has({prestige:-1},1));
for(const spell of ['hl_mend','hl_echo']){
 const make=()=>({time:1,p:{x:0,z:0,y:0,hp:20,maxHp:100,yaw:0}});
 const g=make(),self=g.p;
 const kit={id:'solo',healer:true,rank:10,peers:()=>[],cap:a=>a.maxHp,aftercare:true,has:()=>false,
  note(){},block(){},fire(){},mana(){},send(){},pulse(){},signal(){},spark(){}};
 H.cast(g,kit,spell);assert.equal(H.absorb(g,kit,self,22,{}),16);assert.equal(H.absorb(g,kit,self,22,{}),22);
 self.hp=32;H.cast(g,kit,spell);g.time=4.01;assert.equal(H.absorb(g,kit,self,22,{}),22);
 self.hp=100;assert.equal(H.cast(g,kit,spell),'refund');
 const spellMsg={key:'pal-1',kind:'cast',spell,aftercare:true,to:'solo'};
 for(const aftercare of [false,true]){
  const scene=make(),peer={id:'pal',x:0,z:80,hp:50,cid:'healer',rank:3,aftercare};
  H.receive(scene,{...kit,peers:()=>[peer]},'pal',spellMsg);
  assert.equal(H.absorb(scene,kit,scene.p,11,{}),aftercare?5:11);
 }
}
// Exercise the game's relay and the actual damage gate. A plain call to
// H.absorb alone misses both ways a valid Mend could lose its protection.
const receive=html.slice(html.indexOf('function receiveAid('),html.indexOf('for(const spell of BFHealer.spells)SKILL_FX'));
const hit=html.slice(html.indexOf('dmg=Math.max(1,Math.round(dmg*(1-defenseR(p))))',html.indexOf('function hurtPlayer(')),html.indexOf("if(meta.classId==='healer'||MP.active)BFHealer.harm",html.indexOf('function hurtPlayer(')));
assert(hit.includes('BFHealer.absorb')&&receive.includes('BFHealer.receive'));
for(const spell of ['hl_mend','hl_echo'])for(const enabled of [false,true]){
 const target={hp:30,maxHp:100,x:0,z:0},G={p:target,time:2};
 const peer={id:'pal',cid:'healer',rank:2,aftercare:enabled,x:0,z:30,hp:50};
 const MP={active:true,isHost:true,worldStateScene:()=>42,peers:{pal:peer}};
 const healerKit=()=>({id:'me',cap:a=>a.maxHp,peers:()=>[peer],pulse(){},block(){}});
 let sent;
 const room=vm.createContext({G,MP,BFHealer:H,healerKit,relayAid:d=>{sent=d},defenseR:()=>0,hudUpdate(){}});
 vm.runInContext(receive+'\nfunction applyHit(dmg,by){const p=G.p;'+hit+';return dmg}',room);
 const msg={scene:42,by:'pal',to:'friend',kind:'cast',key:'pal-1',spell,aftercare:true};
 room.receiveAid(msg,{_pid:'pal'});
 assert.equal(sent.aftercare,enabled);
 room.receiveAid({...sent,to:'me'},{_pid:'pal'});
 assert(target.hp>30);
 assert.equal(G.care.wards.size,0);
 assert.equal(room.applyHit(15,{}),enabled?9:15);
 assert.equal(room.applyHit(15,{}),15);
}
console.log(tests,'branch checks, 72 permanent upgrades, four reset cycles on every class, Mend and remote aftercare passed');

const reward=html.slice(html.indexOf('function showClearReward('),html.indexOf('function showGameUI('));
const replay={G:{zone:6,p:{level:14}},SFX:{win(){}},showGameUI(){},zoneOf:()=>({name:'Duskmoor'}),fieldOffer:()=>'',bindFieldOffer(){},
 showOverlayHTML:s=>replay.last=s,bindLegends:f=>replay.again=f,document:{getElementById:()=>({})},openHub(){},wsResume(){}};
vm.createContext(replay);vm.runInContext(reward,replay);
for(const seals of [0,2]){
 replay.showClearReward({name:'Sunspire',id:'palace',boss:{name:'Colossus'}},710,null,seals);
 assert.match(replay.last,/hubBtn/);assert.equal(replay.last.includes('+2 Supply Crates'),!!seals);
 replay.again();assert.equal(replay.last.includes('+2 Supply Crates'),!!seals);
}
console.log('Replay, first clear and reward detail redraw passed');
