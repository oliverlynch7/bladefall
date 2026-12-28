// Durations in seconds. Airborne travel is a full cycle of banking and flapping.
// These are skeletal keyframes in model space. Navigation stays on its own clock.
const periods={
 emberpup:[2.16,.38,.47],cinder:[2.7,.464,.52],shepherd:[2.58,.44,.425],
 spiritwolf:[3.2,.61,.658],stonewhelp:[3.47,.739,.64],sunwing:[3.46,.636,.79],
 mender:[1.18,.729,.811],wisp:[2.91,1.74,.601],coinsprite:[2.524,1.56,.731],gravewraith:[2.459,1.834,.761]
};
export function companionClips(key){
 const [Idle,Move,Attack]=periods[key.slice(4)];
 const clips={Idle,Move,Attack,Sit:Idle};
 if(key==='pet_sunwing')Object.assign(clips,{Fly:.846,Breath:.68});
 return clips
}
const sin=Math.sin,cos=Math.cos,pi=Math.PI;
export function companionPose(meta,clip,u){
 const id=meta.id.slice(4),P={},idle=clip==='Idle',run=clip==='Move',sit=clip==='Sit',fly=clip==='Fly',breath=clip==='Breath';
 const a=u*2*pi,b=sin(a),d=cos(a),hit=clip==='Attack'?sin(pi*u)**2:0,coil=clip==='Attack'?sin(2*pi*u)*sin(pi*u):0;
 const bob=run?1:0,wind=clip==='Windup'?u:clip==='Recover'?1-u:0;
 const shift=[0,0,0],scale=[1,1,1];
 const pose=(key,x=0,y=0,z=0)=>P[key]=[x,y,z];
 function pair(key,fn){for(const s of [-1,1])pose(key+(s<0?'L':'R'),...fn(s))}
 if(meta.shape==='aerial'){
  // Hovering, drifting, gliding and soaring use different stroke planes.
  const bird=id==='mender',raven=id==='gravewraith',coin=id==='coinsprite';
  const beat=bird?sin(a*(run?4:6)):raven?sin(a*2):coin?sin(2*a):sin(a);
  const bank=run?b:0,glide=raven?(.5+.5*cos(a))**2:0;
  shift[0]=sit?0:(bird?.085:raven?.039:coin?.056:.066)*b;
  shift[1]=sit?0:(bird?.039*d:coin?.087*sin(2*a):raven?.053*d+.041*beat:.076*sin(a-.5))+.087*hit;
  shift[2]=bird?.069*sin(2*a):coin?.17*hit:raven?.236*hit:.025*d-.081*hit;
  pose('body',bird?.161*bob-.45*hit:coin?.32*bob-.369*hit:raven?.235*bob+.524*hit:.156*bob-.365*hit,.108*d,.16*bank+.065*b);
  pose('head',bird?.218*hit-.11*bob:coin?-.294*bob+.31*hit:raven?-.18*bob-.36*coil:.097*d,.318*b*(idle?1:.34),bird?.19*d:-.094*b);
  pose('tail',.261*sin(a-.875)+.277*hit,.222*d,.07*b);
  pair('wing',s=>bird?[.171,s*.623*beat,s*(.136+.717*beat)]:coin?[.135,s*(.243+.301*beat),s*(.427*beat-.16*hit)]:raven?[0,s*(.08+.156*beat),s*(.468*beat*(1-glide)-.167*glide+.65*coil-.338*hit)]:[.247*b,s*(.47+.594*beat),s*(.186*d-.433*hit)]);
  pair('fan',s=>[0,s*.132*d,s*(raven?.248*cos(2*a)*(1-glide):.217*d)]);
  pair('arm',s=>[-.747*hit,0,-s*.416*hit]);
  return {angles:P,shift,scale,pulse:hit*(bird?.709:coin?.391:1.17)+.079*b}
 }
 const heavy=id==='stonewhelp',cat=id==='cinder',pup=id==='emberpup',wolf=id==='spiritwolf',dragon=id==='sunwing';
 const leap=run?(pup?.104:cat?.072:wolf?.087:0)*(.5+.5*b):0;
 const trot=run?(heavy?.022:pup||cat||wolf?0:.026)*sin(2*a)**2:0;
 const rest=sit?(heavy?.124:dragon?.163:.374):0;
 shift[1]=leap+trot+hit*(cat?.158:pup?.117:wolf?.115:heavy?.012:dragon?0:.067);
 shift[2]=hit*(dragon?.023:heavy?.241:wolf?.22:.185)-.061*wind;
 let bend=idle?.027*b:run?(heavy?.031*sin(2*a):cat?.177*d:dragon?.044*sin(2*a):pup?.141*d:wolf?.126*d:.058*sin(2*a)):0;
 if(dragon)shift[1]=0;
 pose('body',bend-rest+(heavy?.197:dragon?.057:-.149)*hit-.23*coil,heavy?.099*b:cat?.087*b:0,run?(heavy?.12:dragon?.027:.052)*b:0);
 pose('head',-bend*.76+(heavy?.416*hit-.306*coil:dragon?.074-.227*coil:cat?.173*hit:pup?.101*hit:wolf?-.313*hit:.174*hit)+.51*rest+(idle?(wolf?-.531*Math.max(0,b)**3:cat?.131*d:.094*b):0)+(breath?.148:0),
   idle||sit?(heavy?.179:.324)*sin(a+.719):.082*b,(pup||id==='shepherd')&&idle?.314*Math.max(0,d)**3:cat?.218*hit:.037*d);
 pose('jaw',breath?.564+.071*b:hit*(heavy?.097:.59)+.032*(1+d)+(idle&&wolf?.34*Math.max(0,b)**3:0));
 pose('tail',sit?-.38:dragon?.105*b:cat?.217*d:heavy?.039*b:.144*b,
    sit?.982+.127*b:heavy?.281*d-.471*hit:cat?.43*b:dragon?.21*sin(a-1):wolf?.26*d:pup?.41*sin(a*3):.621*sin(a*(idle?4:2)),.121*b);
 pair('ear',s=>[.19*hit+.18*Math.max(0,sin(3*a+s))**9,0,s*(.214*hit-.045*d)]);
 for(const k of ['arm','rear']){
  const front=k==='arm';
  for(const s of [-1,1]){
   const l=k+(s<0?'L':'R');
   const offset=cat||pup||wolf?(front?0:pi*.77)+s*(cat?.445:wolf?.371:.188):(front?0:heavy?pi*.696:pi)+(s<0?pi:0);
   const t=a+offset,reach=heavy?.314:cat?.806:dragon?.448:wolf?.726:pup?.641:.602;
   let hip=run?-reach*sin(t):0,knee=run?(front?1:-1)*Math.max(0,cos(t))*(heavy?.266:.51):0;
   if(fly){hip=front?.61:1.063;knee=front?.571:-.529}
   if(sit){hip=front?.076:-.987;knee=front?-.074:.794}
   if(!heavy&&!dragon){hip+=(front?-.726:.342)*hit;knee+=front?.354*hit:0}
   else if(heavy)hip+=.134*coil;
   pose(l,hip,0,heavy?.044*b:0);pose('paw'+l,knee)
  }
 }
 if(dragon){
  pair('wing',s=>[fly?-.164:0,s*(fly?.04:1.029-.46*hit),s*(fly?.728*b:.216+.086*d+.449*hit)]);
  pair('fan',s=>[0,s*(fly?.079:.286),s*(fly?-.369*d:-.179+.081*b)]);
  if(fly){pose('head',.162-.078*d);pose('tail',-.211+.112*d,.119*b)}
 }
 return {angles:P,shift,scale,pulse:0}
}
