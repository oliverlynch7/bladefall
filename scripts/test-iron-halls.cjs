require('../public/3d/iron-machinery.js');
const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('../public/3d/story-state.js'),C=require('../public/3d/iron-halls.js'),book=JSON.parse(fs.readFileSync('public/3d/story/iron-halls.json'));
let s,n=0;const reset=()=>s=E.create(),act=(type,x={})=>{const r=E.transact(s,book,{id:'iron-'+ ++n,type,...x});s=r.state;return r.changed},world=key=>act('world',{key}),pick=choice=>act('choose',{line:s.conversation.node,choice});
for(const blunt of [false,true]){
 reset();assert(!world('ih.workers'));act('open',{npc:'flint'});if(blunt)assert(!pick('smash'),'retired opening is unavailable');assert(pick('help'));pick('ready');act('close');world('ih.workers');world('ih.plate');
 assert(!world('ih.line.complete'),'cart remains required');assert(!world('ih.line.1'),'retired controls cannot solve the room');assert(!C.ready(s));
 act('open',{npc:'jack'});if(blunt)assert(!pick('joke'),'retired joke is unavailable');assert(pick('help'));assert(!pick('return'));act('close');world('ih.handles');act('open',{npc:'jack'});pick('return');assert(!C.ready(s));act('close');
 assert(world('ih.line.complete'));assert(C.ready(s));assert(!s.flags['ih.flint.reward']);assert(!world('ih.line.complete'),'completion happens once');world('ih.mold');assert.equal(C.shards(s)[0].id,'ED-01');
}
for(const kind of ['sword','ranged','magic','armor']){reset();world('ih.blank');act('open',{npc:'flint'});pick('help');pick('work');pick('prize');pick('deal');pick('blank');pick(kind);assert(s.flags['ih.flint.reward']);assert.equal(s.rewards['ih.flint.ED-02'].kind,'rift_shard');assert.equal(Object.keys(s.rewards).length,2);pick('back');if(!s.conversation)act('open',{npc:'flint'});assert(!pick('blank'));}
for(const [id,line]of Object.entries(book.nodes)){assert(line.voice.speaker&&line.voice.context,id);for(const c of line.choices)assert(book.nodes[c.next],id);}
assert(!C.available('ih.workers',{iron:{},enemies:[{ironGuard:true,hp:1}]}));assert(C.phase(3,0).warn&&!C.phase(3,0).hit);assert(C.phase(4.1,0).hit);assert(!C.phase(4.5,0).hit);
console.log('Iron Halls passed: worker and cart gates, retired controls, drive-sled completion, dialogue, optional rewards, shards and voice graph.');
