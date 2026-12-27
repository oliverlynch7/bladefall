import {muster,highway,marchLight} from './highway3d.js?v=2458';
import {berth,vessel,sailing,seaLight} from './tidewatch3d.js?v=2457';
import {siding,wagon,hauler,railway,trainLight} from './railway3d.js?v=2456';
import * as T from './three.module.js';
// Built into the same render pass as the town. A car and station remain on
// the street, but the upper station and weather exist only while the ride is active.
const brown='#713d2a',gold='#d29134',bright='#ffcd6e',dark='#293d54',teal='#25797e',snow='#effbff';
const hash=n=>{const v=Math.sin(n*31.19)*43210.1;return v-Math.floor(v);};
function headframe(k,x,y,z,h){
 const {box,part,post,lamp}=k;
 for(const side of [-1,1]){
  const px=x+side*85;
  box(px,y+h/2,z,21,h,24,brown);
  for(let i=0;i<7;i++)box(px,y+8+i*h*.159,z,27,8,30,gold);
  part('tip',px,y+h+27,z,58,68,58,teal,0,Math.PI/4);
  lamp(px,y+52,z+20,1.4);
  box(px,y+h-39,z+19,18,7,11,dark);
  for(const v of [1,.81])part('ring',px,y+h-39,z+28,68*v,68*v,22,bright);
  for(let i=0;i<5;i++)box(px,y+h-39,z+27,66,4,7,dark,0,0,i*Math.PI/5);
  part('stone',px,y+h-39,z+33,16,16,12,gold);
 }
 box(x,y+h-9,z,205,16,26,dark);box(x,y+h+1,z,211,6,28,gold);
}
function liftStation(k,at,label,open){
 headframe(k,-463,71,-1784,362);
 const {box,post,lamp}=k;
 for(const side of [-1,1]){
  const x=-463+side*85;
  for(let i=0;i<3;i++){
   post(x,107,-1738-i*58,14,74,14,brown);
   post(x,141,-1738-i*58,18,9,18,gold);
  }
  lamp(x,145,-1738,1.1);
  for(const h of [98,131])box(x,h,-1798,8,7,132,dark);
  for(const h of [75,77])box(x-side*18,h,-1798,6,3,156,gold);
 }
 // An open berth below the pulley. The skyline reads even with the road shut.
 at(-463,-1755,0,()=>label(open?'Frostfell lift':'Lift under repair',0,402,0,164,open?'#fff0b2':'#c3cdd0'));
 if(!open)for(const d of [-1,1])box(-463,131,-1742,148,13,11,brown,0,0,d*.42);
}
function cabin(k){
 const {box,post,part,lamp}=k;
 box(0,-10,0,129,13,114,dark);
 for(let i=-4;i<=4;i++)box(i*14,-2,0,13.8,4,111,i%2?'#a56b41':'#bc8251');
 for(const s of [-1,1]){
  box(0,-8,s*55,134,6,7,gold);
  for(const d of [-1,1]){
   post(s*60,26,d*50,8,54,8,teal);
   post(s*60,53,d*50,11,4,11,gold);
   box(s*60,19,d*24,5,38,4,brown);
   box(s*59,76,d*24,4,81,5,dark,-d*.62);
  }
  box(s*60,38,0,7,6,101,bright);box(s*60,16,0,4,4,105,brown);
  box(s*60,113,0,12,26,17,gold);
  for(const dz of [-9,9])part('post',s*60,127,dz,15,16,15,dark,0,0,Math.PI/2);
  lamp(s*60,54,-50,.85);
 }
 box(0,38,-52,123,6,6,brown);box(0,17,-52,119,4,5,teal);
 for(let i=-2;i<=2;i++)box(23*i,17,-52,4,34,4,gold);
}
function cableway(k){
 const {part,post,box}=k;
 const point=t=>window.BFTransit.point(3,t);
 const a=point(0),b=point(1);
 // Lift ropes align with the carriage wheels, including the portion above the ridge.
 const angle=Math.atan2(b.y-a.y,a.z-b.z);
 for(const side of [-1,1])box(a.x+side*60,(b.y+a.y)/2+128,(a.z+b.z)/2,5,5,Math.hypot(b.y-a.y,b.z-a.z)+322,dark,angle);
 for(const t of [.24,.63]){
  const p=point(t);
  for(const side of (t<.5?[-1,1]:[-1])){
   const x=p.x+side*128;
   post(x,(p.y+74)/2,p.z,36,p.y+220,36,dark);
   box(x-side*(t<.5?32:103),p.y+144,p.z,t<.5?89:222,13,21,brown);
   box(x,p.y+39,p.z,55,11,42,teal);
   box(x-side*26,p.y+111,p.z,9,76,8,gold,0,0,side*.74);
   for(let j=1;j<=4&&p.y>146*j;j++)box(x,p.y-146*j,p.z,47,12,44,brown);
   box(x,p.y+121,p.z,46,7,45,bright);
   box(x,p.y+167,p.z,57,8,43,snow);
   box(x,p.y+125,p.z+12,57,5,33,gold);
  }
 }
 part('flare',b.x,695,b.z-589,1800,1700,1240,'#506c89');
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const x=b.x+s*(420+i*102),w=611+hash(i+s)*470,h=715+hash(i*s)*540;
  part('stone',x,h*.31,b.z-460-hash(i+s)*310,w,h*1.4,w,'#627d97',0,i);
  part('tip',x,h*.9,b.z-460-hash(i+s)*310,w*.75,h*.54,w*.75,'#a7c6d2',0,i);
 }
 for(let i=-5;i<=5;i++){
  const x=b.x+102*i;
  const reach=Math.abs(i)>1?hash(i+23)*110:-77;
  const h=1440+hash(i)*90;
  part('bough',x,h/2,b.z-131+reach,185,h,199,i%2?'#5d768d':'#4a647b');
  part('stone',x,h-61,b.z-129+reach,232,197,230,'#8095a5');
  part('leaf',x,h-3,b.z-123+reach,201,103,211,snow);
 }
}
function highCountry(root,k,r,owned){
 const {part,post,box}=k,b=window.BFTransit.point(3,1);
 for(let j=0;j<65;j++){
  const side=j%2?-1:1;
  const n=j*.72;
  const z=-2450-hash(j+17)*2280,x=-463+side*(473+hash(n+4)*1390);
  const h=340+hash(j+1)*1060+(-z-2420)*.52;
  const w=Math.min((Math.abs(x+463)-304)*1.66,880);
  part('tip',x,h*.5-115,z,w,h+230,w,'#425d79',0,n);
  part('tip',x,h*.8+8,z,w*.43,h*.45,w*.43,snow,0,n);
  part('stone',x+22,h*.29-60,z,w*.89,h*.86,w*.84,'#536f88',0,n);
 }
 for(let j=0;j<13;j++){
  const x=-463+Math.cos(j*1.3)*1270;
  const h=1840+hash(j)*820;
  part('tip',x,h/2,-4750-hash(j+1)*600,1100,h,1290,'#516887',0,j);
  part('tip',x,h*.89,-4750-hash(j+1)*600,289,h*.29,330,snow,0,j);
 }
 // Scattered banks give glimpses of the valley. Keep the centre of the line clear.
 for(let j=0;j<66;j++){
  const x=-463+(j%2?1:-1)*(527+hash(j+211)*1120),z=-2050-hash(j+304)*2030;
  part('leaf',x,728+hash(j)*110,z,725,134+hash(j+45)*121,618,j%3?snow:'#d0e8f4');
 }
 // Snowbound trailhead. The walk from here starts in the existing campaign.
 for(let i=-5;i<=5;i++){
  const x=b.x+102*i;
  const reach=Math.abs(i)>1?hash(i+23)*110:-77;
  const h=1440+hash(i)*90;
  for(let j=0;j<6;j++){
   const y=h-hash(j*22+i)*470;
   part('stone',x,y,b.z-48+reach,108,140,90,'#647d91');
   part('tip',x,y+43,b.z-48+reach,96,50,89,snow);
  }
 }
 for(const s of [-1,1])for(let j=0;j<12;j++)part('tip',b.x+s*(106+j*34),b.y-58,b.z-19,21,54+hash(j)*74,22,'#b1e7f6',Math.PI);
 box(b.x,b.y-13,b.z-400,1125,25,765,snow);
 box(b.x,b.y-10,b.z-83,182,18,94,brown);
 for(let i=-4;i<=4;i++)box(b.x+i*19,b.y+1,b.z-92,18,3,109,i%2?brown:'#a9693f');
 headframe(k,b.x,b.y,b.z-158,196);
 for(let i=0;i<34;i++){
  const x=b.x+(i%2?-1:1)*(137+hash(i+13)*334),z=b.z-145-hash(i+83)*520;
  const h=61+hash(i)*154;
  post(x,b.y+h*.22,z,13,h*.48,13,brown);
  for(let j=0;j<3;j++){
   const y=b.y+h*(.36+j*.23),w=h*(.61-j*.12);
   part('tip',x,y,z,w,h*.62,w,teal);
   part('tip',x,y+h*.059,z,w*.89,h*.53,w*.89,snow);
  }
 }
 if(r.reduce)return;
 const coords=[];
 for(let i=0;i<620;i++)coords.push((hash(i)-.5)*1160,(hash(i+215)-.5)*820,(hash(i+611)-.5)*1220);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 const mat=new T.PointsMaterial({color:0xe3f9ff,size:4,transparent:true,depthWrite:false});
 const flakes=new T.Points(geo,mat);root.add(flakes);owned.push(geo,mat);
 return (r)=>{flakes.position.set(-463,1292-r.t*259,-3330);mat.opacity=Math.min(1,Math.max(0,(r.t-.42)*4));};
}
export function installTransit(root,owned,city,gates,at,label,workshop){
 const platform=workshop(root,owned),vehicles=new Map();
 function add(id,name,station,build){
  const open=!!gates.find(q=>q.zi===id&&!q.side)?.open;
  station(platform,at,label,open);
  if(!open)return;
  const cart=new T.Group();cart.name=name;root.add(cart);
  const k=workshop(cart,owned);build(k);k.finish();
  const {x,y,z}=window.BFTransit.point(id,0);cart.position.set(x,y,z);
  vehicles.set(id,cart);
 }
 add(3,'High lift',liftStation,cabin);
 const ridge=new T.Group();root.add(ridge);
 if(vehicles.has(3)){const k=workshop(ridge,owned);cableway(k);k.finish();}
 add(4,'Emberdeep freight',siding,wagon);
 const engine=new T.Group();
 if(vehicles.has(4)){
  vehicles.get(4).add(engine);const k=workshop(engine,owned);hauler(k);k.finish();
 }
 add(5,'Grey Petrel',berth(5),vessel(5));
 add(6,'Gilded Kite',berth(6),vessel(6));
 add(7,'Muster',muster,()=>{});
 platform.finish();
 let last,trip,move,parts=[];
 function release(){
  if(!trip)return;
  const cart=vehicles.get(last.id),p=window.BFTransit.point(last.id,0);
  cart.position.set(p.x,p.y,p.z);cart.rotation.y=0;ridge.visible=engine.visible=true;
  root.remove(trip);for(const o of parts)o.dispose?.();parts=[];last=trip=move=null;
 }
 function tick(active){
  const r=window.__BF3?.G?.transit;
  active.tide.sea.value.w=0;
  if(last!==(r||null)){
   release();
   if(r&&vehicles.has(r.id)){
    ridge.visible=r.id===3;engine.visible=!r.inbound;
    last=r;trip=new T.Group();trip.name='Beyond Bellbridge';root.add(trip);
    const k=workshop(trip,parts);
    move=({3:highCountry,4:railway,5:sailing,6:sailing,7:highway})[r.id](trip,k,r,parts,workshop);k.finish();
   }
  }
  if(!last)return;
  const p=r.pos;vehicles.get(r.id).position.set(p.x,p.y,p.z);
  if(r.id===4)trainLight(active,r);
  if(r.id===7)marchLight(active,r);
  if(r.id===5||r.id===6){
   vehicles.get(r.id).rotation.y=p.yaw-Math.PI;
   seaLight(active,r);
  }
  move?.(r);
 }
 return {tick,release};
}
