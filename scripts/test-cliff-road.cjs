// Exercise the actual campaign guide and walk surfaces in Winding Cliffs.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const H=require('../public/3d/hollow-cliffs.js');
const D=require('../public/3d/campaign-districts.js');
require('../public/3d/expeditions.js');
const guide=globalThis.BFExpedition;
const window={BFHollowCliffs:H,BFExpedition:guide};
const ctx=vm.createContext({window});
for(const script of ['world-plan','crossroads','party-navigation','walk-grades'])
 vm.runInContext(fs.readFileSync('public/3d/'+script+'.js','utf8'),ctx);
function room(flags,host=true){
 const G={zone:1,area:0,time:0,p:{hp:100},qs:{}};
 const a={G,state:{flags,notes:{}},host,openWay(){},solid(){},
  seg:(x,z,w,d,t)=>G.segments.push({x,z,w,d,...t}),
  plat:(x,z,h,w,d,t)=>G.obstacles.push({kind:'plat',x,z,h,w,d,...t}),
  spawn:(type,x,z)=>{const e={type,x,z,hp:50};G.enemies.push(e);return e;}};
 H.build(a);G.storyState=a.state;H.sync(a);D.install(G);
 window.BFCrossroads.install(G);guide.install(G);
 return a;
}
const dest=g=>window.BFPartyNavigation.target(g);
const pointer=g=>guide.guide(g,dest(g));
for(const host of [true,false]){
 const f={},a=room(f,host),g=a.G;
 assert.equal(dest(g).id,'caleb');
 f['hp.trail']=true;H.sync(a);
 assert.equal(dest(g).navLabel,'Wagon orders');
 assert.match(H.quest(a.state,g),/cloth/);
 Object.assign(g.p,{x:-555,z:-520});
 const bend=pointer(g);
 assert.ok(bend.journeyVia&&bend.z>-1000,'guide the next bend, preserve journal destination');
 assert.equal(dest(g).key,'hp.orders');
 // Walking the guide, with no knowledge of the turns, should reach the
 // order board via the arch and never point into the eastern climb.
 let west=0;
 for(let i=0;i<64;i++){
  const next=pointer(g);
  assert.equal(next.key,'hp.orders');
  if(!next.journeyVia)break;
  const {x,z}=g.p;
  for(let n=1;n<=10;n++){
   const px=x+(next.x-x)*n/10,pz=z+(next.z-z)*n/10;
   assert(g.segments.some(s=>Math.abs(px-s.x)<s.w/2&&Math.abs(pz-s.z)<s.d/2),'ground under route '+px+','+pz);
   assert(!g.obstacles.some(o=>(o.canyonCliff||o.districtName||o.districtBoundary)&&Math.abs(px-o.x)<o.w/2+20&&Math.abs(pz-o.z)<o.d/2+20),'route clears stone');
  }
  Object.assign(g.p,{x:next.x,z:next.z});west=Math.min(west,g.p.x);
 }
 assert(west< -2900);
 assert.equal(pointer(g).journeyVia,undefined);
 assert.equal(dest(g).z,-1510);
 Object.assign(g.p,{x:730,z:-920,y:120});
 assert.equal(dest(g).navLabel,'Loaded cart','upper trail bypasses the wreck');
 Object.assign(g.p,{x:-760,z:-1050,y:77});
 assert.equal(pointer(g).x,-760,'timber spur aims at top landing');
 Object.assign(g.p,{x:-760,z:-1120,y:88});
 assert.equal(pointer(g).x,-1210,'descend to wagon road');
 Object.assign(g.p,{x:-1060,z:-1510,y:0});
 f['hp.orders']=true;H.sync(a);
 assert.equal(dest(g).navLabel,'Loaded cart');
 assert.equal(dest(g).z,-2610);
 assert.equal(H.available('hp.brake.right',a.state,g),false);
 assert.equal(g.cliffs.bridgeWalkable,false);
 f['hp.weight.open']=true;H.sync(a);
 assert.equal(pointer(g),null,'no premature winch arrow');
 g.time+=H.freight.duration+.01;H.tick(g,null,a.seg);
 assert.equal(dest(g).key,'hp.brake.right');assert.ok(pointer(g));
 f['hp.bridge']=true;H.sync(a);
 assert.equal(pointer(g),null,'do not lead someone into the gap');
 g.time+=1.4;H.tick(g,null,a.seg);assert.equal(g.cliffs.bridgeWalkable,false);
 g.time+=.11;H.tick(g,null,a.seg);assert.equal(g.cliffs.bridgeWalkable,true);
 assert.ok(pointer(g));assert.equal(g.segments.filter(s=>s.bridge).length,1);
 H.sync(a);assert.equal(g.segments.filter(s=>s.bridge).length,1);
 const saved=room({...f},host).G;
 assert.equal(saved.cliffs.bridgeWalkable,true);assert.ok(pointer(saved));
}
const {G}=room({});
const rock=G.obstacles.filter(o=>o.canyonCliff||o.districtName);
for(const name of ['lookout','trestle']){
 const route=H.paths[name];
 for(let j=1;j<route.length;j++)for(let i=0;i<=100;i++){
  const [x,z,h]=route[j].map((v,k)=>v*i/100+route[j-1][k]*(1-i/100));
  assert.ok(!rock.some(o=>o.h>h+5&&Math.abs(x-o.x)<o.w/2+32&&Math.abs(z-o.z)<o.d/2+32),name+' clearance');
 }
}
const deck=G.crossroads.steps,grade=window.BFWalkGrades;
assert.ok(deck.some(o=>o.deckPitch));
for(let j=1;j<deck.length;j++){
 const a=deck[j-1],b=deck[j];
 const x=a.x===b.x?a.x:(a.x-a.w/2+b.x+b.w/2)/2,z=a.z===b.z?a.z:(a.z-a.d/2+b.z+b.d/2)/2;
 assert.ok(Math.abs(grade.top(a,x,z)-grade.top(b,x,z))<.2,'plank heights match at seams');
}
console.log('Cliff refuge, freight guidance, host/guest state, restored crossing, path clearance and ramp seams passed.');

// The wreck's route sheet is a story clue. Only a separate shift order
// from the west desk can open the gate without fighting.
const S=require('../public/3d/story-state.js');
const [cliff,yard]=['hollow-cliffs','lost-canyon'].map(id=>JSON.parse(fs.readFileSync('public/3d/story/'+id+'.json','utf8')));
const voice=JSON.parse(fs.readFileSync('public/3d/npc-voices/manifest.json','utf8'));
for(const orders of [true,false]){
 let s=S.create(),i=0,book=cliff;
 const act=(type,detail={})=>{
  const t=S.transact(s,book,{type,id:'route-'+i++,...detail});
  assert(t.changed,type+' '+JSON.stringify(detail));s=t.state;
 };
 const answer=id=>act('choose',{line:s.conversation.node,choice:id});
 act('open',{npc:'caleb'});answer('help');act('close');
 if(orders){
  act('world',{key:'hp.orders'});
  s=S.restore(JSON.parse(JSON.stringify(s)));
  act('open',{npc:'caleb'});assert.equal(s.conversation.node,'hp.caleb.keep');
  answer('back');assert.equal(s.conversation.node,'hp.caleb.ruth');act('close');
 }
 book=yard;
 act('open',{npc:'ward'});
 const replies=S.view(s,yard).choices.map(c=>c.id);
 assert(replies.includes(orders?'manifest':'ask'));
 assert(!replies.includes('orders')&&!replies.includes(orders?'ask':'manifest'));
 answer(orders?'manifest':'ask');assert.equal(s.conversation.node,'lc.ward.rules');
 assert(!s.flags['lc.entry']);
 act('close');act('world',{key:'lc.orders'});act('open',{npc:'ward'});answer('orders');
 assert(s.flags['lc.entry']&&s.flags['lc.ward.pass']);
}

for(const {nodes} of [cliff,yard])for(const [id,n] of Object.entries(nodes)){
 if(/^hp\.caleb\.|^lc\.ward\./.test(id)&&voice.lines[id]?.text)
  assert.equal(n.text,voice.lines[id].text,'stale NPC recording '+id);
}
console.log('Cloth route, both shortcuts, saved orders, Ward responses and voice text checked.');
