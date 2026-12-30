// A recovered pack is a lead, not proof that Ellis has been rescued.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const caves=require('../public/3d/deep-ice-caves.js');
const journey=require('../public/3d/campaign-journey.js');
const feedback=require('../public/3d/puzzle-feedback.js');
const story=require('../public/3d/story-state.js');
const book=require('../public/3d/story/deep-ice-caves.json');
const window={BFIceCaves:caves,BFCampaignJourney:journey};
vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/party-navigation.js'),'utf8'),{window});
const g={zone:3,area:1,p:{hp:100},qs:{},storyState:story.create()};
const noop=()=>{};
caves.build({G:g,seg:noop,plat:noop,spawn(type,x,z){
 const e={type,x,z,hp:80};g.enemies.push(e);return e;
}});
let seq=0,bridges=0;
function sync(){
 caves.sync({G:g,state:g.storyState,plat:()=>bridges++,openWay:()=>{g.portal=g.portalPos}});
}
function use(key){
 const result=story.transact(g.storyState,book,{id:'check-'+ ++seq,type:'world',key});
 assert(result.changed,key);
 g.storyState=result.state;
 sync();
}
const go=(x,z,y=180)=>Object.assign(g.p,{x,z,y});
const target=()=>window.BFPartyNavigation.target(g);
const quest=()=>caves.quest(g.storyState,g);
go(-2230,-2750,210);
use('ic.notes');
assert.match(target().navLabel,/guards/);
assert.match(quest(),/laboratory/);
go(-1210,-2210,300);
assert.match(quest(),/3 left/);
assert(!caves.available('ic.free',g));
caves.apply(g,{guards:1,rescueT:0},g.storyState);
assert.match(quest(),/1 left/);
assert(!caves.available('ic.free',g,g.iceCaves.remote));
delete g.iceCaves.remote;

// Start the waterworks out of order, without reading the plate.
go(-150,-3810);
use('ic.lock.1');
assert.match(quest(),/again/);
use('ic.lock.1');
assert.match(target().navLabel,/edge/);
go(0,-3866);
assert.match(target().navLabel,/edge/);
go(0,-3900);
assert.match(target().navLabel,/Jump/);
use('ic.lock.1');
assert.equal(target().key,'ic.lock.reset');
use('ic.lock.reset');
assert.match(target().navLabel,/guards/);
use('ic.lock.1');use('ic.lock.1');
go(0,-4095);
assert.match(quest(),/freeze valve/);
use('ic.lock.2');
assert.equal(target().key,'ic.lock.3');
go(105,-4420);
const before=g.storyState;
use('ic.lock.3');
const msg=feedback.notice({effects:[{type:'waterworks',id:'ic.lock',action:'drain'}]},before,g.storyState,{key:'ic.lock.3'},'ice');
assert.match(msg.text,/free Ellis/);
assert.equal(bridges,1);
assert(!g.portal&&!caves.ready(g.storyState,g));
assert.match(target().navLabel,/guards/);
assert.match(quest(),/release Ellis/);

const legacy={...g,qs:{'ic.caves':1}};
assert(caves.ready(g.storyState,legacy));
assert.match(caves.quest(g.storyState,legacy),/north cavern/);
go(-1210,-2210,300);
for(const e of g.enemies)if(e.iceGuard)e.dead=true;
assert.match(quest(),/Open the lock/);
assert.equal(target().key,'ic.free');
use('ic.free');
assert(!g.storyState.flags['ic.ellis.met']);
assert(caves.ready(g.storyState,g));
assert.equal(target(),g.portal);
assert.equal(bridges,1);

// The return from the pack must move past the old stationary slope waypoint.
delete g.storyState.flags['ic.lock.open'];
g.portal=null;g.qs={};g.storyState.items={};g.storyState.flags['ic.lock.frozen']=false;
go(-820,-2620,300);
assert(target().z< -3400);
go(-360,-3480);
assert(target().x> -100&&target().z> -3700);
go(-60,-3510);
assert(target().z< -3780);
go(-60,-3810);
assert.equal(target().key,'ic.lock.1');
console.log('Deep Ice Caves passed: alternate order, shared guard counts, dry approach, takeoff, overflow, rescue, cleared checkpoint.');
