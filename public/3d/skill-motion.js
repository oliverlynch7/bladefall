/* Presentation only. Explicit current skill IDs: never infer an action from a particle form. */
(function(root){
'use strict';
const rows={
 healer:'ward burst guard call cast beam consecrate channel',
 warrior:'cleave bash rush spin guard slam roar execute',
 ranger:'volley aimshot backshot shadowslip settrap smoketoss sight brandspread',
 mage:'cast beam blink burst pull ward channel burst',
 reaper:'cleave wavecast blink ascend pull bind harvest channel',
 paladin:'bash call guard consecrate ward burst lastbrace skycall',
 necromancer:'packraise cast resurrect burst wallraise pull armycall channel',
 ninja:'drawcut starbursts shadowrun smoketoss handseal greatstar bladeready shadowveil',
 berserker:'cleave headbutt rush slam spin execute roar guard',
 pirate:'pistol broadside boarding retreat toss empower call place',
 chronomancer:'cast beam burst blink pull ward stop burst',
 monk:'flurry palm parry evade spinkick shockpalm meditate kick',
 stormcaller:'cast beam blink burst orb ward bind burst',
 warlock:'cast throw bind drain blink orb offering condemn',
 skylancer:'uppercut thrust dive ascend rush call thunderplunge pull',
 bladedancer:'counterready twin cleave evade mirroropen cross steelguard countercoil',
 beastmaster:'command bow bond evade mend roar herdcall empower',
 pyromancer:'firepalm firefan burst ward beam firecircle channel call'
};
const durations={cleave:.48,bash:.42,rush:.48,spin:.64,guard:.58,slam:.64,roar:.62,execute:.62,bow:.48,retreat:.50,place:.60,toss:.44,point:.42,cast:.42,beam:.62,blink:.32,burst:.55,pull:.62,ward:.60,channel:.70,ascend:.58,bind:.55,call:.68,consecrate:.62,raise:.70,stars:.64,throw:.44,empower:.56,vanish:.42,headbutt:.52,pistol:.38,broadside:.58,boarding:.52,stop:.62,flurry:.58,palm:.45,parry:.56,evade:.42,spinkick:.65,meditate:.64,kick:.60,orb:.62,drain:.64,offering:.66,condemn:.66,uppercut:.52,thrust:.44,dive:.54,twin:.56,cross:.58,command:.46,bond:.58,mend:.64,firepalm:.40,firefan:.56,firecircle:.62};
Object.assign(durations,{"volley":0.48,"aimshot":0.48,"backshot":0.5,"shadowslip":0.48,"settrap":0.6,"smoketoss":0.44,"sight":0.42,"brandspread":0.42,"drawcut":0.48,"starbursts":0.64,"shadowrun":0.32,"handseal":0.42,"greatstar":0.44,"bladeready":0.56,"shadowveil":0.42,"wavecast":0.48,"harvest":0.48,"packraise":0.7,"resurrect":0.7,"wallraise":0.7,"armycall":0.7,"counterready":0.56,"mirroropen":0.56,"steelguard":0.56,"countercoil":0.56,"shockpalm":0.45,"thunderplunge":0.54,"herdcall":0.46,"lastbrace":0.58,"skycall":0.68});
const profiles=Object.create(null);
function configure(classes){for(const [cls,c] of Object.entries(classes)){let i=0;for(const rank of ['r2','r4','r6','r8'])for(const side of ['a','b']){const s=c[rank][side],action=rows[cls]?.split(' ')[i++];if(!action||!durations[action])throw Error('Missing skill choreography: '+s.fx);profiles[s.fx]={id:s.fx,name:s.n,cls,action,duration:durations[action]};}}return profiles;}
function pose(p,id){const d=profiles[id];if(!d)return false;p.combatPose={skill:id,serial:++serial,clip:'Idle',duringDodge:(p.dodgeTimer||0)>0,duration:d.duration,remaining:d.duration};return true;}
let serial=0;
function valid(raw){const d=profiles[raw?.skill];if(!d||!Number.isSafeInteger(raw.serial)||raw.serial<0||!Number.isFinite(raw.remaining)||raw.remaining<=0)return null;return {skill:d.id,clip:'Idle',serial:raw.serial,duringDodge:raw.duringDodge===true,duration:d.duration,remaining:Math.min(d.duration,raw.remaining)};}
function smooth(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
function curve(q,frames){for(let i=1;i<frames.length;i++){const a=frames[i-1],b=frames[i];if(q<=b[0]){const t=smooth((q-a[0])/(b[0]-a[0]));return a.slice(1).map((n,j)=>n+(b[j+1]-n)*t);}}return frames.at(-1).slice(1);}
// Anatomical targets in the shared model's metres, +Z forward. Curves have anticipation,
// contact/follow-through and recovery. Root offsets are visual only, bounded below half a step.
function sample(id,q){const d=profiles[id];if(!d)return null;q=Math.max(0,Math.min(1,q));const a=d.action,w=smooth(q/.12)*(1-smooth((q-.76)/.24)),hit=smooth(q/.22),recoil=Math.sin(Math.PI*q),impact=curve(q,[[0,0],[.12,.18],[.34,1],[.60,.75],[1,0]])[0],s={action:a,weight:w,torso:[0,0,0],head:[0,0,0],body:[0,0,0],right:[-.42,1.25,.28],left:[.42,1.25,.28],axis:[0,1,0],stow:false,support:false,legs:false,turn:0};
const sweep=(double=false)=>{const t=double?(q<.5?q*2:2-q*2):q; s.right=curve(t,[[0,-.62,1.65,.18],[.16,-.66,1.72,.24],[.40,.28,1.22,.68],[.66,.46,1.10,.38],[1,-.42,1.25,.28]]);s.axis=curve(t,[[0,-.8,.6,.1],[.16,-.8,.6,.1],[.40,.65,.15,.75],[.66,.9,.1,.1],[1,0,1,0]]);s.torso=[.07,(-.45+hit*.85)*w,0];s.support=true;};
// Class-specific choreography: different anticipation, hand paths and recovery, not recolors.
if(a==='volley'||a==='aimshot'){
 s.bow=true;s.bowLift=a==='volley'?.16*recoil:0;
 s.bowDraw=curve(q,a==='volley'?[[0,0],[.18,.8],[.32,1],[.45,0],[1,0]]:[[0,0],[.20,.7],[.46,1],[.58,0],[1,0]])[0];
 s.torso=a==='volley'?[-.06,-.22+.44*hit,0]:[.12,-.12,0];s.head=[a==='volley'?-.10:0,0,0];
}else if(a==='backshot'){s.bow=true;s.bowDraw=curve(q,[[0,0],[.28,.2],[.46,1],[.58,0],[1,0]])[0];s.bowLift=.06;s.torso=[-.24,0,.12];s.body=[0,-.13*recoil,-.10*recoil];s.legs=true;
}else if(a==='shadowslip'||a==='shadowrun'){
 s.stow=true;s.legs=true;s.torso=[.38,a==='shadowslip'?-.24:.12,0];s.body=[0,-.12*recoil,.10*recoil];
 s.right=a==='shadowslip'?curve(q,[[0,-.55,1.10,-.08],[.25,-.54,.95,-.1],[.48,-.30,1.25,.66],[.70,-.48,1.20,.3],[1,-.42,1.25,.28]]):[-.48,1.02,-.12];s.left=[.48,1.10,-.10];
}else if(a==='settrap'){s.stow=true;s.legs=true;s.body=[0,-.16*recoil,0];s.torso=[.46*recoil,0,0];s.right=curve(q,[[0,-.42,1.25,.28],[.28,-.28,.82,.55],[.50,-.22,.70,.67],[.70,-.30,.90,.50],[1,-.42,1.25,.28]]);s.left=[.40,1.02,.40];
}else if(a==='smoketoss'){s.stow=true;s.right=curve(q,[[0,-.42,1.25,.28],[.22,-.48,1.45,.06],[.42,-.32,.98,.69],[.62,-.40,1.08,.40],[1,-.42,1.25,.28]]);s.left=[.44,1.42,.25];s.torso=[.15,-.17+.26*hit,0];
}else if(a==='sight'){s.stow=true;s.right=[-.16,1.66,.42];s.left=[.38,1.56,.74];s.head=[.04,.12,0];s.torso=[.06,.14,0];
}else if(a==='brandspread'){s.stow=true;const spread=curve(q,[[0,0],[.20,0],[.50,1],[.75,.8],[1,0]])[0];s.right=[-.18-.45*spread,1.44,.62-.18*spread];s.left=[.18+.45*spread,1.44,.62-.18*spread];s.torso=[-.08,.12*recoil,0];
}else if(a==='drawcut'){s.right=curve(q,[[0,-.18,1.10,.20],[.20,-.12,1.10,.22],[.43,-.58,1.56,.60],[.66,-.64,1.48,.22],[1,-.42,1.25,.28]]);s.axis=curve(q,[[0,.85,.1,.3],[.22,.85,.1,.3],[.46,-.7,.35,.5],[1,0,1,0]]);s.left=[.28,1.12,.22];s.torso=[.16,-.38+.64*hit,0];s.body=[0,-.08*recoil,0];s.legs=true;
}else if(a==='starbursts'){s.stow=true;const t=(Math.min(q,.999)*3)%1;const hand=curve(t,[[0,-.46,1.38,.22],[.20,-.52,1.66,.12],[.48,-.24,1.42,.78],[1,-.46,1.38,.22]]);s.right=hand;s.left=[-hand[0],1.48, .98-hand[2]];s.torso=[.07,Math.sin(q*Math.PI*6)*.15,0];
}else if(a==='handseal'){s.stow=true;s.right=[-.12,1.53,.49];s.left=[.13,1.43,.48];s.head=[.09,0,0];s.torso=[.04,0,0];
}else if(a==='greatstar'){s.stow=true;s.right=curve(q,[[0,-.42,1.25,.28],[.23,-.49,1.94,.08],[.43,-.26,1.62,.72],[.67,-.28,1.30,.74],[1,-.42,1.25,.28]]);s.left=[.50,1.20,.17];s.torso=[-.10+.28*impact,-.22+.46*hit,0];
}else if(a==='bladeready'){s.right=curve(q,[[0,-.42,1.25,.28],[.25,-.16,1.50,.48],[.55,-.60,1.31,.47],[1,-.42,1.25,.28]]);s.left=[.33,1.53,.40];s.axis=[-.7,.35,.3];s.torso=[.08,-.18,0];
}else if(a==='shadowveil'){s.stow=true;s.legs=true;s.body=[0,-.10*recoil,0];s.right=[-.10,1.66,.45];s.left=[.12,1.52,.45];s.head=[.12,0,0];s.torso=[.18,0,0];
}else if(a==='counterready'){s.right=[-.32,1.52,.54];s.left=[.46,1.24,.30];s.axis=[-.55,.7,.2];s.torso=[.06,-.28,0];
}else if(a==='mirroropen'){s.stow=true;const spread=.38*impact;s.right=[-.21-spread,1.49,.55];s.left=[.21+spread,1.49,.55];s.torso=[-.04,0,0];
}else if(a==='steelguard'){s.right=[-.13,1.58,.55];s.axis=[.1,.97,.1];s.support=true;s.torso=[.12,.12,0];s.legs=true;
}else if(a==='countercoil'){s.right=[-.53,1.72,.16];s.left=[.43,1.40,.66];s.axis=[.15,.25,.95];s.torso=[.14,-.35,0];s.legs=true;s.body=[0,-.08*recoil,0];
}else if(a==='wavecast'){s.right=curve(q,[[0,-.50,1.60,.15],[.20,-.54,1.75,.12],[.48,-.25,1.48,.72],[.70,-.28,1.38,.68],[1,-.42,1.25,.28]]);s.axis=[.1,.45,.9];s.support=true;s.torso=[.10,-.16+.30*hit,0];
}else if(a==='harvest'){sweep();s.turn=Math.PI*1.35*smooth(q);s.left=[.46,1.34,.56];s.support=true;s.body=[0,-.06*recoil,0];
}else if(a==='packraise'||a==='resurrect'||a==='wallraise'||a==='armycall'){
 s.stow=true;const lift=curve(q,[[0,0],[.20,.1],[.55,1],[.75,.9],[1,0]])[0];
 if(a==='resurrect'){s.left=[.32,1.12+.70*lift,.65-.16*lift];s.right=[-.45,1.13,.24];s.torso=[.16*(1-lift),0,0];}
 if(a==='packraise'){s.left=[.49,1.10+.46*lift,.42];s.right=[-.49,1.10+.46*lift,.42];s.torso=[-.08*lift,0,0];}
 if(a==='wallraise'){s.right=[-.40,1.04+.67*lift,.62];s.left=[.40,1.04+.67*lift,.62];s.torso=[.12,0,0];}
 if(a==='armycall'){s.right=[-.30-.35*lift,1.43+.40*lift,.40];s.left=[.30+.35*lift,1.43+.40*lift,.40];s.head=[-.10,0,0];s.torso=[-.10*lift,0,0];}
}else if(a==='shockpalm'){s.stow=true;const press=curve(q,[[0,0],[.28,0],[.46,1],[.70,.9],[1,0]])[0];s.right=[-.24,1.42,.28+.48*press];s.left=[.27,1.42,.28+.48*press];s.torso=[.15*press,0,0];
}else if(a==='thunderplunge'){s.right=curve(q,[[0,-.40,1.50,.24],[.25,-.30,1.95,.14],[.50,-.27,.98,.66],[.70,-.27,.90,.66],[1,-.42,1.25,.28]]);s.axis=[0,-.85,.5];s.support=true;s.torso=[.43*impact,0,0];s.legs=true;s.body=[0,-.13*recoil,0];
}else if(a==='herdcall'){s.stow=true;s.right=curve(q,[[0,-.42,1.25,.28],[.22,-.12,1.70,.39],[.50,-.60,1.72,.50],[.75,-.65,1.50,.38],[1,-.42,1.25,.28]]);s.left=[.50,1.36,.57];s.torso=[-.08,-.2+.40*hit,0];
}else if(a==='lastbrace'){s.right=[-.15,1.35,.49];s.left=[.16,1.49,.51];s.axis=[.65,.65,0];s.support=true;s.torso=[.18,0,0];s.legs=true;s.body=[0,-.10*recoil,0];
}else if(a==='skycall'){s.stow=true;s.right=[-.18,1.44+.62*recoil,.45];s.left=[.18,1.44+.62*recoil,.45];s.torso=[-.08*recoil,0,0];s.head=[-.10,0,0];
}else if(['cleave','twin','cross','boarding'].includes(a))sweep(a==='twin'||a==='cross');
else if(['slam','execute','consecrate'].includes(a)){s.right=curve(q,[[0,-.40,1.45,.28],[.15,-.35,2.12,.10],[.34,-.28,.75,.67],[.56,-.28,.78,.67],[1,-.42,1.25,.28]]);s.axis=curve(q,[[0,0,1,0],[.16,0,.8,-.6],[.34,0,-.72,.7],[.56,0,-.72,.7],[1,0,1,0]]);s.torso=[.58*impact,0,0];s.body=[0,-.15*recoil,0];s.support=true;s.legs=true;}
else if(a==='headbutt'){s.torso=[.66*impact,0,0];s.head=[.24,0,0];s.body=[0,-.12*recoil,.15*impact];s.right=[-.52,1.05,.14];s.left=[.48,1.1,.12];s.axis=[-.7,-.65,.25];s.legs=true;}
else if(a==='vanish'){s.stow=true;s.right=[-.13,1.55,.45];s.left=[.13,1.55,.45];s.torso=[.25,0,0];s.head=[.12,0,0];s.legs=true;}
else if(a==='firecircle'){s.stow=true;const spread=impact;s.right=[-.25-.42*spread,1.35,.48-.30*spread];s.left=[.25+.42*spread,1.35,.48-.30*spread];s.torso=[.08,.18*recoil,0];}
else if(['rush','bash','evade','retreat','blink','vanish','dive','uppercut','ascend'].includes(a)){s.torso=[a==='ascend'?-.18:a==='retreat'?-.24:.35,0,a==='evade'?.20:0];s.right=[-.34,a==='uppercut'?1.8:1.15,.50];s.left=[.40,1.40,.44];s.support=a==='rush'||a==='dive'||a==='uppercut';s.axis=a==='dive'?[0,-.4,1]:[0,.4,1];s.stow=a==='vanish';s.legs=true;}
else if(a==='spin'){sweep();s.turn=Math.PI*2*smooth(q);s.right=[-.54,1.22,.38];s.axis=[-1,.1,.2];s.support=true;}
else if(['kick','spinkick'].includes(a)){s.stow=true;s.legs=true;s.kick=Math.sin(Math.PI*smooth(Math.min(1,q/.7)));s.torso=[-.20,0,0];s.right=[-.45,1.65,.42];s.left=[.40,1.60,.45];if(a==='spinkick')s.turn=Math.PI*2*smooth(q);}
else if(['palm','flurry','firepalm','firefan'].includes(a)){s.stow=true;const strike=a==='flurry'?(Math.sin(q*Math.PI*6-Math.PI/2)+1)/2:Math.sin(Math.PI*hit);s.right=[-.31,1.48,.25+.52*strike];s.left=[.36,1.43,a==='firefan'?.25+.46*strike:a==='flurry'?.77-.52*strike:.26];s.torso=[.12,-.12+.24*strike,0];}
else if(a==='bow'){s.bow=true;s.right=[-.28,1.57,.18];s.left=[.45,1.55,.48];}
else if(['thrust','throw','stars','pistol','broadside'].includes(a)){const t=a==='stars'?(q*3)%1:q;s.right=curve(t,[[0,-.44,1.52,.20],[.16,-.52,1.72,.12],[.38,-.25,1.52,.79],[.65,-.30,1.48,.68],[1,-.42,1.25,.28]]);s.axis=[0,.06,1];s.support=a==='thrust';s.stow=a==='stars'||a==='throw';s.pistol=a==='pistol'||a==='broadside';s.torso=[.07,-.16+.3*hit,0];}
else if(['guard','parry','ward','bond','meditate'].includes(a)){s.right=[-.32,1.40,.48];s.left=[.36,1.50,.47];s.axis=[.35,.9,0];s.support=a==='guard'||a==='parry';s.stow=a==='meditate';if(a==='meditate'){s.right=[-.20,1.30,.42];s.left=[.20,1.30,.42];}s.torso=[.04,-.10,0];}
else if(['place','toss'].includes(a)){s.stow=true;s.right=curve(q,[[0,-.40,1.4,.23],[.20,-.45,a==='place'?.92:1.8,.20],[.45,-.32,a==='place'?.70:1.30,.66],[1,-.42,1.25,.28]]);s.torso=[a==='place'?.42:.15,0,0];s.legs=a==='place';}
else if(['command','point','condemn'].includes(a)){s.left=[.34,1.62,.79];s.right=[-.45,1.14,.25];s.torso=[.08,.12,0];s.head=[0,-.08,0];}
else if(a==='roar'||a==='empower'||a==='offering'){s.right=[-.64,1.48,.16];s.left=[.64,1.48,.16];s.torso=[-.13,0,0];s.head=[-.16,0,0];s.stow=a==='offering';}
else {s.left=[.36,1.48,.74];s.right=[-.40,1.25,.28];
 if(['call','raise','channel'].includes(a)){s.left=[.47,1.55+.57*recoil,.35];s.right=[-.48,1.32+.45*recoil,.30];s.head=[-.08,0,0];}
 if(['pull','drain','bind'].includes(a)){s.left=[.35,1.48,.76-.37*hit];s.torso=[-.10*hit,0,0];}
 if(['burst','orb'].includes(a)){s.right=[-.48,1.40,.35+.18*hit];s.left=[.48,1.40,.35+.18*hit];s.stow=true;}
 if(a==='beam'){s.left=[.30,1.54,.79];s.torso=[.12,0,0];}
 if(a==='stop'){s.left=[.32,1.88,.62];s.head=[-.08,0,0];}
 if(a==='mend'){s.left=[.38,1.03,.62];s.torso=[.15,0,0];}
 }
return accent(d,q,s);}
// Ordered within each class by the skill tree's A/B pairs. The preview catalog
// and co-op packets use the same native IDs. Timing is normalized to each clip.
const accents={
 healer:'focus:39:11 bloom:44:16 shelter:37:14 sky:48:12 snap:39:16 lance:37:14 plant:46:17 rise:59:17',
 pyromancer:'snap:34:9 sweep:44:14 repel:39:15 shelter:46:11 lance:38:13 bloom:48:14 storm:58:16 rise:55:19',
 warrior:'sweep:37:16 ram:31:14 lunge:32:12 wheel:50:11 shelter:38:10 quake:34:19 roar:51:17 chop:49:21',
 ranger:'loft:32:11 aim:47:9 recoil:31:12 sweep:33:14 plant:55:17 toss:39:13 focus:51:9 spread:44:12',
 mage:'snap:32:11 lance:38:13 vanish:42:14 bloom:43:17 draw:52:16 circle:48:13 orbit:56:13 repel:53:20',
 reaper:'sweep:39:15 reverse:42:16 vanish:36:13 rise:54:14 draw:57:17 bind:39:12 drain:48:15 vortex:56:17',
 paladin:'ram:38:14 sky:51:15 roar:43:11 plant:51:14 shelter:44:12 bloom:46:14 brace:53:17 hammer:55:20',
 necromancer:'raise:41:13 snap:36:11 raise:56:17 repel:42:14 wall:48:15 draw:47:16 raise:62:20 storm:51:17',
 ninja:'reverse:32:15 scatter:36:11 vanish:32:16 toss:32:12 seal:50:10 lance:34:15 flurry:48:13 fold:49:15',
 berserker:'sweep:32:20 ram:39:20 lunge:29:16 quake:34:22 wheel:45:16 chop:43:23 roar:43:21 brace:39:16',
 pirate:'recoil:35:10 scatter:45:16 reverse:40:17 evade:46:15 toss:46:15 rise:43:12 sky:47:16 plant:58:18',
 chronomancer:'snap:41:9 lance:45:12 orbit:46:14 vanish:54:12 draw:61:14 circle:53:10 freeze:36:16 vortex:66:19',
 monk:'flurry:43:14 palm:33:16 parry:43:11 evade:50:14 wheel:55:12 doublePalm:46:18 still:62:11 kick:41:17',
 stormcaller:'snap:27:13 lance:31:16 vanish:28:12 bloom:37:14 orbit:46:13 shelter:41:12 bind:49:16 storm:44:19',
 warlock:'snap:39:13 toss:36:17 circle:54:15 drain:62:13 vanish:46:11 orbit:61:16 fold:56:15 bind:52:20',
 skylancer:'rise:38:15 lance:33:15 plunge:48:18 rise:46:16 lunge:35:18 sky:56:16 plunge:56:22 vortex:42:14',
 bladedancer:'parry:37:11 twin:36:15 reverse:35:17 evade:36:13 spread:38:13 twin:49:19 wheel:54:9 parry:53:16',
 beastmaster:'command:34:14 aim:38:12 shelter:55:13 evade:41:16 mend:55:14 roar:48:17 command:49:19 rise:49:18'
};
const signatures={};
for(const [cls,line] of Object.entries(accents)){
 signatures[cls]=line.split(' ').map(token=>{const [move,beat,gain]=token.split(':');return {move,beat:beat/100,power:gain/100}})
}
const score=new Map();
function accent(d,q,s){
 let sig=score.get(d.id);
 if(!sig)return s;
 // The three legacy casters keep their iconic release silhouettes.
 // Ease the additional gesture out through the hold and back in for follow-through.
 const {move,beat}=sig;
 const hold=['mage','stormcaller','chronomancer'].includes(d.cls);
 const power=sig.power*(hold?1-smooth((q-.18)/.18)+smooth((q-.44)/.2):1);
 if(!power)return s;
 const wind=Math.sin(Math.PI*Math.min(1,q/beat)),release=smooth((q-beat*.48)/(beat*.52)),settle=1-smooth((q-beat)/(1-beat));
 const strike=release*settle,echo=Math.sin(2*Math.PI*Math.max(0,q-beat)/(1-beat))*settle;
 const h=power*strike,b=power*wind,f=power*echo,u=q*6.283185;
 const R=s.right,L=s.left,T=s.torso,H=s.head;
 const hands=(x,y,z)=>{R[0]-=x;L[0]+=x;R[1]+=y;L[1]+=y;R[2]+=z;L[2]+=z};
 const slice=sign=>{T[1]+=sign*(2*b-1.7*h);T[2]+=sign*(b-.72*h);R[1]+=b-.58*h;R[2]+=.8*h;H[1]-=sign*(b-.7*h)};
 // Keep the root planted and retain the original support hand, grip and leg constraints.
 switch(move){
 case 'reverse':slice(-1);break;
 case 'sweep':slice(1);break;
 case 'twin':slice(1);L[0]-=1.3*h;L[1]+=b+f;T[1]+=1.6*f;break;
 case 'ram':T[0]+=1.35*h-b;H[0]+=b-.8*h;L[2]+=h;R[1]+=b;break;
 case 'lunge':T[0]+=h+.55*b;T[1]+=.8*h;R[2]+=h;L[2]-=h;break;
 case 'wheel':T[2]+=power*Math.sin(u);hands(h,.8*b-.45*h,0);H[1]+=b;break;
 case 'chop':case 'hammer':T[0]+=1.6*h-b;R[1]+=1.5*b-1.3*h;R[2]+=h;L[1]+=b-h;H[0]+=.6*h;break;
 case 'quake':case 'plunge':T[0]+=1.26*h-b;hands(.6*b,1.3*b-h,h);H[0]+=.56*h;break;
 case 'roar':T[0]+=b-h;H[0]-=h;hands(h*1.4-b,h,b);break;
 case 'shelter':case 'brace':T[0]+=b+.44*h;hands(b-h,.8*h,.75*h);H[0]-=.6*h;break;
 case 'loft':case 'aim':T[2]+=.4*b;H[0]-=move==='loft'?h:.25*b;s.bowLift=(s.bowLift||0)+(move==='loft'?h:0);T[1]+=b-.65*h;break;
 case 'recoil':T[0]-=h;R[1]+=h;R[2]-=h;H[1]+=.4*f;break;
 case 'plant':case 'mend':T[0]+=h;hands(.5*h,-h,.7*h);H[0]+=.7*b;break;
 case 'toss':T[1]+=b-h;R[1]+=1.5*b-.5*h;R[2]+=h-b;L[0]+=h;break;
 case 'focus':case 'command':T[1]+=.8*b-h;L[2]+=h;L[1]+=b;H[1]+=.6*h;break;
 case 'snap':case 'lance':T[1]+=1.3*b-h;R[2]+=h-b;R[1]+=b+.45*f;L[2]+=move==='lance'?h:-h;H[0]-=.55*h;break;
 case 'vanish':case 'evade':T[2]+=b-h;T[1]+=h-1.35*b;hands(-b,h-b,-h);break;
 case 'repel':case 'bloom':case 'spread':T[0]+=b-h;hands(1.45*h-b,h+.4*f,move==='repel'?h:-b);break;
 case 'draw':case 'drain':hands(b-h,b+.55*h,1.25*b-h);T[0]+=b-h;H[0]-=.5*h;break;
 case 'circle':case 'orbit':case 'vortex':T[1]+=power*Math.sin(u);hands(power*Math.cos(u),h*.6,b);R[1]+=power*Math.sin(u);L[1]-=power*Math.sin(u);break;
 case 'sky':case 'raise':case 'rise':case 'storm':T[0]+=b-h;H[0]-=.75*h;hands(.8*h,1.56*h-b,b);R[1]+=move==='storm'?power*Math.sin(2*u):0;break;
 case 'wall':T[0]+=b-.55*h;hands(h,1.5*h-1.3*b,h);break;
 case 'seal':case 'fold':hands(-h,h,-b);H[0]+=h;T[0]+=b;break;
 case 'bind':case 'scatter':T[1]+=b-h;hands(h,b+.4*f,h);L[1]+=power*Math.sin(u*2);break;
 case 'flurry':{const pulse=power*Math.sin(3*u);R[2]+=pulse;L[2]-=pulse;T[1]+=pulse;T[2]+=.5*f;break}
 case 'doublePalm':T[0]+=h-.4*b;hands(-.2*b,.45*b,h-b);break;
 case 'palm':T[0]+=h-.4*b;T[1]+=b-h;R[2]+=h-b;L[2]-=h;break;
 case 'parry':T[2]+=b-h;T[1]+=h-b;hands(-b,h,.65*h);break;
 case 'still':H[0]+=.52*wind*power;hands(-b,.35*h,b);break;
 case 'kick':T[2]-=h;T[0]-=.46*h;hands(h,b,-h);break;
 case 'freeze':L[1]+=h;R[0]-=h;H[0]-=.25*h;break
 }
 H[2]-=.38*T[2];return s
}

const ids={
 "healer":["hl_mend","hl_echo","hl_shelter","hl_cloak","hl_radiant","hl_line","hl_sanctuary","hl_march"],
 "pyromancer": [
  "py_bolt",
  "py_fan",
  "py_blast",
  "py_ward",
  "py_lance",
  "py_nova",
  "py_inferno",
  "py_sun"
 ],
 "warrior": [
  "w_cleave",
  "w_bash",
  "w_charge",
  "w_whirl",
  "w_guard",
  "w_stomp",
  "w_berserk",
  "w_execute"
 ],
 "ranger": [
  "r_volley",
  "r_pierce",
  "r_tumble",
  "r_shadow",
  "r_spike",
  "r_smoke",
  "r_mark",
  "r_deathmark"
 ],
 "mage": [
  "m_bolt",
  "m_beam",
  "m_blink",
  "m_nova",
  "m_gravity",
  "m_barrier",
  "m_tempest",
  "m_overload"
 ],
 "reaper": [
  "x_reap",
  "x_cleave",
  "x_step",
  "x_wraith",
  "x_pull",
  "x_bind",
  "x_siphon",
  "x_vortex"
 ],
 "paladin": [
  "pal_bash",
  "pal_smite",
  "pal_taunt",
  "pal_ground",
  "pal_guard",
  "pal_burst",
  "pal_laststand",
  "pal_sky"
 ],
 "necromancer": [
  "necro_summon",
  "necro_bolt",
  "necro_raise",
  "necro_nova",
  "necro_wall",
  "necro_grip",
  "necro_army",
  "necro_storm"
 ],
 "ninja": [
  "nin_strike",
  "nin_barrage",
  "nin_step",
  "nin_smoke",
  "nin_mark",
  "nin_pierce",
  "nin_fury",
  "nin_storm"
 ],
 "berserker": [
  "bsk_cleave",
  "bsk_bash",
  "bsk_charge",
  "bsk_stomp",
  "bsk_whirl",
  "bsk_execute",
  "bsk_berserk",
  "bsk_guard"
 ],
 "pirate": [
  "pir_pierce",
  "pir_volley",
  "pir_shadow",
  "pir_tumble",
  "pir_smoke",
  "pir_goldrush",
  "pir_deathmark",
  "pir_spike"
 ],
 "chronomancer": [
  "chr_bolt",
  "chr_beam",
  "chr_nova",
  "chr_blink",
  "chr_gravity",
  "chr_barrier",
  "chr_tempest",
  "chr_overload"
 ],
 "monk": [
  "mon_flurry",
  "mon_palm",
  "mon_deflect",
  "mon_roll",
  "mon_whirl",
  "mon_stun",
  "mon_thousand",
  "mon_dragon"
 ],
 "stormcaller": [
  "st_bolt",
  "st_lance",
  "st_step",
  "st_nova",
  "st_orb",
  "st_barrier",
  "st_storm",
  "st_overload"
 ],
 "warlock": [
  "war_bolt",
  "war_lance",
  "war_curse",
  "war_drain",
  "war_step",
  "war_orb",
  "war_storm",
  "war_final"
 ],
 "skylancer": [
  "sky_rise",
  "sky_gale",
  "sky_dive",
  "sky_lift",
  "sky_dash",
  "sky_rain",
  "sky_crash",
  "sky_cyclone"
 ],
 "bladedancer": [
  "bd_counter",
  "bd_twin",
  "bd_riposte",
  "bd_step",
  "bd_mirror",
  "bd_cross",
  "bd_steel",
  "bd_perfect"
 ],
 "beastmaster": [
  "bst_sic",
  "bst_coordinated",
  "bst_guardian",
  "bst_step",
  "bst_mend",
  "bst_roar",
  "bst_stampede",
  "bst_apex"
 ]
};
for(const [cls,list] of Object.entries(ids))list.forEach((id,i)=>score.set(id,signatures[cls][i]));
const api={signature:id=>score.get(id),configure,profiles,rows,durations,pose,valid,sample};root.BFSkillMotion=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
