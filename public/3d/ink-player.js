import {pattern} from './finery.js?v=2418f';
import {PALMS} from './weapon-grips.js?v=2435';
import {shapeInk,inkDetails} from './ink-base.js?v=2444';
import {regalia} from './ink-regalia.js?v=2444';
import {artDirection} from './mage-art.js?v=4';
import * as T from './three.module.js';
import {mergeGeometries} from './jsm/utils/BufferGeometryUtils.js';
const V=(...a)=>new T.Vector3(...a),records=new WeakMap();
export function registerUncoveredHair(){}
export function clearClassLook(node){const r=records.get(node);if(!r)return;for(const g of r.groups){g.traverse(o=>o.geometry?.dispose());g.removeFromParent()}r.materials.forEach(m=>m.dispose());r.hidden.forEach((v,o)=>o.visible=v);records.delete(node)}
export function classLookStats(node){const a=records.get(node);return {key:a?.key,animated:a?.tick.length||0,anchors:a?.groups.map(g=>g.userData.classLookBone)||[],triangles:a?.triangles||0,meshes:a?.meshes||0}}

export function syncClassLook(node,cls,tier,metrics,t=0,animate=true,appearance=null,uncovered=false){
 if(!node||!window.BFClassLooks?.catalog[cls])return;
 const female=appearance?.gender==='female';
 const fittings=appearance?.cosmetics?.fittings||appearance?.fittings||(appearance===window.__BF3?.meta?window.BFAttire?.current(appearance,window.__BF3.G?.p):null);
 const worn=window.BFAttire?.pack(fittings)||[];
 const etch=appearance?.cosmetics?.etch??(appearance===window.__BF3?.meta?window.BFAttire?.polish(appearance):0);
 const key=cls+':'+tier+(uncovered?':uncovered':'')+(female?':female':'')+(worn.some(Boolean)?'|'+worn.join('/')+'~'+(etch||0): '');
 let rec=records.get(node);
 if(rec?.key!==key){
  clearClassLook(node);
  rec=build(node,cls,tier,'ink',uncovered,female,worn,etch);rec.key=key;records.set(node,rec)
 }
 const a=appearance||{};
 const signature=[a.skinTone,a.eyeShape,a.eyeColor,a.browStyle,a.mouthStyle,!!a.catchSmile,window.BFFaceOptions.signature(a.faceAdjust)].join('|');
 if(rec.signature!==signature){
  // A saved makeover may have recreated the old fitted decals.
  node.traverse(o=>{if(o.userData._eye||o.userData._mouth)o.visible=false});
  rec.face({...window.BFFaceOptions.appearance(a),catchSmile:a.catchSmile});rec.signature=signature;
 }
 for(const tick of rec.tick)tick(animate?t:0)
}
function build(node,cls,tier,style,uncovered,female,worn,etch){
 const r={hidden:new Map(),tick:[],groups:[],materials:[],triangles:0,meshes:0},mage=cls==='mage',royal=tier===2;
 let sk;node.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o.skeleton;if(!o.isMesh)return;let p=o;while(p&&p!==node){if(p.userData._weap||p.name==='Wizard_Staff'||p.name.startsWith('Weapon'))return;p=p.parent}r.hidden.set(o,o.visible);o.visible=false});
 function mat(c,m=.08,rough=.54,light=0){
 const a=new T.MeshStandardMaterial({color:c,metalness:m,roughness:rough,emissive:c,emissiveIntensity:light,side:T.DoubleSide});r.materials.push(a);return a
 }
 const skin=mat(mage?'#b57554':'#dd946b',0,.76),lip=mat('#712f24'),hair=mat(mage?'#502738':'#442334',.07,.68),strand=mat(mage?'#a04b32':'#703929'),ink=mat('#120e20'),cream=mat('#fff2cd'),sclera=mat('#fffffa'),iris=mat(mage?'#359db5':'#335679'),gold=mat(tier?'#ffbe55':'#b8905c',.55,.25),silver=mat(royal?'#ffe4a0':'#d3e2f7',.56,.31),leather=mat('#442c2c'),deep=mat('#10172f'),armor=mat((mage?['#375996','#4059ad','#311c69']:['#577d9d','#1b46a2','#344887'])[tier],mage?.22:.5,.29),silk=mat((mage?['#244475','#293897','#421572']:['#b02f38','#183679','#8c192c'])[tier],.14,.53),jewel=mat(mage?(royal?'#ff93fb':'#58e9ff'):(royal?'#ffb843':'#58dcff'),.28,.14,.76),sun=mat('#ffe8ac',.1,.24,.55);
 const classic=style==='ink';
 if(classic)style='comic';
 const art=(classic||mage)&&artDirection(style);
 const robed=mage||classic&&['healer','warlock','stormcaller','pyromancer','reaper','chronomancer','necromancer','monk'].includes(cls);
 let joint,region='',part;
 if(art)for(const m of r.materials)art.finish(m,[silk,armor,deep].includes(m)?'cloth':m===gold?'gold':m===skin?'skin':[iris,sclera,ink].includes(m)?'eye':'other');
 const outline=art?.ink?new T.MeshBasicMaterial({color:style==='comic'?0x100a20:0x171438,side:T.BackSide}):null;
 if(outline)r.materials.push(outline);
 function bind(name){joint=name;region="";
 const i=sk.bones.findIndex(b=>b.name.replaceAll('.','')===name),bone=sk.bones[i];if(!bone)throw Error(name);
 part=new T.Group();part.userData.classLookRoot=true;part.userData.classLookBone=name;r.groups.push(part);bone.add(part);
 // Fit authored arm pieces in joint space, independent of the clip playing at equip time.
 if(/Arm|Fist/.test(name)){
  const left=name.endsWith('L'),sign=left?1:-1,hand=name.startsWith('Fist'),upper=name.startsWith('Upper');
  const center=upper?V(12*sign,63,0):hand?V(16*sign,35,5):V(16*sign,51,1);
  const model=({ranger:'Ranger',beastmaster:'Ranger',skylancer:'Ranger',reaper:'Rogue',ninja:'Rogue',bladedancer:'Rogue',paladin:'Cleric',warrior:'Warrior',pirate:'Warrior',berserker:'Warrior',monk:'Monk'})[cls]||'Wizard';
  const palm=PALMS[model]||PALMS.Warrior;
  const socket=hand?node.getObjectByName(left?'Fist1L':'WeaponR'):null;
  if(socket)socket.add(part);
  part.scale.setScalar(.0291);
  part.quaternion.setFromUnitVectors(upper?V(sign*4,-12,1).normalize():V(0,-16,4).normalize(),V(0,1,0));
  if(hand)part.quaternion.setFromAxisAngle(V(0,0,1),left?-Math.PI/2:Math.PI/2);
  part.position.copy(center.multiplyScalar(-.0291).applyQuaternion(part.quaternion));
  if(hand)part.position.add(V(...(left?palm.left:palm.right)));
  return part
 }
 node.updateWorldMatrix(true,true);const inv=saved.get(node)?.get(name)?.clone()||(/Arm|Fist/.test(name)?bone.matrixWorld.clone().invert().multiply(node.matrixWorld):sk.boneInverses[i].clone());inv.multiply(new T.Matrix4().makeScale(.0291,.0291,.0291)).decompose(part.position,part.quaternion,part.scale);return part
 }
 function mesh(g,m,x=0,y=0,z=0,rz=0,rx=0,ry=0){const a=new T.Mesh(g,m);a.position.set(x,y,z);a.rotation.set(rx,ry,rz);a.frustumCulled=false;a.userData.section=region;a.userData.joint=joint;part.add(a);return a}
 function oval(m,x,y,z,w,h,d,a=0,rx=0,ry=0){
  const detail=mage&&region==='eye';
  return mesh(new T.SphereGeometry(1,detail?18:12,detail?12:8).scale(w,h,d),m,x,y,z,a,rx,ry);
 }
 function path(m,p,radius,closed=false){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a)),closed),Math.max(10,p.length),radius,6,closed),m)}
 const loop=(m,x,y,z,w,d,radius,rise=0)=>path(m,Array.from({length:30},(_,i)=>{let a=i*Math.PI/15;return [x+w*Math.sin(a),y-rise*Math.cos(a),z+d*Math.cos(a)]}),radius,true);
 function taper(m,pts,radius,flat=1){
 const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),n=10,frame=c.computeFrenetFrames(n,false),pos=[],ix=[];
 for(let i=0;i<=n;i++){let u=i/n,rad=radius*Math.pow(Math.max(.0001,1-u),.64)*(1+.5*Math.sin(u*Math.PI));for(let k=0;k<12;k++){const a=k*Math.PI/6,v=c.getPointAt(u).addScaledVector(frame.normals[i],rad*Math.cos(a)).addScaledVector(frame.binormals[i],flat*rad*Math.sin(a));pos.push(...v.toArray());if(i){let j=12*i+k,l=12*i+(k+1)%12;ix.push(j-12,l-12,j,l-12,l,j)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m)
 }
 function surface(m,fn,n=48,h=14){
 if(art?.facets){n=Math.min(14,n);h=Math.min(5,h)}
 const g=new T.PlaneGeometry(1,1,n,h),p=g.attributes.position;
 for(let y=0;y<=h;y++)for(let i=0;i<=n;i++)p.setXYZ(y*(n+1)+i,...fn(i/n,y/h));
 g.computeVertexNormals();return mesh(g,m)
 }
 function crest(x,y,z,size,base=gold){
 oval(base,x,y,z,size,size*1.28,size*.44);oval(deep,x,y,z+size*.27,size*.77,size,size*.37);oval(jewel,x,y,z+size*.47,size*.6,size*.84,size*.39);oval(sclera,x-size*.19,y+size*.32,z+size*.845,size*.1,size*.16,size*.045)
 }
 const crimson=mat('#c93526'),leaf=mat('#83b234'),copper=mat('#a85224',.42,.29),bone=mat('#ffe6ab'),snow=mat('#ebffff',.19,.29),wine=mat('#4e0f27');
 const crystal=(m,x,y,z,w,h,a=0)=>mesh(new T.OctahedronGeometry().scale(w,h,w*.78),m,x,y,z,a);
 function arc(m,x,y,z,r,th=.55,span=Math.PI*2,start=0){
 const o=mesh(new T.TorusGeometry(r,th,7,48,span),m,x,y,z);o.rotation.z=start;return o}
 function gear(x,y,z,size,count){
 arc(gold,x,y,z,size,.92);arc(copper,x,y,z,size*.7,.66);
 for(let j=0;j<count;j++){const a=j*2*Math.PI/count;mesh(new T.BoxGeometry(1.6,2.6,1.4),gold,x+Math.sin(a)*size,y+Math.cos(a)*size,z,-a)}
 for(let j=0;j<3;j++)oval(gold,x,y,z,.52,size,.53,Math.PI*j/3);
 oval(jewel,x,y,z,1.53,1.53,1.4)
 }
 // Cloth falls from a fixed knot. A shallow transverse fold catches the rim light.
 function sash(side,x,y,z,reach,drop,width){
  group([side*x,y,z],(g,t)=>{
   g.rotation.z=side*.047*Math.sin(2.1*t+drop);
   g.rotation.x=.07*Math.cos(1.75*t+side);
  },()=>{
   const panel=(u,v)=>{
    const a=u-.5,fold=Math.sin(v*5.2+.4);
    const tail=v**5*(Math.abs(a)*7-1.5);
    return [side*(reach*v+2.3*fold*v+a*width),-v*drop-tail+a*width*.42,
      (z>0?-.14:-.29)*v*drop+1.7*Math.sin(v*6)+Math.sin(u*4.7+v*2)*width*.15];
   };
   surface(silk,panel,8,16);
   for(const u of [.05,.95])path(tier?gold:deep,Array.from({length:17},(_,i)=>panel(u,i/16)),.19);
   path(tier?gold:deep,Array.from({length:9},(_,i)=>panel(i/8,.94)),.26);
  })
 }
 const details=classic&&!mage?inkDetails(cls,{armor,silk,gold,jewel,hair,strand,skin,deep,ink,leather,silver,iris,sash,oval,crystal,taper,path,arc,gear,loop}):null;

 function group(center,tick,draw){
  const parent=part,g=new T.Group();parent.add(g);part=g;draw();part=parent;
  g.position.set(...center);r.tick.push(time=>tick(g,time))
 }
 const upgrade=tier?regalia(cls,tier,{armor,silk,gold,jewel,leather,silver,deep,oval,crystal,path,taper,loop,arc,gear,crest,group,surface,cream,crimson}):null;
 const sides=[-1,1];
 bind('Hips');oval(deep,0,38,0,12.7,8,8);
 for(let s of sides){
 const side=s>0?'L':'R',x=7*s;
 bind('UpperLeg'+side);oval(deep,x,30,1,6.45,13,6.5);
 bind('LowerLeg'+side);oval(leather,x,13,1,6.3,10,6.4);
 oval(armor,x,14,5,5.6,8,3.3);
 oval(gold,x,20,6,5.8,5,3.3);oval(armor,x,20,7,5,4.2,3);
 loop(gold,x,8,0,5.5,6,.64);if(tier)crest(x,20,10,1.65);
 bind('Foot'+side);oval(leather,x,4,1.7,6.55,4.2,10);oval(armor,x,4.1,6,6.4,3.55,7.7);oval(deep,x,1.55,3,6.8,1.5,10.7);
 bind('UpperArm'+side);oval(deep,13*s,57,0,6,11.9,6.3,s*.25);
 if(details)details.shoulder(s);else{
 const px=15*s;
 for(let j=0;j<(tier?2:1);j++){
 const cy=61+j*3,xx=px+j*1.25*s;
 oval(j?armor:mage?silk:armor,xx,cy,1,8.2,6.4,9,s*.24);
 loop(gold,xx,cy-1,1,8.2,9,.65);loop(j?silver:gold,xx,cy+.38,1,8.12,9,.23);
 }
 if(tier)crest(px,63,10,2.35);
 if(royal)for(let j=0;j<4;j++){
 let tx=px+s*(1+j*2);
 taper(mage?j%2?jewel:gold:j%2?gold:silver,[[tx,64,-1],[tx+s*2,69,-2],[tx+s*5,77-j*1.45,-5]],2.3,.59);
 }
 }
 upgrade?.shoulders(s);
 bind('LowerArm'+side);
 // The sleeve stops above the wrist. Its narrow leather joint nests inside
 // the glove so the cuff cannot swallow a pommel during a wrist turn.
 oval(leather,s*16,39,4.3,1.94,2.5,1.94,0,-.32);
 oval(leather,s*16,46.6,2,5.3,6.7,5.3,0,-.32);
 oval(mage?silk:armor,s*16,46,3,5.95,6.45,5.7,0,-.25);
 for(let y of [42,49])loop(gold,s*16,y,y===42?4:2,5.32,5.32,.74);
 if(tier)crest(s*16,45,8.7,1.82);
 bind('Fist'+side);
 // Seat the glove over the Fist pivot even with a bent wrist. The palm
 // itself stays centered on the weapon socket for every hand rotation.
 oval(leather,s*20.75,33.1,6.7,2.8,2.8,2.8);
 oval(leather,s*16,35,5,5.3,5.5,5.1);for(let k=0;k<4;k++)oval(tier?armor:leather,s*16+(k-1.5)*2.1,34,8,1.39,2.85,1.8);
 }
 if(!robed){
 bind('Hips');
 const hem=(u,k)=>{let a=(u-.5)*.85,rad=12+k*2;return [rad*Math.sin(a),42-k*(11+tier*1.3)+Math.abs(a)*k*8,rad*.75*Math.cos(a)+2.85]};
 surface(silk,hem,20,9);
 for(let j of [.85,.995])path(gold,Array.from({length:13},(_,i)=>hem(i/12,j)),.29);
 for(let u of [0,1])path(gold,[hem(u,0),hem(u,.65),hem(u,1)],.37);
 }
 bind('Torso');
 oval(deep,0,53,0,11,13,8);oval(armor,0,59,.2,14,11,9.9);
 for(let j=0;j<3;j++){oval(armor,0,48+j*3,0,11.7+j*.55,5,8.7+j*.43);loop(j===0?gold:deep,0,47+j*3,0,11.66+j*.55,8.65+j*.43,.46,1)}
 let robe;
 if(robed){
 const wrap=robe=(u,k)=>{let a=u*5.72+.282,rad=12+k*(9+tier)+Math.sin(13*a)*(.28+1.1*k);return [rad*Math.sin(a),48-k*(34+tier*1.85)+Math.cos(a*5)*1.25*k,rad*.88*Math.cos(a)+2*k]};
 surface(silk,wrap,56,9);
 for(const k of [.9,.98])path(gold,Array.from({length:75},(_,i)=>wrap(i/74,k)),.42);
 for(const u of [0,1])path(gold,[wrap(u,0),wrap(u,.48),wrap(u,1)],.67);
 }
 const cape=(u,k)=>{let a=u*2-1;return [a*(12+k*9),66-k*(robed?48:38+tier*7)+k*(4*a*a+1.7*Math.cos(3*Math.PI*a)),-8-9*k-2.4*k*Math.cos(4*Math.PI*a)+a*a*4]};
 surface(silk,cape);
 if(style==='comic'||style==='anime'){
  for(const f of [robe,cape].filter(Boolean)){
   path(ink,Array.from({length:51},(_,i)=>f(i/50,1)),art.ink+.12);
   for(const u of [0,1])path(ink,Array.from({length:16},(_,i)=>f(u,i/15)),art.ink+.18)
  }
 }
 if(style==='realism'||style==='paint'){
  for(const f of [robe,cape].filter(Boolean))for(let k of [.805,.875]){
   path(gold,Array.from({length:81},(_,i)=>f(i/80,k+.025*Math.cos(i*Math.PI/2))),.18);
  }

 }
 for(let j of [.92,.985])path(gold,Array.from({length:41},(_,i)=>cape(i/40,j)),.38);
 for(let s of sides){
 path(gold,[[0,56,10],[7*s,58,9],[11*s,63,5]],.72);
 path(silver,[[0,53,10],[6*s,55,9.6],[11*s,59,6.8]],.42);
 if(tier)for(let i=0;i<3;i++)taper(gold,[[s*(3+i),57-i,10],[s*8,58-i,9],[s*12,62-i*2,5]],.75);
 }
 crest(0,58,10,3.47);
 loop(leather,0,43,0,11.7,8.8,2.1);
 for(let y of [41.4,44.65])loop(gold,0,y,0,12.35,9.6,.4);
 crest(0,43,10.3,2.7);
 for(let j=0;j<3;j++)loop(j===0?gold:silk,0,67+j*1.55,1,12-j*.7,9-j*.3,j===0?.78:1.9,3.35-j*.74);

 if(details){details.body();details.chest()}else{arc(gold,0,54,-14,7,.8);crystal(jewel,0,54,-15,3,6)}
 upgrade?.body();
 // Expressive faces built on the original head joint.
 bind('Head');
 const skull=[83,2,11.6,13.2,11.1],jaw=[79,4.6,female?8.8:9.7,female?8.45:9.2,8.75];
 oval(skin,0,...skull);oval(skin,0,...jaw);
 for(let s of sides){
 oval(skin,11.15*s,81,2,2.58,3.95,2.11);oval(lip,11.9*s,81,3.4,1.3,2.2,.72);
 }
 if(mage){
  region='nose';
  oval(skin,0,79.64,13,female?.87:1.02,female?.93:1.06,.96);
  region='';
 }
 else oval(skin,0,79.84,13,female?1:1.35,female?1.16:1.5,female?.98:1.28);
 const head=part;
 // The apprentice keeps the same hair under the hat, in the Stylist and at mastery.
 if(mage){
  oval(hair,0,90.1,.3,12.8,9.7,12.3);
  oval(hair,0,84,-4.3,12.6,13.6,9.8);
  for(const s of sides){
   // Locks around the ears run back into the nape. Keep the chin and mouth clear.
   for(let i=0;i<4;i++){
    const z=4.4-i*4;
    if(!female&&i<2){
     taper(hair,[[s*8,92,z],[s*11.4,87,z],[s*12.4,82,z-1.9],[s*12.9,80,z-3]],2.42,.76);
     continue;
    }
    taper(hair,[[s*8,93,z],[s*(11.8-i*.45),85,z+1],[s*(12.7-i*.7),79-i*1.65,z+1.4],
     [s*(female?11-i:13-i),female?66+i*.75:77-i*1.45,z+(female?2:-.8)]],3.15,.76);
   }
   taper(hair,[[s*7,93,5],[s*10.4,88,7.5],[s*11,83,7.4],[s*9.95,79.1,8.1]],2.68,.78);
   taper(strand,[[s*9.7,90,8.4],[s*11.6,86.2,8.6],[s*10.9,81.3,8.8]],.83,.54);
   if(female){
    taper(hair,[[s*8.1,92,5.6],[s*11.7,84,7.4],[s*12.4,75,7.7],[s*10.1,67,8.9]],2.52,.8);
    taper(strand,[[s*12.4,82,9.1],[s*13.1,76.2,8.9],[s*11,69.6,9]],1.03,.7);
    oval(gold,12.95*s,78,9.6,.83,.86,.74);
    crystal(jewel,12.95*s,75.95,9.6,.81,1.55);
   }
  }
  // A side part with a short, swept fringe. The front tips sit above the brows.
  taper(hair,[[5.4,96,4],[1.75,94,9.6],[-4.6,91.5,11.4],[-10.8,87,8.8]],3.42,.79);
  taper(hair,[[4.7,94.7,6.4],[2.7,92,11.5],[-.1,89.7,12.65],[-3.25,87.94,13.1]],2.47,.77);
  taper(hair,[[4.4,95.6,4.2],[7.1,92.4,9],[8.2,89.4,10.4],[10.2,85.4,9.5]],2.69,.78);
  taper(strand,[[2.6,94.2,10.5],[-2,92.1,13.6],[-7.9,89,11.7]],1.05,.68);
  taper(strand,[[6,93.5,9.2],[7.1,91.5,11.4],[8.8,88.6,11.6]],.83,.67);
 }else{
  if(female){
   // Layered side locks stay on the head joint, clear of the moving forearms.
   for(const s of sides){
    for(let k=0;k<4;k++){
     const z=6-3.7*k;
     taper(k===1?strand:hair,[[s*9,91,z],[s*(12+k*.4),82,z+1],[s*13,74,z+1],[s*(10+k),66+k,z+2]],3.65,.72);
    }
    taper(strand,[[s*5,94,8],[s*9.6,89,10],[s*10.1,77,9]],2.32,.65);
    oval(gold,12.7*s,79,7,1,1.1,.9);crystal(jewel,12.7*s,76.7,7,1.1,1.9);
   }
   taper(hair,[[6,94,6],[1,91,11],[-8,87.5,11]],3,.7);
   taper(strand,[[6,95,6],[1,92,12],[-8.5,88,11]],1.4,.56);
  }

  oval(hair,0,90,-1,13.3,10,12.55);oval(hair,0,84,-4,12.68,13,9.66);
  for(const s of sides)for(let k=0;k<4;k++){
   const z=6-k*4;
   taper(k%2?hair:strand,[[s*8,92,z-3],[s*11.1,88,z],[s*(10.2+k*.65),80-k*1.5,z+1.4]],3.13);
  }
  for(let k=0;k<6;k++){
   const x=k*3.39-8.5;
   taper(k%3?hair:strand,[[x*.53,96,-1],[x,96+Math.sin(k)*1.63,7],[x-3,89.4+Math.sin(k*1.6)*1.6,12]],3.92);
  }
 }
 if(!uncovered){
 if(details)details.head();else if(mage){

 region='hat';
 // Meet the crown at its base and lift the front edge clear of the brows.
 const brim=(u,k)=>{
  const a=2*Math.PI*u,radius=14.25+7.75*k;
  return [Math.sin(a)*radius,92+k*(2.2*Math.sin(2*a)-.45+1.55*Math.max(0,Math.cos(a))),Math.cos(a)*radius];
 };
 surface(armor,brim);
 if(art?.ink)path(ink,Array.from({length:48},(_,i)=>brim(i/48,1)),art.ink+.12,true);
 path(gold,Array.from({length:48},(_,i)=>brim(i/48,1)),.59,true);
 surface(silk,(u,v)=>{const a=u*6.283185,w=14.25*(1-v)**.82;return [w*Math.sin(a)+v*v*13,92+24*v-9*v**6+v*v*4*Math.sin(a),w*Math.cos(a)-4*v]},48,28);oval(gold,13,107,-4,1.77,1.77,1.77);
 loop(gold,0,94.3,0,13.4,13.7,.82);crest(0,95.5,13.7,2.55);
 region='';}
 upgrade?.head();
 }
 // Use the same bone anchors and outline batching as the class costume.
 for(const [i,code] of worn.entries()){
  if(!code)continue;
  const q=window.BFAttire.cloth(code,etch),slot=window.BFAttire.slots[i];
  if(!q||uncovered&&slot==='helmet')continue;
  const options={mat,put:mesh,robed,hat:mage};
  if(slot==='legs'){
   for(const side of [-1,1]){bind(robed?'Torso':side>0?'LowerLegL':'LowerLegR');pattern(q,slot,{...options,side})}
  }else{
   bind(slot==='helmet'?'Head':slot==='ring'?'FistR':'Torso');pattern(q,slot,options);
  }
 }
 // Batch static fittings by joint and surface.
 for(const p of [...r.groups,...r.groups.flatMap(o=>o.children.filter(c=>c.isGroup))])batch(p);
 function batch(p){
 const by=new Map();for(const o of [...p.children]){if(!o.isMesh)continue;let g=o.geometry;o.updateMatrix();g.applyMatrix4(o.matrix);
 if(art){
  const {joint,section}=o.userData;
  if(classic&&!(joint==='Torso'&&!p.userData.classLookRoot))shapeInk(g,joint,section);
  if(female&&joint==='Torso'&&p.userData.classLookRoot){
   const v=g.attributes.position;
   for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i);
    const fit=Math.max(0,1-Math.abs(y-49)/18)*Math.max(0,1-Math.max(0,Math.abs(x)-10)/8);
    v.setX(i,x*(1-.135*fit));
   }
  }

  if(outline&&section!=='eye'&&section!=='nose'&&!((female||mage)&&section==='brow')&&![gold,silver,ink,jewel,lip].includes(o.material)&&g.type!=='PlaneGeometry'){
   const shell=g.index?g.toNonIndexed():g.clone(),{position,normal}=shell.attributes;
   for(let i=0;i<position.count;i++)position.setXYZ(i,position.getX(i)+normal.getX(i)*art.ink,position.getY(i)+normal.getY(i)*art.ink,position.getZ(i)+normal.getZ(i)*art.ink);
   shell.deleteAttribute('uv');if(!by.has(outline))by.set(outline,[]);by.get(outline).push(shell)
  }
 }
 if(g.index)g=g.toNonIndexed();if(art?.facets)g.computeVertexNormals();g.deleteAttribute('uv');if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(g);p.remove(o)}
 for(const [m,list] of by){const g=mergeGeometries(list),a=new T.Mesh(g,m);a.frustumCulled=false;p.add(a);r.triangles+=g.attributes.position.count/3;r.meshes++;list.forEach(g=>g.dispose())}
 }
 // Wrap each eye and brow over the same two ellipsoids as the head, including
 // the sculpt's proportions and the player's final offsets. Run only on edits.
 function frontDepth([cy,cz,w,h,d],x,y){
  return cz+d*Math.sqrt(Math.max(0,1-(x/w)**2-((y-cy)/h)**2));
 }
 function fitMageFeature(g,section){
  const v=g.attributes.position;
  for(let j=0;j<v.count;j++){
   const x=v.getX(j)/.93,y=71+(v.getY(j)-71)/.98;
   const upper=frontDepth(skull,x,y),lower=frontDepth(jaw,x,y);
   const depth=section==='eye'?(v.getZ(j)-11.35)*.52:.24+(v.getZ(j)-11.8)*.22;
   v.setZ(j,.93*Math.max(upper,lower)+depth);
  }
  g.computeVertexNormals();
 }
 // Facial features have their own batches so sliders never rebuild armor or reset animation.
 const features=new T.Group();features.name='InkFace';head.add(features);
 const classTone=skin.color.clone();
 r.face=({skinTone,eyeShape,eyeColor,browStyle,mouthStyle,catchSmile,faceAdjust:a})=>{
  skin.color.copy(classTone);
  if(skinTone!=='class')skin.color.set(skinTone);
  lip.color.set(['#482b24','#603526','#884b35'].includes(skinTone)?'#d87561':'#712f24');
  skin.emissive.copy(skin.color);
  const [wide,high,tilt]=({classic:[1,1,0],round:[.82,1.26,0],narrow:[1,.66,.11],lifted:[.94,.9,.38],soft:[.9,1.05,-.13]})[eyeShape];
  features.userData.appearance={skinTone,eyeShape,eyeColor,browStyle,mouthStyle,gender:female?'female':'male'};
  for(const o of features.children){r.triangles-=o.geometry.attributes.position.count/3;r.meshes--;o.geometry.dispose()}
  features.clear();part=features;joint='Head';
  iris.color.set(eyeColor);
  const brow={natural:[86.1,87.2,86.5],straight:[86,86,86],raised:[87.3,88.2,87],focused:[85,86.35,87.7]}[browStyle];
  for(const s of sides){
   const start=part.children.length;
 region='eye';
 let x=s*4.38;
 oval(ink,x,83.2,12.05,3.06,3.13,1.49,s*.09);
 oval(sclera,x,82.86,12.22,2.96,2.93,1.5);
 oval(iris,x-s*.28,82.94,13.35,1.94,2.53,.95);
 oval(ink,x-s*.29,83.16,13.99,1.31,1.96,.6);
 oval(sclera,x-.69,84.25,14.5,.52,.59,.23);
 oval(sclera,x+.65,82,14.49,.2,.21,.12);
 if(mage)taper(ink,[[s*1.55,83.96,13.15],[s*3.2,85.85,13.34],[s*5.92,86.04,13.02],[s*8,84.94,11.4]],.44);
 else if(style==='comic'||style==='anime')taper(ink,[[s*1.2,85,13.22],[s*4,86.3,13.8],[s*9,88,11.4]],.69);

   if(female)for(let k=0;k<2;k++)taper(ink,[[s*6,84.6,13.2],[s*7.2,85+k*.4,12.7],[s*(8.2-k*.3),85.5+k*.85,12.2]],.39);
   region='brow';
   if(mage&&brow)taper(hair,[[s*1.65,brow[0]+.36,13.14],[s*4.65,brow[1]+.28,12.68],[s*8.28,brow[2]+.18,10.76]],female?.46:.57);
   else if(brow)taper(hair,[[s*1.3,brow[0],13.72],[s*4.5,brow[1],13.34],[s*8.6,brow[2],10.8]],female?.56:.84);
   for(const o of part.children.slice(start)){
    o.updateMatrix();const g=o.geometry;g.applyMatrix4(o.matrix);
    shapeInk(g,'Head',o.userData.section);
    const cx=4.07*s;
    g.translate(-cx,-82.76,0);
    if(o.userData.section==='eye'&&(eyeShape!=='classic'||mage)){
     // Undo the original drawn slant before applying each new eye contour.
     const v=g.attributes.position;
     for(let j=0;j<v.count;j++)v.setY(j,v.getY(j)-s*.285*v.getX(j));
     // Give the Mage's default gaze a gentler angle while retaining custom contours.
     if(mage&&eyeShape==='classic')g.scale(.92,1.13,1).rotateZ(s*.112);
     else g.scale(wide,high,1).rotateZ(s*tilt);
     g.computeVertexNormals();
    }
    g.rotateZ(s*a.eyeTilt*.003).translate(cx+a.eyeX*.009,82.76+a.eyeY*.011,0);
    if(mage)fitMageFeature(g,o.userData.section);
    o.matrixAutoUpdate=false;o.matrix.identity();o.position.set(0,0,0);o.rotation.set(0,0,0);o.userData.joint='Face';
   }
  }
  region='mouth';
  const start=part.children.length;
  if(catchSmile){
   path(lip,[[-3.21,77.47,13.03],[0,76.29,13.51],[3.21,77.47,13.03]],.49);
   oval(lip,0,76.47,13.36,2.72,1.47,.39);
   path(cream,[[-2.4,77.13,13.49],[0,76.81,13.61],[2.4,77.13,13.49]],.38);
  }else if(mouthStyle==='o'||mouthStyle==='open'){
   oval(lip,0,76.6,13.18,mouthStyle==='o'?1.08:2.36,1.27,.51);
   if(mouthStyle==='open')oval(cream,0,77.13,13.55,1.82,.44,.19);
  }else{
   const curve=mouthStyle==='smile'?1.13:mouthStyle==='frown'?-.91:0;
   path(lip,[[-2.46,76.65+curve*.55,13.08],[0,76.65-curve*.55,13.46],[2.46,76.65+curve*.55,13.08]],.34);
  }
  for(const o of part.children.slice(start)){
   o.position.y-=76.65;o.position.applyAxisAngle(V(0,0,1),a.mouthTilt*.004);
   o.position.add(V(a.mouthX*.012,76.65+a.mouthY*.013,0));o.rotation.z+=a.mouthTilt*.004;
  }
  batch(features);
 };
 return r
}



const saved=new WeakMap();
export function remember(node){
 node.updateWorldMatrix(true,true);
 const arms=new Map();
 node.traverse(b=>{if(b.isBone&&/Arm|Fist/.test(b.name))arms.set(b.name.replaceAll('.',''),b.matrixWorld.clone().invert().multiply(node.matrixWorld))});
 saved.set(node,arms)
}
