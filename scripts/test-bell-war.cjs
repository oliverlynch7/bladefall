// Run from repository root. No network, browser or real save.
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const ctx=vm.createContext({document:{getElementById:()=>({})}});ctx.window=ctx;
for(const name of ['deeds','houses','bell-war','fieldcraft']){
 vm.runInContext(fs.readFileSync('public/3d/'+name+'.js','utf8'),ctx);
}
const {BFHouses:houses,BFBellWar:war,BFField:field,BFDeeds:deeds}=ctx;
const g={hub:true,hubArt:{city:{port:true}},p:{x:0,z:0,hp:100},enemies:[],walls:[],segments:[],
 hubNpcs:['quartermaster','keeper','drillmaster','beastkeeper','anvil'].map(id=>({id}))};
const city=g.hubArt.city,m={zoneDone:{},fieldBook:deeds.read()};
houses.install(g,city,()=>{});
assert.equal(city.houses.length,7);
const walls=g.walls,segments=g.segments;
for(const lot of city.houses){
 houses.enter(g,lot,m);
 if(lot.locked){assert(!g._visit);continue}
 assert.equal(g._visit.lot.id,lot.id);
 g.p.z=-53;
 assert(houses.prompt(g,{})?.label);
 g.p.z=261;assert.equal(houses.prompt(g,{}).button,'EXIT');
 houses.leave(g);
 assert.equal(g.walls,walls);assert.equal(g.segments,segments);
 assert(!g._visit&&!g.hubArt.room);
 assert(Math.hypot(lot.dx-g.p.x,lot.dz-g.p.z)>50);
}
const claim=r=>field.salvage(m.fieldBook,3,1,r);
assert.equal(claim(.26),0);assert.equal(claim(0),5);assert.equal(claim(.12),0);
m.fieldBook=deeds.read(m.fieldBook);assert.equal(claim(.12),0);
assert.equal(field.salvage(m.fieldBook,7,1,.25),12);
assert.equal(field.salvage(m.fieldBook,2,-1,0),0);
const q={x:0,z:22,y:0,shape:'barrel'};
const farm={p:{x:0,y:0,z:0,yaw:0,weapon:{cls:'melee'},atkTimer:1,hp:100},time:1,_brittle:[q],enemies:[],projectiles:[]};
let awards=0;
for(const [solo,clear,expected]of [[true,false,false],[false,true,true],[true,true,true]]){
 q.broken=false;
 field.fieldStep(farm,solo,()=>clear,()=>awards++);
 assert.equal(!!q.broken,expected);
 field.fieldStep(farm,solo,()=>clear,()=>awards++);
}
assert.equal(awards,1);
farm._marks=[];for(let i=0;i<25;i++)field.mark(farm,{owner:'player',shape:'arrow',x:i,y:30,z:15,vx:20,vz:12},()=>0);
assert.equal(farm._marks.length,18);
war.prepare(g,m,false);assert(!city.muster);
m.zoneDone.abyss=true;war.prepare(g,m,true);assert(!city.muster);
war.prepare(g,m,false);assert(city.muster&&!city.muster.won);
assert(war.perks({guildJobs:['workshop']}).guard);
assert(war.perks({allyBook:{joined:['kit']}}).speed);
const reserve=g.enemies;
let rewards=0,bolts=0;
const api={place(x,z){Object.assign(g.p,{x,z})},resume(){},cap:()=>110,spawn(type,x,z){const e={x,z,type};g.enemies.push(e);return e},
 scene(){},message(){},panel(){},warn(){},bolt(){bolts++},reward(){rewards++;m.fieldBook.siegeWon=true}};
war.start(g,m,api);g.p.hp=0;war.step(g,.02);assert(!g._bellWar);assert.equal(rewards,0);
function clear(){for(const e of g.enemies){e.hp=0;e.dead=true}}
war.start(g,m,api);clear();war.step(g,.03);assert(g._bellWar.counterLanding);clear();war.step(g,.03);
const escort=g._bellWar;
assert.equal(war.people(g).length,3);
g.p.x=0;war.step(g,.05);assert.equal(escort.moving,false);
g.enemies.push({x:escort.x,z:escort.z,hp:10,_invader:true});escort.life=.02;
war.step(g,.1);assert(!g._bellWar);assert.equal(rewards,0);
for(let attempt=0;attempt<2;attempt++){
 war.start(g,m,api);
 const w=g._bellWar;
 for(let frame=0;frame<1330&&w.phase<2;frame++){
  clear();g.p.x=w.x-50;war.step(g,1/60);
 }
 assert.equal(w.phase,2);assert.equal(w.step,2);assert(w.marshal);
 w.marshal.hp*=.4;g.p.x=0;
 for(let i=0;i<350;i++)war.step(g,1/60);
 assert(w.lastStand);assert.equal(bolts,5*(attempt+1));
 clear();war.step(g,.03);assert.equal(g.enemies,reserve);assert(!g._bellWar);
 assert.equal(rewards,1);assert.equal(deeds.read(m.fieldBook).siegeWon,true);
}
console.log('Shops, solo gates, gold limits, arrows, defense bonuses, escort failure, reinforcements, volley, victory and replay passed.');
