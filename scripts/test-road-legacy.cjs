const assert=require('node:assert/strict');
const R=require('../public/3d/road-legacy.js'),E=require('../public/3d/race-echo.js');
const empty=R.read(),m={fieldBook:{road:empty},zoneDone:{outskirts:true,hollow:true,keep:true}};
assert.deepEqual(R.read({choices:[1,4,'1'],routes:{mage:999}}).choices,[1,0,0]);
assert.equal(Object.keys(R.paths).length,17);
assert.equal(Object.keys(empty.bonds).length,10);
assert.equal(R.loss,undefined);
assert.equal('rival' in R.read({rival:{id:3}}),false);
for(const [id,path] of Object.entries(R.paths)){
 assert.ok(R.families[id]?.length);
 for(const key of R.families[id])assert.ok(R.techniques[key]);
 assert.match(path[4],/^[LRC]+$/);
 m.classId=id;
 for(let z=0;z<8;z++)R.mark(m,z);
 assert.equal(empty.routes[id],255);
}
for(const key of ['paladin','reaper'])assert.deepEqual(R.families[key],['warrior','mage']);
for(const key of ['bladedancer','ninja','pirate'])assert.deepEqual(new Set(R.families[key]),new Set(['warrior','ranger']));
assert.deepEqual(R.families.warlock,['mage','ranger']);
let saves=0,heals=0,mana=0;
const api={save(){saves++},limit:()=>100,clear:()=>true,safe:()=>true,heal:n=>heals+=n,mana:n=>mana+=n,petName:id=>id};
const p={x:140,y:0,z:-250,hp:100,onGround:true,vx:0,vz:0},e={type:'grunt',hp:50,x:150,z:-250,y:0};
const g={time:1,area:0,zone:2,storyState:{flags:{'rk.help':true}},p,enemies:[e],healpads:[]};
empty.choices=[1,1,2];R.tick(g,m,api);
assert.ok(e.slowT>0);let landing;
R.interact(g,{go:q=>landing=q}).act();
assert.equal(landing.y,150);
g.time++;g.enemies=[];g.zone=3;R.tick(g,m,api);g.time++;R.tick(g,m,api);
assert.equal(g.healpads.length,1);
assert.equal(R.interact(g,api),undefined);
empty.choices=[2,2,1];g.enemies=[e];p.hp=18;
for(let i=0;i<10;i++){g.time++;R.tick(g,m,api)}
assert.equal(heals,.14);assert.equal(g.healpads.length,2);
for(const id of Object.keys(R.friends)){
 g.pet={id,hp:1,x:144,z:-250};g.enemies=[e];
 R.petWin(g,m,e,api);R.greet(m,id,api.save);
 const xp=empty.bonds[id].xp;
 R.greet(m,id,api.save);assert.equal(xp,empty.bonds[id].xp);
 for(let i=0;i<23;i++)R.petWin(g,m,e,api);
 assert.equal(empty.bonds[id].xp,18);
 g.time++;R.tick(g,m,api);assert.ok(g._road.rescue);
}
assert.equal(mana,45);
// Every regional site respects its quest, family and action, then stays open across class changes.
const kit={...api,landing:()=>true,pose(){},spark(){},go:q=>landing=q,className:id=>id};
empty.choices=[0,0,0];
for(const [zone,[kind,label,[x,z,y],destination,gate]] of R.crossings.entries()){
 const player={...p,x:x+(kind==='ranger'?95:22),y,z,hp:100};
 const scene=[],road={area:0,zone,time:1,p:player,storyState:{flags:{}},enemies:scene,healpads:[],_wild:{scene,place:{title:'archive'}}};
 const tick=()=>{road.time+=2;R.tick(road,m,kit)};
 m.classId=kind==='warrior'?'mage':'warrior';
 if(gate){tick();assert.equal(R.interact(road,kit),undefined);road.storyState.flags[gate]=true}
 tick();assert.match(R.interact(road,kit).label,/^Inspect/);
 m.classId=kind==='ranger'?'ninja':'paladin';tick();
 const action=R.interact(road,kit);assert.equal(action.label,label);
 if(kind==='ranger'){player.x=x+15;R.interact(road,kit).act();tick();assert.ok(!road._road.path.opened);player.x=x+95}
 action.act();tick();
 if(kind==='warrior'){assert.equal(R.interact(road,kit).label,'Strike the exposed seam');R.interact(road,kit).act();tick()}
 assert.equal(road._road.path.opened,true);
 m.classId=kind==='warrior'?'mage':'warrior';
 player.x=x+22;road.enemies=road._wild.scene=[];tick();
 R.interact(road,kit).act();assert.deepEqual([landing.x,landing.z,landing.y],destination);
 Object.assign(player,landing);assert.equal(R.interact(road,kit).label,'Cross to the main road');
}
assert.equal(empty.shortcuts,255);
assert.deepEqual(R.read(JSON.parse(JSON.stringify(empty))),empty);
let data;global.localStorage={getItem(){return data},setItem(k,v){data=v}};
function lap(id,end,best){
 p.x=0;E.start(g,id);for(let i=1;i<=end*20;i++){p.x=i*5;E.step(g,i*.05)}
 E.finish(g,end,best);
}
lap('sprint:test',2,true);
const pb=data;
E.start(g,'sprint:test',2,1);assert.equal(g._echo.prev,undefined);
E.start(g,'sprint:test');assert.equal(g._echo.prev,undefined);
lap('sprint:test',4,false);assert.equal(data,pb);
E.start(g,'sprint:test',2);E.step(g,.45);assert.equal(g._echo.pose.x,45);
E.step(g,2.5);assert.equal(g._echo.pose,null);
E.start(g,'sprint:other');assert.equal(g._echo.pose,null);
g.bossRush=true;g.brIdx=1;lap('rush:normal',20,true);g.brIdx=2;
E.start(g,'rush:normal',20);E.step(g,.8);assert.equal(g._echo.pose,null);
for(let i=0;i<12;i++)lap('rush:'+i,5,true);
assert.equal(JSON.parse(data).length,6);
data='[null]';E.start(g,'rush:normal');assert.equal(g._echo.pose,null);
global.localStorage={getItem(){throw Error('storage disabled')},setItem(){throw Error('quota')}};
lap('rush:normal',5,true);
console.log('Road stories, navigation, 17 disciplines, 10 bonds, both ghost formats passed');
