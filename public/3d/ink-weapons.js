import * as T from './three.module.js';
import {artDirection} from './mage-art.js?v=4';
import {weaponTint} from './weapon-style.js?v=2030';
export function forgeWeapon(actor,rig,palm,name,source,w={}){
 const art=w?.art||'sword',id=({sword:'warrior',staff:'mage',wand:'mage',bow:'ranger',scythe:'reaper'})[art];
 const tier=({uncommon:1,rare:1,epic:2,legendary:3,mythic:3})[w?.rarity]||0;
 const history=window.BFTreasures?.record(w);
 const tint=history?.tint||weaponTint(w)||({bow:'#75ffb4',staff:'#b48bff',scythe:'#db85ff',axe:'#ff6534',hammer:'#ffaf3f',dagger:'#fc618b'})[art]||'#68dfff';
 const grip=new T.Group(),profile={name,...source,supportX:0};
 grip.name='WeaponPalmGrip';grip.position.fromArray(palm.right);grip.rotation.z=Math.PI/2;
 grip.userData={_weap:true,inkWeapon:true,gripProfile:profile};
 if(profile.kind==='bow'){
  profile.stringHalf=w.arche==='shortbow'?.53+tier*.018:.735+tier*.026;
  profile.stringX=w.arche==='shortbow'?-.197:-.24;
  const string=new T.Line(new T.BufferGeometry().setFromPoints([-1,0,1].map(s=>new T.Vector3(profile.stringX,s*profile.stringHalf,0))),new T.LineBasicMaterial({color:'#ffe2a8'}));
  string.name='BowString';string.userData={_weap:true,signaturePart:true};grip.add(string)
 }
 const root=new T.Group();grip.add(root);
 const [iron,gold,edge,gem,hide]=[tier>1?'#311844':'#1f2a54',tier>1?'#ffcf53':'#f4ad46','#c8ebff',tint,'#48293b'].map((color,i)=>{
 const m=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:i===3?1:0,side:T.DoubleSide});artDirection('comic').finish(m,'metal');return m});
 function add(g,m,x,y,z=0,a=0){const n=new T.Mesh(g,m);n.position.set(x,y,z);n.rotation.z=a;n.userData={_weap:true,signaturePart:true,elementSurface:m===gem};root.add(n);return n}
 function shard(m,x,y,w,h,a=0,z=0){add(new T.OctahedronGeometry().scale(w,h,w*.74),m,x,y,z,a)}
 function shaft(lo,hi,w=.034){add(new T.CylinderGeometry(w,w,hi-lo,10),hide,0,(lo+hi)/2);for(let y=lo;y<hi;y+=.16)add(new T.CylinderGeometry(w*1.27,w*1.27,.022,10),gold,0,y)}
 function blade(points,m,z=0,thick=.036){
 const shape=new T.Shape(points.map(v=>new T.Vector2(...v)));shape.closePath();
 add(new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:true,bevelSegments:1,bevelSize:.006,bevelThickness:.005}),m,0,0,z-thick/2)
 }
 const sides=[-1,1];
 if(w.arche==='rapier'){
  // A slender diamond blade and a bowed knuckle guard. Keep the palm at zero.
  shaft(-.148,.17,.026);shard(gold,0,-.155,.045,.054);
  blade([[-.045,.16],[-.027,1.21],[0,1.72],[.027,1.21],[.045,.16]],edge,0,.018);
  for(const s of sides){
   shard(iron,0,.74,.014,.58,0,s*.017);
   shard(gold,s*.102,.179,.029,.15,-s*1.18);
   const bow=new T.CatmullRomCurve3([new T.Vector3(0,-.13,0),new T.Vector3(.126,-.045,s*.064),new T.Vector3(.14,.082,s*.083),new T.Vector3(-.085,.16,s*.04),new T.Vector3(-.139,.21,0)]);
   add(new T.TubeGeometry(bow,19,.014,6,false),gold,0,0);
   shard(gem,0,.18,.043,.072,0,s*.04);
  }
  profile.length=1.72;
 }else if(id==='warrior'||art==='great'||art==='dagger'||art==='spellblade'){
 // The second glove belongs below the guard. Give a greatsword room
 // for both hands without extending the pommel into the primary wrist.
 const great=art==='great',butt=great?-.126:-.154,rise=great?.27:0;
 if(great)profile.support=.29;
 shaft(butt,.17+rise);shard(gold,0,butt,.049,.046);
 shard(edge,0,.69+rise,.145,.64);shard(iron,0,.61+rise,.085,.5,0,.068);
 for(const s of sides)shard(gold,s*.14,.2+rise,.053,.22,-s*1.1);
 shard(gem,0,.19+rise,.089,.16,0,.069)
  if(art==='dagger')root.scale.set(.62,.52,.72);
  if(art==='great'){root.scale.set(1.35,1.14,1.1);for(const s of sides)shard(gold,.105*s,.42+rise,.035,.25,-s*.28)}
  if(art==='spellblade')for(const s of sides)shard(gem,s*.13,.62,.036,.35,-s*.2);
 }else if(art==='hammer'){
  shaft(-.19,.83,.044);
  add(new T.BoxGeometry(.58,.31,.29),iron,0,.74);
  for(const s of sides){
   add(new T.BoxGeometry(.073,.37,.33),gold,s*.265,.74);
   add(new T.BoxGeometry(.069,.29,.28),edge,s*.33,.74);
   shard(gem,0,.74,.11,.19,0,s*.15)
  }
  shard(gold,0,.95,.12,.15)
 }else if(art==='javelin'||art==='spear'){
  shaft(-.49,.97);shard(edge,0,1.17,.105,.33);shard(gem,0,1.11,.05,.22,0,.07);
  for(const s of sides)shard(gold,s*.08,.93,.036,.16,-s*.55);
  shard(gold,0,-.51,.055,.14)
 }else if(art==='tome'||art==='orb'){
  shaft(-.15,.22);
  if(art==='tome'){
   add(new T.BoxGeometry(.4,.13,.32),edge,0,.28);
   for(const y of [.2,.36])add(new T.BoxGeometry(.44,.034,.35),iron,0,y);
   for(const x of [-.15,.15])add(new T.BoxGeometry(.03,.2,.36),gold,x,.28)
  }
  add(new T.TorusGeometry(.19,.018,6,32),gold,0,.53);shard(gem,0,.53,.134,.19)
 }else if(art==='wand'){
  const scepter=w.arche==='arcaneorb'||w.arche==='holyscepter';
  const h=scepter?.68:.59;
  shaft(-.186,.26,.027);shard(gold,0,-.18,.046,.084);
  add(new T.CylinderGeometry(.021,.046,.35,10),iron,0,.39);
  for(const s of sides){
   const arc=new T.CatmullRomCurve3([new T.Vector3(0,.39,0),new T.Vector3(.065*s,.525,0),new T.Vector3((scepter?.145:.096)*s,h,0),new T.Vector3((scepter?.094:.055)*s,h+.126,0)]);
   add(new T.TubeGeometry(arc,14,.014,6,false),gold,0,0);
  }
  if(scepter){
   add(new T.SphereGeometry(.105,18,12),gem,0,h);
   if(w.arche==='arcaneorb'){
    const iris=add(new T.SphereGeometry(.064,16,12),iron,0,h,.067);iris.scale.x=.52;
    shard(edge,0,h+.02,.015,.054,0,.129);
   }else for(const s of sides)shard(edge,.135*s,h+.018,.034,.174,-s*.51);
   shard(gold,0,h+.16,.041,.097);
  }else{
   shard(gem,0,h+.054,.053,.215);
   for(const s of sides)shard(edge,s*.06,h-.03,.022,.104,-s*.42);
  }
  profile.length=h+.26;
 }else if(id==='mage'){
 shaft(-.71,1.02);shard(gold,0,-.71,.051,.12);
 for(const s of sides){shard(gold,s*.123,1.1,.059,.25,-s*.55);shard(edge,s*.18,1.28,.032,.17,s*.27)}
 add(new T.TorusGeometry(.226,.016,7,40),gold,0,1.33);shard(gem,0,1.34,.1,.2);shard(edge,0,1.61,.042,.11)
 }else if(id==='ranger'){
 shaft(-.13,.13);const string=grip.getObjectByName('BowString');
 for(const s of sides){
 const tx=profile.stringX,ty=profile.stringHalf;
 if(w.arche==='shortbow'){
  blade([[0,.09],[.148,.215],[.12,.33],[-.065,ty-.08],[tx,ty],[-.07,ty-.148],[.035,.285],[-.04,.16]].map(([x,y])=>[x,s*y]),iron);
  shard(gold,.07,s*.24,.052,.133,s*.23,.034);shard(gem,.085,s*.265,.032,.071,s*.22,.07);
  shard(edge,-.075,s*(ty-.096),.026,.127,-s*.98);
 }else{
  const points=[[0,.08],[.12,.26],[.075,.46],[tx,ty],[0,.41],[.022,.27],[-.04,.15]];
  blade(points.map(([x,y])=>[x,y*s]),iron);
  shard(gold,.055,s*.29,.048,.21,s*.12,.036);shard(gem,.077,s*.35,.04,.12,s*.32,.075);shard(edge,0,s*.49,.026,.17,s*1.11);
  shard(gold,tx+.064,s*(ty-.058),.025,.145,-s*.85);
 }
 }
  const arrow=new T.Group();arrow.name='NockedArrow';grip.add(arrow);
  const attach=(g,m,x,y,z)=>{const n=add(g,m,x,y,z);arrow.add(n);return n};
  attach(new T.CylinderGeometry(.012,.012,.91,7),gold,.455,0,0).rotation.z=-Math.PI/2;
  attach(new T.OctahedronGeometry(1).scale(.13,.042,.042),gem,.94,0,0);
  for(const sign of sides)attach(new T.OctahedronGeometry(1).scale(.084,.036,.012),edge,.08,sign*.024,0);
  arrow.visible=false;
 }else if(id==='reaper'){
 shaft(-.49,1.11);shard(gem,0,-.49,.06,.17);
 blade([[-.16,.96],[.07,1.21],[.51,1.11],[.87,.81],[1.05,.39],[.71,.73],[.38,.86],[.04,.85]],iron);
 blade([[.04,.85],[.38,.86],[.71,.73],[1.05,.39],[.65,.81],[.35,.95]],edge,.026,.012);
 shard(gold,0,1,.12,.23);shard(gem,0,1,.085,.15,0,.084)
 }else{
 shaft(-.19,.83,.045);for(const s of sides){
 blade([[0,.79],[.32,1],[.43,.76],[.43,.51],[.31,.38],[.25,.57],[0,.62]].map(([x,y])=>[s*x,y]),iron);
 shard(gold,s*.24,.71,.066,.21,-s*1.18,.04);shard(edge,s*.39,.69,.055,.31,0,.028)
 }shard(gem,0,.74,.11,.21)
 }

 for(let i=0;i<tier;i++)for(const s of sides){
  const bow=art==='bow';
  shard(i%2?gold:gem,bow?.074:s*.09,bow?s*(.3+.07*i):.24+.085*i,.025,.084,-s*.62,.04)
 }
 if(tier>1)shaft(-.095,.095,.04);
 if(art==='bow'&&tier>0)for(const s of sides)shard(tier>1?gem:gold,.075,s*.48,.033,.16,s*.48);
 if(art==='hammer'&&tier>0)for(const s of sides)shard(gold,.27*s,.92,.058,.14,-s*.35);
 if(art==='axe'&&tier===0)root.scale.set(.84,.87,.87);
 // Small, recognizable motifs live above the hand and inside the weapon's
 // existing reach. The pose, bow string and second hand remain on the same rig.
 if(history){
  const h=art==='great'?.67:art==='wand'?.52:art==='staff'?1.25:art==='hammer'?.75:art==='bow'?.4:art==='javelin'?1.06:.52;
  const z=art==='hammer'?.18:.105,mark=history.mark;
  // Paired fins, outer tines and wing joints leave the palm and bowstring clear.
  if(mark==='coals')for(const s of sides){
   shard(iron,s*.168,h+.069,.075,.18,-s*.33);
   shard(gem,s*.171,h+.112,.051,.174,-s*.32,.031);
  }
  if(mark==='eclipse')for(const s of sides)
   shard(gem,s*.151,h+.152,.046,.21,s*.27);
  if(mark==='tides'||mark==='leaves')for(const s of sides)for(let j=0;j<3;j++)
   shard(j===2?gold:gem,s*(.119+.043*j),h+.044*j,.028,.142-.019*j,-s*(mark==='tides'?.86:.6+j*.25),.018);
  if(art==='bow'){
   for(const s of sides)for(let j=0;j<4;j++)
    shard(j===3?gold:edge,.123+j*.046,s*(.52-j*.057),.026,.153-.021*j,-s*.87,.046);
   for(const s of sides)for(let j=0;j<3;j++)shard(j===0?gold:gem,.12+j*.022,s*(.24+j*.109),.03,.103,-s*.64,.07);
  }else for(const face of sides){
   const d=face*z;
   if(mark==='leaves'||mark==='plumes'){
    for(const s of sides)for(let j=0;j<3;j++)shard(j===0?gold:gem,s*(.101-j*.017),h+j*.117,.033,.082,-s*.63,d);
   }else if(mark==='bars'){
    for(const s of sides)add(new T.BoxGeometry(.034,.37,.022),gold,s*.095,h,d);
    for(let j=-1;j<=1;j++)add(new T.BoxGeometry(.208,.027,.02),gem,0,h+j*.11,d+face*.016);
   }else if(mark==='crystal'||mark==='rays'){
    for(let j=0;j<8;j++){const a=j*Math.PI/4;
     shard(mark==='crystal'?edge:gold,.156*Math.sin(a),h+.156*Math.cos(a),.021,j%2?.041:.084,-a,d);
    }
   }else if(mark==='coals'){
    for(let j=-2;j<3;j++)shard(j%2?gold:gem,j*.065,h+.034*Math.abs(j),.032,.125-.018*Math.abs(j),-j*.16,d);
   }else if(mark==='tides'){
    for(let j=0;j<6;j++)shard(j%2?gem:edge,.085*Math.sin(j*1.13),h-.22+j*.079,.023,.075,-Math.cos(j*1.13)*.62,d);
   }else{
    add(new T.TorusGeometry(.119,.014,5,22),gem,0,h,d);
    shard(iron,0,h,.089,.123,0,d+face*.018);
   }
   if(mark!=='eclipse')shard(gem,0,h,.042,.09,0,d+face*.02);
  }
 }
 root.name='Ink '+art;
 rig.bone.add(grip);if(rig.stock)rig.stock.visible=false;
 actor._weap=grip;actor._weapGrip=null;actor.fit={name,anatomical:true};
 return {name,anatomical:true,length:profile.length,body:actor.model}
}
export function trimWeapon(group,w,kind){
 const gold='#f3b749',color=weaponTint(w)||'#54ebff';
 group.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material;
  if(m.isMeshStandardMaterial)artDirection('comic').finish(m,'metal');
  if(/Stock|Grip|Barrel/.test(o.name))m.color.set('#27325a')
 });
 function inset(x,y,z,sx,sy,sz,c){
  const m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:c===color?.68:0});artDirection('comic').finish(m,'metal');
  const n=new T.Mesh(new T.OctahedronGeometry().scale(sx,sy,sz),m);n.position.set(x,y,z);n.userData={_weap:true,signaturePart:true};group.add(n)
 }
 function plate(x,y,z,w,h,l,angle,c){
  const m=new T.MeshStandardMaterial({color:c,metalness:.44,roughness:.34});artDirection('comic').finish(m,'metal');
  const n=new T.Mesh(new T.BoxGeometry(w,h,l),m);n.position.set(x,y,z);n.rotation.y=angle;n.userData={_weap:true,signaturePart:true};group.add(n)
 }
 const iron='#242853',silver='#c5e6ff';
 if(kind==='cross'){
  plate(.29,.17,0,.654,.133,.17,0,iron);
  for(const s of [-1,1]){
   plate(.52,.17,s*.25,.12,.083,.4,-s*.21,iron);
   plate(.467,.169,s*.535,.074,.08,.275,-s*.62,silver);
   inset(.4,.18,s*.64,.056,.054,.067,gold);
   inset(.23,.18,s*.093,.21,.053,.028,gold)
  }
  inset(.64,.266,0,.11,.03,.035,color);
  const bolt=group.getObjectByName('CrossbowBolt');if(bolt)bolt.add(group.children.at(-1));

  for(const s of [-1,1]){inset(.43,.18,s*.33,.132,.067,.25,gold);inset(.48,.21,s*.35,.08,.065,.15,color)}
 }else if(kind==='saber'){
  plate(0,.49,0,.097,.68,.051,0,iron);
  inset(.04,.78,0,.08,.245,.041,silver);inset(0,.15,0,.215,.048,.067,gold);inset(.03,.51,0,.042,.31,.039,color)
 }else{
  plate(.21,.2,0,.53,.112,.141,0,iron);
  plate(.47,.2,0,.062,.155,.158,0,gold);
  inset(.07,.28,0,.076,.07,.074,silver);
  inset(.28,.2,0,.22,.074,.075,gold);inset(.23,.2,0,.11,.082,.08,color)
 }
}
