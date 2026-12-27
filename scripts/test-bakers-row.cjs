const assert=require('node:assert/strict');
const S=require('../public/3d/story-state.js'),A=require('../public/3d/story-authority.js');
const B=require('../public/3d/bakers-row.js'),D=require('../public/3d/deeds.js'),brute=require('../public/3d/brute-encounter.js');
require('../public/3d/road-stories.js');
const book=require('../public/3d/story/briar-foundation.json');
function game(state=S.create()){
 const g={zone:0,area:0,storyObjects:[],obstacles:[],p:{x:-790,y:82,z:791},storyState:state};
 B.install(g);return g;
}
let g=game(),serial=0;
function use(key,position=g.storyObjects.find(o=>o.key===key)){
 const res=A.apply(g.storyState,book,{epoch:1,event:{id:'act'+ ++serial,type:'world',key}},{
  world:g,actor:'guest',position,epoch:1,alive:true,party:['guest','host'],canInteract:true,
  objects:g.storyObjects.filter(o=>B.show(g,o))
 });
 if(res.changed){g.storyState=res.state;B.sync(g)}
 return res.changed;
}
const awning='home.awning',wheel='home.tailrace',cart='home.cart';
g.rescue={freed:false};
assert.equal(use(awning),false);g.rescue.freed=true;
assert.equal(use(awning,{x:0,z:0}),false);
assert.equal(use(awning,{x:-789,y:0,z:750}),false);
assert.equal(use(awning,g.p),true);assert.equal(use(awning),false);
g=game(S.restore(g.storyState));B.sync(g);
const ramp=g.obstacles.filter(o=>o.bakeRamp);
assert.equal(ramp.length,24);assert(g.bakery.family>10);
assert(ramp[0].h>78&&ramp.at(-1).h<2);
for(let i=1;i<ramp.length;i++){assert(ramp[i-1].z-ramp[i].z<ramp[i].d);assert(ramp[i-1].h-ramp[i].h<4)}
const heroes=D.read({returned:['walter','bogus']});BFRoadStories.remember(g,heroes);BFRoadStories.remember(g,heroes);
assert.deepEqual(D.read(heroes).returned,['walter','roadbaker']);assert.deepEqual(D.read().returned,[]);
assert(!use(wheel));assert(!use(cart));g.storyState.items.dressings=1;
const tick=host=>B.tick(g,1/60,host,[{x:172,y:0,z:-208}],()=>{count++;return {}},()=>{});
let count=0;tick(false);assert.equal(count,0);
assert(use(wheel));assert(!use(wheel));tick(true);assert.equal(count,0);
assert.equal(g.storyState.items.dressings,1);
g=game();g.storyState.items.dressings=1;tick(true);tick(true);assert.equal(count,1);
g.storyState.flags['mara.healing']=true;B.sync(g);assert(!use(wheel));assert.equal(g.bakery.beds,0);
g.storyState.flags['briar.bridge']=true;assert(use(cart));assert(!use(cart));
assert(!B.safeCart(g));g.storyState.flags['briar.depart']=true;B.sync(g);
assert.equal(g.bakery.wagon,0);assert(B.safeCart(g));
const arena={storyState:S.restore(g.storyState),obstacles:[],bruteArena:{props:[]}};
B.arena(arena);B.arena(arena);assert.equal(arena.obstacles.length,1);
const props=arena.bruteArena.props;assert.equal(props.length,1);
for(const fps of [20,30,60,120]){
 const e={x:-203,z:133,r:44,teleX:0,teleZ:1,hp:100,maxHp:100,bruteState:'charge',bruteClock:1.05,bruteWaves:0};
 assert.equal(brute.chargePreview(e,props).hit,'last-cart');
 let hit=0;
 for(let i=0;i<fps;i++)brute.step(e,1/fps,{x:-203,z:699},{props,impact:()=>hit++});
 assert.equal(hit,1);assert.equal(e.bruteState,'stagger');assert.equal(brute.chargePreview(e,props).hit,null);
}
arena.storyState=S.create();B.arena(arena);assert.equal(arena.obstacles.length,0);assert.equal(arena.bruteArena.props.length,0);
console.log('Baker’s Row, family memory, host validation, once-only supplies, ambush, treatment, cart reconciliation and four charge rates passed.');
