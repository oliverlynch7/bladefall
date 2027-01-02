const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('../public/3d/story-state.js'),P=require('../public/3d/prison-dungeons.js'),book=JSON.parse(fs.readFileSync('public/3d/story/prison-dungeons.json'));
let s,n=0;const reset=()=>s=E.create(),act=(type,x={})=>{const r=E.transact(s,book,{id:'prison-'+ ++n,type,...x});s=r.state;return r.changed},world=key=>act('world',{key}),pick=choice=>act('choose',{line:s.conversation.node,choice}),talk=()=>act('open',{npc:'sly'});
const rescue=()=>{for(const key of ['kd.roster','kd.hidden','kd.free','kd.papers','kd.lift.winch','kd.lift.wound','kd.transfer'])assert(world(key),key);};
for(const branch of ['quiet','open','keep']){
 reset();talk();assert(pick('ask'));assert(pick(branch));assert(!pick(branch==='keep'?'repair':'returned'),'no early reward');act('close');rescue();assert(P.ready(s),'optional choices cannot block rescue');assert(world('kd.return'));talk();
 if(branch==='keep'){assert(pick('repair'));assert(pick('accept'));}else assert(pick('returned'));
 assert.equal(s.rewards['kd.sly.RK-04'].kind,'rift_shard');assert(!pick('returned'));assert.equal(Object.keys(s.rewards).length,1);act('close');talk();assert(!pick('returned'));act('close');assert.equal(E.restore(s).conversation,null);
}
reset();assert(world('kd.hidden'),'door never requires reading the roster');assert(!world('kd.lift.winch'),'prisoners must be freed first');world('kd.free');assert(!s.flags['kd.papers']);assert(!world('kd.lift.1'),'old weight events retired');s.items['kd.lift.mask']=5;assert(!s.flags['kd.lift.open'],'old partial mask cannot solve winch');assert(world('kd.lift.winch'));assert(!s.flags['kd.lift.open'],'gripping does not skip physical turn');assert(world('kd.lift.wound'));assert(s.flags['kd.lift.open']);world('kd.transfer');assert(P.ready(s));assert(!s.flags['kd.walter.met']);assert(!s.flags['kd.sly.reward']);
assert(!world('kd.brace.2'));assert(!world('kd.latch'));assert(!world('kd.deep.0'),'retired controls cannot change old saves');s.items['kd.deep.side.0']=1;s.items['kd.deep.side.1']=1;s.items['kd.deep.side.2']=2;assert(!s.flags['kd.deep.open'],'old partial beam state cannot solve the new crossing');assert(world('kd.depth.note'));assert(world('kd.press.brake'));assert(s.flags['kd.deep.open']);assert(!world('kd.press.brake'),'brake rewards only once');assert.deepEqual(P.shards(s).map(x=>x.id),['RK-03','RK-05']);world('kd.cache');assert(!world('kd.cache'));assert.equal(s.rewards['kd.drain.armor'].kind,'keep_armor');
for(const [id,line]of Object.entries(book.nodes)){assert(line.voice.speaker&&line.voice.context,id);for(const c of line.choices||[])if(c.next)assert(book.nodes[c.next],`${id} -> ${c.next}`);}
assert.equal(P.liftHeight(0),180);assert.equal(P.liftHeight(12),270);assert.equal(P.liftHeight(24),360);assert.equal(P.liftHeight(30),225);

// The rescued group supersedes a saved cursor on the empty cells.
const mason=()=>{assert(act('open',{npc:'walter'}));return E.view(s,book)};
reset();assert.match(mason().text,/west wall/);assert(pick('help'));act('close');
assert(world('kd.hidden'));assert.match(mason().text,/cell lock/);act('close');
assert(world('kd.free'));assert.match(mason().text,/full circle/);act('close');
for(const k of ['kd.lift.winch','kd.lift.wound','kd.transfer'])assert(world(k));
assert(!mason().choices.some(c=>c.id==='papers'));assert(pick('hall'));act('close');
for(const [place,word]of [['chapel',/candles/],['larder',/sacks/]]){
 reset();rescue();assert(world('kd.'+place));assert.match(mason().text,word);assert(pick('papers'));
 assert.match(E.view(s,book).text,/Frostfell/);assert(pick('hall'));act('close');
}
console.log('Prison story passed: Sly routes, rescue winch, retired lower weights, press brake, old partial data, shards, rewards, voice graph and lift bounds.');
