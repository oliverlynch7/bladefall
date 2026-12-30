const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const code=fs.readFileSync('public/3d/guided-tutorial.js','utf8');
let rotations=[],arcs=[],reads=0,nav={heading:0,peers:[{x:40,z:30}]},checks=0;
const ctx=new Proxy({rotate:a=>rotations.push(a),arc:(...a)=>arcs.push(a)},{get:(o,k)=>o[k]||(()=>{})});
const canvas={setAttribute(){},getContext:()=>ctx};
const document={createElement:()=>canvas,head:{append(){}},body:{append(){}}};
const window={addEventListener(){},__BF_MAP_PARTY:()=>{reads++;return nav;},BFPartyNavigation:{target:()=>({x:200,z:100})}};
vm.runInNewContext(code,{window,document});
const g={p:{x:10,z:20,yaw:0},zone:0,enemies:[],marks:[]};
function check(v,msg){assert(v,msg);checks++;}
for(const h of [0,Math.PI/2,Math.PI,-Math.PI+.001,Math.PI-.001,-2,0]){
 nav.heading=h;g.p.yaw=h/2;rotations=[];arcs=[];const before=reads;window.BFGuidedTutorial.map(g,'play');
 check(rotations[0]===h+Math.PI,'world heading follows immediately, including wrap');
 check(rotations[1]===h-g.p.yaw,'player arrow stays accurate relative to camera');
 check(reads===before+1,'one consistent navigation sample per frame');
 check(arcs.some(a=>Math.abs(a[0]-30*145/800)<1e-9&&Math.abs(a[1]-10*145/800)<1e-9),'teammate current position retained');
 check(arcs.some(a=>Math.abs(a[0]-190*145/800)<1e-9&&Math.abs(a[1]-80*145/800)<1e-9),'objective current position retained');
}
nav.heading=NaN;g.p.yaw=1.1;rotations=[];window.BFGuidedTutorial.map(g,'play');check(rotations[0]===1.1+Math.PI,'missing camera heading falls back to player');
window.BFGuidedTutorial.map(g,'pause');check(canvas.hidden,'paused map hidden');nav.heading=-1;rotations=[];window.BFGuidedTutorial.map(g,'play');check(!canvas.hidden&&rotations[0]===-1+Math.PI,'resume has no stale heading');

// The minimap draws the same next corner used by the 3D chevrons.
// A westbound road reached via a northern turn should not point through the block.
const path=[],pins=[];
ctx.moveTo=(x,y)=>{if(x===0&&y===0)path.push([x,y])};
ctx.lineTo=(x,y)=>{path.push([x,y])};
ctx.fillText=(s,x,y)=>{if(s==='2')pins.push([x,y-.5])};
window.__BF3={meta:{}};window.BFDepartures={target:g=>g.departure};
const town={hub:true,hubArt:{city:{}},p:{x:0,z:0,yaw:0},departure:{x:-3800,z:-300,zi:1},cityGuide:{next:{x:0,z:-300,next:{x:-3800,z:-300}}}};
for(const heading of [0,Math.PI,-2.15]){
 nav.heading=heading;path.length=pins.length=0;ctx.lineWidth=0;
 window.BFGuidedTutorial.map(town,'play');
 check(path[1][0]===0&&Math.abs(path[1][1]+300*145/800)<.01,'first turn matches road');
 const [x,y]=pins[0],u=x*Math.cos(heading)-y*Math.sin(heading),v=x*Math.sin(heading)+y*Math.cos(heading);
 check(Math.abs(Math.max(Math.abs(u),Math.abs(v))-134)<.01,'numbered road marker stays on the visible path');
}
window.__BF3.meta.objectiveArrows=false;path.length=0;
window.BFGuidedTutorial.map(town,'play');
check(!path.some(([x,y])=>x===0&&Math.abs(y+300*145/800)<.01),'turning arrows off removes the path');
pins.length=0;town.p.x=-3750;town.p.z=-300;
window.BFGuidedTutorial.map(town,'play');
check(!pins.length,'gate number clears the player at the Enter prompt');
console.log(`${checks} actual minimap canvas behavior checks passed.`);
