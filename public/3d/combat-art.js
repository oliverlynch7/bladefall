/* Cosmetic combat events. Gameplay remains owned by index.html. */
(function(root){
'use strict';
const themes={healer:['#77eeca','#ffefad','sun'],pyromancer:['#ff8735','#ffefb1','flame'],
 warrior:['#f1bd68','#fff0cd','steel'],ranger:['#9ed882','#efffcd','leaf'],mage:['#c18aff','#e5dbff','rune'],reaper:['#a778ea','#dfccff','soul'],
 paladin:['#ffd36c','#fff8d3','sun'],necromancer:['#9bd196','#ebebcb','bone'],ninja:['#bd9fdd','#f2e6ff','star'],berserker:['#ed6545','#ffc787','fang'],
 pirate:['#ffb365','#fff0c4','powder'],chronomancer:['#65dbcc','#fff0b5','clock'],monk:['#edc784','#ffffdf','flow'],stormcaller:['#78c9ff','#e4fbff','bolt'],
 warlock:['#cd648f','#f4b3df','rift'],skylancer:['#87dcca','#f4ffe8','feather'],bladedancer:['#eca1d0','#fff0fc','twin'],beastmaster:['#c5ad6b','#e7f5b7','claw']
};
// Each row follows the actual a/b choices in slots 1,2,3,4; no name-based guessing.
const forms={healer:'ward nova ward crown bolt beam ward crown',pyromancer:'bolt fan nova ward beam nova storm nova',warrior:'slash bash dash spiral ward quake roar execute',ranger:'fan lance dash slash trap smoke mark mark',mage:'bolt beam blink nova vortex ward crown nova',reaper:'slash slash blink ghost vortex tether siphon vortex',paladin:'bash execute roar heal ward nova ward execute',necromancer:'summon bolt summon nova wall tether summon storm',ninja:'slash fan blink smoke mark lance spiral ghost',berserker:'slash bash dash quake spiral execute roar ward',pirate:'lance fan slash dash smoke crown storm trap',chronomancer:'bolt beam nova blink vortex ward storm vortex',monk:'flurry bash ward dash spiral bash flurry dash',stormcaller:'bolt beam blink nova orb ward storm nova',warlock:'bolt beam nova siphon blink orb storm mark',skylancer:'rise lance dive rise dash storm dive vortex',bladedancer:'ward cross slash dash ward cross spiral ward',beastmaster:'claw cross ward dash heal roar storm crown'};
const profiles={}; let serial=0;
function configure(classes){
 for(const [cls,c] of Object.entries(classes)){
  let n=0;
  for(const rank of ['r2','r4','r6','r8'])for(const side of ['a','b']){
   const s=c[rank][side]; profiles[s.fx]={id:s.fx,name:s.n,cls,form:forms[cls].split(' ')[n++],slot:c[rank].slot,side};
  }
 }
 return profiles;
}
function emit(g,id,p,origin,radius,localYaw){
 const profile=profiles[id]; if(!profile)return;
 const list=g.combatArt||(g.combatArt=[]);
 const life=profile.slot===3?1.05:.65;
 list.push({profile,x:p.x,y:p.y||0,z:p.z,yaw:p.yaw||0,localYaw,origin,radius,t:0,life,serial:++serial});
 if(list.length>48)list.splice(0,list.length-48);
}
// Transfer only presentation data; receiving a cast never runs its gameplay function.
function packet(e){return {id:e.profile.id,profile:e.profile.weapon?e.profile:null,x:e.x,y:e.y,z:e.z,yaw:e.yaw,origin:e.origin,radius:e.radius,t:e.t,life:e.life,serial:e.serial};}
function receive(g,rows,owner){for(const a of (Array.isArray(rows)?rows:[]).slice(0,48)){
 if(!a||![a.x,a.y,a.z,a.yaw,a.life,a.t].every(Number.isFinite)||Math.abs(a.x)>1e7||Math.abs(a.z)>1e7)continue;
 let profile=profiles[a.id];
 if(a.profile?.weapon){const p=a.profile;if(!themes[p.cls]||!['slash','cross','execute','spiral','bash','lance','fan','bolt','quake','palmflame','reapcombo'].includes(p.form))continue;profile={id:String(p.id||'').slice(0,64),cls:p.cls,form:p.form,slot:p.slot===2?2:-1,weapon:true,element:p.element,actionKey:root.BFWeaponActions?.rows[p.actionKey]?p.actionKey:undefined,actionSerial:Number.isFinite(p.actionSerial)?Math.max(0,Math.min(1e12,p.actionSerial)):undefined,combo:p.form==='reapcombo'?Math.max(0,Math.min(2,p.combo|0)):undefined};}
 if(!profile)continue;const life=Math.min(3,Math.max(.05,a.life)),t=Math.max(0,a.t);if(t>=life)continue;
 const origin=a.origin&&[a.origin.x,a.origin.y,a.origin.z].every(Number.isFinite)?{x:a.origin.x,y:a.origin.y,z:a.origin.z}:undefined;
 (g.combatArt||(g.combatArt=[])).push({profile,x:a.x,y:a.y,z:a.z,yaw:a.yaw,origin,radius:Number.isFinite(a.radius)?Math.max(0,Math.min(2000,a.radius)):undefined,t,life,serial:a.serial,visual:true,_mp:1,actorId:owner?String(owner).slice(0,80):null});
 }if(g.combatArt?.length>48)g.combatArt.splice(0,g.combatArt.length-48);}
function pose(p,id){
 if(root.BFSkillMotion?.pose(p,id))return;
 const f=profiles[id].form;
 if(["dash","blink","ghost","dive","rise"].includes(f))return;
 const clips={slash:'Sword_Attack',cross:'Sword_Attack2',spiral:'Attack2',execute:'Attack',flurry:'Punch',bash:'Punch',claw:'Sword_Attack',lance:profiles[id].cls==='ranger'||profiles[id].cls==='pirate'?'Bow_Shoot':'Staff_Attack',fan:'Bow_Shoot',quake:'Attack',roar:'Attacking_Idle',trap:'PickUp'};
 p.combatPose={serial:++serial,clip:clips[f]||(['ward','wall','heal','summon'].includes(f)?'Spell2':'Spell1'),remaining:.42};
}
function weaponProfile(w,cls,charged,combo=0){
 const art=w.art,forms={sword:'slash',spellblade:'slash',dagger:'cross',great:'slash',hammer:'execute',axe:'execute',scythe:'spiral',fist:'bash',bow:'lance',cross:'fan',javelin:'lance',flintlock:'bash',staff:'bolt',wand:'bolt'};
 const chargeForms={sabersweep:'slash',quake:'quake',spin:'spiral',spellsweep:'slash',hurl:'execute',daggerthrow:'lance',javelin:'lance',powershot:'lance',scythethrow:'spiral',bolt:'bolt'};
 const profile={id:w.arche,cls:cls||'warrior',form:w.intrinsic==='pyromancer'?'palmflame':charged?(chargeForms[w.chg]||'bolt'):(forms[art]||'slash'),slot:charged?2:-1,weapon:true,element:w.el};
 if(!charged&&art==='scythe'&&cls==='reaper'&&root.BFReaperCombo){profile.form='reapcombo';profile.combo=Math.max(0,Math.min(2,combo|0));}
 return profile;
}
function weapon(g,p,cls,charged,amount=0){
 const action=root.BFWeaponActions?.start(p,charged,amount);
 if(p.combatPose)p.combatPose.remaining=0;
 const w=p.weapon,art=w.art;
 if(!action&&w.intrinsic==='pyromancer'){p.combatPose={serial:++serial,clip:charged?'Spell2':'Spell1',remaining:charged?.4:.28};}
 else if(!action&&charged&&art!=='cross')p.combatPose={serial:++serial,clip:({bow:'Bow_Shoot',dagger:'Staff_Attack',javelin:'Staff_Attack',staff:'Staff_Attack',wand:'Spell2',spellblade:'Sword_Attack2'})[art]||'Attack2',remaining:.45};
 const profile=weaponProfile(w,cls,charged,p.swingCombo);profile.actionKey=action?.key;profile.actionSerial=action?.serial;
 const list=g.combatArt||(g.combatArt=[]);
 list.push({profile,x:p.x,y:p.y||0,z:p.z,yaw:p.yaw||0,t:0,life:profile.form==='reapcombo'?root.BFReaperCombo.durations[profile.combo]:action?.duration|| (charged?.55:Math.max(.16,p.atkTimer||.24)),actorId:p.peerId||'local',radius:w.intrinsic==='pyromancer'?(p.flameReach||(charged?220:130)):w.range||48,serial:++serial});
 if(list.length>48)list.splice(0,list.length-48);
}
function tick(g,dt){if(g.p?.weaponAction)g.p.weaponAction.remaining=Math.max(0,g.p.weaponAction.remaining-dt);if(g.p?.combatPose?.skill&&(g.p.dead||g.p.downed||(g.p.dodgeTimer>0&&!g.p.combatPose.duringDodge)||g.p.dragonRide||g.p.sitting||g.p.emote?.t<4))g.p.combatPose.remaining=0;if(g.p?.combatPose)g.p.combatPose.remaining=Math.max(0,g.p.combatPose.remaining-dt);if(g.combatArt)g.combatArt=g.combatArt.filter(e=>(e.t+=dt)<e.life);}
function prAlpha(e,q){if(e.profile.form==='reapcombo'||e.profile.actionKey)return Math.pow(Math.max(0,Math.sin(Math.PI*q)),.6)*(1-q*.25);return e.profile.weapon?Math.sin(Math.PI*Math.min(1,q*1.4))*(1-q*.6):Math.sin(Math.PI*Math.max(0,Math.min(1,q)))*(1-q*.35);}
function render(g,d){
 const {pushM,popM,mv,rotY,rotX,box}=d;
 let budget=d.strokeBudget??(d.quality==='low'?300:900);
 function line(a,b,width,col,alpha){
  if(--budget<0)return;
  if(d.ribbon){d.ribbon(a,b,width,col,alpha);return;}
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);if(len<.01)return;
  pushM();mv((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);rotY(Math.atan2(dx,dz));rotX(-Math.atan2(dy,Math.hypot(dx,dz)));box(width,width,len,col,col,alpha);popM();
 }
 function surface(shape,scale,color,alpha,style){if(!shape||!d.surface)return;const cost=Math.ceil(shape.faces.length/6);if(cost>budget)return;budget-=cost;d.surface(shape,scale,color,alpha,style);}
 function trail(points,widths,color,alpha){const count=Math.min(points.length-1,Math.max(0,budget));if(count<1)return;if(d.trail){budget-=count;d.trail(points.slice(0,count+1),widths.slice(0,count+1),color,alpha);}else for(let i=0;i<count;i++)line(points[i],points[i+1],widths[i],color,alpha);}
 function glow(point,radius,color,alpha){if(--budget<0)return;if(d.glow)d.glow(point,radius,color,alpha);else{const [x,y,z]=point;line([x-radius*.3,y,z],[x+radius*.3,y,z],radius*.45,color,alpha*.5);}}
 function arc(r,y,start,end,col,alpha,width=2,segments=16){
  for(let i=0;i<segments;i++){let a=start+(end-start)*i/segments,b=start+(end-start)*(i+1)/segments;line([Math.sin(a)*r,y,Math.cos(a)*r],[Math.sin(b)*r,y,Math.cos(b)*r],width,col,alpha);}
 }
 function motif(kind,r,y,angle,col,alpha){
  const x=Math.sin(angle)*r,z=Math.cos(angle)*r;
  pushM();mv(x,y,z);rotY(angle);
  const shapes={steel:[[-5,-6,0],[0,8,0],[5,-6,0]],leaf:[[-5,0,0],[0,8,5],[5,0,0],[0,-4,-5],[-5,0,0]],rune:[[-6,-6,0],[-6,6,0],[5,6,0],[0,0,0],[5,-6,0]],soul:[[-5,0,0],[0,13,0],[5,0,0],[0,-8,0]],sun:[[-8,0,0],[8,0,0],[0,0,0],[0,12,0],[0,-8,0]],bone:[[-4,-8,0],[0,-5,0],[0,7,0],[4,10,0]],star:[[0,9,0],[3,2,0],[10,0,0],[3,-2,0],[0,-9,0],[-3,-2,0],[-10,0,0],[-3,2,0],[0,9,0]],fang:[[-6,8,0],[0,-10,0],[6,8,0]],powder:[[-8,0,0],[0,10,0],[8,0,0]],clock:[[0,0,0],[0,10,0],[0,0,0],[8,0,0]],flow:[[-9,-4,0],[-3,4,0],[3,-4,0],[9,4,0]],bolt:[[-5,10,0],[3,2,0],[-2,-1,0],[5,-10,0]],rift:[[-4,10,0],[3,3,0],[-3,-3,0],[4,-10,0]],feather:[[-6,-8,0],[0,0,0],[6,10,0]],twin:[[-6,-8,0],[2,9,0],[-2,9,0],[6,-8,0]],claw:[[-6,-8,0],[-3,9,0],[0,-8,0],[3,9,0],[6,-8,0]]};
  shapes.flame=[[-6,-6,0],[-7,1,0],[-2,6,0],[0,14,0],[5,5,0],[7,-1,0],[5,-6,0],[0,-9,0],[-6,-6,0]];
  const points=shapes[kind]||shapes.rune;for(let i=1;i<points.length;i++)line(points[i-1],points[i],1.7,col,alpha);popM();
 }
 root.BFWeaponActions?.chargeRender({line,arc,trail,glow,pushM,popM,mv,rotY,detail:d.quality==='low'?24:48});
 // Rising rings and an inward spiral telegraph the vulnerable party-travel charge.
 for(const p of [g.p,...(g.peerDefenses||[])])if(p?.warp>0){
  const t=p.warp/3;pushM();mv(p.x,p.y+3,p.z);
  for(let j=0;j<3;j++){const h=((t+j/3)%1)*65;arc(34*(1-t*.65),h,0,Math.PI*2,j===1?'#e1cdff':'#9c78fa',.8,2,20);}
  arc(42,1,t*12,t*12+Math.PI*1.7,'#c6a8ff',.8,3,24);popM();
 }
 // Persistent defenses use real gameplay state, not an arbitrary animation duration.
 for(const p of [g.p,...(g.peerDefenses||[])])if(p&&(p.shieldHp>0||p.guardT>0)){
  const [col,hot,kind]=themes[p.cid||d.classId]||themes.warrior;
  pushM();mv(p.x,p.y+4,p.z);rotY(p.yaw||0);
  for(let j=0;j<6;j++)motif(kind,31,23,j*Math.PI/3,col,.65);
  arc(31,7,0,Math.PI*2,hot,.4,1.3,24);popM();
 }
 for(const e of (g.combatArt||[]).slice().reverse()){
  const q=e.t/e.life,a=prAlpha(e,q),v=1-Math.pow(1-q,3);
  const pr=e.profile,theme=themes[pr.cls],kind=theme[2],hot=theme[1],col=({fire:'#ff8845',ice:'#87ddff',arcane:'#cd9bff',poison:'#a9df69',void:'#b48be8',holy:'#ffe6a1'})[pr.element]||theme[0],ultimate=pr.slot===3,scale=ultimate?1.35:1,r=e.radius?(12+v*(e.radius-12)):(24+v*48)*scale;
  pushM();mv(e.x,e.y+(pr.form==='reapcombo'||pr.actionKey?0:4),e.z);rotY(e.localYaw??e.yaw);
  const f=pr.form;
  const weaponTrail=pr.weapon&&pr.form!=='reapcombo'&&(pr.slot!==2||['bow','cross','flintlock','staff','wand'].includes(pr.actionKey))&&root.BFWeaponActions?.render(e,q,{trail,line,glow,arc,hot,col,a,pushM,popM,mv,rotY});
  const custom=!pr.weapon&&root.BF_SKILL_IDENTITY?.(pr,{line,arc,trail,glow,surface,pushM,popM,mv,rotY,rotX,q,v,a,r,col,hot,event:e,detail:d.quality==='low'?24:48});
  if(custom||weaponTrail){}else if(f==='reapcombo'&&root.BFReaperCombo){root.BFReaperCombo.render(pr.combo,q,{trail,glow,arc,line,col,hot,a,frame:root.BFReaperCombo.frame(e.actorId,pr.combo),event:e,detail:d.quality==='low'?24:48});}else if(f==='palmflame'){
   const wide=pr.slot===2,count=wide?9:5,spread=wide?.78:.36;
   // Layered tapering tongues start at the palms, never a staff projectile.
   for(let j=0;j<count;j++){const ang=(j/(count-1)*2-1)*spread,side=j%2?10:-10,len=r*(.82+.18*Math.sin(j*2+1));
    let prev=[side,26,18];
    const steps=d.quality==='low'?7:12;for(let k=1;k<=steps;k++){const t=k/steps,next=[side+Math.sin(ang)*len*t,26+Math.sin(t*5.5+q*9+j)*3.5*t+8*t,18+Math.cos(ang)*len*t];
     line(prev,next,(wide?9:7)*(1-t*.8),j%2?'#ff6525':'#ff9c32',a*.82);if(k<steps-1)line([prev[0],prev[1]+.7,prev[2]],next,1.3,hot,a*.7);prev=next;}
   }
  }else if(['slash','cross','spiral','execute','claw','flurry'].includes(f)){
   const count=f==='flurry'?5:f==='cross'?2:f==='spiral'?3:1;
   for(let j=0;j<count;j++){
    pushM(); if(f==='cross')rotX(j?-.6:.6); else if(f==='execute')rotX(Math.PI/2);
    const start=f==='spiral'?q*8+j*2:-1.5+q*.6+j*.12;
    arc(r,22+j*5,start,start+(f==='spiral'?3.7:2.2)*v,col,a,3.2,18);
    arc(r-5,22+j*5,start+.15,start+2*v,hot,a*.7,1,14);popM();
   }
  }else if(['beam','lance','bolt','fan','bash'].includes(f)){
   const count=f==='fan'?5:1;
   for(let j=0;j<count;j++){pushM();rotY((j-(count-1)/2)*.22);
    const len=f==='bash'?35:70;
    line([-7,25,14],[-2,25,14+len*v],2.5,col,a);line([7,25,14],[2,25,14+len*v],2.5,hot,a);
    motif(kind,14+len*v,25,0,col,a);popM();}
  }else if(['dash','blink','ghost','dive','rise'].includes(f)){
   const up=['rise','dive'].includes(f);
   for(let j=0;j<4;j++){const h=up?(f==='dive'?1-v:v)*100:18+j*5;arc(18+j*4,h,-1.2,1.2,col,a*(1-j*.16),2,9);}
   if(e.origin){ // Absolute displacement links departure to arrival, never invents movement.
    popM();pushM();line([e.origin.x,e.origin.y+20,e.origin.z],[e.x,e.y+20,e.z],2,col,a*.65);
   }
  }else if(['ward','wall'].includes(f)){
   for(let j=0;j<(f==='wall'?5:8);j++){let ang=f==='wall'?(j-2)*.35:j*Math.PI/4;motif(kind,38,18+v*18,ang,col,a);}
   arc(38,6,0,Math.PI*2,hot,a*.45,1,24);
  }else if(['heal','siphon','tether','summon'].includes(f)){
   for(let j=0;j<6;j++){const angle=j*Math.PI/3+q*2,rr=f==='siphon'?r*(1-q):r*.65;motif(kind,rr,10+v*45,angle,col,a);}
   if(f==='heal'){line([-12,30,0],[12,30,0],3,hot,a);line([0,18,0],[0,42,0],3,hot,a);}
  }else if(['mark','trap'].includes(f)){
   for(let j=0;j<4;j++){pushM();rotY(j*Math.PI/2);line([18,3,18],[18,3,8],2,col,a);line([18,3,18],[8,3,18],2,col,a);popM();}
   motif(kind,0,35,0,hot,a);
  }else{
   // Open spirals keep the ground and enemy telegraphs visible.
   const inward=['vortex','orb'].includes(f);
   for(let j=0;j<3;j++)arc(inward?r*(1-q*.6):r,5+j*9,j*2.094+q*3,j*2.094+q*3+1.5,col,a,2,12);
   for(let j=0;j<6;j++)motif(kind,r,12+(f==='storm'?60*(1-v):v*18),j*Math.PI/3+q,hot,a*.8);
  }
  // Class signatures have distinct silhouettes, not just different tint values.
  if(!custom&&!pr.weapon && (ultimate || ['ward','summon','vortex','storm','crown'].includes(f))){
   const R=Math.min(r*.7,90),h=18+v*25;
   if(kind==='clock'){
    arc(R,8,0,Math.PI*2,col,a*.7,1,32);
    for(let j=0;j<12;j++){const an=j*Math.PI/6;line([Math.sin(an)*R,8,Math.cos(an)*R],[Math.sin(an)*(R-7),8,Math.cos(an)*(R-7)],1.5,hot,a);}
    for(let j=0;j<2;j++){const an=(j?1:-1)*q*6+j;line([0,8,0],[Math.sin(an)*R*(j?.8:.55),8,Math.cos(an)*R*(j?.8:.55)],2,col,a);}
   }else if(kind==='bone'){
    for(let j=0;j<5;j++){pushM();rotY((j-2)*.6);line([R,0,0],[R*.8,h+24,0],3,hot,a);line([R*.8,h+24,0],[R*.35,h+36,0],2.5,hot,a);popM();}
   }else if(kind==='bolt'){
    for(let j=0;j<5;j++){const an=j*1.256;let prev=[Math.sin(an)*R,8,Math.cos(an)*R];for(let k=1;k<=5;k++){const next=[prev[0]+Math.sin(k*7+j+Math.floor(q*10))*12,8+k*17*v,prev[2]+Math.cos(k*5+j)*9];line(prev,next,k===5?1:2,col,a);prev=next;}}
   }else if(kind==='sun'||kind==='feather'){
    for(const sign of [-1,1])for(let j=0;j<6;j++)line([sign*10,26,0],[sign*(35+j*8)*v,35+(5-j)*9*v,-j*4],3-j*.3,j%2?col:hot,a);
   }else if(kind==='rift'){
    for(const sign of [-1,1]){let prev=[sign*12,4,0];for(let j=1;j<6;j++){const next=[sign*(10+Math.sin(j*1.5)*8),j*13*v,0];line(prev,next,3,col,a);prev=next;}}
   }else if(kind==='twin'){
    for(let j=0;j<6;j++){pushM();rotY(j*Math.PI/3+q*3);line([R*.4,10,0],[R,48*v,0],3,hot,a);line([R*.55,15,-6],[R*.55,15,6],2,col,a);popM();}
   }else if(kind==='claw'){
    // Angular spectral wolf head: ears, brow, long muzzle and separated lower jaw.
    const pts=[[-24,35,0],[-21,65,0],[-7,48,0],[7,48,0],[21,65,0],[24,35,0],[10,20,15],[0,16,24],[-10,20,15],[-24,35,0]];
    for(let j=1;j<pts.length;j++)line(pts[j-1],pts[j],2.2,col,a);
    line([-10,39,3],[-4,36,8],2,hot,a);line([10,39,3],[4,36,8],2,hot,a);
   }else if(kind==='powder'){
    for(let j=0;j<4;j++){pushM();rotY((j-1.5)*.65);for(let k=0;k<3;k++)arc(8+k*7,16+k*8,0,Math.PI*2,col,a*(1-k*.22),2,12);popM();}
   }else if(kind==='rune'){
    for(let j=0;j<3;j++){pushM();rotY(q+j*2.094);rotX(.6);const rr=R*(.6+j*.15);for(let k=0;k<4;k++){const an=k*Math.PI/2;line([Math.sin(an)*rr,24,Math.cos(an)*rr],[Math.sin(an+Math.PI/2)*rr,24,Math.cos(an+Math.PI/2)*rr],2,col,a);}popM();}
   }else if(kind==='flow'){
    for(let j=0;j<2;j++){pushM();rotY(j*Math.PI);arc(R*.55,22,q*4,q*4+Math.PI*1.4,j?col:hot,a,3,20);popM();}
   }else if(kind==='star'){
    for(let j=0;j<4;j++){pushM();rotY(q*5+j*Math.PI/2);motif('star',R,32,0,hot,a);popM();}
   }else if(kind==='leaf'){
    for(let j=0;j<4;j++){pushM();rotY(j*Math.PI/2);line([R,2,0],[R*.8,44*v,0],2,col,a);motif('leaf',R*.8,30*v,0,col,a);popM();}
   }else if(kind==='soul'){
    for(let j=0;j<4;j++){pushM();rotY(j*Math.PI/2-q*3);rotX(.4);arc(R,22,-1,1.2,col,a,3,16);popM();}
   }else{
    for(let j=0;j<6;j++)motif(kind,R,h,j*Math.PI/3,hot,a);
   }
  }
  if(ultimate&&!custom)for(let j=0;j<8;j++)motif(kind,25+v*65,14+Math.sin(q*Math.PI)*30,j*Math.PI/4,hot,a*.7);
// Secondary movement follows the authored release and stays inside the
  // friendly stroke allocation, after the identity pass.
  const sig=root.BFSkillMotion?.signature?.(pr.id);
  if(sig&&d.particles!==false&&!pr.weapon&&budget>32&&!root.__BF3?.meta?.reduceMotion){
   const low=d.quality==='low',beat=sig.beat*(root.BFSkillMotion.profiles[pr.id]?.duration||.5)/e.life;
   const t=Math.min(1,Math.max(0,(q-beat)/(1-beat))),out=1-t,charge=Math.min(1,q/beat);
   const inward=['draw','drain','fold','vortex','mend','seal'].includes(sig.move);
   const cutting=['sweep','reverse','wheel','twin','chop','flurry','kick'].includes(sig.move);
   const lift=['raise','rise','sky','storm','roar','wall','shelter','brace'].includes(sig.move);
   const count=low?2:ultimate?8:5;
   const reach=Math.min(64,r)*(inward?out:.36+.64*charge);
   for(let i=0;i<count;i++){
    const angle=6.283*i/count,sign=i%2?1:-1;
    const pts=[];
    for(let j=0;j<4;j++){
     const h=j/3,phase=Math.max(0,t-h*.19);
     const theta=angle+(cutting?3.5:1.65)*(phase+.3*charge)*(inward?-1:1);
     const radius=reach*(.55+.55*phase)*(1-.12*h);
     const y=lift?6+78*phase:inward?12+30*t:12+Math.sin(phase*Math.PI)*(18+6*sign);
     if(cutting)pts.push([Math.sin(theta)*radius,22+sign*12*Math.cos(theta),Math.cos(theta)*radius]);
     else if(['beam','bolt','lance','fan'].includes(f))pts.push([Math.cos(theta)*11,30+Math.sin(theta)*11,14+phase*67-12*h]);
     else pts.push([Math.sin(theta)*radius,y,Math.cos(theta)*radius])
    }
    const alpha=.76*a*out*charge;
    trail(pts,[2.2,1.6,.94,.12],i%2?col:hot,alpha);
    if(!low)glow(pts[0],ultimate?8:5,hot,alpha)
   }
  }

  popM();
 }
 // Projectile trails follow velocity and height; they are never collision volumes.
 let projectileCount=0;
 for(const pr of (d.particles===false?[]:g.projectiles)||[]){
  if(root.HERO3D?.on&&root.__projectile3dDrawn?.(pr))continue; // the dedicated renderer owns its silhouette and wake
  if(pr.owner!=='player'||++projectileCount>32)continue;
  const speed=Math.hypot(pr.vx,pr.vy||0,pr.vz);if(speed<1)continue;
  const length=Math.min(58,speed*.055),col=pr.color||'#ffe2af',size=Math.max(1,Math.min(5,(pr.size||4)*.32));
  const start=[pr.x,pr.y,pr.z],end=[pr.x-pr.vx/speed*length,pr.y-(pr.vy||0)/speed*length,pr.z-pr.vz/speed*length];
  line(start,end,size,col,.65);
  if(['fireball','glob','orb','runeorb','spark','shard','light'].includes(pr.shape)){
   pushM();mv(pr.x,pr.y,pr.z);rotY(Math.atan2(pr.vx,pr.vz));
   if(pr.shape==='spark')for(let j=0;j<3;j++)line([0,0,-j*8],[Math.sin((g.time||0)*40+j)*8,Math.cos(j*7)*5,-(j+1)*8],1.5,col,.8);
   else if(pr.shape==='fireball')for(let j=0;j<4;j++){const an=j*Math.PI/2;line([Math.cos(an)*5,Math.sin(an)*5,5],[Math.cos(an+1)*9,Math.sin(an+1)*9,-18],3,col,.7);line([Math.cos(an+1)*9,Math.sin(an+1)*9,-18],[0,0,-35],1.5,col,.35);}
   else if(pr.shape==='light'){line([-10,0,0],[10,0,0],2,col,.8);line([0,-10,0],[0,10,0],2,col,.8);}
   else if(pr.shape==='shard')for(const sign of [-1,1])line([0,0,8],[sign*5,0,-10],1.3,col,.75);
   else for(let j=0;j<2;j++){pushM();rotX(j*Math.PI/2);arc((pr.size||5)*1.3,0,(g.time||0)*4,(g.time||0)*4+Math.PI*1.5,col,.5,1,12);popM();}
   popM();
  }
 }

}
root.BF_COMBAT_ART={configure,profiles,emit,pose,weapon,weaponProfile,tick,render,themes,packet,receive};
})(window);
