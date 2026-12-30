// Read the same targets as both the gold arrow and the map, including after a retry.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const base='public/3d/';
const S=require('../'+base+'story-state.js'),book=JSON.parse(fs.readFileSync(base+'story/lost-canyon.json'));
const world={};world.window=world;
for(const module of ['lost-canyon','party-navigation','expeditions'])
 vm.runInNewContext(fs.readFileSync(base+module+'.js','utf8'),world);
const C=world.BFLostCanyon,nav=world.BFPartyNavigation,target=()=>nav.target(g);
let seq=0;
const g={p:{x:0,y:220,z:330,hp:100},zone:1,area:1,qs:{},time:0,storyState:S.create()};
const a={G:g,seg(){},plat(){},solid(){},openWay(){},spawn(){return {}},host:true,toast(){}};
C.build(a);C.sync({...a,state:g.storyState});world.BFExpedition.install(g);
function act(type,data={}){
 const r=S.transact(g.storyState,book,{id:'yard-'+ ++seq,type,line:g.storyState.conversation?.node,...data});
 assert(r.changed,type);g.storyState=r.state;
}
function point(x,z,y=0){
 Object.assign(g.p,{x,z,y});
 return world.BFExpedition.guide(g,target());
}
act('open',{npc:'ward'});act('choose',{choice:'ask'});act('close');
assert.equal(point(-30,-425,206).navLabel,'West walk');
assert.ok(point(-30,-425,206).x< -300,'turn west, do not send the player back to the landing');
act('world',{key:'lc.orders'});
assert.ok(point(-529,-434,180).x> -120,'return east, not back to the desk');
g.storyState=S.restore(JSON.parse(JSON.stringify(g.storyState)));
act('open',{npc:'ward'});
assert.equal(S.view(g.storyState,book).choices[0].id,'orders','papers in hand even after Q and reload');
assert(!g.storyState.flags['lc.entry'],'opening the conversation does not turn in orders');
act('choose',{choice:'orders'});act('close');
assert(g.storyState.flags['lc.entry']);
act('open',{npc:'ruth'});act('choose',{choice:'help'});act('close');
act('world',{key:'lc.cage.south'});
assert.ok(point(-760,-1920).x> -600,'go around the south pen to the scaffold');
assert.equal(point(990,-2320).navLabel,'Signal scaffold · climb here');
assert.equal(point(525,-2440,180).key,'lc.alarm');
act('world',{key:'lc.alarm'});
assert.equal(point(525,-2440,180).navLabel,'Descend the signal scaffold');
assert.notEqual(point(525,-2440,0).navLabel,'Descend the signal scaffold');
act('world',{key:'lc.cage.north'});
C.sync({...a,state:g.storyState});
for(const remote of [false,true]){
 const c=remote?g.canyon.remote={}:g.canyon;
 Object.assign(c,{northActive:false,northRetryT:1,northHp:[110,110]});
 const turn=point(-925,-3170);
 assert.equal(turn.navLabel,'Return to the north cage');
 assert.ok(turn.z< -3300&&turn.x< -700,'walk around the west rim');
 Object.assign(c,{northActive:true,northT:8,northWaiting:'follow'});
 C.actors(g,g.storyState,remote?c:null);
 assert.equal(point(-925,-3170).navLabel,'Rejoin the prisoners');
 assert.ok(point(726,-3626).z> -3400,'leave the open pen rather than walk into its back wall');
 assert.ok(point(750,-3442).x>800,'clear the outside corner before turning');
 assert.ok(!g.storyState.flags['lc.north']&&!C.ready(g.storyState),'navigation never resolves the escort');
}

// Sweep the live guide across the turn while both prisoners are moving.
// The driver stops at arm's length and keeps a 13-unit body clear of the bars.
for(const [x,z] of [[632,-3340],[279,-3732],[726,-3626],[750,-3442],[850,-3340],[775,-3396]]){
 const c=g.canyon.remote;
 Object.assign(c,{northActive:true,northT:4,northWaiting:'moving'});
 let u=x,v=z;
 for(let k=0;k<1500&&c.northT<20;k++){
  C.actors(g,g.storyState,c);
  const n=g.canyonPrisoners.find(o=>o.group==='north');
  if(Math.hypot(n.x-u,n.z-v)<620)c.northT+=1/60;
  const a=point(u,v),dx=a.x-u,dz=a.z-v,d=Math.hypot(dx,dz);
  if(d>68){u+=dx/d*3.1;v+=dz/d*3.1;}
  for(const o of g.obstacles.filter(o=>o.cageWall==='north')){
   assert.ok(Math.abs(u-o.x)>=o.w/2+13||Math.abs(v-o.z)>=o.d/2+13,'bars '+[x,z,u,v,c.northT]);
  }
 }
 assert.ok(c.northT>=20,'escort lost '+[x,z,u,v,c.northT]);
}

// Solo cover also has a circular push radius, independent of wall collision.
const siege=require('../public/3d/campaign-siege.js');
const rocks=siege.install(g,false).props.filter(o=>o.kind==='crag');
assert.equal(rocks.length,2);
for(let i=0;i<=800;i++){
 const c=g.canyon.remote;c.northT=i/40;C.actors(g,g.storyState,c);
 for(const n of g.canyonPrisoners.filter(q=>q.escortIndex!=null)){
  assert.ok(rocks.every(o=>Math.hypot(n.x-o.x,n.z-o.z)>60+n.r),'north group intersects cover at '+c.northT);
 }
}
assert.equal(siege.install(g,true).props.length,0);
// Enemy scenery must stay outside the door without losing an item or reordering the list.
const field=require('../public/3d/fieldcraft.js');
const yard={area:1,zone:1,obstacles:[],enemies:[[-720,-1920],[-1080,-2140],[710,-3320],[900,-3610]].map(([x,z])=>({x,z,y:0}))};
field.scatter(yard,()=>0);
const baseline=yard._brittle;
assert.equal(baseline[2].shape,'stall');
yard.canyon=g.canyon;
field.scatter(yard,()=>0);
assert.deepEqual(yard._brittle.map(o=>o.kind),baseline.map(o=>o.kind));
assert.equal(yard._brittle[2].shape,'crate');
assert.ok(yard._brittle.every(o=>Math.abs(o.x-640)>140||o.z< -3550||o.z> -3215));
console.log('Lost Canyon orders, yard navigation, scaffold and host/guest escort turns passed.');
