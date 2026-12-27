const assert=require('node:assert/strict');
const M=require('../public/3d/spillway.js'),W=require('../public/3d/whiteout.js');
const S=require('../public/3d/story-state.js'),book=require('../public/3d/story/snowbound-peaks.json');
function pilot(M,r,line){
 const s=r.s, v=r.speed, aim=Math.min(M.END,s+v*.21);
 let x=M.center(aim,line==='arch');
 if(s>1480&&s<2000){
  const u=Math.max(0,Math.min(1,(aim-1650)/350));
  x=M.center(Math.min(1999,aim))*(1-u)+(line==='arch'?128:-104)*u;
 }
 return Math.max(-1,Math.min(1,(x-r.x-.12*r.v)/44));
}

for(const choice of ['camp','ridge']){
 const g={p:{x:-1580,y:221,z:-1210,hp:30},peaks:{},storyState:S.create(),storyObjects:[],healpads:[]};
 W.install(g);
 const notes=[];W.step(g,.16,o=>notes.push(o),()=>{});
 assert.deepEqual(notes.map(o=>o.at),[0,0,.34,.34]);
 assert.equal(g.storyObjects.length,2);
 for(const key of [choice,choice==='camp'?'ridge':'camp']){
  const r=S.transact(g.storyState,book,{id:key,type:'world',key:'ff.stay.'+key});
  assert.equal(r.changed,key===choice);g.storyState=r.state;
 }
 for(let i=0;i<48;i++)W.step(g,.1,()=>assert.fail('bell after rescue'),()=>{});
 assert(g.storyObjects.every(o=>!W.available(g,o)));
 assert.equal(g.healpads.length,choice==='camp'?1:0);
 assert.equal(W.sheltered(g,{x:-2015,y:220,z:-1300}),choice==='camp');
 assert.equal(W.sheltered(g,{x:0,y:740,z:-4625}),choice==='ridge');
 assert(!W.sheltered(g,{x:0,y:350,z:-4610}));
}
function stage(){return {zone:3,area:-1,storyState:S.create(),frostOfficers:{},p:{onGround:true,hp:60}}}
const fresh=stage();Object.assign(fresh.p,W.flank);assert(!W.action(fresh));
assert(!W.board(fresh,'flank',M));assert(!W.board(fresh,'lift',M));
for(const hz of [24,30,60,144]){
 for(const line of ['arch','shelf']){
  const g=stage(),cp={zone:3,area:-1,storyState:S.create()};
  assert(M.begin(g));let r=g.iceRun;
  for(let i=0;i<20*hz&&r.active;i++)M.step(g,1/hz,pilot(M,r,line),0);
  assert.equal(r.route,line);assert.equal(r.falls,0);
  let writes=0;W.remember(g,cp,()=>writes++);assert.equal(writes,1);
  const reload=stage();reload.storyState=S.restore(cp.storyState);Object.assign(reload.p,W.flank);
  assert.equal(W.action(reload),line==='arch'?'flank':undefined);
  if(line==='arch'){
   assert(W.board(reload,'flank',M));for(let j=0;j<3*hz;j++)W.ride(reload,1/hz,M);
   assert.equal(reload.p.x,620);assert.equal(reload.p.y,180);
   Object.assign(reload.p,W.flank);assert(!W.action(reload));
  }
  Object.assign(reload.p,W.lift);assert(!W.action(reload));
  reload.portal={};assert(W.board(reload,'lift',M));
  for(let j=0;j<8*hz&&reload.iceRun.transit;j++)W.ride(reload,1/hz,M);
  r=reload.iceRun;assert(r.returning&&r.active);
  for(let j=0;j<25*hz&&r.active;j++)M.step(reload,1/hz,pilot(M,r,line),0);
  assert(!r.active&&r.falls===0&&reload.portal);
 }
 const g=stage();M.begin(g);const r=g.iceRun;
 for(let i=0;i<12*hz&&!r.reset;i++)M.step(g,1/hz,pilot(M,r,'shelf'),1);
 assert(r.caught&&r.falls===1);
 for(let i=0;i<26*hz&&r.active;i++)M.step(g,1/hz,pilot(M,r,'shelf'),0);
 assert(!r.active&&r.falls===1);
}
console.log('Whiteout · two canvas choices, two exits, four rates, avalanche recovery, fresh and restored service access, officer flank and return lap passed.');
