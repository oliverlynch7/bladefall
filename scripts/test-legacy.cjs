'use strict';
const assert=require('node:assert/strict'),A=require('../public/3d/mastery.js'),D=require('../public/3d/deeds.js');
for(const fps of [24,30,60,120]){
 for(const [id,q] of Object.entries(D.quests)){
 const m={classId:id,fieldBook:D.read({paths:{[id]:{first:q[4],second:2}}})},p={x:0,y:0,z:0,hp:54,maxHp:100,onGround:true,weapon:{art:id==='ranger'?'bow':'staff',el:'fire'},skillCd:[3]},g={time:1,p,enemies:[],area:0,zone:0},e={x:20,y:0,z:0,h:40,hp:80,maxHp:100};
 const kit={heal(){},mana(){},cap:100,text(){},raise(){},splash(){},safe:()=>true};
 const signal=(type,q)=>A.signal(g,m,type,q,kit);
 const hit=(spell=false,o=e)=>{g.time+=Math.round(.35*fps)/fps;g._desig=spell;A.land(g,m,o,A.decide(g,m,o,'fire',{precision:id==='ranger'}),kit)};
 switch(id){
 case 'mage':case 'stormcaller':hit();hit(true);break;
 case 'reaper':case 'necromancer':signal('kill',e);hit(true);break;
 case 'ranger':hit();break;
 case 'warrior':signal('evade');hit();break;
 case 'ninja':hit();hit(false,{...e});break;
 case 'berserker':case 'monk':hit();hit();hit();break;
 case 'paladin':case 'warlock':signal('cast',0);hit();break;
 case 'bladedancer':hit();signal('dodge');hit();break;
 case 'pirate':hit(false,{...e,x:230});hit();break;
 case 'beastmaster':signal('pet');hit();break;
 case 'skylancer':p.onGround=false;p.vy=-50;hit();break;
 case 'pyromancer':hit();hit();hit();hit(true);break;
 case 'chronomancer':signal('dodge');hit();signal('cast',0);p.hp=26;p.x=104;signal('dodge');assert.equal(p.x,0);assert(p.hp>26&&p.skillCd[0]<3);break;
 }
 const s=m.fieldBook.paths[id];assert.equal(s.second,3,id+' at '+fps);
 D.earn(g,m,'clear');assert(D.read(JSON.parse(JSON.stringify(m.fieldBook))).paths[id].cleared);
 assert(!A.decide(g,m,{...e,dummy:true}));g._artChild=true;assert(!A.decide(g,m,e));
 }
}
assert(!A.precision(.52)&&A.precision(.88)&&!A.precision(1));
console.log('17 mastery paths at four update rates, save round trips, perfect draw, bounded rewind and child damage guards passed.');
const T=require('../public/3d/teamwork.js'),W=require('../public/3d/excursions.js');
function encounter(cid='mage',second='ranger',boss=false){
 const ally={x:-70,z:0,y:0,cid:second,id:'g',zone:0,area:0,hp:50,last:0};
 const party={host_:()=>true,guest:()=>false,pvp:false,myId:'h',peers:{g:ally}};
 const e={boss,mid:1,active:true,x:0,y:0,z:0,h:40,hp:50};
 const g={zone:0,area:0,time:10,enemies:[e],p:{x:70,y:0,z:0,hp:55}};
 const host=()=>T.route(g,e,g.p,party,'h',cid,true);
 const guest=()=>T.route(g,e,ally,party,'g',second,false);
 return {party,ally,g,e,host,guest};
}
for(const [a,b,k]of [['paladin','mage','light'],['mage','reaper','tempest'],['ninja','ranger','veil'],['ranger','monk','light'],['pirate','warrior','pin'],['warrior','berserker','edge']]){
 const {party,ally,g,e,host,guest}=encounter(a,b);
 host();assert(!guest().k,'a rejected hit cannot prime a link');
 T.commit(g,e,host());g.time+=.4;assert(!host().k);
 const r=guest();assert.equal(r.k,k);assert(r.scale>1);
 T.commit(g,e,r);const msg=JSON.parse(JSON.stringify(T.snapshot(g)));
 T.commit(g,e,host());assert(!guest().k,'cooldown');
 let heals=0,mana=0,credits=0;
 const api={heal:()=>heals++,mana:()=>mana++,progress:()=>credits++,feedback(){}};
 const client={p:ally,time:1,area:0,zone:0};
 for(let i=0;i<3;i++)T.receive(client,msg,{myId:'g',guest:()=>true},api);
 assert.equal(credits,1);assert.equal(heals,Number(k==='light'));assert.equal(mana,Number(k==='edge'));
 assert.equal(client._duet.k,k);
}
{
 const {party,ally,g,e,host,guest}=encounter('mage','ranger',true);
 T.commit(g,e,host());assert.equal(guest().k,'breach');
 ally.x=90;assert(!guest().k);
 ally.x=-80;ally.area=1;assert(!guest());ally.area=0;
 ally.id='x';assert(!guest());ally.id='g';ally.downed=true;assert(!guest());ally.downed=false;
 g.time+=2.26;assert(!guest().k);
 party.pvp=true;assert(!host());
}
{
 global.window={};require('../public/design/campaign-geography/excursions.js');global.BFExcursions=window.BFExcursions;
 const player=(x,z,y)=>({x,z,y,onGround:true,hp:50});
 const m={fieldBook:{secrets:[]}},api={clear:()=>true,say(){},reward(){this.count=(this.count||0)+1}};
 const start=zone=>{const g={zone,area:0,time:1,p:player(0,0,0),enemies:[]};W.tick(g,m,api);return g};
 const g=start(0),fox=g._wild.animal;
 Object.assign(g.p,fox,{atkTimer:.5});g.time+=.2;W.tick(g,m,api);g.p.atkTimer=0;
 assert(!W.interaction(g,m,api));g.time+=2;W.tick(g,m,api);
 for(let i=0;i<3;i++){
  Object.assign(g.p,fox);const it=W.interaction(g,m,api);assert(it);it.act();assert(!W.interaction(g,m,api));
  for(let j=0;j<17;j++){g.time+=.11;W.tick(g,m,api)}
 }
 assert.equal(api.count,1);
 const h=start(3),q=h._wild.place;
 h.p=player(q.x-111,q.z,q.y);api.party=true;api.peers=[{...player(q.x+111,q.z,q.y),zone:3,area:1,last:.2}];
 h.time+=.2;W.tick(h,m,api);assert(!h._wild.done);
 api.peers[0].area=0;h.time+=.2;W.tick(h,m,api);assert(h._wild.done);
 h.time+=.2;W.tick(h,m,api);assert.equal(api.count,2);
 const visitor={p:player(0,0,0),time:1,_wild:{place:q,flags:[]}};
 T.receive(visitor,T.snapshot(h),{guest:()=>true},{});assert(visitor._wild.done&&visitor._wild.flags.every(v=>v>1));
 assert.deepEqual(D.read({secrets:[-1,0,3,3,9]}).secrets,[0,3]);
}
console.log('Team strikes, cooldowns, pincer hits, replay protection, hidden fox, plate sync and field discoveries passed.');

for(const family of Object.keys(A.relics)){
 const w={relic:family,art:family,rarity:'rare',lineage:1,el:'ice'};
 const p={x:0,y:0,z:0,hp:80,maxHp:100,weapon:w,gear:{}};
 const m={classId:'warrior',fieldBook:D.read()},g={time:1,p,enemies:[],area:0,zone:0};
 const e={x:family==='shot'?255:60,y:0,z:0,h:40,hp:99};
 let bursts=0;
 const kit={text(){},mana(){},splash(){bursts++},cap:100};
 for(let i=1;i<=51;i++){
  g.time+=.6;g._desig=i%2===0;
  if(family==='blade')A.signal(g,m,'dodge',null,kit);
  const r=A.decide(g,m,e,'ice',{precision:family==='bow'});
  if(family==='hammer'&&i<=6)assert.equal(r.power,i===6);
  A.land(g,m,e,r,kit);
  assert.equal(w.deeds,Math.min(i,50));
  if(i===15)assert.match(A.stage(w),/Kindled/);
 }
 assert(bursts>0,family);assert.match(A.detail(JSON.parse(JSON.stringify(w)),p),/Awakened/);
}
{
 const p={x:0,y:0,z:0,hp:100,weapon:{art:'bow'},gear:{}};
 const g={time:1,p,enemies:[],zone:0,area:0},e={x:110,y:0,z:0,hp:30},m={autoAttack:true,classId:'ranger',fieldBook:D.read()};
 const kit={cap:100,text(){}};
 for(let i=0;i<3;i++){
  p.gear[i]={type:'warding',defense:2};g.time+=2;A.signal(g,m,'dodge',null,kit);
  const r=A.decide(g,m,e);assert(r.trigger);A.land(g,m,e,r,kit);
  assert.equal(p.shieldHp||0,i===2?5:0);
 }
}
console.log('Five weapon families, both growth thresholds, automatic attacks and three-piece warding passed.');
