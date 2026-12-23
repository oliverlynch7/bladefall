import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {makeCharacter} from '../public/3d/npc-character.js';
import {CAST,canonical,persona} from '../public/3d/npc-personas.js';
import {Vector3} from '../public/3d/three.module.js';

const file=name=>readFileSync('public/3d/'+name,'utf8');
const json=name=>JSON.parse(file('npc-voices/'+name+'.json'));
const recordings=json('manifest').lines,bank=json('performance'),directions=json('direction');
const window={};
let ms=0;
vm.runInNewContext(file('npc-performance.js'),{window,atob,performance:{now:()=>ms},fetch:async()=>({json:async()=>bank})});
const api=window.BFPerformance;
await api.warm();
const roster=Object.keys(CAST),roles=new Set(),designs=new Set();
assert.deepEqual(Object.keys(bank.tracks).sort(),Object.keys(recordings).sort());
for(const [key,node] of Object.entries(recordings)){
 const [source,track,cues]=bank.tracks[key];
 assert(node.audio.endsWith('/'+source),key);
 assert(directions[key]&&cues.length&&cues.every(([frame,m],i)=>frame>=0&&(!i||frame>cues[i-1][0])&&'wtdfjrgqacsh'.includes(m)),key);
 const id=canonical(node.speaker);
 assert(CAST[id],key);roles.add(id);
 const audio={currentTime:0,paused:false};
 api.start(node.speaker,key,{...node,recordedAudio:node.audio},audio);
 const frames=Buffer.from(track,'base64');
 let max=0,min=1;
 for(let i=0;i<frames.length;i++){
  audio.currentTime=i/bank.fps;
  const f=api.sample(id);
  max=Math.max(max,f.open);min=Math.min(min,f.open);
  assert(Math.abs(f.open-(frames[i]&15)/15)<1e-6,key);
 }
 assert(max>.34&&min===0,key);
 audio.currentTime=0;assert.equal(api.sample(id).mood,cues[0][1]);
 audio.paused=true;assert.equal(api.sample(id),null);
 audio.paused=false;audio.seeking=true;assert.equal(api.sample(id),null);
 api.stop();assert.equal(api.sample(id),null);
}
assert.equal(roles.size,50);
api.start('thomas','briar.thomas.first',{text:'blue',recordedAudio:'/voice-api/published/other.mp3'},{currentTime:0,duration:1});
assert.equal(api.sample('thomas').open,0);
api.start('warden_shade','new',{text:'I pause.'});
assert(api.sample('shade').open>0);assert.equal(api.sample('thomas'),null);
ms=300;api.boundary(1);assert.equal(api.sample('shade').open,0);api.stop();

for(const id of roster){
 const actor=makeCharacter(id),p=persona(id),j=actor.joints;
 assert.equal(p.name,CAST[id].name);
 assert(p.prop&&p.pace>0&&p.height>0,id);
 designs.add([p.skin,p.hair,p.cut,p.chin,p.hat,p.coat,p.prop].join('|'));
 const parts=[];actor.root.traverse(o=>{if(o.isSkinnedMesh)parts.push(o);});
 assert.equal(parts.length,2);
 const [hull,paint]=parts;assert.equal(hull.skeleton,paint.skeleton);
 const geometry=paint.geometry;
 let disposals=0;geometry.addEventListener('dispose',()=>disposals++);
 for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite),id);
 for(const mood of 'wtdfjrgqacsh'){
  const voice={mood,open:.87,spread:.56,beat:.81,t:1.2};
  for(let k=0;k<9;k++)actor.tick(1/30,{voice,moving:mood==='f',seated:mood==='r'?1:0,reduce:mood==='c'});
  actor.root.updateMatrixWorld(true);paint.skeleton.update();
  assert(paint.skeleton.boneMatrices.every(Number.isFinite),id);
  assert.equal(actor.face.state.mood,mood);
  if(j.Jaw){
   const local=j.Head.worldToLocal(j.Jaw.getWorldPosition(new Vector3()));
   assert(Math.abs(local.y-9)<1&&local.z>11&&local.z<15,id+' mouth stays on face');
   assert(j.Jaw.scale.y>.7&&j.Head.parent===j.Torso,id);
  }else assert.equal(id,'sunspire_orb');
 }
 for(let k=0;k<20;k++)actor.tick(.04);
 assert(!actor.face.state.speaking&&actor.face.state.open<.001,id);
 actor.dispose();assert.equal(disposals,1);
}
assert.equal(designs.size,roster.length);
console.log(roster.length+' individual actors, '+roles.size+' voiced roles, '+Object.keys(recordings).length+' tracks, all frames, 12 expressions, fallback speech and cleanup passed.');
