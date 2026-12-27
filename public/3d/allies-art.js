import {makeCharacter} from './npc-character.js?v=2463';
import {persona} from './npc-personas.js?v=2458';
import * as T from './three.module.js';
const profiles={
 bren:['grant','#a05a43','#d8d0ba','recede','fork','scar','mail','#24435b','#efb950',1.26,1.08,'brace'],
 nell:['linn','#e7a47a','#803729','bun','none','band','vest','#397264','#ffecce',.89,.92,'care'],
 tess:['ruth','#814333','#241b2a','curl','none','scarf','tails','#b25c34','#fff0b7',.98,1.08,'scout'],
 orin:['iron_worker0','#754431','#1e1925','crest','short','goggles','apron','#8e392c','#ffb652',1.29,1.03,'forge'],
 kit:['iron_worker1','#c87649','#171c36','braid','none','stud','vest','#234f74','#74dfdb',.97,.95,'order'],
 sela:['grace','#bf7e5b','#d4bfcb','sweep','none','stud','gown','#5e447f','#efc568',.95,1.04,'study']
};
function rig(id){
 const [base,skin,hair,cut,chin,hat,coat,cloth,accent,width,height,gesture]=profiles[id];
 const p={...persona(base),id,skin,hair,cut,chin,hat,coat,cloth,accent,width,height,gesture,leather:'#4e2e29',metal:'#98afc8',prop:id==='tess'?'quiver':'none',lashes:['nell','tess','kit','sela'].includes(id)};
 return makeCharacter(id,false,p,b=>{
  const {part,line,box,oval,gem,ring}=b,x=13*width+1.84,brass='#e8b559',dark='#30222d',bright='#d8eefb';
  if(id==='bren'){
   part('FistL');
   box(dark,x,31,4,2,2,5);
   box(brass,x,31,7,12.5,21,1.45);box('#264862',x,31,8,11,19.6,1.63);
   for(const s of [-1,1]){
    line(brass,[[x+s*10,47,10],[x+s*10,30,10],[x,15,10]],.9);
    oval(bright,x+s*9,48,10,1.3,1.3,1.4);
   }
   gem(brass,x,33,11,7,11,2);gem('#87372b',x,33,12.6,3.6,6,1.3);
  }else if(id==='nell'){
   part('Torso');box(dark,2,44,-10,11,9,4);box('#bd7e4d',2,44,-12,10,8,3.5);
   box('#fff0ce',2,45,-16,8,5,.63);box('#a13831',2,45,-17,3.6,1,.5);box('#a13831',2,45,-17,1,3.5,.54);
   for(const side of [-1,1])oval('#f4ead1',2+side*5,54,-11,4.4,3,2.9);
   part('FistR');line('#77523d',[[-x,30,-6],[-x,32,15]],1.2);oval(brass,-x,32,15,2.5,2.5,3);
  }else if(id==='tess'){
   part('FistL');
   for(const s of [-1,1]){
    line(brass,[[x,31,0],[x+2,31+s*12,1],[x+2,31+s*21,-6],[x+2,31+s*25,-5]],[1.45,1.79,1.2,.39],.19,11);
    line(bright,[[x+2,31+s*25,-5],[x+2,31,-10]],.24);
   }
  }else if(id==='orin'){
   part('FistR');
   line('#5a3430',[[-x,29,-11],[-x,36,24]],1.51);
   box(dark,-x,36,24,9,5,5);box('#9c7674',-x,36,24,7,5.5,5.5);
   for(const s of [-1,1])box(brass,-x+s*5,36,24,1,5.9,5.9);
   gem('#ffc971',-x,36,30,3.5,3.5,1.5);
  }else if(id==='kit'){
   for(const s of [-1,1]){
    part(s===1?'FistL':'FistR');
    line(dark,[[s*x,31,-7],[s*x,31,7]],1.1);line(brass,[[s*x,27,5],[s*x,36,5]],1.22);
    line(bright,[[s*x,31,6],[s*x,31,16],[s*(x+2),34,24]],[1.54,2,.13],.22,9);
   }
  }else{
   part('FistR');line('#624979',[[-x,3,0],[-x,66,0]],1.35);
   ring(brass,-x,72,0,8,10,6);gem('#a9faff',-x,72,0,6.2,8,2.5);
   for(const s of [-1,1])line(brass,[[-x,58,0],[-x+s*5,61,0],[-x+s*6,66,0]],[.8,1.49,.42],.23,8);
  }
 });
}
let post;
function syncPost(scene,g,dt){
 const b=window.__BF3,v=g&&b.meta?.allyBook&&!b.MP.active&&!g.hub&&!g.trial&&BFAllies.field(g,b.meta);
 if(post&&(post.g!==g||post.prop!==v?.prop||post.root.parent!==scene)){
  post.actor?.dispose();post.root.removeFromParent();
  for(const item of post.owned)item.dispose();
  post=null;
 }
 if(!v)return;
 if(!post){
  const root=new T.Group(),owned=[];
  root.name='road-'+v.prop;scene.add(root);root.position.set(v.x,v.y,v.z);
  post={g,prop:v.prop,root,owned};
  function part(c,x,y,z,w,h,d,round=false){
   const geometry=round?new T.CylinderGeometry(1,1,1,12):new T.BoxGeometry(),material=new T.MeshStandardMaterial({color:c});
   const obj=new T.Mesh(geometry,material);owned.push(geometry,material);
   obj.position.set(x,y,z);obj.scale.set(w,h,d);root.add(obj);return obj;
  }
  if(v.prop==='case'){
   part('#6e3928',0,6,0,6,34,6,true).rotation.z=Math.PI/2;
   for(const i of [-13,13])part('#ffc66e',i,6,0,6.55,3,6.55,true).rotation.z=Math.PI/2;
   part('#eedca0',15,6,0,4.5,17,4.5,true).rotation.z=Math.PI/2;
   part('#d45d3a',4,5,7,9,2,13);
  }else{
   const actor=post.actor=v.prop==='watch'?makeCharacter('grant',false,{...persona('grant'),skin:'#bf714b',cloth:'#2a6559',hair:'#b8b5a1',prop:'none',hat:'band',chin:'short',cut:'shag'}):rig(v.id);
   actor.root.scale.setScalar(60*actor.profile.height/actor.nativeH);
   actor.root.rotation.y=1.25;root.add(actor.root);
   if(v.prop==='kit'){
    part('#6b422f',-10,29,3,6,72,5).rotation.z=-.32;
    part('#b27741',-8,40,1,52,4,5).rotation.z=.7;
    for(let i=0;i<4;i++)part('#dbc89e',-5,18+i*3,1,24,1.38,14,true).rotation.z=.16*i;
    actor.root.rotation.y=-.6;
   }else if(v.prop==='bren'){
    part('#67452e',-7,27,0,7,54,8);
    for(let i=0;i<3;i++)part('#d9b877',-2,26+i*2,0,11,1.4,15,true);
   }else{
    part('#704738',-29,25,8,4,50,4);
    part('#327269',-29,46,8,8,14,8);part('#ffc875',-29,49,8,8.2,1.5,8.2);
   }
  }
  if(v.id){
   const gem=post.gem=part('#f4c86e',0,v.prop==='case'?32:79,0,6,6,6);
   gem.material.emissive.set('#a75b14');gem.rotation.set(.76,0,.76);
  }
 }
 if(post.actor)post.actor.tick(dt,{expression:v.prop==='watch'?'f':'w',reduce:b.meta.reduceMotion});
 if(post.gem&&!b.meta.reduceMotion)post.gem.rotation.y=g.time*1.35;
}
let view,guest;
function pose(actor,a,dt,reduce){
 const j=actor.joints,root=actor.root,h=BFAllies.people[a.id];
 actor.tick(dt,{moving:a.walking,voice:BFAllyLines.face(window.__BF3.G,a.id),expression:a.hurt?'w':a.aim?'f':null,reduce});
 root.position.set(a.x,a.y+.72,a.z);
 const fall=Math.min(1,(a.fall||0)*2.8);
 root.rotation.set(-fall*1.48,a.yaw||0,0,'YXZ');
 const wind=a.wind>0?1-a.wind/(h.cycle*.24):0,strike=a.pose/.28,u=Math.max(wind+strike,a.flare>0?.94:0);
 const arm=j.UpperArmR,hand=j.FistR;
 if(a.id==='bren'){
  j.UpperArmL.rotation.x=-.44-.69*u;j.LowerArmL.rotation.x=-.94+.68*u;j.FistL.rotation.x=1.38;
 }else if(a.id==='tess'){
  j.UpperArmL.rotation.x=-.65-.8*u;j.LowerArmL.rotation.x=-.65+.52*u;j.FistL.rotation.x=1.3+.28*u;
  j.FistL.rotation.y=-.95+.95*u;
  arm.rotation.set(-.16-.92*u,-1.06*u,-.26);j.LowerArmR.rotation.x=-.4-.9*wind;
 }else if(a.id==='sela'){
  arm.rotation.x=-.57-.73*u;j.LowerArmR.rotation.x=-.83+.42*u;hand.rotation.x=1.4+.06*u;
 }else{
  arm.rotation.x=-.23+(a.walking?.2*Math.sin(a.x*.047):0)-1.93*wind-.57*strike;
  j.LowerArmR.rotation.x=-.32-.5*wind;
  if(a.id==='kit'){
   j.UpperArmL.rotation.x=-.29-.8*strike;hand.rotation.y=-.64+.65*u;
   j.FistL.rotation.y=.64-.65*u;
  }else if(a.id==='orin'){hand.rotation.y=-.54+.54*u;arm.rotation.z=-.3}
  else hand.rotation.y=-.37;
 }
 if(a.mend>0){
  j.Torso.rotation.x+=.46;arm.rotation.x=-1.35;j.UpperArmL.rotation.x=-1.35;
  j.LowerArmR.rotation.x=j.LowerArmL.rotation.x=-.32;
  j.Head.rotation.x+=.26;
 }
 if(a.exposed>0)j.Torso.rotation.x+=.43*a.exposed;
 if(a.flare>0&&a.id==='bren')j.Torso.rotation.x+=.29;
 if(a.flare>0&&a.id==='kit')j.Torso.rotation.y+=a.flare*1.2;
 j.Torso.rotation.x+=(a.hurt?-.23:0)+strike*.24-wind*.1;
}
export function syncAllies(scene,g,dt){
 syncPost(scene,g,dt);
 const b=window.__BF3,person=!b.MP.active&&BFAllyLines.meeting(g,b.meta);
 if(guest&&(guest.root.parent!==scene||person?.id!==guest.profile.id)){
  guest.dispose();guest=null;
 }
 if(person){
  if(!guest){guest=rig(person.id);guest.root.scale.setScalar(60*guest.profile.height/guest.nativeH);scene.add(guest.root)}
  const near=Math.hypot(person.x-g.p.x,person.z-g.p.z)<156;
  pose(guest,{...person,yaw:near?Math.atan2(g.p.x-person.x,g.p.z-person.z):-.88,walking:false,pose:0,wind:0},dt,b.meta.reduceMotion);
 }
 const a=g?.ally;
 if(view&&(view.a!==a||view.actor.root.parent!==scene||a.fall>2)){
  view.actor.dispose();view.beam?.geometry.dispose();view.beam?.material.dispose();view.beam?.removeFromParent();view=null;
 }
 if(!a||a.fall>2)return;
 if(!view){
  const actor=rig(a.id);actor.root.name='ally-'+a.id;
  actor.root.scale.setScalar(60*actor.profile.height/actor.nativeH);scene.add(actor.root);
  view={a,actor};
 }
 const reduce=!!window.__BF3.meta?.reduceMotion;
 pose(view.actor,a,dt,reduce);
 if(a.shot&&a.pose>.09&&!reduce){
  const beam=view.beam??=new T.Mesh(new T.CylinderGeometry(.68,.92,1,6),new T.MeshBasicMaterial({color:BFAllies.people[a.id].color}));
  if(!beam.parent)scene.add(beam);
  const v=new T.Vector3(a.x,a.y+32,a.z),w=new T.Vector3(a.shot.x,a.shot.y,a.shot.z);
  const n=w.distanceTo(v);beam.visible=true;
  const progress=1-(a.pose-.09)/.19;
  beam.position.copy(v).lerp(w,.13+.74*progress);beam.scale.y=n*.25;
  beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());
 }else if(view.beam)view.beam.visible=false;
}
