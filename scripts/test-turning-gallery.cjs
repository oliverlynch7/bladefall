const assert=require('node:assert/strict');
const D=require('../public/3d/turning-gallery.js');
const S=require('../public/3d/story-state.js'),book=require('../public/3d/story/sky-library.json');
let seq=0;
for(const rate of [24,30,60,144]){
 const g={library:{},bounds:{maxZ:850},storyState:S.create(),storyObjects:[],obstacles:[],cam:{},p:{}};
 D.install(g);assert(g.startPos.z>2450);
 const k=g.library.dial;
 const act=key=>{
  const r=S.transact(g.storyState,book,{id:'arc'+(++seq),type:'world',key});g.storyState=r.state;return r.changed;
 };
 assert(act('sl.atlas'));assert(!act('sl.atlas'));
 Object.assign(g.p,{x:350,z:D.Z,y:D.H,onGround:true});
 const moon=g.storyObjects.find(o=>o.key==='sl.call.east');
 const sun=g.storyObjects.find(o=>o.key==='sl.call.north');
 for(let i=0;i<4;i++){
  assert.equal(D.show(g,moon),i%2===1);assert.equal(D.show(g,sun),i%2===0);
  assert(act(i%2?'sl.call.east':'sl.rotate'));
  for(let n=0;n<2*rate;n++){
   D.tick(g,1/rate);
   if(n<rate)assert(!D.show(g,moon)&&!D.show(g,sun));
   assert(Math.abs(Math.hypot(g.p.x,g.p.z-D.Z)-350)<.001);
   assert(k.wings.some(q=>Math.hypot(q.x-g.p.x,q.z-g.p.z)<36));
  }
  assert.equal(k.t,0);assert.equal(k.n,i+1);
 }
 assert(Math.abs(g.p.x-350)<.001&&Math.abs(g.p.z-D.Z)<.001);
 Object.assign(g.p,{x:324,y:12,z:D.Z});D.tick(g,.016);assert.equal(g.p.y,D.H);
 const old={storyState:S.create(),library:{},bounds:{maxZ:850},storyObjects:[],obstacles:[],p:{x:0,z:-1300,y:200}};
 old.storyState.flags['sl.access']=true;D.install(old);assert.equal(old.p.z,-1300);
}
console.log('Astronomer’s dial, calls, catch, atlas and old library save passed at 24–144 Hz.');
