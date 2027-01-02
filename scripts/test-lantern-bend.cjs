const assert=require('node:assert/strict');
const B=require('../public/3d/lantern-bend.js');
const engine=require('../public/3d/story-state.js');
const book=require('../public/3d/story/briar-foundation.json');
global.window=global;
require('../public/3d/party-navigation.js');
const nav=window.BFPartyNavigation;
const district=require('../public/3d/campaign-district-data.js')['0.1'];
const g={zone:0,area:1,blackWoods:{},bounds:{},segments:[],storyObjects:[],healpads:[],enemies:[],storyState:{flags:{'woods.ready':true,'woods.signal':true}}};
B.install(g,(type,x,z)=>{const e={type,x,z};g.enemies.push(e);return e});
const stable=(v)=>assert.equal(B.height(v.x,v.z),v.y);
for(const e of [g.portalPos,...g.enemies,...g.healpads,...g.storyObjects])stable(e);
const limit=district.boundaries[0];
assert.deepEqual(limit.openEdges,[11]);
for(let t=0;t<=215;t+=5){
 const a=B.section(t);
 assert(a.w+Math.abs(a.x)+32<limit.points[11][0]);
}
assert(g.bounds.minZ<B.exit.z&&g.portalPos.z< -10500);
for(const sign of [-1,1]){
 let y=0;
 for(let t=0;t<B.end;t+=5){
  const p=B.point(t,sign);stable(p);
  assert(Math.abs(p.y-y)<2.3,'walkable slope at '+t);y=p.y;
  const before={...p};B.bank(p,14);if(t<=B.end-11)assert.deepEqual(p,before);
  else assert(p.z>=B.start-B.end+10);
  g.p=p;const goal=nav.target(g);
  assert(Number.isFinite(goal.x)&&Number.isFinite(goal.z));
  if(t<5700)assert(goal.z<p.z,'progress '+t);
  if(t>1000&&t<4400&&Math.abs(t-B.bridge)>120)assert.equal(B.height(B.section(t).x,p.z),-Infinity);
 }
}
for(let x=600;x<1680;x+=3){
 const p={x,z:B.start-B.bridge,y:0};stable(p);B.bank(p,16);assert.equal(p.x,x);
}
let state=engine.create(),n=0;
function go(type,data){
 const a=engine.transact(state,book,{type,id:'river'+n++,...data});state=a.state;return a.changed;
}
const ferry=()=>go('world',{key:'woods.ferry'});
assert(!ferry());
state.flags['woods.signal']=true;
state.cursors.lewis={node:'briar.lewis.waiting'};
const old=engine.restore(state);
function talk(node){assert(go('open',{npc:'lewis'}));assert.equal(state.conversation.node,'briar.lewis.'+node)}
function say(choice){assert(go('choose',{line:state.conversation.node,choice}))}
talk('count');say('who');go('close');state=engine.restore(state);talk('missing');say('you');go('close');
talk('last');say('keep');go('close');talk('banks');go('close');
assert(ferry());assert(!ferry());state=engine.restore(state);talk('safe');say('home');go('close');
talk('safe');assert(!go('choose',{line:state.conversation.node,choice:'may'}));go('close');
state.flags['event.home.awning']=true;state=engine.restore(state);
talk('safe');say('may');assert.equal(state.conversation.node,'briar.lewis.may');go('close');
assert(state.notes['woods.ferry']);assert.deepEqual(state.rewards,old.rewards);
state=engine.restore(old);talk('count');say('route');go('close');assert(ferry());talk('away');
console.log('River banks, grade, bridge, heights, guidance, old cursor, alternate conversations and single ferry departure OK');
