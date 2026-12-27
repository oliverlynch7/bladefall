const assert=require('node:assert/strict'),M=require('../public/3d/marksman-encounter.js'),Q=require('../public/3d/quarry.js');
const S=require('../public/3d/hanging-survey.js'),T=require('../public/3d/traversal.js');
const game=()=>({p:{x:-241,z:689,y:0,r:16,onGround:true},marksmanArena:{cover:[]},obstacles:[],boss:{x:-700,z:-450,y:140,marksmanCrossing:true,h:70,markTurns:1,hp:100,maxHp:100}});
const idle=()=>{};
for(const fps of [20,30,60,120]){
 const g=game(),e=g.boss,a=g.marksmanArena,p=g.p;
 Q.install(g);const q=a.quarry;
 assert(!Q.start(g,{...p,x:129},'guest'));assert(!Q.start(g,{...p,downed:true},'guest'));
 assert(Q.start(g,p,'host'));assert(!Q.start(g,p,'guest'));
 const tick=(input={},party=[p])=>Q.step(g,1/fps,input,true,'host',party,idle);
 const wall={x:-420,y:0,z:515,r:16};
 for(let i=0;i<fps;i++)tick({},[p,wall]);
 assert(e.markWinch<.5,'do not roll a cart through a party member');
 for(let i=0;i<fps*2;i++)tick();
 assert.equal(e.markWinch,1);assert.equal(p.x,-32);assert.equal(q.loads[0].x,-149);assert(e.markSpoiled);
 assert.equal(M.coverBlock(e,p,a.cover),q.loads[0]);
 const shot={markVolley:2,x:-149,z:482,y:66,vx:0,vy:0,vz:720};
 assert.equal(M.intercept(shot,a,1/fps),q.loads[0]);
 assert(!Q.block(g,e,q.loads[0],{...shot,x:-209},1/fps));assert(!e.markRoll);
 assert(!Q.block(g,e,q.loads[1],shot,1/fps));assert(!Q.block(g,e,q.loads[0],{...shot,markVolley:0},1/fps));
 assert(Q.block(g,e,q.loads[0],shot,1/fps));assert(!Q.block(g,e,q.loads[0],shot,1/fps));
 assert(!q.bridge);assert(!M.disrupt(e,a,shot,q.loads[0]));
 for(let i=0;i<fps*2;i++)tick();
 assert(q.bridge&&e.markExposed>0&&!e.untargetable);assert.equal(M.coverBlock(e,p,a.cover),undefined);
 assert.equal(g.obstacles.filter(o=>o.quarryStair).length,16);
 const peer=game();Q.install(peer);Object.assign(peer.boss,M.snapshot(e));
 Q.step(peer,.02,{},false,'guest',[],idle);
 assert(peer.marksmanArena.quarry.bridge);assert.equal(peer.p.x,-241);
 const early=game();Q.install(early);Q.start(early,early.p,'solo');
 for(let i=0;i<fps*2;i++)Q.step(early,1/fps,{jumpEdge:i===4},true,'solo',[early.p],idle);
 assert.equal(early.boss.markWinch,1);assert(early.p.x< -125);
 const c={canyon:{},obstacles:[],storyState:{flags:{}},time:1,p:{x:718,y:329,z:-474,vx:0,vz:0,onGround:true}};
 S.install(c,(type,x,z)=>({type,x,z,hp:5}),true);
 const s=c.canyon.survey,logs=[];
 assert(T.grab(c,s.rope));
 while(c.grip&&c.grip.q<.26&&logs.length<fps*2){
  T.step(c,0,-1,{},1/fps);logs.push(c.p.z);
 }
 assert(c.p.z< -750);T.step(c,0,-1,{jumpEdge:true},1/fps);assert(c.p.vy>200&&c.p.vz< -175);
 for(let z=-470;z>=-1130;z-=5)assert(c.obstacles.some(o=>Math.abs(o.x-718)<o.w/2+4&&Math.abs(o.z-z)<o.d/2+4));
 S.warn(c,idle,[{x:570,y:329,z:-820}]);assert(!s.guard.active);
 S.warn(c,idle,[{x:570,y:132,z:-820}]);assert(s.guard.active);
}
console.log('Four rates · rope, ledge coverage, lookout, winch authorization, obstruction, release, missed and direct brake hits, stairs and late peer passed.');
