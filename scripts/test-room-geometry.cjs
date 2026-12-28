// Exercise the actual floor strips and side spawn offsets without a GPU.
const assert=require('node:assert/strict');
require('../public/3d/rooms.js');
const {plans,sides,outline}=globalThis.BFRooms;
let regular=0,side=0;
function floor(room,sideRoom){
 const parts=outline(room),where=JSON.stringify(room);
 const covered=(x,z)=>parts.some(([cx,cz,w,d])=>Math.abs(cx-x)<=w/2+.01&&Math.abs(cz-z)<=d/2+.01);
 assert(covered(room.x,room.z),where);
 if(sideRoom)for(const [dx,dz]of [[-125,63],[119,87],[-123,87],[119,-65],[-123,-65]])
   assert(covered(room.x+dx,room.z+dz),where+' loot or guard offset '+[dx,dz]);
 const linked=new Set([parts[0]]);
 for(const [x,z,w,d]of parts){
  assert(w>0&&d>0,where);
  for(const b of parts)if(b[0]!==x||b[1]!==z){
   const u=(w+b[2])/2-Math.abs(x-b[0]),v=(d+b[3])/2-Math.abs(z-b[1]);
   assert(u<.01||v<.01,where+' overlapping strips')
  }
 }
 for(const [x,z,w,d]of linked)for(const b of parts){
  const u=(w+b[2])/2-Math.abs(x-b[0]),v=(d+b[3])/2-Math.abs(z-b[1]);
  if(Math.min(u,v)>-.01&&Math.max(u,v)>22)linked.add(b)
 }
 assert.equal(linked.size,parts.length,where+' disconnected floor');
}
const controls=outline(plans[9][8]);
for(const x of [-427,535])for(let z=-4700;z>=-5180;z-=12){
 assert(controls.some(([X,Z,w,d])=>Math.abs(x-X)<=w/2&&Math.abs(z-Z)<=d/2),'unsafe cooling controls walkway '+[x,z]);
}
for(const plan of plans)for(const room of plan){floor(room,false);regular++}
for(const s of Object.values(sides))for(const [name,x,z,y,w,d,shape]of s.rooms){
 floor({name,x,z,w,d,shape},true);side++
}
assert.equal(regular,167);
assert.equal(side,63);
console.log('Checked '+regular+' campaign footprints and '+side+' side footprints, including guard and loot positions.');
