// Additive acting on the final weapon-fitted rig. Never write a movement or combat clock.
import * as T from './three.module.js';
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
const q=new T.Quaternion(),xyz=new T.Euler();
const beasts=new Set('charger dustjackal thornboar sporeback frostshell magmaskit prison_hound prison_maw'.split(' '));
const wings=new Set('flyer shadeling sparkling galewisp voidtether'.split(' '));
const casters=new Set('caster sunpriest emberling frostling frostlobber embertotem royalarcanist sorcerer'.split(' '));
export function actingKey(type,state,e){
 const k=state.move||state.key;
 if(k==='windT'||k==='chargeT'||k==='rush')return beasts.has(type)?'pounce':'rush';
 if(k==='fuseT'||k==='ember'||k==='pulse'||/slime|vessel/.test(type))return 'swell';
 if(k==='toll')return 'toll';
 if(k==='bash')return 'bash';
 if(k==='maul')return 'bite';
 if(k==='blinkFx')return 'vanish';
 if(e.fallState==='feint')return 'feint';
 if(type==='archer'&&k!=='meleeW')return 'bow';
 if(wings.has(type))return 'dive';
 if(k==='sweep'||k==='cleave')return 'sweep';
 if(k==='thrust'||k==='lance'||k==='pierce')return 'thrust';
 if(k==='shieldWave'||k==='wave'||k==='stomp')return 'stamp';
 if(k==='hammer'||k==='slam'||k==='crush')return 'hammer';
 if(k==='beam'||k==='line')return 'beam';
 if(k==='cross'||k==='burst'||k==='nova')return 'burst';
 if(k==='volley'||k==='shotW'||k==='shotReleaseT')return beasts.has(type)||type==='cragspitter'?'spit':'cast';
 if(casters.has(type)||/mark|stone|vent|curse|ice|shard/.test(k))return 'summon';
 return beasts.has(type)?'bite':type==='mimic'?'snap':'slash';
}
export function bindPerformance(rec){
 const bones={};
 rec.root.traverse(b=>{
  if(b.isBone)bones[b.name]=b;
  else if(/^mimic(Jaw|Body|Arm[LR])$/.test(b.name))bones[({mimicJaw:'head',mimicBody:'body',mimicArmR:'armR',mimicArmL:'armL'})[b.name]]=b;
 });
 rec.acting={bones,scale:rec.root.scale.clone(),saved:Object.values(bones).map(b=>[b,b.quaternion.clone()]),applied:false};
}
export function resetPerformance(rec){
 const a=rec.acting;
 if(a?.applied){rec.root.scale.copy(a.scale);for(const [b,rest] of a.saved)b.quaternion.copy(rest);a.applied=false}
}
export function performanceState(rec,e,state,dt,g){
 const a=rec.acting;
 if(a.owner!==e)Object.assign(a,{owner:e,key:null,phase:null,strength:0,lastHp:e.hp,hit:0,down:false});
 const diving=e.dive&&!e.diving&&e.diveCd>0&&e.diveCd<.6&&g?.p&&Math.hypot(e.x-g.p.x,e.z-g.p.z)<420;
 const prism=g?.beam?.warn>0&&e.boss&&e.type==='colossus';
 const phase=state.phase||(diving||prism?'Windup':null),left=state.remaining||(diving?e.diveCd:prism?g.beam.warn:0);
 if(phase==='Windup'){
  const kind=prism?'beam':actingKey(rec.type,state,e);
  if(a.phase!==phase||kind!==a.key||left>a.left+.06){
   a.key=kind;a.total=Math.max(.06,left,diving?.6:e.windT>0?e.windMax||0:0);
  }
  const u=clamp(1-left/a.total);
  a.strength=(.12+.88*smooth(u/.53))*(1-.38*smooth((u-.86)/.14));
  a.settle=Math.sin(u*Math.PI)*.12;
 }else{
  a.strength*=Math.exp(-dt*(phase==='Attack'?32:15));
  a.settle=0;
 }
 a.phase=phase;a.left=left;
 if(e.hp<a.lastHp){a.hit=1;a.heavy=e.boss||e.hp<a.lastHp-(e.maxHp||1)*.18}
 a.lastHp=e.hp;a.hit=Math.max(0,a.hit-dt*4.9);
 a.down=e.hp<=e.maxHp*.48||e.phase>=2;
 return a;
}
export function act(rec,e,reduce){
 const a=rec.acting,b=a.bones,w=a.strength,h=a.hit;
 const shot=window.BFAerth?.shot;
 const entrance=shot?.b===e&&!reduce;
 if(w<.001&&h<=0&&!a.down&&!entrance&&!e.guardBraced&&!e.bruteClub&&!e.mcFractures&&!e.offLoss&&!e.markScatter&&!e.fcHeat&&!e.furnaceColossus)return;
 a.scale.copy(rec.root.scale);
 for(const [bone,rest] of a.saved)rest.copy(bone.quaternion);a.applied=true;
 function turn(name,x=0,y=0,z=0){if(b[name])b[name].quaternion.multiply(q.setFromEuler(xyz.set(x,y,z)))}
 const lean=(x,y=0,z=0)=>{turn('body',x*w,y*w,z*w);turn('head',-x*w*.52,-y*w*.62)};
 const arms=(x,z)=>{turn('armL',x*w,0,-z*w);turn('armR',x*w,0,z*w)};
 if(entrance){
  const t=clamp((performance.now()*.001-shot.start)/shot.length),build=Math.sin(Math.PI*t),peak=Math.sin(Math.PI*smooth((t-.18)/.76)),power=shot.phase?1.16:1;
  const form=shot.th.form;
  if(form==='feather'||form==='blade'){
   turn('body',-.09*peak,.43*build,-.08*build);turn('head',.06*peak,-.46*build);turn('legR',-.16*build);
  }else if(form==='crown'||form==='bolt'||form==='scale'){
   turn('armR',-1.1*peak,0,.44*build);turn('armL',-.87*peak,0,-.46*build);turn('head',-.22*peak);
   turn('body',-.14*peak,-.12*build);
  }else{
   const thrust=Math.sin(t*2*Math.PI)*build*power;
   turn('body',.32*thrust,-.18*peak);turn('head',-.28*peak);
   turn('armL',-.64*peak,0,-.37*build);turn('armR',-.81*peak,0,.4*build);
   turn('legL',-.17*build);turn('shinL',.24*build);
  }
 }
 if(e.guardBraced&&!a.phase){turn('armL',-.39);turn('body',.085,-.13);turn('head',-.044,.11)}
 if(w>.001)switch(a.key){
  case 'bow': lean(-.095,-.18,-.04);turn('head',.12*w,.1*w);break; // Preserve the nock constraint.
  case 'hammer': lean(-.22,.15);arms(-.24,.075);turn('legR',.17*w);turn('shinR',-.17*w);break;
  case 'stamp': lean(-.12,.07,-.12);turn('legR',-.48*w);turn('shinR',.57*w);turn('armL',-.27*w);break;
  case 'sweep': lean(-.06,-.36,.08);turn('head',.07*w,.09*w);turn('legL',.14*w);break;
  case 'toll': lean(-.17);arms(-.78,.23);turn('head',.25*w);break;
  case 'bash': lean(-.08,-.29,.08);turn('armL',-.5*w);turn('forearmL',.21*w);break;
  case 'feint': lean(.08,.23,-.075);turn('head',-.17*w);break;
  case 'thrust': lean(-.19,-.22,.045);turn('legL',-.21*w);turn('shinL',.24*w);break;
  case 'rush': lean(.16,.09);turn('head',.15*w);turn('armL',-.56*w,0,.18*w);turn('armR',.31*w,0,-.08*w);break;
  case 'bite': case 'snap': lean(-.12);turn('head',-.46*w);turn('tail',.28*w);break;
  case 'dive': lean(-.23);arms(-.47,.43);turn('head',.34*w);turn('tail',-.36*w);break;
  case 'pounce': lean(.21);turn('head',.19*w);turn('tail',-.58*w);for(const s of ['L','R']){turn('rear'+s,-.44*w);turn('leg'+s,.28*w)}break;
  case 'spit': lean(-.16);turn('head',-.34*w);turn('tail',.44*w);break;
  case 'swell': rec.root.scale.set(a.scale.x*(1+.19*w),a.scale.y*(1-.13*w),a.scale.z*(1+.19*w));break;
  case 'vanish': lean(.38,-.36);arms(.43,-.18);break;
  case 'burst': lean(-.19);arms(-.54,.34);turn('head',-.20*w);break;
  case 'beam': lean(-.13,-.15);turn('armR',-.61*w,.08*w);turn('head',.18*w);break;
  case 'summon': lean(-.2,.13);turn('armL',-.52*w);turn('forearmL',.18*w);turn('armR',-.24*w);break;
  case 'cast': lean(-.17,.21);arms(-.29,.2);break;
  default: lean(-.14,-.23,.05);turn('armR',-.33*w,0,.15*w);turn('legL',-.12*w);
 }
 if(e.bruteClub){
  const sweep=e.bruteState==='slam'?w:0;
  turn('armR',-.19-sweep*.84,-.12,-.37-sweep*.46);turn('forearmR',-.26-.64*sweep);
  if(sweep){turn('body',-.19*sweep,.52*sweep,.13*sweep);turn('head',.1*sweep,-.22*sweep)}
  if(e.bruteState==='recover')turn('body',.16,-.17,.1);
 }
 if(e.mcFractures){turn('armL',.12,.08,.28);turn('forearmL',.42);turn('body',0,0,-.094)}
 if(e.offLoss>0&&!a.phase){turn('head',-.22);turn('armR',-.54,0,-.24)}
 if(e.markScatter&&w){turn('body',0,.28*w,-.22*w);turn('armL',0,.22*w,.32*w)}
 if(e.furnaceColossus&&!e.dead){
  const force=window.BFFurnaceColossus?.load(e)||0;
  const back=e.fcState==='wind'?smooth(1-e.fcClock/1.6):0;
  const hit=e.fcState==='strike'?smooth((.45-e.fcClock)*7):smooth(e.fcBrace||0);
  const twist=e.fcKind==='sweep'?.54:.19;
  // Pull the striking arm back first. Load the other forearm, fold the
  // knees on contact and untwist the chest as pressure leaves the deck.
  turn('body',.31*force-.15*back,(back-hit)*twist,.16*force);
  turn('head',-.25*force,-.13*back,-.1*force);
  turn('armL',-.56*force,0,-.43*force);turn('forearmL',-.34*force);
  turn('armR',-.51*back+.19*hit,.17*back,.14*back);
  turn('forearmR',-.48*back+.23*hit);
  for(const s of ['L','R']){turn('leg'+s,-.26*force);turn('shin'+s,.43*force)}
 }
 if(e.fcHeat&&!a.phase){turn('armL',-.22,0,.29);turn('armR',-.22,0,-.29)}
 if(a.down&&e.boss&&!a.phase){turn('head',.11);turn('body',.06,.08,.04)}
 if(w>.01&&!reduce)turn('body',a.settle);
 if(h&&!reduce){
  const strength=Math.sin(h*Math.PI)*h*(e.boss?.1:a.heavy?.39:.24)*(a.phase?.24:1);
  const side=(e.hitYaw??e.yaw)-e.yaw;
  if(Number.isFinite(side)){
   turn('body',Math.cos(side)*strength,0,-Math.sin(side)*strength);
   turn('head',Math.cos(side)*strength*.46,Math.sin(side)*strength);
  }
 }
}
// Fractures use the undeformed surface so they stay attached as armor moves.
export function fracture(m,hue){
 const data=m.userData.fracture={wear:{value:0},hue:{value:new T.Color(hue)}};
 const prior=m.onBeforeCompile,priorKey=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>priorKey+'-fracture';
 m.onBeforeCompile=function(s,r){
  prior.call(this,s,r);s.uniforms.bfWear=data.wear;s.uniforms.bfHeat=data.hue;
  s.vertexShader='varying vec3 bfLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbfLocal=position;');
  s.fragmentShader='varying vec3 bfLocal;uniform float bfWear;uniform vec3 bfHeat;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   vec3 p=bfLocal*14.;
   float phaseWear=p.x*1.18+p.y*.53+sin(p.y*1.7+p.z)*.7+sin(p.y*4.1)*.16;
   float vein=abs(sin(phaseWear));
   float mask=smoothstep(.67,1.,sin(p.y*.6+p.x*.34)*.5+.5);
   // Keep broad fractures, integrate unresolved lines into a faint glow.
   float band=mix(1.-smoothstep(.008,.095,vein),.033,smoothstep(.05,.9,fwidth(phaseWear)));
   totalEmissiveRadiance+=bfHeat*band*bfWear*mask*1.45;`);
 };
 m.needsUpdate=true;return data;
}
