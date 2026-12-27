const assert=require('node:assert/strict');
const M=require('../public/3d/spillway.js');
function pilot(M,r,line){
 const s=r.s, v=r.speed, aim=Math.min(M.END,s+v*.21);
 let x=M.center(aim,line==='arch');
 if(s>1480&&s<2000){
  const u=Math.max(0,Math.min(1,(aim-1650)/350));
  x=M.center(Math.min(1999,aim))*(1-u)+(line==='arch'?128:-104)*u;
 }
 return Math.max(-1,Math.min(1,(x-r.x-.12*r.v)/44));
}
function world(){const g={p:{warpSerial:0},camYaw:Math.PI,frostOfficers:{}};
 assert(M.begin(g));assert(!M.begin(g));return g;}
for(const hz of [24,30,60,90,120,144]){
 let times=[];
 for(const line of ['arch','shelf']){
  const g=world(),r=g.iceRun;
  let last=g.p.y;
  for(let i=0;i<20*hz&&r.active;i++){
   M.step(g,1/hz,pilot(M,r,line),0);
   assert(Math.abs(last-g.p.y)<550/hz);
   assert.equal(g.camYaw,Math.PI);
   last=g.p.y;
  }
  assert(!r.active);assert.equal(r.falls,0);assert.equal(r.route,line);
  assert(g.p.vz < -400 && g.p.glideOut>0 && !g.p.skating);
  assert.equal(g.p.z,720);assert.equal(g.p.y,0);times.push(r.time);
 }
 assert(times[1]-times[0]>2);
}
for(const miss of ['edge','brake']){
 const g=world(),r=g.iceRun;
 for(let i=0;i<1200&&!r.reset;i++){
  M.step(g,1/60,miss==='edge'&&r.s>4070?1:pilot(M,r,'arch'),miss==='brake'&&r.fast?1:0);
 }
 assert.equal(r.falls,1);assert.equal(r.broken,miss==='brake');
 const cp=r.checkpoint;
 assert(cp>=1640&&cp<r.s&&r.s-cp<1630);
 for(let i=0;r.reset&&i<60;i++)M.step(g,1/60,0,0);
 assert(r.s>=cp&&r.s<cp+5&&g.p.skating);
 for(let i=0;r.active&&i<1350;i++)M.step(g,1/60,pilot(M,r,'shelf'),0);
 assert(!r.active&&r.falls===1);
}
const g=world();
for(let i=0;i<20*60&&!g.iceRun.falls;i++)M.step(g,1/60,0,0);
assert(g.iceRun.falls,'the spillway requires steering');
console.log('Bellglass Run passed both lines at 24–144 Hz, arch timeout, missed turn, checkpoint recovery and carry into combat.');
