const archivedChoice=require('./legacy-dialogue-fixture.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('../public/3d/story-state.js'),C=require('../public/3d/long-ascent.js'),book=JSON.parse(fs.readFileSync('public/3d/story/long-ascent.json','utf8'));
let s,n=0;const reset=()=>s=E.create(),act=(type,x={})=>{const r=E.transact(s,book,{id:'la-test-'+ ++n,type,...x});s=r.state;return r.changed},world=k=>act('world',{key:'la.'+k}),talk=cs=>{assert(act('open',{npc:'miles'}));for(const choice of cs){if(!s.conversation)assert(act('open',{npc:'miles'}),'return to Miles for another topic');if(choice==='refuse')s=archivedChoice(E,book,s,choice,'legacy-'+ ++n);else assert(act('choose',{line:s.conversation.node,choice}),choice);}act('close');};
reset();assert(!world('summit'));world('lower');assert(!world('summit'));world('upper');assert(world('summit'));assert(C.ready(s));assert(!s.flags['la.cells']);
reset();assert(world('cells'));assert.equal(s.rewards['la.workers.CD-04'].kind,'rift_shard');assert(!world('cells'));assert.equal(s.quests['la.workers'],'complete');
reset();talk(['help','workers','accept','refuse','sorry','accept']);assert(s.flags['la.workers.known']);world('cells');talk(['safe','refuge','back']);assert(s.flags['la.cells']);
reset();assert(!world('vault.brake'));world('cells');assert(world('vault.brake'));assert(s.flags['la.vault.open']);assert(!world('vault.brake'));assert.deepEqual(C.shards(s).map(q=>q.id),['CD-03','CD-05']);
for(const [id,line]of Object.entries(book.nodes)){assert(book.npcs[line.voice.speaker]);for(const c of line.choices)assert(book.nodes[c.next],id);assert(!/you are.*Bladeborn|Ian.s Blade|cut the (?:void|binding)/i.test(line.text));}
const G={enemies:[],p:{}},spawn=(kind,x,z)=>{const e={kind,x,z,hp:10};G.enemies.push(e);return e;};C.build({G,plat:(x,z,h,w,d,extra)=>G.obstacles.push({x,z,h,w,d,...extra}),spawn});assert.equal(G.enemies.length,16);
assert.equal(G.camYaw,G.p.yaw);
assert(Math.sin(G.camYaw)>.97&&Math.cos(G.camYaw)>.1,'spawn faces the first flight');
const edge=G.walls.find(w=>w.ascentTag==='foot');
assert(edge&&edge.z<G.p.z-100&&edge.y0===0&&edge.h>40&&!edge.invisible);
const sign=G.storyObjects.find(obj=>obj.key==='la.notice');
assert(Math.abs(Math.cos(G.camYaw)*(sign.x-G.p.x)-Math.sin(G.camYaw)*(sign.z-G.p.z))>90,'clear of the opening walk');
assert.equal(G.p.y,0);assert.equal(G.portalPos.y,2000);assert(G.enemies.every(e=>e.authoredStorey));assert.equal(C.available('la.cells',G),false);G.enemies.forEach(e=>e.dead=true);assert(C.available('la.cells',G));G.ascent.lift=true;C.ride(G,true);C.tick(G,3);assert.equal(G.p.y,1250);C.ride(G,false);C.tick(G,3);assert.equal(G.p.y,250);
assert.equal(G.ascent.vaultSteps.length,6);assert(G.obstacles.filter(o=>o.vaultRack).length===6);
// A 110 by 125 buttress and the ornamental ribs must remain inside
// the stair's innermost corner, including the foot and summit landings.
const inner=Math.min(...G.obstacles.filter(o=>o.checkpoint).map(o=>
 Math.hypot(Math.max(0,Math.abs(o.x)-o.w/2),Math.max(0,Math.abs(o.z)-o.d/2))));
assert(Number.isFinite(inner)&&C.shaftRadius+Math.hypot(55,62.5)+24<inner);
require('../public/3d/campaign-geography.js').apply(Object.assign(G,{area:1}),'castle');
const ribs=G.deco.filter(d=>d.craftId?.startsWith('geo-tower-rib-'));
assert(ribs.length>1);
for(const d of ribs)assert(Math.hypot(d.x,d.z)+Math.hypot(d.w,d.d)/2+24<inner);
console.log('Long Ascent passed: sequential catches, independent/shared rescue, dialogue branches/resume, permanent puzzle latch, physical shards, authored storeys and returning service lift.');
