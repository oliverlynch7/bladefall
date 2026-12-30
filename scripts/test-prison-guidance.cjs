const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const prison=require('../public/3d/prison-dungeons.js'),interaction=require('../public/3d/campaign-interaction.js');
const clues=require('../public/3d/journal-clues.js'),puzzle=require('../public/3d/puzzle-feedback.js');
const state={flags:{},notes:{}},flags=state.flags;
const handle={key:'kd.lift.winch',x:88,z:-2500,y:180},door={key:'kd.hidden',x:-1300,z:-1370,y:180};
const g={area:1,storyState:state,storyObjects:[handle,door],obstacles:[],enemies:[],prison:{rescueT:0,winch:{angle:0,progress:0}},goalPos:{x:0,z:-4700,y:360}};
function stand(x,z,y=180){return g.p={x,z,y,hp:100}}
function marker(...a){stand(...a);return prison.destination(g)}
// Do not point east to an optional list when the task says west.
for(const z of [-711,-792,-815,-930]){
 const t=marker(0,z);assert.ok(t.journeyVia&&t.x<=0&&t.z<z);
}
assert.ok(marker(10,-948).x<0);
assert.equal(marker(-944,-1150),door,'neither clue is mandatory');
state.notes['kd.marks']={title:'old service marks',text:'behind the empty cells'};
assert.equal(clues.related(g,door),'kd.marks');
flags['kd.hidden']=true;
assert.equal(clues.related(g,door),null);
assert.ok(state.notes['kd.marks']);
assert.equal(puzzle.notice({}, {flags:{}},state,door,'test').id,'kd.hidden.open');
const p=stand(88,-2460);
assert.equal(prison.grip(g,'host',p),false);
flags['kd.free']=true;
assert.equal(prison.grip(g,'host',p),false);
g.prison.rescueT=8;
// Match prompt reach, authority and first operating tick. The old first
// prompt was 92 units from the handle, outside the working envelope.
for(const [x,z,y,ok] of [[22,-2435,180,false],[88,-2444,180,false],[88,-2445,180,true],
 [54,-2500,180,false],[124,-2500,180,false],[88,-2500,120,false],[60,-2471,180,true]]){
 const p=stand(x,z,y);
 assert.equal(interaction.reachable(g,p,handle),ok);
 if(!ok)assert.equal(prison.grip(g,'host',p),false);
}
g.obstacles.push({x:74,z:-2485,w:7,d:14,y0:180,h:275});
assert.equal(interaction.reachable(g,g.p,handle),false,'intervening wall');
g.obstacles.length=0;
assert.ok(prison.grip(g,'host',g.p));
assert.equal(prison.destination(g),null,'no routing back to the moving handle');
assert.equal(prison.grip(g,'guest',g.p),false);
prison.release(g,'guest');assert.equal(g.prison.winch.owner,'host');
prison.release(g,'host');assert.equal(g.prison.winch.owner,null);
Object.assign(flags,{'kd.lift.open':true,'kd.transfer':true,'kd.alarm':true});
assert.equal(marker(0,-3400,360),null,'the reserve still blocks the exit');
flags['kd.stood']=true;
assert.equal(marker(0,-3250,360).x,0);
assert.ok(marker(-350,-3570,360).x>-220);
assert.ok(marker(282,-3536,360).z<-3540);
assert.ok(marker(0,-3950,360).z<-4030);

// A room switch can reuse the game AND the player. Keep clear notices and
// rewards, even if a held direction is interrupted and requeued.
const gift={hidden:true,classList:{toggle(){}},style:{setProperty(){}},replaceChildren(){},append(){}};
const document={body:{classList:{toggle(){},remove(){}}},getElementById:id=>id==='aerthGift'?gift:id==='aerthCinema'?{}:null,createElement:()=>({})};
let time=1,blocked=true;
const window={BFFieldFocus:{busy:()=>blocked}};
vm.runInNewContext(fs.readFileSync('public/3d/aerth.js','utf8'),{window,document,performance:{now:()=>time*1000}});
const a=window.BFAerth,world={area:0,p:{},expedition:{i:4},storyState:{flags:{}}};
function show(){a.frame(world,true,false,{reduceMotion:true},'keep');return gift.hidden?null:gift._current.title}
a.award(world,'keep','Reach Grant','',null,0,world.expedition);
assert.equal(show(),null);
a.award(world,'Area cleared','Broken Walls');
world.area=1;world.expedition={i:5};blocked=false;
assert.equal(show(),'Broken Walls');
a.award(world,'keep','Find the cells','',null,0,world.expedition);
time+=4;assert.equal(show(),'Find the cells');
blocked=true;assert.equal(show(),null);
world.storyState.flags['kd.hidden']=true;
a.award(world,'Rare trophy','A reward');
blocked=false;assert.equal(show(),'A reward');
time+=4;assert.equal(show(),null);
for(const [i,key] of [[3,'lc.orders'],[4,'rk.help']]){
 world.expedition={i};a.award(world,'Start',key,'',null,0,world.expedition);
 assert.equal(show(),key);world.storyState.flags[key]=true;assert.equal(show(),null);
}
console.log('Dungeons · arrivals, optional clues, working reach, ownership, alarm and hall checks passed.');
