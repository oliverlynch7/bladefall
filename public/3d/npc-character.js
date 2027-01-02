import {persona} from './npc-personas.js?v=2458';
import {sketch} from './npc-ink.js?v=2412a';
import {portrait} from './npc-portrait.js?v=2412a';
import {tailor} from './npc-tailor.js?v=2458';

// Brow lift, slope, lid opening, lip corners, head pitch, cant, forward lean.
// w worried, t tender, d direct, f firm, j playful, r relieved, g grieving,
// q questioning, a angry, c cold, s surprised, h hopeful. Node directions
// live in npc-voices/direction.json and may change between phrases.
const intent={
 w:[.64,-.25,1.08,-.17,.06,.06,.06], t:[.28,-.11,.93,.22,.05,-.07,.04],
 d:[0,.02,.98,0,0,0,0], f:[-.39,.18,.84,-.06,.04,0,.05],
 j:[.52,.03,.91,.32,-.07,.145,-.035], r:[.28,-.12,.84,.26,.12,-.06,-.02],
 g:[.1,-.28,.74,-.22,.19,.07,.075], q:[.94,-.08,1.11,.02,-.07,-.14,.09],
 a:[-.84,.32,.79,-.21,.08,0,.135], c:[-.52,.11,.75,-.08,-.135,-.04,-.04],
 s:[1.16,-.035,1.22,-.02,-.12,.03,-.065], h:[.49,-.02,1.03,.28,-.06,-.055,.016]
};
// Right and left elbow flexion, upper arm lift and outward angle, gaze range,
// habitual head tilt. Props stay parented to the hand or the belt.
const poses={
 mend:[.47,.2,.06,.08,.23,.05],care:[.42,.48,.08,.06,.12,-.05],
 fret:[.76,.82,.25,.02,.32,.07],scout:[.24,.29,.11,.1,.52,-.02],
 brace:[.42,.3,.11,.04,.16,.08],study:[.8,.34,.17,.065,.18,-.07],
 open:[.47,.43,.09,.16,.28,-.04],count:[.57,.34,.16,.1,.21,.04],
 order:[.18,.16,-.08,.08,.18,0],forge:[.5,.26,.08,.17,.21,.035],
 flourish:[.54,.81,.12,.12,.28,-.08]
};
function oracle(p,b){
 const {joint,oval,gem,ring}=b;
 joint('Body',null,0,60,0);
 oval('#16436d',0,60,0,26,26,26);ring(p.metal,0,60,0,34,34,32);
 for(const s of [-1,1]){
  joint('Orbit'+s,'Body',0,60,0);
  ring('#ffe395',0,60,0,37,37,24,0,.74*s,.4);
  gem(p.metal,0,60+s*37,0,6,12,6);
 }
 joint('Light','Body',0,60,26);
 oval('#36dae7',0,60,20,17,17,12);
 gem('#fff8c4',0,60,32,9,15,4);
 const actor=b.finish(p);
 let t=0;
 actor.tick=(dt,{voice,reduce}={})=>{
  if(!reduce)t+=dt;
  b.joints.Body.position.y=60+Math.sin(t*2)*2;
  for(const s of [-1,1])b.joints['Orbit'+s].rotation.z=s*t*.48;
  b.joints.Light.scale.setScalar(1+(voice?.open||0)*(reduce?.12:.38));
  Object.assign(actor.face.state,{speaking:!!voice,mood:voice?.mood,open:voice?.open||0});
 };
 return actor;
}
export function makeCharacter(id,standard=false,profile,gear){
 const p=profile||persona(id),b=sketch();
 if(standard&&id==='grant')p.prop='standard';
 if(id==='sunspire_orb')return oracle(p,b);
 tailor(p,b);portrait(p,b);gear?.(b);
 const actor=b.finish(p),j=b.joints,state=actor.face.state,v=[...intent[p.rest]],pose=poses[p.gesture];
 const phase=p.seed*.051,reach=p.gesture==='fret'||p.gesture==='care',rigid=p.gesture==='order'||p.gesture==='brace';
 const carry=['hammer','mallet','wrench','tongs','pick','book','fan','tally','chisel','tray','crook'].includes(p.prop);
 const jawRest=j.Jaw.position.y;
 let t=phase,walk=0,stride=0,stress=0,jaw=0,spread=.65,talk=0,look=0;
 const {sin,cos,max,exp}=Math;
 const eyes=[-1,1].map(s=>{
  const k=s>0?'L':'R';
  const rest=name=>j[name+k].position.clone();
  return {s,k,brow:rest('Brow'),iris:rest('Iris')};
 });
 actor.tick=(dt,{moving=false,seated=0,alarm=0,chat=0,work=0,mend=0,haul=null,sceneBeat=0,action='',meal=false,send=0,throwing=0,voice=null,focus=false,expression=null,reduce=false}={})=>{
  if(!dt)return;
  dt=Math.min(.1,dt);t+=dt*p.pace;
  const mood=voice?.mood||expression||p.rest,goal=intent[mood]||intent.d,fade=1-exp(-dt*9),fast=1-exp(-dt*29);
  for(let i=0;i<v.length;i++)v[i]+=(goal[i]-v[i])*fade;
  const [raise,slope,lid,corner,nod,tilt,lean]=v;
  talk+=((voice?1:0)-talk)*fade;
  look+=((focus||voice?1:0)-look)*fade;
  jaw+=(Math.pow(voice?.open||0,.72)-jaw)*fast;spread+=((voice?.spread??.6)-spread)*fast;
  stress+=((voice?.beat||0)-stress)*fade;
  walk+=((moving?1:0)-walk)*fade;stride+=dt*(7.35+p.pace);
  const motion=reduce?0:1,idle=motion*(1-walk),breath=sin(t*2.43),step=sin(stride)*walk;
  const emphasis=stress*motion,accent=emphasis*(.65+.35*sin((voice?.t||0)*4.7));
  const lift=Math.max(0,sin(t*1.56))**6*idle*(1-look),attend=(1-look)*idle;
  const yaw=attend*pose[4]*sin(t*.77)*cos(t*.33);
  // A phrase motivates a larger action. Smoothly return the hand on a pause.
  const hold=motion*(.5+.5*sin((voice?.t||0)*2.9+phase))*stress;
  const fixing=/^briar\.thomas\.(protect|joke|afraid)$/.test(voice?.line);
  const check=p.id==='pike'||p.id==='mentor_chronomancer';
  const bow=p.id==='miles'||p.id==='grace';
  j.Body.position.y=36+.34*breath*idle+1.5*step*step+(p.ghost?1.4*sin(t*1.7)*idle:0);
  j.Body.rotation.y=step*.085;
  j.Torso.rotation.set(lean*motion+walk*.1+.015*breath*idle+.052*accent,yaw*.35-.16*step,.017*idle*sin(t*1.35));
  j.Head.rotation.set(nod*motion-lean*.64*motion+(check?.28*lift:bow?.15*hold:0)+.09*accent+.021*breath*idle-.055*walk,
   yaw+.041*sin(t*2.5)*talk*motion,.51*tilt*motion+pose[5]*attend+.016*idle*sin(t*1.46));
  const blink=reduce?1:Math.min(1,Math.abs(((t+phase)%3.69)-.135)*9.4);
  if(sceneBeat){
   if(action==='fear'){j.Head.rotation.x-=.27*sceneBeat;j.Torso.rotation.x-=.18*sceneBeat}
   if(action==='heart'){j.Head.rotation.z+=.12*sceneBeat;j.Head.rotation.x+=.14*sceneBeat}
   if(action==='command')j.Torso.rotation.x+=.17*sceneBeat;
  }
  if(mend){j.Torso.rotation.x+=.16*mend;j.Head.rotation.x+=.22*mend}
  if(alarm){j.Torso.rotation.x+=alarm*.33;j.Head.rotation.x-=alarm*.23;j.Body.position.y-=alarm*4;}
  if(chat){j.Head.rotation.x+=.08*sin(t*4)*chat;j.Torso.rotation.y+=.09*chat;}
  j.Jaw.rotation.x=.42;j.Jaw.scale.set(.69+.63*spread,.014+jaw*1.17,.93);
  if(jaw<.035)j.Jaw.scale.setScalar(.001);
  j.Jaw.position.y=jawRest-jaw*.38;
  for(const {s,k,brow,iris} of eyes){
   j['Eye'+k].scale.y=max(.025,blink*(lid+.06*stress));
   j['Iris'+k].position.x=iris.x+.54*yaw-.17*look*s;
   const browBone=j['Brow'+k],asymmetric=mood==='q'||mood==='j';
   browBone.position.y=brow.y+raise+stress*.43+(asymmetric?talk*s*.68:0);
   browBone.rotation.z=s*slope;
   const lip=j['Lip'+k];lip.rotation.z=corner*s*(1-.64*jaw);lip.scale.set(1-.37*jaw,1-.86*jaw,1-.77*jaw);
   const thigh=j['UpperLeg'+k],calf=j['LowerLeg'+k];
   thigh.rotation.set(-s*.55*step-1.42*seated,0,s*.033);calf.rotation.x=1.42*seated+.67*max(0,-s*cos(stride))*walk;
   const upper=j['UpperArm'+k],lower=j['LowerArm'+k],hand=j['Fist'+k];
   const right=s===-1,tool=right&&carry,staff=right&&p.prop==='crook',tray=right&&p.prop==='tray';
   const beat=accent*(right?.5:1),wave=sin(t*2.7+s),point=p.gesture==='order'||p.gesture==='scout';
   let bend=pose[right?0:1]+.04*wave*idle,up=pose[2],out=pose[3],inward=0;
   if(!tool){
    if(fixing){inward=.5;up+=.73*hold;bend+=.91*hold;}
    if(p.gesture==='open'){out+=.32*hold;up+=.23*hold;bend+=.39*hold;}
    if(p.id==='thomas'&&right&&!fixing){inward=.47*talk;up+=.41*hold;bend+=.71*hold;}
    if(p.id==='mara'&&!right){inward+=.23*lift;up+=.52*hold;}
    if(p.id==='sly'&&right){inward=.78*talk;up+=.51*hold;bend+=.86*hold;}
    if(p.id==='abyss_king'){out+=.45*hold;up+=.41*hold;bend+=.66*hold;}
    if(p.id==='keeper'&&!right){up+=.46*hold;out+=.49*hold;}
    if(p.id==='ian'&&!right){out+=.28*hold;up+=.23*hold;}
    if(p.id==='ellis'&&!right){up+=.48*hold;inward=.34*hold;}
    up+=beat*(point?.86:.32)+.14*talk*motion;
    bend+=beat*(point?.46:.86)+talk*motion*.12;
    out+=beat*(rigid?.08:.32);
    if(reach){inward=.54;up+=.1+.12*lift;bend+=.27;}
    if(p.gesture==='count'&&!right){inward=check?.95:.55;bend+=1.32*lift;up+=.61*lift;}
    if(p.gesture==='study'&&!right){inward=.48*lift;bend+=.94*lift;up+=.71*lift;}
    if(p.gesture==='flourish'){out+=.39*lift;bend+=.48*lift;}
    if(p.gesture==='mend'){inward=.59*lift;bend+=.83*lift;up+=.33*lift;}
    if(p.gesture==='brace'){inward=.28;up+=.11*lift;}
    if(p.gesture==='scout'&&right){bend+=.75*lift;up+=.79*lift;}
   }else{
    up=staff?.07:tray?.29:.14+.19*lift;out=staff?.23:.14;
    bend=staff?.03:tray?1.25:.31+.31*lift+.11*accent;
    if(p.gesture==='forge'){out+=.19*lift;up+=.46*lift;bend+=.36*lift;
     if(work){up=.37+.96*work;bend=.27+.86*work;out=.16;inward=.16;}
    }
    if(p.prop==='book'){inward=.41;up+=.18+.3*lift;bend+=.42;}
   }
   if(!tool){up+=alarm*.8+chat*.22;bend+=alarm*.85+chat*(.38+.28*sin(t*4));}
   if(mend){
    up+=(1.19+.078*sin(t*8+s)-up)*mend;out+=(.075-out)*mend;
    bend+=(.43+.17*sin(t*8+s)-bend)*mend;inward+=(.21-inward)*mend;
   }
   if(throwing&&right){up=2.25*throwing;out=.32;bend=.34;inward=.18;}
   if(work&&p.id==='quartermaster'&&!right){up=.28+.57*work;bend=.6+.72*work;inward=.38;}
   if(meal&&right){const lift=.5+.5*sin(t*1.6);up=.52+.75*lift;inward=.52;bend=.64+.65*lift}
   if(sceneBeat&&(right||action==='command'||action==='blade')){
    const v={heart:[.63,1.33,.8,.15],fear:[.55,1.17,.18,.32],command:[2.1,.3,.13,.65],blade:[1.04,.43,.35,.15],guide:[1.26,.24,.13,.53],offer:[.73,.66,.12,.36]}[action];
    if(v){up+=(v[0]-up)*sceneBeat;bend+=(v[1]-bend)*sceneBeat;inward+=(v[2]-inward)*sceneBeat;out+=(v[3]-out)*sceneBeat}
   }
   if(haul){
    // Opposite knee comes up as the upper hand slides to its next grip.
    const grip=s*cos(haul.pull*Math.PI),a=haul.weight;
    up+=(1.56+.53*grip-up)*a;bend+=(.92-.39*grip-bend)*a;
    inward+=(.62-inward)*a;out*=1-a;
    thigh.rotation.x-=a*(.61-.5*grip);calf.rotation.x+=a*(.68-.34*grip);
   }
   if(send&&right){up=1.12;out=.36;bend=.21}
   upper.rotation.set(-up*(1-walk)+s*step*(tool?.23:.49)-seated*.63,-s*inward,s*out,'ZXY');
   lower.rotation.x=-bend*(1-walk*.66)-.37*walk-.42*seated;
   hand.rotation.x=staff?up+bend:tray?up+bend:-.13*beat;
   hand.rotation.z=s*(tool?0:.15*wave*motion*talk);
  }
  Object.assign(state,{speaking:!!voice,mood,open:jaw,spread,blink,stress,moving,gesture:p.gesture});
 };
 actor.tick(.016);
 return actor;
}
