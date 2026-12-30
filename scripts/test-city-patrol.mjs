// Sample the actual street animation batch at low detail. The first mesh
// contains oval ground shadows, one per human, under the guard's feet.
import assert from 'node:assert/strict';
import * as T from '../public/3d/three.module.js';
import {streets} from '../public/3d/city-life.js';

globalThis.window={__BF3:{meta:{quality:'low'},G:{}},BFBellbridge:{height:()=>0},BFHomecoming:{night:0}};
const root=new T.Group(),kit={box(){},part(){},lamp(){},post(){},pennant(){}};
const tick=streets(root,[],{chapter:1,arcades:[],stalls:[]},kit);
const player={x:-2250,y:0,z:-305};
function guard(t){
 tick(t,player);
 const batch=root.children[0],m=batch.instanceMatrix.array;
 for(let i=0;i<batch.count*16;i+=16){
  if(Math.abs(m[i+5]-.7)<.01&&Math.abs(m[i+14]+372)<60)return [m[i+12],m[i+14]];
 }
 assert.fail('Windward guard missing at '+t);
}
const span=1460/41,cycle=2*(span+2.7);
let min=Infinity,max=-Infinity,last,maxStep=0,mid;
for(let i=0;i<=Math.ceil(cycle*20);i++){
 const [x,z]=guard(i/20);
 if(last){
  maxStep=Math.max(maxStep,Math.hypot(last[0]-x,last[1]-z));
  if(!mid&&last[0]>=player.x&&x<player.x)mid=i/20;
 }
 last=[x,z];min=Math.min(min,x);max=Math.max(max,x);
}
assert(max-min>1450&&maxStep<5&&mid,'complete patrol including both turns');
// Cross the guard's line instead of running parallel to it.
last=null;
for(let i=-12;i<=12;i++){
 player.z=-372+i*8;
 const [x,z]=guard(mid+i/20);
 if(last)assert(Math.hypot(x-last[0],z-last[1])<13,'no instant side switch');
 last=[x,z];
}
console.log('Windward guard completed the full patrol and yielded smoothly on crossing.');
