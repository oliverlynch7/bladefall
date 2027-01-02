const assert=require('node:assert/strict');
const S=require('../public/3d/story-state.js'),A=require('../public/3d/story-authority.js');
const Y=require('../public/3d/broken-walls.js'),P=require('../public/3d/prison-dungeons.js');
const K=require('../public/3d/keep-siege.js');
const wall=require('../public/3d/story/broken-walls.json'),cells=require('../public/3d/story/prison-dungeons.json');
let seq=0;
function visit(area,f={}){
 const g={area,storyState:S.create(),storyObjects:[],enemies:[],obstacles:[],keepPrisoners:Array.from({length:4},(_,i)=>({x:44*i-66,y:360,z:-3470})),p:{x:44,z:-554,y:0,hp:110}};
 Object.assign(g.storyState.flags,f);
 K.install(g);
 const book=area?cells:wall;
 function act(key){
  const res=S.transact(g.storyState,book,{type:'world',key,id:'test'+(++seq)});
  g.storyState=res.state;return res.changed;
 }
 const api={players:[g.p],host:true,fire(){},burst(){},toast(){},complete:act,spawn(type,x,z){const e={type,x,z,hp:50};g.enemies.push(e);return e}};
 return {g,k:g.sortie,act,api,tick:dt=>K.tick(g,dt,api)};
}
for(const rate of [24,30,60,144]){
 const {g,k,act,api,tick}=visit(0);
 assert(!act('rk.ram'));g.storyState.flags['rk.help']=true;
 assert(!act('rk.battered'));assert(act('rk.ram'));assert(!act('rk.ram'));
 const o=g.storyObjects.find(o=>o.key==='rk.inside'),ctx={epoch:'keep',actor:'a',position:g.p,alive:true,objects:[o],canInteract:true};
 assert(!A.apply(g.storyState,wall,{epoch:'keep',event:{id:'x',key:o.key,type:'world'}},ctx).changed);
 api.host=false;tick(1/rate);assert.equal(k.push,0);api.host=true;
 let bolts=0;api.fire=()=>bolts++;
 for(let j=0;j<rate*2;j++)tick(1/rate);
 assert(k.down);assert(!g.storyState.flags['rk.gate']);
 const before=k.push;g.p.x=330;tick(1/rate);assert.equal(k.push,before);
 const shot={ramBolt:true,x:125,y:60,z:K.ramZ(k)+27,life:2};
 assert(K.blockShot(g,shot,api.burst));assert.equal(shot.life,0);
 g.p.x=44;
 for(let j=0;j<rate*4;j++){g.p.z=K.ramZ(k)+104;tick(1/rate)}
 assert(g.storyState.flags['rk.gate']);assert(bolts>=5);assert(!act('rk.inside'));
 const guest=visit(0);K.apply(guest.g,K.wire(g));assert.equal(guest.k.push,k.push);
}
for(const action of ['rk.battered','rk.inside']){
 const {g,act}=visit(0,{'rk.help':true});
 if(action==='rk.battered')act('rk.ram');
 assert(act(action));assert(act('rk.breach'));
 const pressure=action==='rk.battered'?1:-1;
 Object.assign(g,{keep:{elapsed:1,waves:0,retryT:0,clock:0},storyNpcs:[{id:'grant'}],p:{x:0,y:0,z:-1800,hp:110}});
 Y.sync({G:g,state:g.storyState});
 assert.equal(Y.warning(Y.status(g)).side,pressure);
 const wave=[];
 Y.tick({G:g,state:g.storyState,players:[g.p],host:true,toast(){},spawn(type,x,z){wave.push(x);return {}}},.51);
 assert(wave.length===3&&wave.every(x=>pressure===Math.sign(x)));
}
for(const papers of [false,true])for(const color of ['blue','red']){
 const {g,k,act,tick,api}=visit(1,{'kd.free':true});
 if(papers)assert(act('kd.papers'));
 assert(act('kd.signal.'+color));assert(!act('kd.signal.'+(color==='blue'?'red':'blue')));
 assert(act('kd.lift.wound'));assert(act('kd.transfer'));
 const pass=papers&&color==='blue';
 assert.equal(P.ready(g.storyState),pass);
 Object.assign(g.p,{x:0,z:-2920,y:360});
 api.host=false;tick(.1);assert(!k.march);api.host=true;
 for(let i=0;i<66;i++)tick(1/60);
 assert.equal(k.actors.length,8);const first=k.actors[0].x;
 for(let i=0;i<103;i++)tick(1/60);
 if(pass){assert(k.actors[0].x>first+70);assert.equal(g.enemies.length,0)}
 else{assert.equal(g.enemies.length,2);assert(!P.ready(g.storyState));assert(!K.show(g,g.storyObjects.find(o=>o.key==='kd.larder')))}
 for(let i=0;i<750;i++)tick(1/60);
 assert.equal(k.actors.length,0);assert(!g.enemies.some(e=>!e.dead));assert(P.ready(g.storyState));
 assert(act('kd.chapel'));assert(!act('kd.larder'));tick(4);
 assert(g.keepPrisoners.every(n=>n.x>225&&n.z< -3660));
}
assert(P.ready(S.restore({version:1,flags:{'kd.transfer':true,'kd.free':true}})));

// Rescue clock gives the same four distinct passengers on slow and fast peers.
for(const hz of [15,60,120]){
 const g={prison:{},bellbridgeVisit:true},state={flags:{'kd.free':true}};
 for(let frame=0;frame<=24*hz;frame++){
  const t=g.prison.rescueT=frame/hz;
  P.actors(g,state);
  const party=g.keepPrisoners;
  assert.equal(party[2].id,'keeper');
  for(const [i,a]of party.entries()){
   assert.equal(a.y,t<8?180:t>=16?360:P.liftHeight(t));
   for(const b of party.slice(i+1))assert(Math.hypot(a.x-b.x,a.z-b.z)>=43.99,'merged passengers at '+t);
   if(a.z< -2300&&a.z> -2900)assert(Math.abs(a.x)<119);
   if(Math.abs(a.z+2500)<51)assert(Math.abs(a.x)>49);
   if(t>=8&&t<=16)assert(Math.hypot(a.x,a.z+2500)>125&&!a.walking);
   if(Math.abs(a.x+842)<51)assert(a.z< -1865);
  }
 }
}
for(const sign of [-1,1]){
 const {g,tick}=visit(1,{'kd.transfer':true,'kd.free':true,'kd.shelter':true,[sign===1?'kd.chapel':'kd.larder']:true});
 g.prison={rescueT:24};
 for(let f=0;f<=240;f++){
  P.actors(g,g.storyState);tick(1/60);
  for(const [i,a]of g.keepPrisoners.entries()){
   for(const b of g.keepPrisoners.slice(i+1))assert(Math.hypot(a.x-b.x,a.z-b.z)>39);
   if(Math.abs(a.z+3616)<43)assert(Math.abs(a.x)<199);
  }
 }
 assert(g.keepPrisoners.every(a=>a.x*sign>225&&a.z< -3660&&!a.walking));
}
console.log('Ruined Keep · both breaches and disclosures, warning and assault, downed sapper, 4 rates, 4 flag outcomes, timeout, shelter and legacy lift passed.');
