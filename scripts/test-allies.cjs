'use strict';
const assert=require('node:assert/strict'),A=require('../public/3d/allies.js'),H=require('../public/3d/healer.js');
const dt=1/60;
function setup(id='bren'){
 const m={allyBook:A.read({met:A.ids,joined:A.ids,selected:id})};
 const p={x:0,z:0,y:0,yaw:0,hp:100,maxHp:100,onGround:true,level:1};
 const g={zone:2,area:0,p,enemies:[],time:0,pet:{id:'cat',hp:20}};
 const api={party:false,ok:true,clear:()=>true,risk:()=>false,ward:(_,n)=>n,save(){},say(){},wound(){},floor:()=>0,cap:p=>p.maxHp,mend:(p,n)=>p.hp+=n,
  hit:(e,n)=>{e.hp-=n},armored:()=>true,flash(){}};
 A.start(g,m,false);
 function tick(t=1){for(let j=0;j<t;j++){g.time+=dt;A.step(g,m,dt,api)}}
 tick();
 function foe(q={}){const a=g.ally,e={x:a.x,z:a.z+35,y:0,r:12,h:42,kind:'grunt',active:true,hp:200,speed:95,...q};g.enemies.push(e);return e}
 return {p,m,g,tick,foe,a:g.ally,api};
}
assert.deepEqual(A.read(null),{joined:[],met:[],talk:[],home:[],road:false,trip:null,selected:''});
assert.deepEqual(A.read({joined:['kit','kit','bad'],selected:'bad'}).joined,['kit']);
{
 const m={allyBook:A.read()},g={hub:true};
 for(const id of A.ids)assert(!A.choose(g,m,id,false));
 const study={...g,storyState:{flags:{'sl.records':true,'tc.cave.open':true,'gf.evacuated':true}}};
 m.frontier={abbey:{safe:true}};
 assert.deepEqual(A.learn(study,m),['nell','orin','sela']);assert(!A.learn(study,m).length);
 const cave={...study,hub:false,zone:5,area:1,p:{x:-1960,z:-3870,y:340}};
 const kit=A.rescue(cave,m,{clear:()=>true,save(){},recruit:id=>assert.equal(id,'kit')});kit.act();assert(!A.field(cave,m));
 assert(A.choose(g,m,'kit',false));assert.equal(m.allyBook.selected,'kit');
 assert(A.choose(g,m,'sela',false));assert.equal(m.allyBook.selected,'sela');
 assert(A.left({zone:7,area:0},'sela'));assert(!A.left({zone:7,area:1},'sela'));
 assert(A.left({frontierId:'abbey'},'nell'));assert(A.left({frontierId:'isles'},'kit'));
}
for(const id of A.ids){
 const {g,p,m,api,tick,foe,a}=setup(id);
 assert.equal(a.id,id);assert.deepEqual(g.pet,{id:'cat',hp:20});
 const boss=foe({boss:true});tick(380);assert.equal(boss.hp,200);
 g.allyUntil=100;tick(370);assert(boss.hp<200,id+' does not attack');
 g.allyUntil=0;tick(60);const before=boss.hp;tick(240);assert.equal(boss.hp,before);
 assert(!A.choose(g,m,id==='tess'?'kit':'tess',false));
 assert(A.damage(g,m,999,boss,api));assert(m.allyBook.trip.fallen);
 const k={id:'field',peers:()=>[],cap:v=>v.maxHp,healer:true,has:()=>false,rank:8,send(){},fire(){},spark(){},mana(){},pulse(){},note(){},signal(){},block(){}};
 H.cast(g,k,'hl_mend');H.cast(g,k,'hl_echo');tick(100);H.tick(g,k);assert.equal(a.hp,0);
 api.ok=false;tick();api.ok=true;g.area=-1;
 m.allyBook=A.read(JSON.parse(JSON.stringify(m.allyBook)));tick();assert.equal(g.ally,null);
 assert(!A.choose(g,m,id,false));assert.equal(g.pet.hp,20);
 A.start(g,m,false);tick();assert.equal(g.ally.id,id);
 api.party=true;tick();assert(!g.ally);api.party=false;tick();assert(!g.ally);
}
{
 const {g,p,api,tick,a,foe}=setup('bren');
 const e=foe({kind:'charger',chargeT:.4,cdx:0,cdz:-1});g.allyUntil=80;tick();assert.equal(e.chargeT,0);
 e.chargeT=.6;tick();assert.equal(e.chargeT,.6);
 a.lock=e;a.until=g.time+3;
 assert.equal(A.divert(g,e,p),a);assert.equal(A.divert(g,foe(),p),p);e.boss=true;assert.equal(A.divert(g,e,p),p);
}
{
 const {g,m,p,api,tick,a}=setup('nell');p.hp=23;
 tick(25);assert(a.mend>0);A.damage(g,m,10,{},api);tick(80);assert.equal(p.hp,23);
 tick(190);assert.equal(p.hp,35);tick(980);assert.equal(p.hp,35);
}
{
 const {g,p,api,tick,a,foe}=setup('sela'),e=foe({kind:'caster',shotW:.58,shotAim:p});
 g.allyUntil=50;api.clear=()=>false;tick(15);assert.equal(e.shotW,.58);
 api.clear=()=>true;tick();assert.equal(e.shotW,0);assert.equal(e.shotAim,null);
 e.shotW=.4;e.shotAim=p;tick(30);assert.equal(e.shotW,.4);
}
{
 const {g,api,tick,a,foe}=setup('orin'),e=foe({guardPlanted:true,meleeW:.96});
 g.allyUntil=50;tick(70);assert(e.stunT>0&&a.exposed>0);assert.equal(e.meleeW,0);
}
{
 const {g,p,api,tick,a,foe}=setup('kit'),e=foe({z:15,yaw:0});g.allyUntil=50;
 api.floor=(x,z)=>Math.abs(x-47)<58?0:-Infinity;
 tick(98);assert(e.hp<194);assert(a.skill>0);assert(Math.abs(a.x-47)<58);
 foe();foe();const n=e.hp;tick(27);assert.equal(e.hp,n);
}
{
 const {g,api,tick,a,foe}=setup('tess');g.allyUntil=50;
 const e=foe({z:140,y:-23});api.clear=()=>false;tick(70);assert.equal(e.hp,200);
 api.clear=()=>true;tick(60);assert(e.slowT>3);
}
for(const key of ['grip','expedition','frontier']){
 const {g,m,p,api,tick,a}=setup();
 g[key]={active:true,ride:true};p.x=504;p.y=84;p.onGround=false;
 api.floor=(x,z)=>x<95?0:x>400?84:-Infinity;
 tick(180);assert(a.x<95);
 delete g[key];p.onGround=true;tick(4);assert(a.x>400&&a.y===84);
 api.risk=()=>true;tick();assert(a.hp<a.hpm);assert(!m.allyBook.trip.fallen);
}
console.log('Six solo recruits, spent outings, retry, party, threats, idle, interrupt, cover, deck, ledge, lift and grip checks passed.');
