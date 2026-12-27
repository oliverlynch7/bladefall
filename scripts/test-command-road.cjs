const assert=require('node:assert/strict');
const C=require('../public/3d/command-road.js'),Gates=require('../public/3d/castle-gates.js');
const S=require('../public/3d/story-state.js'),book=require('../public/3d/story/castle-gates.json');
for(const quiet of [true,false])for(const crew of [true,false]){
 const p={x:0,z:-5500,y:280,hp:100};
 const g={castleGates:{},obstacles:[],walls:[],enemies:[],storyObjects:[],bounds:{},storyState:S.create(),p};
 const s=g.storyState;
 C.install(g,crew?{frontier:{abbey:{safe:true}}}:{});
 const signal=g.storyObjects[0],k=g.castleGates.column;
 assert(!C.show(g,signal));assert(!C.ready(g));assert(!C.available(g));
 Object.assign(s.flags,{'cg.disguise':quiet,'cg.alarm':!quiet,'cg.entry':true});
 assert(C.show(g,signal));
 const api={party:[p],spawn(type,x,z){const e={type,x,z,hp:10};g.enemies.push(e);return e},toast(){}};
 const step=(n,ctx=api)=>{for(let i=0;i<n;i++)C.tick(g,.05,ctx)};
 step(100);assert.equal(k.wave,0);
 p.z=-5799;step(300,{...api,party:null});assert.equal(g.enemies.length,0);
 step(5);assert.equal(k.wave,1);assert(!Gates.available('cg.signal',g));
 p.z=-5480;step(150);assert.equal(g.enemies.length,4);
 const first=g.enemies[0];first.hp=1;first.y=-30;step(1);assert.equal(first.y,280);assert.equal(first.hp,1);
 const kill=()=>{for(const e of g.enemies)e.dead=true;step(60)};
 kill();assert.equal(k.wave,1);p.z=-6175;step(42);assert.equal(k.wave,quiet?1:2);
 kill();p.z=-6640;step(40);assert.equal(k.wave,3);assert(!C.available(g));
 kill();assert(Gates.available('cg.signal',g));
 const remote={castleGates:{column:{}}};C.apply(remote,C.wire(g));assert.equal(remote.castleGates.column.count,0);
 const event=id=>S.transact(g.storyState,book,{id,type:'world',key:'cg.signal'});
 const r=event('first');assert(r.changed);g.storyState=r.state;step(510);assert(!event('retry').changed);
 assert(C.ready(g)&&!C.show(g,signal)&&!g.walls.some(o=>o.relayGate));
 assert.equal(g.enemies.length,12-(quiet?4:0)-Number(crew));
 // A continuous center lane leads both ways between the posts.
 for(let z=-5860;z>=-7780;z-=10){
  assert(g.obstacles.some(o=>Math.abs(52-o.x)<o.w/2&&Math.abs(z-o.z)<=o.d/2));
  assert(!g.walls.some(o=>Math.abs(52-o.x)<o.w/2+14&&Math.abs(z-o.z)<o.d/2+14),'No low barrier '+z);
 }
}
console.log('Both banner routes, supported and solo, checked for retreat, completion, finite enemy counts, host ownership and replay.');
