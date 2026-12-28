// Exercise transient visuals independently from campaign balance and saves.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const listeners={},sandbox={addEventListener(event,fn){listeners[event]=fn}};
sandbox.window=sandbox;
vm.createContext(sandbox);
for(const script of ['homecoming','field-life','treasure','fieldcraft']){
 vm.runInContext(fs.readFileSync('public/3d/'+script+'.js','utf8'),sandbox,{filename:script});
}
const {BFHomecoming:home,BFFieldLife:life,BFField:field,BFTreasures:find}=sandbox;
const meta={zoneDone:{},bellbridge:true,camMode:'shoulder',gold:14};
for(let zone=0;zone<8;zone++){
 const g={hub:true,p:{x:0,z:500},hubArt:{city:{}}};
 home.arrive(g,zone,230,null);g.homecoming.elapsed=1;
 assert(home.camera(g,'play',meta)?.from.every(Number.isFinite));
 assert(!home.camera(g,'pause',meta));
 assert(!home.camera(g,'play',{...meta,camMode:'fps'}));
 assert(!home.camera(g,'play',{...meta,reduceMotion:true}));
 g.p.z-=12;
 assert(!home.camera(g,'play',meta));
 assert.equal(g.homecoming.cut,true);
 assert.equal(meta.gold,14);
}
const blank=()=>{},gate={p:{x:0,z:0},area:-1,portal:{z:-1000},bruteArena:{}};
home.step(gate,.05,meta,blank,blank);assert(gate.gateWelcome);
assert(home.camera(gate,'play',meta));
sandbox.__BF3={G:gate};listeners.pointerdown();
assert(!home.camera(gate,'play',meta));
const city={hub:true,p:{x:0,z:0},hubArt:{city:{}}};
home.step(city,180,meta,blank,blank);assert(home.night>.97);
home.step(city,180,meta,blank,blank);assert(home.night<.03);
const g={zone:1,area:0,obstacles:[],walls:[],time:1,projectiles:[],p:{x:0,y:0,z:0,hp:100,onGround:true},enemies:[0,1,2].map(i=>({x:600+i*480,y:0,z:0,hp:1}))};
const ground=()=>0;
life.install(g,ground);field.scatter(g,ground);
const state=life.get(g);
assert.deepEqual(Array.from(g._brittle,x=>x.shape),['barrel','pot','stall']);
for(const o of g._brittle){
 g.p.x=o.x-50;g.projectiles=[{owner:'player',x:o.x,y:27,z:o.z}];
 field.fieldStep(g,false,()=>true);assert(o.broken);
}
for(const [q,el,hot] of [[state.pools[0],'ice',false],[state.clumps[0],'fire',true]]){
 g.projectiles=[{...q,owner:'player',el}];life.step(g);
 assert.equal(q.hot,hot);assert(q.until>g.time);
}
g.projectiles=[];g.time+=8;
const pool=state.pools[0];g.p.x=pool.x;g.p.z=pool.z;
life.step(g);g.p.x+=23;life.step(g);assert.equal(state.tracks.at(-1).kind,'water');
const birds=state.flocks[0];g.p.x=birds.x;g.p.z=birds.z;life.step(g);
assert.equal(birds.away,g.time);
for(const [zone,kind] of [[1,'sand'],[3,'snow']]){
 g.zone=zone;g.p.x+=230;life.step(g);g.p.x+=24;life.step(g);assert.equal(state.tracks.at(-1).kind,kind);
}
const hit=pool.hit;g.enemies=[];g.time+=1;life.spell(g,pool.x,0,pool.z,'fire');assert.equal(pool.hit,hit);
const classes='sword great axe hammer knives bow crossbow javelin firestaff frostwand arcaneorb stormrod plaguestaff holyscepter flameblade frostbrand runeblade venomedge umbrablade sunblade lightbringer'.split(' ');
const maker=(arche,rarity)=>({arche,rarity,name:arche,dmg:12});
const names=new Set();
for(const id of classes){
 const item=maker(id,'legendary');find.decorate(item);
 assert.equal(item.dmg,12);assert(find.record(item).text);names.add(item.name);
 const old=maker(id,'rare');find.decorate(old);assert.equal(old.name,id);
}
assert.equal(names.size,classes.length);
assert.equal(find.record({arche:'iansblade',ians:true,rarity:'legendary'}),undefined);
assert.equal(new Set(Array.from({length:8},(_,i)=>find.record({arche:'sword',lineage:i+1}).mark)).size,8);
const vault=can=>find.prize('epic',classes,can,maker,(rarity,slot)=>({rarity,slot}),.31);
assert.equal(vault(a=>a==='bow').weapon.arche,'bow');assert.equal(vault(()=>false).armor.slot,'chest');
console.log('Homecoming views and cancellation, daylight, props, elements, tracks, flocks, 21 legendary families, 8 regional designs and vault fallback passed.');
