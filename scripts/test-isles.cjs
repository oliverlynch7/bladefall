const assert=require('node:assert/strict');
const T=require('../public/3d/traversal.js');
const I=require('../public/3d/isles.js');
assert(!I.unlocked({zoneMax:4}));assert(I.unlocked({zoneMax:5}));
assert.deepEqual(I.restore({won:true}),{rigged:true,trimmed:true,charted:true,won:true});
assert.deepEqual(I.restore({trimmed:'1',won:1}),I.restore());
for(const hz of [30,60,120]){
 const g={p:{r:13,h:44},segments:[],walls:[],cam:{},time:0},m={};
 let wins=0,hits=0,returns=0;
 const api={spawn(type,x,z,y,hp,dmg){return {x,z,y,hp,maxHp:hp,dmg}},tell(){},sound(){},save(){},burst(){},bell(){},
  hurt(){hits++},leave(){returns++},winIsles(){wins++},clear(){return true}};
 const r=I.build(g,m,api),p=g.p,e=r.captain;
 const tick=t=>{for(let j=0;j<Math.round(hz*t);j++){I.step(g,1/hz,api);g.time+=1/hz}};
 function at(q){Object.assign(p,q,{onGround:true});tick(.05)}
 function use(q){
  at(q);const it=I.interact(g,api);assert(it,JSON.stringify(q));it.act();
 }
 at(I.lines[0][0]);assert(!I.interact(g,api));use(I.rook);assert(r.state.rigged);
 use(I.lines[0][0]);tick(4);assert.equal(r.pier,1);
 use(I.lines[1][0]);tick(3);assert.equal(r.pier,1);assert(!r.state.charted);assert.equal(p.y,68);
 use(I.trim);assert(r.state.trimmed);
 for(const [i,side,pier] of [[1,0,2],[1,1,1],[0,1,0],[0,0,1],[1,0,2]]){
  use(I.lines[i][side]);tick(4);assert.equal(r.pier,pier);
 }
 assert(r.state.charted);at(I.moor);assert(T.grab(g,r.rope));T.drop(g);p.y=-48;I.reset(g,api);assert.equal(p.z,-565);assert.equal(p.y,108);
 at(I.board);assert.equal(r.pier,3);
 // Sable can lose both masts. After that the same shot reaches the player
 // unless intercepted by a rolling crate.
 function fire(x,z,dx,dz){r.shots.push({x,y:149,z,dx,dz,dy:0,life:1.5});tick(.42)}
 for(const b of r.blocks.filter(q=>q.mast)){
  fire(b.wall.x,-1390,0,-1);assert(b.broken);assert(!g.walls.includes(b.wall));
 }
 assert.equal(g.walls.length,2);
 const box=r.blocks[0];at({x:box.wall.x,y:108,z:-1161});fire(p.x,-1345,0,1);assert.equal(hits,0);
 at({x:0,y:108,z:-1161});fire(p.x,-1345,0,1);assert.equal(hits,1);
 use(r.weights[1]);tick(.53);assert(r.ship.roll>.06);assert.equal(e.captain.phase,'slip');
 assert(box.offset< -206);assert.equal(p.y,I.height(r.ship,p.x));assert.equal(e.y,I.height(r.ship,e.x));
 use(r.weights[0]);tick(3);assert(r.ship.roll<-.12);assert(box.offset>0);
 Object.assign(e,{x:p.x-62,z:p.z,y:p.y});e.captain.t=0;e.captain.phase='pace';
 for(let j=0;j<hz*.89;j++)I.defend(g,e,1/hz,121,api);
 assert.equal(hits,2);
 p.y=-39;I.reset(g,api);assert.equal(p.z,I.board.z);
 e.dead=true;tick(3);assert.equal(wins,1);assert(r.state.won);
 use(r.pickup);assert.equal(returns,1);
 const again=I.build({...g,walls:[],segments:[]},m,api);assert(!again.captain);assert(again.state.won);
}
console.log('Isles 30/60/120 Hz. Trim, both directions, missed glider and swing, mast loss, cover, cutlass, two ballast changes, boarding recovery, reward and return passed.');
