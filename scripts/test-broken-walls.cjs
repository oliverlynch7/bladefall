const assert=require('node:assert/strict'),fs=require('node:fs');
const S=require('../public/3d/story-state.js'),K=require('../public/3d/broken-walls.js'),book=JSON.parse(fs.readFileSync('public/3d/story/broken-walls.json','utf8'));
for(const [id,n]of Object.entries(book.nodes)){assert(book.npcs[n.voice.speaker],id);assert(n.voice.context&&n.voice.direction,id);for(const c of n.choices)assert(book.nodes[c.next],c.next);}
let s=S.create(),seq=0;const act=(key)=>{const r=S.transact(s,book,{id:'k'+(++seq),type:'world',key});s=r.state;return r.changed;};
assert(!act('rk.tools'));assert(!act('rk.gate'));assert(!act('rk.trial'));assert(act('rk.wall'));assert(act('rk.trial'));assert(act('rk.trial.complete'));assert(K.shards(s).some(x=>x.id==='RK-02'));assert(!s.flags['rk.felix.quest']);assert(!act('rk.trial.complete'));
assert(!K.ready(s));s.flags['rk.help']=true;assert(act('rk.arrow'));assert(act('rk.gate'));assert(act('rk.breach'));assert(act('rk.breach.complete'));assert(act('rk.key'));assert(K.ready(s));assert(!s.flags['rk.workshop']);
const G={keep:{clock:0,elapsed:0,away:0,waves:0,trialSpawned:false},enemies:[]},state={flags:{'rk.breach.start':true}};let toasts=0,spawned=0;
const a={G,state,host:true,spawn(){const e={hp:1,dead:false};G.enemies.push(e);spawned++;return e;},complete(){},toast(){toasts++;},players:[{x:0,z:-2150,hp:10}]};
for(let i=0;i<200;i++)K.tick(a,.016);assert.equal(spawned,3);a.players[0].z=0;for(let i=0;i<1500;i++)K.tick(a,.016);assert.equal(toasts,2,'one wave announcement and only one retreat notice');assert.equal(G.keep.elapsed,0);assert.equal(G.keep.waves,0);
const before=spawned;K.tick({...a,host:false},10);assert.equal(spawned,before,'guest never spawns defenders');
console.log('Broken Walls content passed: all dialogue nodes, independent chamber route, key route without Felix, guarded progression, once-only challenge, finite retreat notice and host-only spawns.');

// Ask who is behind the wall or go straight to work. Both paths should
// accept the rescue once and retain every existing route to the breach.
for(const ask of [true,false])for(const path of ['arrow','inside','battered']){
 let state=S.create(),serial=0;
 const send=(type,data={})=>{
  const event={type,id:'guard.'+(++serial),...data};
  const r=S.transact(state,book,event);
  assert(r.changed,JSON.stringify(event));state=r.state;
  assert(!S.transact(state,book,event).changed);
 };
 const visit=()=>send('open',{npc:'grant'}),close=()=>send('close');
 const view=()=>S.view(state,book),choose=choice=>send('choose',{line:view().lineId,choice});
 const world=key=>send('world',{key:'rk.'+key});
 visit();
 if(ask){choose('who');assert.match(view().text,/masons/);choose('back');}
 else choose('help');
 assert(state.flags['rk.help']);assert(state.notes['rk.rescue']);
 assert.match(view().text,/east stairs/);assert(!view().choices.some(x=>x.id==='below'));
 choose('other');assert.match(view().text,/kitchen/);close();
 // Loading a saved cursor after somebody else opens the gate must not
 // send players back up the stairs or bypass the actual rescue.
 if(path==='arrow'){
  world('arrow');visit();assert.match(view().text,/side gate/);close();world('gate');
 }else if(path==='inside')world('inside');
 else{world('ram');visit();assert.match(view().text,/crossbar/);close();world('battered');}
 state=S.restore(JSON.parse(JSON.stringify(state)));
 visit();assert.match(view().text,/Ring the breach bell/);choose('below');close();
 world('breach');visit();assert.match(view().text,/fall back/);close();
 world('breach.complete');visit();assert.match(view().text,/All three/);
 choose('back');assert.match(view().text,/jail key/);close();
 world(ask?'wheel':'key');visit();
 assert.match(view().text,/way down is open/);assert(!view().choices.some(x=>!x.end));
 assert(!state.flags['rk.felix.quest']);
}
console.log('Grant: both replies, all three breaches, crossing and both dungeon entrances passed.');

// Felix can be met before starting the rescue or after finding the tools,
// including a restored visit when the other player already opened the gate.
for(const early of [false,true])for(const wall of [false,true]){
 let state=S.create(),serial=0;
 const send=(type,data={})=>{
  const event={type,id:'smith.'+(++serial),...data};
  const r=S.transact(state,book,event);
  assert(r.changed,JSON.stringify(event));state=r.state;
  assert(!S.transact(state,book,event).changed);
 };
 const visit=()=>send('open',{npc:'felix'}),close=()=>send('close');
 const view=()=>S.view(state,book),choose=choice=>send('choose',{line:view().lineId,choice});
 const world=key=>send('world',{key:'rk.'+key});
 if(wall)world('wall');
 if(!early){
  visit();assert.equal(view().lineId,'rk.felix.first');
  if(wall){choose('chamber');assert.match(view().text,/beat me/);choose('back');}
  else choose('help');
  assert.match(view().text,/green/);choose('high');assert.match(view().text,/blue flags/);
  choose('back');assert.equal(view().lineId,'rk.felix.plan');close();
 }
 world('timing');
 if(!early){visit();assert.match(view().text,/crate/);assert(!view().choices.some(c=>c.id==='high'));close();}
 world('tools');state=S.restore(JSON.parse(JSON.stringify(state)));
 visit();assert.match(view().text,/bent tip/);assert.deepEqual(view().choices.map(x=>x.id),['return']);
 choose('return');assert.equal(view().lineId,'rk.felix.reward');
 assert.equal(view().text.includes('without me'),wall);
 assert(state.flags['rk.felix.quest']&&state.flags['rk.felix.returned']&&state.flags['rk.chamber']);
 assert(!state.flags['rk.help']&&!state.flags['rk.cells']);
 const earned=JSON.stringify(state.rewards);
 assert(earned.includes('rk.felix.lockpick'));close();visit();
 assert.equal(view().lineId,'rk.felix.done');assert(!view().choices.some(c=>c.id==='return'));
 assert.equal(JSON.stringify(state.rewards),earned);
}
console.log('Felix: both chamber states, early find, restored cursor, high walk, hand-in and repeat visits passed.');
