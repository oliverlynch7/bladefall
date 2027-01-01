// Walk the actual tower geometry, including every fixed room floor.
const assert=require('node:assert/strict');
global.window=global;
const C=require('../public/3d/long-ascent.js'),H=require('../public/3d/last-hall.js');
for(const f of ['walk-grades','expeditions','rooms','campaign-geography','campaign-journey','party-navigation'])require('../public/3d/'+f+'.js');
const flags={},items={},s={flags,items,notes:{}};
const g={zone:7,area:1,p:{},storyState:s,qs:{}};
const plat=(x,z,h,w,d,more)=>g.obstacles.push({kind:'plat',x,z,h,w,d,...more});
C.build({G:g,plat,spawn(type,x,z){let e={type,x,z,hp:50};g.enemies.push(e);return e}});
BFExpedition.install(g);
BFRooms.install(g,null,plat);
require('../public/3d/campaign-geography.js').apply(g,'castle');
BFWalkGrades.build(g);
H.install(g);
const sample=(x,z,y)=>Math.max(...g.obstacles.filter(o=>o.kind==='plat'&&Math.abs(x-o.x)<o.w/2+0.01&&Math.abs(z-o.z)<o.d/2+0.01).map(o=>BFWalkGrades.top(o,x,z)).filter(h=>h<y+93));

let checked=0,worst=0;
for(const offset of [0,-65,65,-115,115]){
 let previous=null;
 for(let i=0;i<C.path.length-1;i++){
  if(C.gaps.includes(i)||C.gaps.includes(i+1)){previous=null;continue}
  for(let j=0;j<30;j++){
   const [x,z,h]=C.path[i].map((v,k)=>v+(C.path[i+1][k]-v)*j/30);
   const r=Math.hypot(x,z),f=sample(x*(1+offset/r),z*(1+offset/r),h);
   assert.ok(Number.isFinite(f),'Missing surface at '+[i,j,offset]);
   if(previous!==null){
    const change=Math.abs(f-previous);
    assert.ok(change<1.7,'Abrupt step at '+[i,j,offset,change]);
    worst=Math.max(worst,change);
   }
   checked++;
   previous=f;
  }
 }
}
assert.equal(checked,34800);
const target=key=>g.storyObjects.find(o=>o.key==='la.'+key);
function aim([x,z,y],id='summit'){
 g.p={x,z,y,onGround:true};
 return BFCampaignJourney.guide(g,target(id));
}
assert.equal(aim([163,-1035,1500],'upper'),target('upper'));
for(const p of [[-1010,329,1757],[-950,648,1872]])assert.doesNotMatch(aim(p).navLabel,/^Jump /);
assert.deepEqual(C.gaps,[135,143,219,225]);
for(const i of C.gaps){
 const [a,b,h]=C.path[i];
 assert.equal(sample(a,b,h),h-70);
 // The old rectangular collision ejected a recovering hero sideways.
 for(const q of [C.spans[i],C.spans[i-1]]){
  const [one,two]=q.start?[q.a,q.b]:[q.c,q.d];
  const dx=(two[2]-one[2])/276,dz=(one[0]-two[0])/276;
  const edge={x:(one[0]+two[0])/2,z:(one[2]+two[2])/2};
  const p={x:edge.x+dx*2,z:edge.z+dz*2};
  C.blockLip(q,p,one[1]-35);
  assert.ok(Math.hypot(p.x-edge.x,p.z-edge.z)<.1,'Low jump must stay on the lip');
  for(const j of [i-1,i+1]){
   const [x,z,h]=C.path[j],player={x,z};
   C.blockLip(q,player,h);
   assert.deepEqual(player,{x,z},'Do not push a player off a sloped approach');
  }
 }
 const [x,z,y]=C.path[i+1];
 let launch=aim(C.path[i-1]);
 if(launch.navLabel==='Broken steps ahead')launch=aim([launch.x,launch.z,launch.y]);
 assert.equal(launch.navLabel,'Jump the gap');
 assert.deepEqual([launch.x,launch.z,launch.y],[x,z,y]);
 g.lastSafe={...g.p};g.p={x:a,z:b,y:h+55,onGround:false};
 assert.equal(BFCampaignJourney.guide(g,target('summit')).navLabel,'Jump the gap');
 assert.equal(aim([a,b,h-70]).navLabel,'Jump back up');
 assert.doesNotMatch(aim([x,z,y]).navLabel,/^Jump /);
}
const sync=()=>C.sync({G:g,state:s,openWay(){}});
sync();
const locked=tag=>g.walls.some(w=>w.ascentTag===tag);
assert.ok(locked('lower')&&locked('upper'));
flags['la.lower']=true;sync();
assert.ok(!locked('lower')&&locked('upper'));
flags['la.upper']=true;sync();
assert.ok(!locked('upper')&&locked('summit'));
assert.equal(C.available('la.summit',g),false);
assert.match(C.quest(s,C.status(g)),/guards/);
for(const e of g.enemies)if(e.ascentGuard==='summit')e.dead=true;
assert.equal(C.available('la.summit',g),true);
assert.match(C.quest(s,C.status(g)),/Open the throne doors/);
flags['la.summit']=true;sync();
assert.equal(sample(0,2032,2000),2000);
H.removed(g);
for(let z=2164;z>=1900;z--){
 const y=sample(0,z,2000);
 assert.ok(Math.abs(y-(1874+126*(2164-z)/264))<.01);
 g.p={x:0,z,y};
 assert.ok(H.guide(g).z<z);
}
g.p={x:-127,z:2070,y:1874};
assert.equal(H.guide(g).z,2220);
g.p={x:0,z:1890,y:2000};
assert.ok(Math.abs(H.guide(g).x)>240);
console.log('Long Ascent samples',checked,'largest step',worst.toFixed(2),'gaps',C.gaps.length,'return to aisle passed');
