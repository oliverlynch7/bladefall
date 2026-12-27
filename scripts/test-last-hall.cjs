const assert=require('node:assert/strict');
const S=require('../public/3d/story-state.js'),book=require('../public/3d/story/long-ascent.json');
const H=require('../public/3d/last-hall.js'),K=require('../public/3d/final-king.js');
function scene(){
 const g={p:{x:0,z:1460,y:2000,hp:100},enemies:[],storyState:S.create(),ascent:{},bounds:{},obstacles:[],walls:[],storyObjects:[]};
 H.install(g);return g;
}
for(const hz of [24,30,60,144])for(const cover of [true,false]){
 const g=scene(),p=g.p,guest=scene(),k=g.ascent.hall;
 const tick=(n,move=false)=>{
  for(let i=0;i<Math.round(n*hz);i++){
   const api={party:[p],hurt:(_,d)=>p.hp-=Math.round(d*100),notice:()=>{}};
   H.tick(g,1/hz,api);H.apply(guest,H.wire(g));H.tick(guest,1/hz,{...api,hurt:()=>{},party:null});
   if(move)p.x+=1/hz*125;
  }
 };
 tick(1);assert(!k.age);assert(!H.ready(g));
 g.storyState.flags['la.summit']=guest.storyState.flags['la.summit']=true;
 assert(H.show(g,g.storyObjects[0]));if(cover)p.x=-123;
 tick(2);assert.equal(k.actors.length,7);assert.equal(k.king.akState,'wind');
 tick(1.55);assert(k.escort[0].y>2000);assert(k.broken&&guest.ascent.hall.broken);
 assert.equal(g.obstacles.filter(o=>o.hall==='fracture').length,0);
 assert.equal(p.hp,cover?100:85);
 Object.assign(p,{x:-288,z:2060});tick(2.7,cover);
 assert.equal(k.seq,1);assert.equal(k.actors.length,1);
 assert.equal(p.hp,cover?100:72);
 p.z=1510;tick(4);assert.equal(k.seq,1);
 p.z=2700;tick(3,cover);assert.equal(p.hp,cover?100:59);
 tick(12);assert.equal(k.seq,2);assert.equal(p.hp,cover?100:59);
 const q=S.transact(g.storyState,book,{type:'world',key:'la.crossed',id:'latch'});assert(q.changed);
 g.storyState=q.state;tick(1);assert(H.ready(g)&&!H.show(g,g.storyObjects[0])&&!k.actors.length);
}
const c=K.newCharge(),crew=['leader','friend'];let seq=0;
const send=(type,actor=crew[0])=>K.command(c,actor,{seq:++seq,type},crew);
send('start');K.chargeStep(c,.64);
for(let i=0;i<8;i++){
 assert(K.pulse(c));assert(send('press'));assert(!K.pulse(c));
 assert.equal(c.presses,Math.min(60,(i+1)*8));K.chargeStep(c,1);
}
assert.equal(c.state,'won');assert(!send('press'));
Object.assign(c,K.newCharge());send('start');K.chargeStep(c,.64);send('press');send('press','friend');
assert.equal(c.presses,9);assert(!send('press'));
console.log('Command hall: both shelter outcomes, collapse, synchronized blades, retreat, latch, timed binding and shared beat OK');
