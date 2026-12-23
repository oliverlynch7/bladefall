const assert=require('node:assert/strict'),fs=require('node:fs'),S=require('../public/3d/story-state.js'),C=require('../public/3d/lost-canyon.js');
const book=JSON.parse(fs.readFileSync('public/3d/story/lost-canyon.json','utf8'));let s=S.create(),seq=0;
function act(type,fields){const r=S.transact(s,book,{id:'lc-test-'+ ++seq,type,...fields});s=r.state;return r.changed;}
const world=key=>act('world',{key}),open=npc=>act('open',{npc}),choose=choice=>{if(!s.conversation)assert(open('ruth'),'reopen Ruth after a completed response');return act('choose',{line:s.conversation.node,choice});},close=()=>act('close');
// The old hostile route and Ruth's repair are still reachable through legacy saves.
function legacyChoice(choice){
 const line=s.conversation.node,original=structuredClone(book);
 assert(!choose(choice),'retired option '+choice+' must remain hidden');
 Object.assign(original.nodes[line].choices.find(q=>q.id===choice),{retired:false,priority:-1});
 const r=S.transact(s,original,{id:'legacy-'+ ++seq,type:'choose',line,choice});
 assert(r.changed);s=S.restore(r.state);
}
open('ward');assert(!choose('orders'));legacyChoice('bluff');assert(s.flags['lc.gate.fight']);close();world('lc.orders');open('ward');assert(!choose('orders'));close();assert(world('lc.side'));assert(s.flags['lc.entry']);
s=S.create();world('lc.orders');open('ward');choose('orders');assert(s.flags['lc.entry']&&!s.flags['lc.gate.fight']);close();
assert(!world('lc.cage.south'));open('ruth');legacyChoice('curt');close();assert(s.flags['lc.rescue']);world('lc.cage.south');assert(s.flags['lc.alarm.called']);world('lc.alarm');world('lc.cage.north');assert(s.flags['lc.north.open']&&!s.flags['lc.north']&&!C.ready(s));assert(!world('lc.escape'));world('lc.north.complete');assert(s.flags['lc.north']);world('lc.escape');assert(C.ready(s));world('lc.cage.extra');open('ruth');choose('back');assert(!choose('reward'));choose('repair');assert(!choose('water'));close();world('lc.water');open('ruth');assert(choose('water'));choose('back');choose('back');assert(choose('reward'));assert(s.rewards['lc.ruth.HP-03']);choose('back');choose('back');choose('back');assert(!choose('reward'));close();
s=S.create();open('ruth');assert(choose('help'));close();world('lc.alarm');world('lc.cage.north');world('lc.cage.south');assert(!s.flags['lc.alarm.called'],'quiet rescue must not spawn alarm response');
assert(!world('lc.rail.north'),'removed direction handles must not unlock the store');assert(!s.flags['lc.rail.open']);assert.deepEqual(C.cartAt(0),{x:-2280,z:-3830});assert.deepEqual(C.cartAt(1),{x:-1750,z:-3100});assert.deepEqual(C.cartAt(350/1260),{x:-2280,z:-3480});assert(world('lc.rail.release'));assert(s.flags['lc.rail.open']);assert(!world('lc.rail.release'),'the brake cannot grant a second reward');assert.deepEqual(C.shards(s).map(x=>x.id),['HP-04']);
for(const [id,n]of Object.entries(book.nodes)){assert(n.voice.speaker in book.npcs);assert(n.voice.context&&n.voice.direction);for(const c of n.choices)assert(c.next in book.nodes,id+': '+c.next);}
assert(!C.available('lc.cage.south',{enemies:[{canyonGuard:'south',hp:10}]},s));assert(C.available('lc.cage.south',{enemies:[{canyonGuard:'south',hp:0,dead:true}]},s));
console.log('Lost Canyon: order/bluff/side routes, required rescues, alarm order, Ruth consequence/repair, single shard reward, one-time freight brake and guard gates passed.');
