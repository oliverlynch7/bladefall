const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('../public/3d/story-state.js'),C=require('../public/3d/deep-ice-caves.js'),book=JSON.parse(fs.readFileSync('public/3d/story/deep-ice-caves.json'));
let s,n=0;const reset=()=>s=E.create(),act=(type,x={})=>{const r=E.transact(s,book,{id:'ice-'+ ++n,type,...x});s=r.state;return r.changed},world=key=>act('world',{key}),pick=choice=>act('choose',{line:s.conversation.node,choice});
// Direct rescues and direct access to the spill plug no longer require the lore pages.
reset();assert(world('ic.free'));assert(!world('ic.free'));assert(act('open',{npc:'ellis'}));
reset();assert(world('ic.channel.plug'));assert(!world('ic.channel.plug'));
for(const stern of [false,true]){reset();assert(!act('open',{npc:'ellis'}));assert(world('ic.pages'));assert(world('ic.free'));act('open',{npc:'ellis'});if(stern){pick('press');pick('firm');}else pick('help');assert(!pick('return'));act('close');world('ic.notes');act('open',{npc:'ellis'});assert(pick('return'));if(stern){pick('judge');pick('useful');}else pick('hope');assert(s.flags['ic.ellis.lead']);act('close');assert(!C.ready(s));world('ic.lock.clue');world('ic.lock.2');assert.equal(s.items['ic.lock'],0);for(const v of [1,1,1,'reset'])assert(world('ic.lock.'+v));assert.equal(s.items['ic.lock.level'],0);assert(!C.ready(s));for(const v of [1,1,2,3])assert(world('ic.lock.'+v));assert(C.ready(s));assert(!s.flags['ic.hugo.free']);assert(!world('ic.lock.1'),'completed crossing cannot be removed');}
reset();assert(!world('ic.hugo.rope'));world('ic.hugo.find');act('open',{npc:'hugo'});assert(!pick('tease'));assert(pick('help'));assert(!pick('safe'));act('close');world('ic.rope');assert(!world('ic.hugo.rope'),'rope alone is not a safe frame');world('ic.hugo.brace');world('ic.hugo.rope');act('open',{npc:'hugo'});pick('safe');assert.equal(s.rewards['ic.hugo.FF-03'].kind,'rift_shard');act('close');assert.equal(Object.keys(s.rewards).length,1);assert(world('ic.channel.clue'));s.items['ic.channel.mask']=3;assert(!s.flags['ic.channel.open'],'old partial pipe input does not solve the route');assert(world('ic.channel.plug'));assert(!world('ic.channel.plug'),'the stone release is once-only');assert.deepEqual(C.shards(s).map(x=>x.id),['FF-04','FF-05']);assert.equal(C.serviceLedges.length,5);assert.equal(E.restore(s).conversation,null);
for(const [id,line]of Object.entries(book.nodes)){assert(line.voice.speaker&&line.voice.context,id);for(const c of line.choices)assert(book.nodes[c.next],id);}
assert(!C.available('ic.free',{iceCaves:{rescueT:0},enemies:[{iceGuard:true,hp:1}]}));assert(C.available('ic.free',{iceCaves:{rescueT:0},enemies:[{iceGuard:true,hp:0}]}));

// Verify both walks against the same wall footprints used to build the cave.
// Checking only waypoint centres missed a segment crossing the spine.
{
 const {guide}=require('../public/3d/campaign-journey.js');
 const g={zone:3,area:1,p:{},storyState:E.create()};
 C.build({G:g,seg(){},plat(){},spawn:()=>({})});
 const {entry,laboratory,west}=C.paths,t=g.storyObjects.find(o=>o.key==='ic.free');
 assert.deepEqual(entry.at(-2),west[0]);
 assert.deepEqual(laboratory.at(-1),west.at(-1));
 for(const path of [entry,laboratory,west]){
  for(let i=1;i<path.length;i++){
   const [a,b,h]=path[i-1],[x,z,y]=path[i];
   for(let n=0;n<=40;n++){
    const u=a+(x-a)*n/40,v=b+(z-b)*n/40;
    assert(!g.walls.some(o=>Math.abs(u-o.x)<o.w/2+14&&Math.abs(v-o.z)<o.d/2+14),'blocked trail at '+[u,v]);
   }
   if((i===1&&path===west)||b<=-2080)continue;
   g.p={x:a,z:b,y:h};
   const turn=guide(g,t);
   assert.deepEqual([turn.x,turn.z],[x,z],'wrong direction from '+[a,b]);
  }
 }
 g.p={x:-80,z:-1020,y:240};
 assert.equal(guide(g,t).z,-1400);
 g.p={x:1450,z:-2580,y:100};
 assert.equal(guide(g,t),t);
}
// Pack first, or a teammate picking up the pack during either opening line.
for(const place of ['before','first','press','saved']){
 reset();
 if(place==='before')assert(world('ic.notes'));
 assert(world('ic.free'));
 if(place!=='before') {
  act('open',{npc:'ellis'});
  if(place==='press'||place==='saved')assert(pick('press'));
  if(place==='saved')act('close');
  assert(world('ic.notes'));
 }
 if(!s.conversation){
  s=E.restore(s);assert(act('open',{npc:'ellis'}));
  assert.equal(E.view(s,book).lineId,'ic.ellis.wait');
 }
 assert.match(E.view(s,book).text,/seal/);
 assert(s.flags['ic.ellis.lead'],'the onward route is independent of returning to Ellis');
 for(const stale of ['help','firm','kind'])assert(!pick(stale));
 assert(pick('return'));assert(!pick('return'));assert(s.flags['ic.ellis.returned']);
 assert(!s.notes['ic.notes.quest']);
 act('close');s=E.restore(s);act('open',{npc:'ellis'});
 assert.equal(E.view(s,book).lineId,'ic.ellis.truth');
}
// Directions from a saved conversation follow the current height, even after draining.
for(const [level,frozen,open,line] of [
 [0,false,false,/Pump until/],[1,false,false,/One more/],[2,false,false,/float is level/],
 [2,true,false,/ice will hold/],[3,false,false,/Let the water out/],[0,false,true,/opened the crossing/]
]){
 reset();world('ic.free');world('ic.notes');s.flags['ic.ellis.returned']=true;
 s.items['ic.lock.level']=level;s.flags['ic.lock.frozen']=frozen;s.flags['ic.lock.open']=open;
 s.cursors.ellis={npc:'ellis',node:'ic.ellis.water'};
 act('open',{npc:'ellis'});assert.match(E.view(s,book).text,line);
}
// The winch works regardless of dialogue order. A saved conversation
// must not strand the reward behind a second promise to rescue Hugo.
for(const topic of ['silent','first','wait','ice','shared']){
 reset();assert(world('ic.hugo.find'));
 if(topic==='first'||topic==='silent')assert(world('ic.rope'));
 if(topic!=='silent'){
  act('open',{npc:'hugo'});
  if(topic==='first')assert.match(E.view(s,book).text,/found my rope/);
  else {assert(pick('help'));assert.match(E.view(s,book).text,/orange flags/)}
  if(topic==='ice'||topic==='shared')assert(pick('hint'));
  if(topic!=='shared')act('close');
 }
 assert(!world('ic.hugo.rope'));world('ic.hugo.brace');
 if(!s.flags['ic.rope'])assert(world('ic.rope'));
 assert(world('ic.hugo.rope'));
 if(!s.conversation){s=E.restore(s);assert(act('open',{npc:'hugo'}))}
 assert.match(E.view(s,book).text,/all right/);assert(!pick('help'));
 assert(pick('safe'));assert(!pick('safe'));act('close');
 assert(!world('ic.hugo.rope'));assert(!C.ready(s));assert(world('ic.channel.plug'));
 s=E.restore(s);act('open',{npc:'hugo'});assert(pick('clue'));
 assert.match(E.view(s,book).text,/already dropped/);assert(!pick('safe'));
 assert.deepEqual(Object.keys(s.rewards),['ic.hugo.FF-03']);
}
{
 const g={p:{},qs:{},storyState:E.create()},floors=[];
 C.build({G:g,seg(){},plat:(x,z,h,w,d)=>floors.push({x,z,h,w,d}),spawn:()=>({})});
 const top=(x,z)=>Math.max(...floors.filter(o=>Math.abs(o.x-x)<o.w/2&&Math.abs(o.z-z)<o.d/2).map(o=>o.h));
 const h=g.storyNpcs.find(n=>n.id==='hugo');
 assert.equal(top(h.x,h.z),42);
 for(const [x,z,bank] of [[1495,-2748,top(1580,-2748)],[1445,-2574,top(1445,-2520)]]){
  assert(top(x,z)-h.y<=36&&bank-top(x,z)<=36&&bank>=100);
 }
 for(const path of [C.paths.lookout,C.paths.rope,C.wayOut]){
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[u,v]=path[i];
   for(let j=0;j<=30;j++){
    const x=a+(u-a)*j/30,z=b+(v-b)*j/30;
    assert(top(x,z)>=100,'route drops into pocket');
    assert(!g.walls.some(o=>Math.abs(x-o.x)<o.w/2+14&&Math.abs(z-o.z)<o.d/2+14),'blocked east trail');
   }
  }
 }
 const rescued=E.restore(s);
 C.apply(g,{rescueT:1.35},rescued);assert(h.y>42&&h.y<100&&!h.available);
 C.apply(g,{rescueT:C.climbTime},rescued);assert.equal(h.y,100);assert(h.available);
 delete g.iceCaves.remote;
 C.sync({G:g,state:rescued,plat(){},openWay(){}});
 assert.equal(h.x,C.wayOut.at(-1)[0]);assert(!h.walking);
}
console.log('Ice Caves passed: both approaches, both Ellis routes, delivery gate, main/optional independence, waterworks recovery, side plug and old partial state, Hugo safety order, reward deduplication, shard gates and voice graph.');
