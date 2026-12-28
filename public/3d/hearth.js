// Feedback is driven by resolved hits. No changes to attack timing, hit areas or incoming damage.
(function(root){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const training={
 mage:['Tempered magic','Tap for fire. Hold and release for frost. Alternate the two on one foe.','Fire and frost'],
 warrior:['Turn the blade','Watch the attacking arm. Dodge through the swing and answer with a cut.','Riposte'],
 ranger:['The golden draw','Hold your shot and let go at the gold glint, just before full draw.','Perfect draw']
};
function school(w,el,spell){
 // The affinity is selected before launch and reused for the particle, status and reaction.
 const base=w?.el||'lightning';
 return spell&&(!el||el===base)?(base==='ice'?'fire':'ice'):el||base;
}
function struck(g,e,src,block,heavy,el,solo=false){
 const projectile=src?.projSrc&&!src.pet&&src.artShot?.owner==='player';
 if((src===g.p||projectile)&&solo&&!e.dummy&&!e.practice&&!e.bot&&!e._peer&&!root.__BF3?.meta?.reduceMotion&&g.particles){
  const art=g.p.weapon?.art,weighty=['hammer','great','axe','scythe'].includes(art);
  const finish=e.hp<=0,big=finish||weighty||heavy;
  // Limit rapid volleys and cleaves to one impact accent, even when many bodies overlap.
  if((g._contactAt??0)<=g.time&&g.particles.length<270){
   g._contactAt=g.time+(big?.115:.18);
   const color=block?'#bccddb':({fire:'#ffa335',ice:'#91efff',lightning:'#ccbaff',poison:'#9fdc5a',shadow:'#cf82ff'})[el]||src.weapon?.blade||'#ffe1a5';
   const count=block?5:finish&&e.boss?17:big?9:3;
   for(let j=0;j<count;j++){
    const a=e.hitYaw+(block?Math.PI:0)+(j/(count-1)-.5)*(big?2.8:1.3);
    const v=44+(j*37%70)*(weighty?2:1);
    g.particles.push({x:e.x-Math.sin(e.hitYaw)*e.r*.7,y:e.y+e.h*(weighty?.32:.59),z:e.z-Math.cos(e.hitYaw)*e.r*.7,vx:v*Math.sin(a),vy:38+j*29%110,vz:v*Math.cos(a),life:big?.29:.18,color:j%3?color:'#fff2d4',sz:big?2.35:1.48});
   }
   if(big&&!block&&!finish&&heavy&&weighty&&(g._weightAt??0)<=g.time){
    g.slowmo=Math.max(g.slowmo||0,.037);g._weightAt=g.time+.75;
   }
  }
 }
 if(!e||e.dummy||e.bot||e._peer||e.practice||e.boss||e.hydraChain)return;
 if(src!==g.p&&!src?._guest&&!projectile)return;
 const art=g.p.weapon?.art;
 const contact=block?'guard':el==='ice'?'freeze':el==='fire'?'burn':
  /hammer|axe|great/.test(art)?'slam':projectile?'pin':/rapier|spear/.test(art)?'pierce':'cut';
 // One arc per struck body. It follows a mobile shield instead of hanging in midair.
 if(solo&&g.particles&&!root.__BF3?.meta?.reduceMotion){
  const cues=g._strokeCues??=[];
  if(cues.length>=12)cues.shift();
  cues.push({e,at:g.time,contact,angle:e.hitYaw||0,finish:e.hp<=0,color:block?'#96def2':src.artShot?.color||g.p.weapon?.blade||'#ffe2a1'});
 }
 const role=e.briarRole||e.campaignRole||e.role;
 const style=block||e.guardPlanted||role==='guard'||e.type==='sentinel'?'brace':
  e.kind==='fly'||e.ranged||e.kind==='caster'||role==='hex'?'spin':
  /boar|hound|jackal|spider|rat|wolf|slime|bat/.test(e.type)||role==='runner'?'skid':'reel';
 e._response={style,contact,start:g.time,yaw:e.hitYaw||0,el,weight:block?.42:heavy||e.hp<=0?1:({great:.96,hammer:1,axe:.92,wand:.4,knives:.34,rapier:.47})[src?.weapon?.art]||.58};
}
function recoil(rootNode,e,g,dying,wind){
 const a=e._response;
 if(!a||!g||wind||root.__BF3?.meta?.reduceMotion||root.document?.body?.classList.contains('ae-still'))return;
 const dead=dying!==null,d=dead?clamp(dying):clamp((g.time-a.start)/.33);
 if(!dead&&d>=1)return;
 const s=a.style,brace=s==='brace',skid=s==='skid',spin=s==='spin';
 const swing=Math.sin(Math.PI*Math.pow(d,.76)),w=a.weight*swing;
 const away=a.yaw-(e.yaw||0),sign=Math.sin(away)>=0?1:-1;
 const slam=a.contact==='slam',freeze=a.contact==='freeze',pin=a.contact==='pin'||a.contact==='pierce';
 const stagger=freeze?.18:slam?1.42:pin?1.13:1;
 const bend=(dead?d*d*(brace?.46:skid?.86:spin?.24:1.12):w*(brace?.08:skid?.13:.2))*stagger;
 const push=(dead?d*(2-d):w)*(brace?2:skid?10:5)*stagger;
 rootNode.position.x+=Math.sin(a.yaw)*push;rootNode.position.z+=Math.cos(a.yaw)*push;
 if(dead&&slam)rootNode.position.y+=Math.abs(Math.sin(d*Math.PI*1.6))*14*(1-d);

 rootNode.position.y+=dead?(spin?7*swing-10*d:skid?6*swing-4*d:-5*d):skid?2*w:-1.4*w;
 rootNode.rotation.x=Math.cos(away)*bend;rootNode.rotation.z=-Math.sin(away)*bend+sign*(spin?.19:skid?.12:.03)*w;
 rootNode.rotation.y=(e.yaw||0)+sign*(dead?d*(a.contact==='burn'?1.75:freeze?.05:spin?2.6:brace?.19:pin?.13:.48):w*(spin?.51:.08));
}
function evade(g){
 g._answer={until:g.time+1.12,at:g.time,scene:g.enemies};
}
function counter(g,e,src,blocked){
 if(src!==g.p||blocked||g._artChild||!g._answer||g._answer.scene!==g.enemies||g.time>g._answer.until||e.dummy||e.practice||e._peer||e.bot||e.untargetable)return 1;
 return e.boss||e.hydraChain?1.07:1.16;
}
function answer(g,e,api){
 g._answer=null;
 g._answered={x:e.x,z:e.z,y:e.y+(e.h||42)*.55,at:g.time};
 api.text(e.x,e.y+(e.h||40)+30,e.z,'COUNTER','#aaffed',true);
 api.mana(4);
}
function shatter(g,q,solo,clear){
 if(!solo||!g.p||g.p.hp<=0)return;
 const near=g.enemies.filter(e=>e.active&&!e.dead&&!e.dummy&&!e.boss&&!e.immobile&&!e.hydraChain&&!e.homeRaid&&e.hp>0&&Math.abs(e.y-q.y)<44&&dist(q,e)<119&&clear(q,e));
 let count=0;
 for(const e of near){
  // Preserve committed poses. Debuffs affect subsequent movement.
  if(e.windT>0||e.meleeW>0||e.shotW>0||e.chargeT>0||e.ceState==='strike')continue;
  const d=Math.max(1,dist(e,q));e.slowT=Math.max(e.slowT||0,q.kind===3?2.1:1.1);
  if(q.kind===4||q.kind===2)e.exposed=Math.max(e.exposed||0,1.3);
  e.hurtKbX=(e.x-q.x)/d*96;e.hurtKbZ=(e.z-q.z)/d*96;
  count++;
 }
 if(count)g._burstNote={...q,at:g.time,count};
}
function lesson(g,m,trial,hint){
 if(!trial||!training[m.classId]||g._tutorialSafe||g.p.dead||g.p.downed)return;
 const s=g._lesson||(g._lesson={at:g.time,done:false});
 if(s.done||g.portal)return;
 const [title,text]=training[m.classId];
 if(!s.taught&&g.enemies.some(q=>!q.dead&&dist(q,g.p)<460)){
  s.taught=true;
  if(g._guidedUsed)return; // The compact field prompt carries this advice.
  const manual=m.autoAttack&&m.classId!=='warrior'?'Switch Auto-Fight off ('+hint('auto')+'). '+text:text;
  root.BFAerth?.award(g,'First technique',title,manual,'#f3c273',.14);
 }
}
function practice(g,m,e,el,shot,wasCounter,text){
 if(!training[m.classId]||g._tutorialSafe||!g._lesson||g._lesson.done||e.dummy||e.bot)return;
 const s=g._lesson,id=m.classId;
 const ok=id==='mage'?el==='ice'&&s.previous==='fire'||s.previous==='ice'&&el==='fire':id==='ranger'?shot?.precision:wasCounter;
 s.previous=el;
 if(ok){
  s.done=true;const c=id==='mage'?'#9ae1ff':'#ffe09b';
  text(e.x,e.y+(e.h||38)+18,e.z,training[id][2],c,true);
  g._answered={x:e.x,y:e.y+20,z:e.z,at:g.time};
 }
}
// Paired edge lamps show where the tutorial bridges end without painting a path over the level.
function edges(g,floor){
 const r=g.rooms||[],out=[];
 for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){
  const a=r[i],b=r[j],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  if((Math.abs(dx)>4&&Math.abs(dz)>4)||l<330||l>710)continue;
  const u=dx/l,v=dz/l;
  for(const end of [0,1]){
   const o=end?b:a,k=end?-1:1;
   for(let step=54;step<l*.55;step+=9){
    const x=o.x+k*u*step,z=o.z+k*v*step;
    if(!Number.isFinite(floor(x,z,8,28))||floor(x,z,8,28)<-20){
     for(const side of [-1,1]){
      const X=x-k*u*32+v*31*side,Z=z-k*v*32-u*31*side,y=floor(X,Z,6,30);
      if(Number.isFinite(y)&&Math.abs(y)<32)out.push({x:X,y,z:Z});
     }
     break;
    }
   }
  }
 }
 return out;
}
root.BFHearth={school,training,struck,recoil,evade,counter,answer,shatter,lesson,practice,edges};
if(typeof module!=='undefined')module.exports=root.BFHearth;
})(globalThis);
