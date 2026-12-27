import * as T from './three.module.js';
import {fit} from './briar-forge.js?v=2409h';
const family={
 forest:'goblin thornboar sporeback slime slimelet toxling brute',ice:'frostshell frostling frostlobber sorcerer officer-shield officer-spear',fire:'emberling embertotem magmaskit colossus',sun:'sunpriest marblecolossus marblestatue sparkling',night:'tyrant shadeling voidtether blinkstalker royalarcanist bosscrystal',dune:'dustjackal archer cragspitter galewisp charger',grave:'warden ravenant revenant bones prison_pike prison_guard prison_hound prison_vessel prison_bell prison_maw prison_unbound',dusk:'flyer siegeknight sentinel caster mimic'
};
const colors={forest:['264434','88bd4c','e8af55','d2ff77'],ice:['203662','5fa4d7','dceaff','5effff'],fire:['3b2031','b34225','ffb032','fff079'],sun:['735343','fff2d1','d7a044','6af6f6'],night:['241343','6b349f','efb654','fc8aff'],dune:['5b3032','bd5641','f6c969','71fff2'],grave:['23293c','44706e','bba783','87ffde'],dusk:['2a2340','674087','ec9445','ff91ab']};
const cache=new Map();
const named=(t,s)=>s.split(' ').includes(t);
function craft(root,type){
 const palette=Object.keys(family).find(a=>named(type,family[a]))||'dusk';
 const [dark,main,gold,fire]=colors[palette].map(v=>'#'+v),bone='#ffe3b2',sides=[-1,1];
 const map=new Map(),helper=new T.Object3D();
 let bind='body';
 function put(g,x,y,z,c,a=0,b=0,d=0){
 helper.position.set(x/100,y/100+(type==="mimic"?1.12:0),z/100);helper.rotation.set(b,d,a);helper.updateMatrix();
 const geo=g.index?g.toNonIndexed():g;geo.scale(.01,.01,.01);geo.applyMatrix4(helper.matrix);
 const key=bind+'|'+(c===fire?1:0);if(!map.has(key))map.set(key,{p:[],n:[],c:[]});
 const bucket=map.get(key),col=new T.Color(c);bucket.p.push(...geo.attributes.position.array);bucket.n.push(...geo.attributes.normal.array);
 for(let j=0;j<geo.attributes.position.count;j++)bucket.c.push(col.r,col.g,col.b)
 }
 const oval=(x,y,z,a,b,d,c,r=0)=>put(new T.SphereGeometry(1,12,8).scale(a,b,d),x,y,z,c,r);
 const point=(x,y,z,w,h,c,a=0,b=0)=>put(new T.ConeGeometry(w,h,6),x,y,z,c,a,b);
 const jewel=(x,y,z,w,h,c,a=0)=>put(new T.OctahedronGeometry().scale(w,h,w*.63),x,y,z,c,a);
 const ring=(x,y,z,w,c,r=.8,a=0)=>put(new T.TorusGeometry(w,r,6,30),x,y,z,c,0,a);
 const crest=(x,y,z,w)=>{jewel(x,y,z,w*1.2,w*1.6,gold);jewel(x,y,z+w*.28,w*.86,w*1.21,dark);jewel(x,y,z+w*.56,w*.6,w*.94,fire)};
 function fan(x,y,z,s,n,w,feathers=false){for(let j=0;j<n;j++){
 const a=-s*(.22+j*.27),v=x+s*j*w*.4;
 if(feathers)oval(v,y-j*2,z,w*.35,w*(1.6-j*.12),w*.25,j%2?gold:main,a);
 else point(v,y-j*1.9,z,w*.55,w*(3-j*.2),j%2?gold:main,a);
 jewel(v+s*2,y+1-j*2,z+w*.43,1.25,3,fire,a)
 }}
 if(type==='mimic'){
 bind='mimicBody';for(let s of sides){for(let j=0;j<3;j++)jewel(s*(21+j*8),0,31,3,9,j===1?fire:gold);oval(s*37,13,30,5,5,3,gold)}
 ring(0,-5,34,12,gold,1.6);crest(0,-5,36,7)
 }else if(named(type,'slime slimelet')){
 const l=type==='slime'?1:.78;
 for(let s of sides){oval(s*11*l,29,36*l,5,6,3,dark);oval(s*11*l,30,38*l,2.7,3.8,1.9,fire);
 for(let j=0;j<4;j++)oval((16+4*j)*s*l,33-j*4,(29-j*3)*l,2.5-j*.37,2.5-j*.37,2,main)}
 for(let j=-1;j<=1;j++)oval(j*8,51-Math.abs(j)*2,0,4,9,3,j?main:fire,-j*.9)
 }else if(named(type,'charger dustjackal cragspitter thornboar sporeback frostshell magmaskit prison_hound prison_maw')){
 const shell=type==='frostshell',mush=type==='sporeback',dog=type==='dustjackal'||type==='prison_hound';
 for(let j=0;j<4;j++){
 const z=15-12*j,y=70+5*Math.sin(j);
 if(mush){oval((j%2?1:-1)*14,y+9,z,3,10,3,bone);oval((j%2?1:-1)*14,y+17,z,10,6,10,j%2?'#d55344':'#ad5937');oval((j%2?1:-1)*14,y+22,z,4,2,4,'#ffe3ad')}
 else{oval(0,y,z,23-j,5.8,9,main);oval(0,y+2,z,20-j,4.8,6,dark);jewel(0,y+7,z,5,shell?16:6,j%2?gold:fire)}
 }
 bind='head';for(let s of sides){
 oval(s*12,54,61,10,3.2,6,dark,s*.27);oval(s*13,54,66,4.6,1.7,2,fire,s*.24);
 if(dog)point(s*13,65,39,6,22,main,-s*.4);else if(type==='thornboar'||type==='prison_maw')point(s*15,41,67,4,22,bone,-s*.41,.37);
 else fan(s*14,55,42,s,type==='charger'?2:3,6);
 }crest(0,56,66,4)
 }else if(named(type,'flyer galewisp shadeling sparkling voidtether bosscrystal embertotem prison_vessel')){
 const pillar=named(type,'bosscrystal embertotem prison_vessel'),fly=type==='flyer';
 const y=pillar?56:69,z=pillar?24:20;
 if(type==='bosscrystal'||type==='galewisp'||type==='sparkling')ring(0,y,-6,35,gold,1.35);
 for(let s of sides){
 if(fly){for(let j=0;j<5;j++)oval(s*(29+j*8),76-j*2,3,5,25-j,3,j%2?dark:main,-s*(.35+.15*j))}
 else if(pillar){for(let j=0;j<3;j++){jewel(s*(18+j*5),y+j*13,6,6,14,j%2?gold:main,-s*.28);jewel(s*(18+j*5),y+j*13,10,2,8,fire)}}
 else fan(s*19,77,4,s,4,7,type!=='voidtether');
 }
 ring(0,y,z,12,gold,1.4);crest(0,y,z+1,7);
 for(let i=0;i<6;i++)jewel(16*Math.cos(i*Math.PI/3),y+16*Math.sin(i*Math.PI/3),z,1.55,3.5,fire,i*Math.PI/3)
 }else{
 const giant=named(type,'brute colossus marblecolossus tyrant prison_unbound prison_bell'),caster=named(type,'caster frostlobber royalarcanist sunpriest sorcerer'),light=named(type,'bones blinkstalker emberling frostling goblin toxling'),heavy=named(type,'sentinel siegeknight warden marblestatue officer-shield officer-spear prison_guard prison_pike');
 const w=giant?31:light?16:22,z=type==='brute'?28:giant?23:light?14:19;
 const theme=type==='brute'?'antler':type==='warden'?'bone':type==='archer'?'wing':type==='tyrant'?'royal':caster?'arcane':'crest';
 const value=type.split('').reduce((a,b)=>a+b.charCodeAt(0),0);
// Profile each suit to the actual shoulder line and eye height, including oversized boss rigs.
 const titan=type==='colossus',marble=type==='marblecolossus',brute=type==='brute',specter=type==='tyrant'||type==='prison_unbound',skeleton=type==='bones';
 const scale=titan?.84:marble?1.03:brute?1.09:1;
 const brow=({archer:106,brute:106,warden:108,goblin:105,bones:114,colossus:84,marblecolossus:106,tyrant:115,prison_unbound:115})[type]||(light?112:111);
 const chestY=titan?57:specter?83:giant?80:light?83:81;
 const span=brute?34:marble?35:titan?28:specter?28:heavy?24:light?15:22;
 const depth=brute?28:marble?30:titan?17:skeleton?15:light?19:23;
 const noble=type==='sunpriest'||marble||type==='marblestatue';
 const skull=type==='warden'||skeleton;
 const mask=skeleton?bone:noble?'#ffefcd':type==='goblin'?'#769144':main;
 if(!skeleton&&!specter){
 oval(0,chestY-2,2,span+1,scale*17,depth*.8,dark);
 for(let s of sides){
 oval(s*span*.43,chestY+1,depth*.68,span*.57,10*scale,depth*.27,mask,s*.19);
 for(let j=0;j<3;j++){
 const x=s*(span*.47+j*.65),y=chestY+3-j*4;
 oval(x,y,depth-1-j*.52,span*.51,1.93,2.22,j===0?gold:j===1?dark:main,s*.35);
 }
 }
 crest(0,chestY,depth+1,giant?8:light?4.6:6);
 for(let i=0;i<3;i++){
 const y=chestY-11-i*4;
 oval(0,y,0,span*.85,5.6,depth*.76,i===2?gold:dark);
 oval(0,y+1,0,span*.86,4.4,depth*.79,i===2?dark:main)
 }
 }
 if(caster||specter||marble||type==='prison_bell'){
 const size=specter?48:marble?38:33;
 ring(0,105,-17,size,gold,1.22);
 const count=type==='sunpriest'?16:8;
 for(let j=0;j<count;j++){const a=j*Math.PI*2/count;jewel(size*Math.sin(a),105+size*Math.cos(a),-14,2,j%2?4:8,j%2?fire:gold,-a)}
 }
 for(let s of sides){
 bind='arm'+(s<0?'L':'R');
 const shoulder=giant?15:heavy?12:light?7.8:10,sy=chestY+7;
 if(!skeleton){
 const sx=s*(span+2);
 for(let j=0;j<2;j++){
 oval(sx,sy-j*6,0,shoulder+2,6,shoulder+3,gold);
 oval(sx,sy-j*6+2,0,shoulder+2.1,8,shoulder+3.3,j?dark:main)
 }
 crest(sx,sy,shoulder+4,3.1);
 if(giant||caster||heavy||type==='archer')fan(sx,sy+10,-2,s,giant?4:caster?3:2,giant?8:5.6,theme==='wing'||noble);
 bind='forearm'+(s<0?'L':'R');
 const ax=s*(span+5),ay=chestY-23;
 oval(ax,ay,4,shoulder*.74,12,shoulder*.83,main);
 for(let j of [-1,1])oval(ax,ay+j*6,4,shoulder*.79,2.1,shoulder*.9,gold);
 }
 bind='head';
 }
 if(!titan&&!marble&&!specter){
 const size=light?14.6:16.8,faceZ=light?17:19;
 oval(0,brow,1,size,14,size*.96,mask);
 oval(0,brow-1,faceZ-4,size*.88,7.5,5.4,dark);
 oval(0,brow+6,1,size+1,7.9,size+.4,dark);
 oval(0,brow+5,1,size+1.7,3,size+1,gold);
 for(let s of sides){
 oval(s*6,brow-1,faceZ+1,4.1,1.33,1.2,fire,s*.22);
 oval(s*8,brow+2,faceZ,7.8,1.14,1.9,gold,s*.24);
 oval(s*11,brow-7,faceZ-5,3.6,7.3,4.7,mask,s*.25);
 if(brute){for(let j=0;j<4;j++)point(s*(15+j*6),brow+12+j*4,0,4,21-j*1.6,j%2?bone:gold,-s*(.8-j*.18))}
 else if(type==='archer'||type==='officer-spear'||type==='revenant')fan(s*12,brow+12,0,s,3,6,true);
 else if(skull){for(let j=0;j<3;j++)point(s*(3+j*3),brow-10,17,1.9,9-j,bone,Math.PI+s*.14)}
 else if(type==='goblin')point(s*20,brow+3,0,6,24,mask,-s*1.12);
 else if(type==='officer-shield'||type==='prison_guard'){oval(s*15,brow,0,4,9,7,gold);jewel(s*15,brow,7,3,6,fire)}
 else fan(s*13,brow+11,0,s,1+value%3,light?4.5:6.2,caster)
 }
 crest(0,brow+6,faceZ,3.2);
 if(type==='sorcerer'||type==='royalarcanist')for(let j=-2;j<=2;j++)point(j*6,brow+15,4,3.6,28-Math.abs(j)*5,gold,-j*.22)
 }else{
 for(let s of sides){
 oval(s*5,brow,18,4.1,1.2,2,fire,s*.16);
 for(let j=0;j<3;j++)jewel(s*(10+j*4),brow+7+j*4,-4,5,12,j===1?gold:main,-s*.4)
 }
 crest(0,brow+6,18,3.4);
 }
 if(!specter&&!skeleton&&!caster&&!brute&&!titan){
 for(let s of sides){
 bind='shin'+(s<0?'L':'R');
 oval(s*11,19,5,7.65,11.6,7,main);
 oval(s*11,24,9,7.3,7.3,5,dark);
 crest(s*11,24,14,3.7)
 }
 }

 }
 const out=[];
 for(const [key,b] of map){
 const [boneName,shine]=key.split('|');const g=new T.BufferGeometry();
 for(const [name,a] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(name,new T.Float32BufferAttribute(a,3));
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.32,emissive:shine==='1'?fire:0,emissiveIntensity:shine==='1'?.55:0});
 out.push({boneName,g,m})
 }
 return out;
}

// The actor pool has released all clones before the wardrobe is trimmed.
export function trimRegalia(keep){
 for(const [type,items] of cache){
  if(keep.has(type))continue;
  for(const {g,m} of items){g.dispose();m.dispose()}
  cache.delete(type);
 }
}

export function dressEnemy(root,type){
 if(type==='dummy')return;root.userData.remastered=type;
 root.updateMatrixWorld(true);
 if(type==='king'||type==='tyrant'||type==='grunt'){
 const style=fit(root,type==='grunt'?1:2,type==='tyrant');
 style.base.forEach(o=>o.visible=false);style.gear.forEach(g=>g.traverse(o=>{if(o.isMesh)o.userData.ownedDetail=true}));style.tick(0);
 root.traverse(o=>{if(o.material?.isMeshBasicMaterial)o.material=new T.MeshStandardMaterial({vertexColors:true,emissive:type!=='grunt'?'#c123ff':'#83ec18',emissiveIntensity:.66})});
 return style.tick
 }
 if(!cache.has(type))cache.set(type,craft(root,type));
 for(const {boneName,g,m} of cache.get(type)){
 const bone=root.getObjectByName(boneName)||root;
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.name='Regalia_'+type;bone.attach(o)
 }
}
