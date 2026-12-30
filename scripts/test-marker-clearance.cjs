'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const context={window:{},performance:{now:()=>123},document:{getElementById:()=>null}};
vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/first-play.js'),'utf8'),context);
const {fitMarker,marker}=context.window.BFFirstPlay;
const rect=(left,top,right,bottom)=>({left,top,right,bottom});
const clear=(x,y,rx,ry,r)=>x+rx<=r.left||x-rx>=r.right||y+ry<=r.top||y-ry>=r.bottom;
function check(w,h,x,y,width,blocks){
 const pin=fitMarker(x,y,Math.PI/2,width,w,h,blocks);
 const dx=x-w/2,dy=y-h/2;
 if(pin.x!==x||pin.y!==y){
  assert.ok(Math.abs((pin.x-w/2)*dy-(pin.y-h/2)*dx)<.01,'keep original bearing');
  assert.equal(pin.angle,Math.atan2(dy,dx));
 }else assert.equal(pin.angle,Math.PI/2);
 assert.ok(pin.labelX>=width/2&&pin.labelX<=w-width/2&&pin.labelY>=14&&pin.labelY<=h-14);
 for(const r of blocks){
  assert.ok(clear(pin.x,pin.y,18,18,r),'pointer intersects '+JSON.stringify(r));
  assert.ok(clear(pin.labelX,pin.labelY,width/2,14,r),'text intersects '+JSON.stringify(r));
 }
 return pin;
}
// Actual panel layouts during the north rescue and the Marksman's crossing.
const rescue=[rect(1016,62,1232,278),rect(1000,290,1244,378),rect(1045,335,1199,374),rect(847,390,1238,650)];
check(1260,735,1010,379,172,rescue);
check(960,600,790,310,172,[rect(716,62,932,278),rect(700,290,944,378),rect(563,390,938,613),rect(305,208,655,264)]);
const boss=rect(455,27,805,142);
assert.equal(check(1260,735,519,175,210,[boss]).y,175);
check(1260,735,581,184,210,[boss,rect(415,151,845,206)]);
check(1260,735,230,189,180,[rect(22,143,350,284)]);
check(1260,735,655,603,165,[rect(387,580,873,679)]);
// Retracting from one panel can land in another even if the original arrow missed it.
const adjacent=[rect(820,310,915,430),rect(916,310,1150,430)];
for(const panels of [adjacent,adjacent.slice().reverse()])check(1260,735,1000,370,154,panels);
const open=fitMarker(535,326,1.1,0,640,480,[]);
assert.equal(open.angle,1.1);
assert.equal(open.labelX,undefined);

function render(width,near){
 const reserved=[],ops=[],c=new Proxy({canvas:{width,height:720},measureText:()=>({width:110})},{
  get:(target,k)=>target[k]||((...args)=>ops.push([k,...args]))
 });
 marker(c,{p:{x:0,y:0,z:0},interact:near},{x:near?2:490,z:2,y:0},{x:310,y:274,angle:0},'Follow the road',reserved);
 return {reserved,ops};
}
const desktop=render(1280,false);
assert.equal(desktop.reserved.length,2,'reserve both arrow and caption for NPC layout');
assert.ok(desktop.ops.some(([key,text])=>key==='fillText'&&text==='Follow the road'));
assert.equal(render(640,false).reserved.length,1,'compact HUD keeps arrow only');
assert.equal(render(1280,true).ops.length,0,'nearby interact prompt replaces marker');
console.log('Objective marker clearance passed.');
