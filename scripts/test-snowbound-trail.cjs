// Regressions from the walk to Heath and the descent to the ice cave.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const peaks=require('../public/3d/snowbound-peaks.js');
const {guide}=require('../public/3d/campaign-journey.js');
const clues=require('../public/3d/journal-clues.js');
const scope={window:{}};
for(const name of ['walk-grades','camera-occlusion']){
 vm.runInNewContext(fs.readFileSync('public/3d/'+name+'.js','utf8'),scope);
}
const {BFWalkGrades:grade,BFCameraOcclusion:camera}=scope.window;
const snow=(x,z,h,w,d,extra)=>({kind:'plat',mountainPath:true,checkpoint:true,x,z,h,w,d,...extra});
const world=obstacles=>({obstacles,zone:3,area:0,geography:{},expedition:{i:6}});
const low=snow(1274,-3110,513,280,320);
const bowl=snow(1160,-3083,540,220,66,{roomPlan:5});
const hill=world([low,bowl]);
grade.build(hill);
const [slope]=hill.obstacles.grades;
assert.equal(slope.hi,bowl);
for(const poly of grade.faces(slope))for(const [x,y,z] of poly){
 assert.ok(Math.abs(grade.top(bowl,x,z)-y)<1e-5,'visible snow meets the collision surface');
}
for(const dir of [-1,1]){
 let feet=dir===1?540:513;
 for(let i=0;i<=32;i++){
  const z=-3070+(dir===1?i:32-i)*3;
  const top=z<=-3050?540:Math.max(513,grade.sample(hill,1185,z,feet));
  assert.ok(Math.abs(top-feet)<1.1,'Snow Bowl step at '+z);
  feet=top;
 }
 assert.equal(feet,dir===1?513:540);
}
for(const other of [{mountainPath:false},{roomPlan:undefined},{jumpOnly:true},{corniceRidge:true},{bridge:true}]){
 const g=world([{...low},{...bowl,...other}]);grade.build(g);
 assert.equal(g.obstacles.grades.length,0,'do not join unrelated thin pieces or jump ledges');
}
for(const [x,z,h,w,d,y,tag] of [[0,-2020,550,270,240,380,'roofShard'],[-185,-5200,965,215,160,740,'overCave']]){
 const o={x,z,h,w,d,y0:h-20,[tag]:true},g={obstacles:[o],p:{y}};
 const from={x,y:y+34,z:z-165},to={x,y:y+296,z:z+165};
 assert.equal(camera.overview(g,from,to).fraction,1,'overhead roof already hidden');
 assert.ok(camera.constrain(g,from,to).fraction<1,'manual camera keeps solid slabs');
 delete o[tag];
 assert.ok(camera.overview(g,from,to).fraction<1,'ordinary ceilings stay solid');
}
const flags={},notes={'ff.part':{text:'Heater'},'ff.reflect':{text:'Cave'}};
const g={zone:3,area:0,peaks:{},storyState:{flags,notes},p:{x:0,y:0,z:350}};
const start=guide(g,{key:'ff.part'});
assert.ok(start.x>0&&start.navLabel.includes('Heath')&&!/west/.test(start.navLabel));
Object.assign(flags,{'ff.part':true,'ff.heater':true});
const target={clueId:'ff.reflect',x:-185,z:-5200,y:965};
g.p={x:26,z:-2094,y:380};
assert.match(guide(g,target).navLabel,/bridge/);
assert.match(peaks.quest(g.storyState,g.p),/bridge/);
assert.equal(clues.related(g,{clueId:'ff.part'}),null);
for(const [x,z,y] of [[819,-3476,560],[805,-3487,564],[798,-3493,567]]){
 g.p={x,z,y};
 assert.equal(guide(g,target).z,-3830,'do not flip the arrow back toward the bend');
 assert.match(peaks.quest(g.storyState,g.p),/summit/);
}
// Stay on the selected side of the ravine, even when a higher ledge
// is physically closer. Never send walkers across the optional gap.
{
 const {summit,camp,campReturn}=peaks.paths;
 const route=([x,z,y])=>{
  g.p={x,z,y};
  const step=guide(g,target);
  return [step.x,step.z,step.y];
 };
 for(const line of [camp,campReturn,summit]){
  for(let i=line===camp?1:0;i<line.length-1;i++){
   if(line===summit&&line[i][2]>=726)continue;
   assert.deepEqual(route(line[i]),line[i+1],String(line[i]));
  }
 }
 assert.deepEqual(route([-930,-3800,580]),camp.at(-1));
 assert.deepEqual(route([1220,-4076,620]),peaks.icefall[0]);
 assert.deepEqual(route(peaks.icefall[0]),peaks.icefall[1]);
 assert.deepEqual(route(peaks.icefall[1]),summit.at(-4));
 g.expedition={slide:{phase:'warning',z:-4070}};
 assert.equal(route(summit[2])[0],836);
 g.expedition.slide={phase:'running',z:-2520};
 assert.deepEqual(route(summit[2]),summit[3]);
 delete g.expedition;
}
g.p={x:-185,z:-5200,y:965};
assert.match(peaks.quest(g.storyState,g.p),/anchor/);
flags['ff.reflect.open']=true;
const cave={x:-260,z:-5280,y:740,key:'ff.cave'};
assert.ok(guide(g,cave).z<cave.z,'lead beyond the lip');
assert.equal(clues.related(g,target),null);
assert.equal(Object.keys(notes).length,2);
g.p={x:-260,z:-5350,y:740};
assert.equal(guide(g,cave),cave);
assert.equal(peaks.underAnchor(g.p),true,'exit clears beneath the shelf');
assert.equal(peaks.underAnchor({x:-185,z:-5200,y:965}),false,'keep the anchor visible on its shelf');
assert.equal(peaks.underAnchor({x:65,z:-5190,y:885}),false,'keep the anchor visible during the jumps');
assert.equal(peaks.underAnchor(),false,'preview can render without a player');
console.log('Snowbound slopes, sightlines and guidance passed.');

// Keep the directions at the lift distinct from warnings on the upper ridge.
{
 const s={flags:{}};
 assert.match(peaks.quest(s,{y:0,z:350}),/Heath/);
 assert.doesNotMatch(peaks.quest(s,{y:0,z:350}),/coil/);
 assert.match(peaks.quest(s,{y:380,z:-2000}),/coil/);
 s.flags['ff.trail']=true;
 assert.match(peaks.quest(s,{y:130,z:-640}),/coil/);
 const ctx={};
 vm.runInNewContext(fs.readFileSync('public/3d/expeditions.js','utf8'),ctx);
 const messages=[],scene=[],slide={phase:'quiet',time:0};
 const h={time:2,enemies:scene,peaks:{},p:{x:-20,y:0,z:350},expedition:{scene,at:0,story:['The white wall'],slide}};
 const tick=()=>ctx.BFExpedition.tick(h,1/60,{notice:title=>messages.push(title)});
 tick();assert(!messages.length);
 Object.assign(h.p,{x:0,z:-2460,y:380});tick();tick();
 assert.deepEqual(messages,['The white wall']);
 for(const [x,z,y] of peaks.paths.camp){Object.assign(h.p,{x,z,y});tick()}
 assert.equal(slide.phase,'quiet','keep the west fork quiet');
 Object.assign(h.p,{x:768,z:-2820,y:464});tick();
 assert.equal(slide.z,-4070);
 assert.equal(slide.phase,'warning');assert.equal(messages.at(-1),'Avalanche');
 h.time+=2.6;tick();assert.equal(slide.phase,'running');
}
console.log('Frostfell guidance follows the trail, bridge and avalanche.');

assert(peaks.onDeck(-61,-2497));
assert(!peaks.onDeck(310,93));

// Walking through the two supplies used to solve Twin Embers on the way past.
{
 const {basin,pier,rim,liftHouse}=peaks.paths;
 const onward=([x,z,y])=>{
  const n=guide({zone:3,area:0,peaks:{},p:{x,z,y},storyState:{flags:{}}},{key:'ff.part'});
  return [n.x,n.z,n.y];
 };
 assert.deepEqual(onward(liftHouse[2]),liftHouse[3]);
 assert.deepEqual(onward(basin[2]),basin[3],'do not require a jump');
 assert.deepEqual(onward(peaks.floes[0]),peaks.floes[1]);
 assert.deepEqual(onward(basin.at(-1)),rim[1]);
 assert.deepEqual(onward(pier[2]),pier[1]);
 assert.deepEqual(onward(rim[3]),rim[4]);
 assert.deepEqual(onward(rim.at(-1)),liftHouse[7]);
 const W=require('../public/3d/excursions.js');
 const ctx={window:{}};
 vm.runInNewContext(fs.readFileSync('public/design/campaign-geography/excursions.js','utf8'),ctx);
 global.BFExcursions=ctx.window.BFExcursions;
 const save={fieldBook:{secrets:[]}};
 const team={say(){},count:0,reward(){this.count++}};
 const game={zone:3,area:0,time:1,enemies:[],p:{hp:50}};
 function step(x,z,y,dt=.2){
  Object.assign(game.p,{x,z,y});game.time+=dt;W.tick(game,save,team);
  return game._wild;
 }
 step(-2147,-1123,220);
 const {place:q,flags}=step(-1922,-1123,220);
 assert(!flags.some(Boolean));
 assert(Math.hypot(q.x-pier[2][0],q.z-pier[2][1])<200);
 assert.equal(q.y,pier[2][2]);
 step(q.x-111,q.z,q.y);
 step(q.x+111,q.z,q.y,3.5);
 assert.equal(team.count,0,'the left stone must have cooled');
 step(q.x-111,q.z,q.y);
 step(q.x+111,q.z,q.y);
 assert.equal(team.count,1);
 save.fieldBook.secrets=[3];game.enemies=[];
 assert(step(q.x,q.z,q.y).found);
 step(q.x-111,q.z,q.y);
 step(q.x+111,q.z,q.y);
 assert.equal(team.count,1,'existing discoveries do not grant another reward');
}

// Solo has a presentation clock, shared play has simulation time.
// Skip and a pre-opened save never replay the bank breaking apart.
{
 const timing={corniceReleaseAt:29};
 assert.equal(peaks.breakaway({},0,false),0);
 assert.equal(peaks.breakaway({},0,true),1);
 assert.equal(peaks.breakaway(timing,30,true),1);
 timing.corniceFilm=1;
 assert.equal(peaks.breakaway(timing,30,true),0);
 timing.corniceFilm=1.9;
 assert.ok(Math.abs(peaks.breakaway(timing,29,true)-.53)<.01);
 timing.corniceDone=true;
 assert.equal(peaks.breakaway(timing,29,true),1);
}
