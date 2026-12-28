import {companionClips,companionPose} from './companion-motion.js?v=2485';
import * as T from './three.module.js';
import {attackVariants} from './enemy-attack-performance.js?v=2339';

// Animation clocks are supplied by mob3d. Each contact has a load, release and settling pose.
const special={archer:['glide'],brute:['stomp'],prison_pike:['thrust'],prison_guard:['bash'],prison_hound:['rush'],prison_vessel:['ember'],prison_bell:['sweep','toll'],prison_maw:['rush','maul','crush'],prison_unbound:['cross','mark','toll'],colossus:['slam','sweep','vents'],marblecolossus:['hammer','sweep','fall'],sable:['volley','sweep'],engineer:['bash','beam'],voss:['thrust','sweep'],chain:['thrust','sweep'],choir:['toll'],king:['thrust'],tyrant:['thrust']};
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const gait={grunt:.726,archer:.567,brute:.955,warden:.82,sable:.583,engineer:.776,goblin:.43,blinkstalker:.446,prison_bell:1.16,marblecolossus:1.36,colossus:1.24,tyrant:.979,king:.93,magmaskit:.34,dustjackal:.417,prison_hound:.458,thornboar:.512,sporeback:.81,charger:.626,cragspitter:.737,prison_maw:.7,frostshell:.925,choir:1.07,flyer:.385,galewisp:.617,shadeling:.463,sparkling:.316};
function motion({id,shape,tool},name,u){
 const [phase,move]=name.split('_'),walk=phase==='Move'||name==='BruteRush',sway=Math.sin(2*Math.PI*u),beat=Math.sin(4*Math.PI*u),bounce=1-Math.cos(4*Math.PI*u);
 const hurt=phase==='Hit'?Math.sin(Math.PI*u)*(1-u):0,die=phase==='Death'?ease(u*1.28):0;
 const w=phase==='Windup'||name==='BruteBrace'?ease(u*1.146):phase==='Attack'?1-ease(u/.31):0;
 const f=phase==='Attack'?ease(u/.26)*(1-.78*ease((u-.45)/.55)):phase==='Recover'?.22*(1-ease(u)):0;
 const a=phase==='Idle'?sway:0,r=walk?sway:0,stagger=name==='BruteStagger'||name==='FallenStagger'?1:0;
 const P={body:[.022*a-.31*hurt+.678*die+.264*stagger,.036*a-.103*r,.035*r+.317*die],head:[-.047*a+.255*hurt+.267*die+.155*stagger,.055*a+.079*r,stagger*.066*sway]};
 const shift=[0,.008*a-.19*die+(walk?.009*bounce:0),0];
 const scale=[1,1,1];
 const beast=shape==='animal',heavy=/hammer|forge|fist|mace|bell|flail|greatblade|ruin/.test(tool);
 for(const s of [-1,1]){
  const side=s===1?'R':'L',z=s*r;
  P['leg'+side]=[z*(heavy?.277:.414)-.55*die,0,.058*s*die];
  P['shin'+side]=[.566*die+Math.max(0,-z)*.374,0,0];
  P['arm'+side]=[-z*(heavy?.181:.305)+.437*die-.102*hurt,0,s*(.062+.024*a+.079*hurt)];
  P['forearm'+side]=[-.09-Math.max(0,z)*.19-.096*hurt,0,0];
 }
 if(beast){
  const ram=/thornboar|charger|prison_maw/.test(id),spit=/cragspitter|choir/.test(id),spring=/dustjackal|prison_hound|pet_(emberpup|cinder|shepherd|spiritwolf)/.test(id);
  const stride=spring?.527:id==='magmaskit'?.177:ram?.363:.257;
  for(const s of [-1,1]){
   const side=s>0?'R':'L',front=walk?(spring?.6*beat+s*.4*sway:s*sway):0;
   P['arm'+side]=[front*stride+.16*w-.476*f-.481*die,0,s*.235*die];
   P['rear'+side]=[-stride*front-.243*w+.493*f+.353*die,0,0];
   P['pawarm'+side]=[Math.max(0,front)*.481,0,0];
   P['pawrear'+side]=[-Math.max(0,front)*.418,0,0]
  }
  P.body[0]+=.063*w+.129*f+(walk?.041*beat:0);
  P.head[0]+=(spit?-.31:ram?.396:.253)*w+(spit?.172:ram?-.274:-.128)*f+(walk?.083*beat:0);
  P.head[1]+=move==='maul'?.328*f:.05*w;
  P.tail=[.066*a+.137*r,.272*a+.396*r+.336*w,0];
  if(id.startsWith('pet_')){
   P.tail[1]+=.278*beat;P.head[2]+=.09*a;
   if(id==='pet_stonewhelp')P.head[0]+=.32*f;
  }
  P.jaw=[.083+.05*a+(spit?.435:.317)*w+.041*f,0,0];
  shift[1]+=(spring?.155:move==='crush'?.13:.035)*f-.052*w+(walk&&spring?.039*bounce:0);
  scale[1]-=.091*w;
  if(id==='sporeback'){
   // The foot contracts lengthwise while the shell rides the passing wave.
   P.body[0]=.027*r-.061*w+.13*f+.51*die;P.body[1]=.054*r;
   P.head[0]+=.167*w-.319*f+.09*r;P.head[2]=.134*a;
   scale[2]+=.063*r-.092*w+.146*f;shift[1]-=walk?.009*bounce:0
  }else if(id==='choir'){
   const hop=walk?Math.max(0,sway):0;
   shift[1]+=.067*hop;
   for(const k of ['L','R']){
    P['arm'+k][0]=-.18*hop+.105*w-.285*f;
    P['rear'+k][0]=.336*hop-.173*w+.284*f
   }
   P.jaw[0]=.019+.031*a+.224*w+.14*f;
   P.head[0]=-.154*w+.243*f+.07*hop+.374*die
  }else if(id==='prison_maw'){
   P.body[1]+=.154*r;
   P.head[0]+=.133*r-.489*w;
   P.jaw[0]=.043+.032*a+.59*w+.08*f;
   if(move==='crush')for(const k of ['L','R'])P['arm'+k][0]-=1.6*w
  }else if(/^(cragspitter|magmaskit|frostshell)$/.test(id)){
   const scorpion=id==='cragspitter',spider=id==='magmaskit';
   const kick=walk?(spider?beat:sway):0;
   P.tail=[-.326*w+.629*f+.052*a,.105*a+.067*r,0];
   P.body[0]=.029*r-.072*w+.121*f+.843*die;
   P.head[0]=scorpion?-.426*w+.214*f:.166*w-.081*f;
   for(const s of [-1,1]){
    const k=s>0?'R':'L';
    for(const part of ['arm','rear']){
     const z=s*kick*(part==='arm'?1:-1);
     P[part+k]=[z*.087,s*z*.157,s*(.096*Math.max(z,0)+.065*w+.754*die)]
    }
    P['pawarm'+k]=[spider?0:-.394*w+.177*f,s*(.231*w-.377*f),0]
   }
  }
 }else if(shape==='bull'){
  const rush=name==='BruteRush',load=name==='BruteBrace'||rush;
  const swing=load?0:w;
  P.body[0]+=-.103*swing+.174*f+(load?.196*(rush?1:w):0);
  P.body[1]+=.254*swing-.293*f;
  P.head[0]+=.143*w-(rush?-.202:.089*f);P.head[1]+=-.264*swing+.211*f;
  P.armR=[-1.296*swing-.326*f+.107*r,.12*swing,.077+.163*swing];
  P.armL=[-.206*swing+.096*f-.136*r,0,-.024-.088*f];
  P.weapon=[-.344*swing+1.423*f+.142*stagger,0,0];
  if(load){P.armR[0]+=.426;P.armL[0]-=.463;shift[1]-=.047}
  if(move==='stomp'){
   P.body[0]=-.309*w+.46*f;
   P.armR[0]-=.611*w;P.armL[0]-=1.836*w;
   P.legL[0]-=.83*w;P.shinL[0]+=1.04*w;
  }
  if(rush)for(const s of ['L','R'])P['leg'+s][0]*=1.46;
 }else if(shape==='spirit'){
  const wings=/flyer|shadeling|galewisp/.test(id),dive=wings||id==='sparkling';
  const flap=walk?sway:a*.59;
  P.body[0]+=(dive?-.197:-.271)*w+(dive?.511:.168)*f;
  for(let s of [-1,1])P[s>0?'armR':'armL']=[-.21*w-.468*f,.164*flap,s*((wings?.719:.273)*flap+.496*w-.221*f)];
  P.tail=[.236*flap,.198*flap,0];
  shift[1]+=(dive?.23:.046)*w+(walk?.045*beat:.024*a)-.104*die;
  if(id==='toxling')scale[0]+=.174*w+.119*die;
  if(id==='voidtether'){scale[0]=scale[2]=1-.128*flap;scale[1]=1+.112*flap;P.tail[0]+=.276*f}
  if(id==='galewisp'||id==='sparkling'){
   const ray=id==='galewisp',arc=ray?.237*flap:.661*(walk?beat:a);
   P.armL=[.051*flap,0,-arc-.322*w+.103*f];P.armR=[.051*flap,0,arc+.322*w-.103*f];
   P.body[2]+=.133*r;P.tail[1]+=.181*flap;
   P.body[0]=-.164*w+.201*f+.045*flap+.521*die
  }
  if(id==='frostling'){P.head[1]+=.207*a;shift[1]+=walk?.046*bounce:0}
  if(id==='emberling')scale[1]+=.363*f;
  if(id==='frostling')P.head[0]+=.215*w-.421*f
 }else if(shape==='mimic'){
  P.jaw=[-.244-.07*a-1.217*w+.126*f,0,0];P.tail=[-.221*w,.242*a+.312*f,0];
  for(const s of ['L','R'])P['arm'+s][0]-=1.124*w;
  shift[1]+=walk?.046*bounce:0;
 }else if(shape==='totem'){
  P.sac=[.066*a,.324*a+.934*w+1.241*f,0];
  P.body=[0,.071*a,0];
  scale[1]+=.131*w-.082*f-.719*die;
 }else if(shape==='gel'){
  const compression=.34*w-.257*f+(walk?.157*beat:.071*a)+.66*die;
  scale[0]=scale[2]=1+.48*compression;scale[1]=1-compression;
  if(walk)shift[1]+=.09*bounce;
 }else{
  const sweep=move==='sweep'||(!move&&/saber|cutlass|claws/.test(tool));
  const thrust=move==='thrust'||!move&&/spear|pike|lance|anchor|hook/.test(tool);
  const cast=/beam|vents|burst|mark|toll|cross|fall|volley/.test(move)||!move&&/wand|ice|orb|star|sun|shard/.test(tool);
  const guard=/shieldWave|bash/.test(move)||tool==='flail';
  const stomp=move==='stomp',trick=name==='FallenFeint'?Math.sin(3.14*u):0;
  P.cloak=[.046+.068*a+.11*r+.27*f,.108*r+.16*w,.036*a];
  P.body[0]+=-.134*w+.182*f-.144*trick;
  P.head[0]+=.079*w-.076*f+.091*trick;
  P.armR[0]+=-.067;P.armL[0]-=.054;
  if(move==='glide'){
   const leap=Math.sin(Math.PI*u);
   P.armR=[.33*leap,0,.72*leap];P.armL=[-.631*leap,0,-.837*leap];
   P.body[0]=.461*leap;P.head[0]=-.386*leap;P.legR[0]=-.662*leap;P.shinR[0]=1.134*leap;
   P.legL[0]=.427*leap;P.cloak[0]=.82*leap;
  }else if(tool==='bow'){
   P.body[1]+=.735*w+.719*f;
   P.head[1]-=.634*w+.605*f;
   P.armR=[-1.416*w-1.379*f,-.391*w-.37*f,.103-.058*w];
   P.forearmR=[-.083*w-.094*f,0,0];
   P.armL=[-1.048*w-.859*f,.133*w,.271*w];
   P.forearmL=[-.893*w-.144*f,1.04*w,.39*w];
   P.weapon=[1.117*w+1.104*f,-.413*w,.15*w];
  }else if(guard||stomp){
   P.armL=[-.491*w-1.171*f,0,-.14];P.armR[0]-=.661*w+.203*f;
   P.legR[0]-=.826*w;P.shinR[0]+=.953*w;P.body[2]-=.112*w;
  }else if(cast){
   const open=/burst|cross|toll|vents/.test(move);
   P.armL=[-.425*w-1.402*f,.273*w,-.135-(open?.901:.296)*w-(open?.77:.08)*f];
   P.armR=[-.59*w-.471*f,.16*w,.183+(open?.841:.174)*w+.19*f];
   P.weapon=[.133*w+.612*f,0,.023*w];
   P.body[1]+=-.181*w+.137*f;
   P.head[0]-=.247*w;
   if(move==='mark'||move==='fall'){
    P.armL=[-2.374*w-.812*f,-.281*w,-.37];P.head[0]-=.151*w;
    P.forearmL[0]=.493*w;P.body[0]+=.18*f
   }
   if(move==='beam'||move==='volley'){
    const hold=move==='beam'&&phase==='Attack'?ease(u/.16)*(1-ease((u-.84)/.16)):f;
    P.armL=[-.548*w-1.401*hold,.244*w,-.089-.09*w];P.forearmL[0]=-.65*w;
    P.body[1]+=-.3*w+.191*hold;P.head[1]-=P.body[1]
   }
   if(move==='cross'){
    P.armL=[-.75*w-1.17*f,.73*w,-.16-.76*f];P.forearmL=[-1.039*w,.343*w,.731*w];
    P.armR=[-.956*w-1.164*f,-.63*w,.12+.87*f];P.forearmR=[-.954*w,-.326*w,-.651*w]
   }
   if(move==='toll'){P.armR[0]-=1.46*w;P.weapon[0]+=.67*w;P.body[2]+=.32*w-.38*f}
  }else if(thrust){
   P.armR=[.439*w-1.213*f,.176*w-.352*f,.091];
   P.weapon=[.756*w+2.076*f,0,.111*f];P.body[1]+=-.243*w+.391*f;
   P.armL[0]+=-.347*w+.281*f;
  }else if(sweep){
   P.body[1]+=-.464*w+.667*f;
   P.armR=[-.827*w-1.119*f,.532*w-.662*f,.447*w+.21*f];
   P.weapon=[.891*w+1.681*f,0,-.603*w+.865*f];P.armL[2]-=.393*w;
  }else{
   P.armR[0]+=(heavy?-1.961:-1.128)*w-.559*f;
   P.armR[2]+=.191*w;P.weapon=[1.233*w+1.541*f,0,.153*f];
   P.armL[0]-=.398*w+.131*f;P.body[1]+=-.221*w+.254*f;
  }
  if(trick){P.body[1]+=.302*trick;P.armR[0]-=.934*trick}
  if(id==='sable'&&move==='volley'){P.armL=[-1.387*w-1.55*f,0,-.03];P.armR=[-.14,0,.35]}
  if(id==='blinkstalker'||id==='goblin'){P.body[0]+=.183;P.armL[2]-=.167;P.armR[2]+=.179}
  if(id==='tyrant'){P.cloak[0]+=.393*w+.131*a;P.armL[2]-=.327;P.head[0]+=.111}
  if(id==='prison_unbound'){P.cloak[0]-=.226*w+.116*a;P.armL[2]-=.34;P.armR[2]+=.29}
  if(id==='prison_bell'){P.head[2]+=.17*r+.272*w-.42*f;P.body[1]+=.113*r}
  const rest=(1-Math.max(w,f,die,stagger))*(walk?.45:1);
  if(id==='colossus'){
   P.armL[2]-=.168;P.armR[2]+=.133;P.body[0]+=.119;P.body[2]+=.087*r;
   P.forearmL[0]-=.254*rest
  }
  if(id==='officer-shield'||id==='prison_guard'){P.forearmL[0]-=.544*rest;P.armL[1]+=.412*rest}
  if(id==='officer-spear'||id==='warden'||id==='sable'){
   P.body[1]+=.34*rest;P.head[1]-=.329*rest;
   P.armR[0]-=.283*rest;P.forearmR[0]-=.266*rest;P.legL[0]+=.112*rest
  }
  if(id==='voss'||id==='engineer'){P.body[0]+=.097;P.forearmR[0]-=.31*rest;P.armR[2]+=.163*rest}
  if(id==='sorcerer'||id==='king'||id==='royalarcanist'||id==='sunpriest'){
   P.armL[2]-=(.292+.093*a)*rest;P.forearmL[0]-=(.836+.172*a)*rest;
   P.armR[2]+=.229*rest
  }
 }
 const pulse=id==='choir'?.368*w-.143*f+.043*a:id==='toxling'?.316*w+.46*die:id==='sporeback'?.107*w+.257*die:shape==='totem'?.205*w+.114*a:0;
 return {angles:P,shift,scale,pulse}
}
// Solve in the chest frame at bake time so the support wrist, arrow and string agree at release.
function archery(meta,name,u,p){
 const wind=name.startsWith('Windup'),fire=name.startsWith('Attack');
 const bind=Object.fromEntries(meta.joints.map(j=>[j[0],new T.Vector3(...j.slice(2))]));
 const w=name.endsWith('_glide')?0:wind?ease(u/.66):fire?1-ease((u-.48)/.52):0;
 const pull=w&&(wind?ease((u-.28)/.65):fire?1-ease(u/.125):0);
 const V=(...args)=>new T.Vector3(...args),Q=(...angles)=>new T.Quaternion().setFromEuler(new T.Euler(...angles));
 const unit=bind.body.y/1.262;
 // Arrow is held by the nock during the draw. Its release coincides with the gameplay projectile.
 p.nock=bind.nock.clone().sub(bind.weapon);p.nock.z-=.962*unit*pull;
 p.arrow=.001+.999*w*(wind?ease((u-.19)/.21):fire?1-ease(u/.19):0);
 if(!w)return;
 const R=Q(0,-1.066,0),inv=R.clone().invert();
 const angles=q=>new T.Euler().setFromQuaternion(q).toArray().slice(0,3);
 const body=Q(...p.angles.body).slerp(R,w);
 p.angles.body=angles(body);p.angles.head=[.032*w,.958*w,-.045*w];
 function solve(side,goal,bend){
  const arm='arm'+side,fore='forearm'+side,elbow=bind[fore],start=bind[arm];
  const hand=bind.weapon.clone();if(side==='L')hand.x*=-1;
  const A=elbow.clone().sub(start),B=hand.sub(elbow);
  const delta=goal.applyQuaternion(inv).sub(start),dist=T.MathUtils.clamp(delta.length(),.03,A.length()+B.length()-.00001);
  const axis=delta.normalize(),along=(A.lengthSq()-B.lengthSq()+dist*dist)/(2*dist);
  bend.applyQuaternion(inv);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  const mid=axis.clone().multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,A.lengthSq()-along*along)));
  const q=new T.Quaternion().setFromUnitVectors(A.normalize(),mid.clone().normalize());
  const joint=new T.Quaternion().setFromUnitVectors(B.normalize(),axis.multiplyScalar(dist).sub(mid).normalize().applyQuaternion(q.clone().invert()));
  p.angles[arm]=angles(Q(...p.angles[arm]).slerp(q,w));p.angles[fore]=angles(Q(...p.angles[fore]).slerp(joint,w));
  if(side==='R')p.angles.weapon=angles(Q(...p.angles.weapon).slerp(R.clone().multiply(q).multiply(joint).invert(),w))
 }
 solve('R',V(.174,2.349,1.281).multiplyScalar(unit),V(1,-.66,0));
 solve('L',V(.174,2.349,.171).multiplyScalar(unit),V(-1,.11,-.43))
}
export function sculptClips(meta){
 const clips=[],id=meta.id;
 const pet=id.startsWith('pet_');
 const list={Idle:id==='flyer'?.784:id==='sparkling'?.672:2.352,Move:gait[id]||.684,Hit:.32,Death:.78,Windup:1,Attack:.5,Recover:.384};
 if(pet)Object.assign(list,companionClips(id));
 for(const key of new Set([...(special[id]||[]),...(attackVariants[id]||[])])){
  list['Windup_'+key]=1;list['Attack_'+key]=.5;list['Recover_'+key]=.418
 }
 if(id==='brute')Object.assign(list,{BruteBrace:1,BruteRush:.518,BruteStagger:1.338});
 if(id==='warden')Object.assign(list,{FallenFeint:.69,FallenStagger:1.132});
 for(const [name,d] of Object.entries(list)){
  const t=Array.from({length:17},(_,i)=>i*d/16),poses=t.map((_,i)=>(pet?companionPose:motion)(meta,name,i/16));
  const tracks=[new T.VectorKeyframeTrack('root.position',t,poses.flatMap(p=>p.shift)),new T.VectorKeyframeTrack('root.scale',t,poses.flatMap(p=>p.scale))];
  if(id==='archer'){
   poses.forEach((p,i)=>archery(meta,name,i/16,p));
   tracks.push(new T.VectorKeyframeTrack('nock.position',t,poses.flatMap(p=>p.nock.toArray())));
   tracks.push(new T.VectorKeyframeTrack('arrow.scale',t,poses.flatMap(p=>[p.arrow,p.arrow,p.arrow])))
  }
  for(const [key] of meta.joints){
   if(key==='root')continue;
   if(key==='sac')tracks.push(new T.VectorKeyframeTrack('sac.scale',t,poses.flatMap(p=>[1+p.pulse,1+p.pulse,1+p.pulse])));
   const rot=poses.flatMap(p=>new T.Quaternion().setFromEuler(new T.Euler(...(p.angles[key]||[0,0,0]))).toArray());
   tracks.push(new T.QuaternionKeyframeTrack(key+'.quaternion',t,rot))
  }
  clips.push(new T.AnimationClip(name,d,tracks).optimize())
 }
 return clips
}
