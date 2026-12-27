const assert=require('node:assert/strict');
const M=require('../public/3d/traversal.js');
function testWorld(yaw){
 const x=Math.round(Math.sin(yaw)),z=Math.round(Math.cos(yaw));
 return {p:{x:0,y:66,z:0,vx:x*162,vy:-315,vz:z*162,r:13,h:44,onGround:false,jumps:1,warpSerial:1},time:0,
  x,z,obstacles:[{x:x*64,z:z*64,h:95,w:100,d:100,kind:'plat'}]};
}
for(const hz of [20,30,60,90,144]){
 for(let i=0;i<4;i++){
  const y=i*Math.PI/2;
  const grab=g=>M.miss(g,g.x,g.z);
  const step=g=>{M.step(g,g.x,g.z,{},1/hz);g.time+=1/hz};
  for(const vars of [{onGround:true},{vy:1},{vy:-12},{vy:-654},{jumps:0},{y:45},{y:94},{dead:true},{charging:true,chargeAmt:.81},{dodgeTimer:.1},{chargeDash:.1},{recoverT:.3},{vx:0,vz:0}]){
    const g=testWorld(y);Object.assign(g.p,vars);assert(!grab(g));
  }
  for(const meta of [{autoCol:true},{structure:true},{kind:'col'},{noGrab:true},{invisible:true},{beam:true}]){
    const g=testWorld(y);Object.assign(g.obstacles[0],meta);assert(!grab(g));
  }
  const beam=testWorld(y);beam.obstacles.push({x:0,z:0,w:80,d:80,y0:126,h:140});assert(!grab(beam));
  const gate=testWorld(y);gate.doors=[{x:gate.x*33,z:gate.z*33,w:5,d:5,h:180}];assert(!grab(gate));
  gate.doors[0].open=true;assert(grab(gate));gate.doors[0].open=false;step(gate);assert(!gate.grip);
  const pass=testWorld(y);assert(!M.miss(pass,pass.z,-pass.x));
  for(const sign of [-1,0,1]){
    const g=testWorld(y);assert(grab(g));
    g.x*=sign;g.z*=sign;
    for(let j=0;j<hz*.55;j++)step(g);
    assert(!g.grip);assert.equal(g.p.onGround,sign===1);
    if(sign===1){assert.equal(g.p.y,95);assert.equal(g.p.jumps,0)}
    else assert(g.p.vy<0);
  }
 }
 const g={obstacles:[],time:0};M.rig(g);
 const r=g.ropes[0];
 function fling(speed,wait){
   const g={time:0,p:{x:422,y:108,z:28,vx:0,vy:0,vz:-speed,onGround:true}};
   r.returning=null;
   assert(M.grab(g,r));
   const frame=(launch=false)=>{M.step(g,0,-1,{jumpEdge:launch},1/hz);g.time+=1/hz};
   for(let n=0;n<Math.round(hz*wait);n++)frame();
   if(wait>.12)assert(Math.abs(Math.hypot(g.p.z-10-r.z,g.p.y+42-r.y)-r.length)<1e-5);
   const q=g.grip.q;frame(true);assert(!g.grip&&!g.p.climb&&g.p.vz<0);return [q,g.p];
 }
 assert(fling(185,.32)[0]>fling(0,.32)[0]);
 const [a,early]=fling(50,.64),[b,late]=fling(50,.77);
 assert(a<b&&late.vy>early.vy&&early.vy>300);
 const p={x:422,y:108,z:-405,onGround:true,r:13,yaw:Math.PI};g.p=p;M.balance(g);assert(Number.isFinite(p.balance));p.onGround=false;M.balance(g);assert.equal(p.balance,null);
}
assert(!M.valid({type:'ledge',q:NaN}));
assert(!M.valid({type:'unrecognized',q:1}));
console.log('Five rates, four lip normals, blocked and open headroom, refusal, release, drop, swing momentum and beam tests passed.');
