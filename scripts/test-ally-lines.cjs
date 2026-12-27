'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=global.BFAllies=require('../public/3d/allies.js'),L=require('../public/3d/company-lines.js');
global.location={search:''};
global.document={body:{append(){}},createTextNode:s=>s,createElement:()=>({style:{},setAttribute(){},append(){},remove(){}})};
const m={soundOn:false,allyBook:A.read({joined:A.ids,met:A.ids})};
const g={hub:true,hubArt:{city:{}},p:{x:295,z:21}};
for(const id of A.ids){
 m.allyBook.selected=id;
 assert.equal(L.meeting(g,m).id,id);
 const trip={p:g.p,ally:{id,hp:23},zone:1};
 A.start(trip,m,false);
 L.returned(trip,m,true);assert(!m.allyBook.home.includes(id));
 m.allyBook.trip.fallen=true;L.returned(trip,m,false);assert(!m.allyBook.home.includes(id));
 A.start(trip,m,false);L.returned(trip,m,false);assert(m.allyBook.home.includes(id));
 const q=L.where(g,m);assert.ok(q.act());assert(m.allyBook.talk.includes(id));L.stop();
 assert.match(L.where(g,m).label,/Back in Bellbridge/);
 for(const [key,[s,d,env]]of Object.entries(L.clips[id])){
  assert(s.length>5&&d>1&&d<6);assert.match(env,/^[a-f\d]+$/);assert(Math.abs(env.length-d*30)<1.1);
  assert(fs.statSync(path.join(__dirname,'../public/3d/company/'+id+'-'+key+'.mp3')).size>4800);
  const at=1e5*(A.ids.indexOf(id)+1);
  assert(L.speak(g,m,id,key,at));assert(!L.speak(g,m,id,key,at+20));
  let wide=0;
  for(let i=0;i<d;i+=.02){L.tick(g,m,true,at+i*1000);const f=L.face(g,id);assert(f&&Number.isFinite(f.open)&&f.open<1);wide=Math.max(wide,f.open)}
  assert(wide>.65);L.tick(g,m,true,at+7500);assert(!L.face(g,id));
  if(key==='alert')assert(!L.speak(g,m,id,key,at+25000));
 }
}
assert.deepEqual(A.read(m.allyBook).home,A.ids);
console.log('18 caption and mouth tracks, 6 return lines, mute, overlap prevention and cooldown passed.');
