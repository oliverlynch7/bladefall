const archivedChoice=require('./legacy-dialogue-fixture.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('../public/3d/story-state.js'),P=require('../public/3d/snowbound-peaks.js'),book=JSON.parse(fs.readFileSync('public/3d/story/snowbound-peaks.json'));
let s,n=0;const reset=()=>s=E.create(),act=(type,x={})=>{const r=E.transact(s,book,{id:'snow-'+ ++n,type,...x});s=r.state;return r.changed},world=key=>act('world',{key}),pick=choice=>act('choose',{line:s.conversation.node,choice});
for(const blunt of [false,true]){reset();assert(!world('ff.cave'));world('ff.trail');act('open',{npc:'heath'});if(blunt){s=archivedChoice(E,book,s,'blunt','legacy-'+ ++n);pick('listen');}else pick('help');assert(!pick('return'));act('close');world('ff.part');act('open',{npc:'heath'});pick('return');assert(s.flags['ff.heater']);pick('next');act('close');world('ff.reflect.clue');assert(!world('ff.cave'));assert(world('ff.reflect.3'));assert(s.flags['ff.reflect.open']);assert(world('ff.cave'));assert(P.ready(s));assert(!s.flags['ff.cache'],'optional ridge not required');}
reset();assert(world('ff.reflect.3'));assert(!world('ff.reflect.3'));assert(!world('ff.cave'),'anchor alone cannot open the cave');
reset();assert(world('ff.camp.release'));assert(!world('ff.camp.release'));
reset();assert(!world('ff.cache'));world('ff.camp');assert(world('ff.camp.release'));assert(s.flags['ff.camp.open']);assert(world('ff.cache'));assert(!world('ff.cache'));assert.deepEqual(P.shards(s).map(x=>x.id),['FF-01','FF-02']);assert.deepEqual(P.shards(s)[1],{id:'FF-02',x:-680,z:-3485,y:810});assert.equal(E.restore(s).flags['ff.cache'],true);
for(const [id,line]of Object.entries(book.nodes)){assert(line.voice.speaker&&line.voice.context,id);for(const c of line.choices)assert(book.nodes[c.next],id);}
assert.equal(P.wind(2).push,0);assert.equal(P.wind(6).phase,'warning');assert.equal(P.wind(8).phase,'gust');assert.equal(P.wind(14).push,0);

// A saved lore cursor must not send someone back for an item they carry.
// Test both ways of repairing the bridge, plus flags arriving out of order.
for(const route of ['winch','heath']){
 reset();act('open',{npc:'heath'});pick('help');pick('ellis');act('close');
 assert(world('ff.part'));assert(act('open',{npc:'heath'}));
 let view=E.view(s,book);assert.match(view.text,/found the coil/);
 assert(view.choices.some(c=>c.id==='return'));
 if(route==='winch'){act('close');assert(world('ff.heater'))}
 else{assert(pick('return'));act('close')}
 assert(s.flags['ff.heater']);assert(act('open',{npc:'heath'}));
 view=E.view(s,book);assert.match(view.text,/bridge is down/);
 assert(!view.choices.some(c=>c.id==='return'));
 assert(!pick('return'));assert(pick('entrance'));assert(s.notes['ff.signal']);
 act('close');assert(world('ff.reflect.3'));assert(act('open',{npc:'heath'}));
 assert.match(E.view(s,book).text,/entrance is clear/);
}
for(const [stake,line] of [['camp',/rope team/],['ridge',/canvas/]]){
 reset();assert(world('ff.stay.'+stake));
 act('open',{npc:'heath'});pick('help');assert(pick('wind'));
 assert.match(E.view(s,book).text,line);
}
{
 const {mountainKitchen}=require('../public/3d/excursions.js');
 const trader={id:'roadtrader'},g={storyState:{flags:{}}};
 let gold=4,served=0;
 const scene=(found=false,hungry=true)=>mountainKitchen(g,{trader,found},4,{
  hungry:()=>hungry,gold:()=>gold,serve:n=>{gold-=n;served++;return true}
 });
 let a=scene(),v=a.turn();
 assert.equal(gold,4);assert.deepEqual(v.choices.map(c=>c.id),['soup','trail','lift']);
 v=a.choose(v.lineId,'lift');assert.match(v.text,/stones/);assert.equal(gold,4);
 assert.equal(v.choices[0].id,'soup');const bowl=a.choose(v.lineId,'soup');
 assert(bowl.lastChoice.includes('4 gold'));assert.equal(gold,0);
 assert.equal(bowl.choices.length,1);assert.equal(served,1);
 gold=4;assert(!a.choose(v.lineId,'soup'));assert.equal(gold,4);
 v=scene(true,false).turn();assert.deepEqual(v.choices.map(c=>c.id),['trail','embers']);
 g.storyState.flags['ff.heater']=true;gold=1;
 v=scene().turn();assert.deepEqual(v.choices.map(c=>c.id),['lift']);
 assert.equal(served,1);
}
console.log('Snowbound passed: both Heath branches, delivery gate, cornice release, optional ridge reward, replay safety, two physical shards, voice graph and gust phases.');
