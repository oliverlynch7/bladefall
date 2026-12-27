import * as T from './three.module.js';
import {kit,anatomy,v,step,tau} from './sculpt-rig.js';
import {RoundedBoxGeometry} from './rounded.js';
import {boar,brute} from './sculpt-details.js';
const {group,egg,rod,horn,band,loop,tube,patch,mesh,ring}=kit();
const black='#211828', hide='#51282a', steel='#657593', silver='#c7d8e3',gold='#e1a344',bone='#ffe1a1';
const gem=(p,c,x,y,z,r,rz=0)=>mesh(p,c,new T.OctahedronGeometry(r,0).scale(.79,1.28,.78),x,y,z,rz);
function soft(p,c,x,y,z,a,b,d,r,...rot){return mesh(p,c,new RoundedBoxGeometry(a,b,d,2,r),x,y,z,...rot)}
const signs=[-1,1],suffix=s=>s>0?'R':'L';
function recolor(body,fn){
 const geo=body.geometry,attr=geo.attributes.color,p=geo.attributes.position,cache={};
 for(let i=0;i<p.count;i++){
  const col=fn(p.getX(i),p.getY(i),p.getZ(i)),c=cache[col]??=new T.Color(col);
  const a=attr.getX(i)*1.57;attr.setXYZ(i,c.r*a,c.g*a,c.b*a)
 }
}
function eye(p,s,x,y,z,r,c,angle=.23,turn=.36){
 const q=group(p,x*s,y,z,angle*s,0,s*turn);
 egg(q,black,0,0,0,r*1.28,r*.88,r*.66);
 egg(q,'+'+c,0,0,r*.28,r,r*.566,r*.56);
 egg(q,black,-.13*r*s,0,r*.821,.169*r,.467*r,.105*r);
 egg(q,'+#fffedc',-.247*r*s,.234*r,.897*r,.107*r,.107*r,.058*r)
}
function point(p,c,a,b,end,r){horn(p,c,[[...a,r],[...b,.605*r],[...end,.0001]],.87,.035,9,8)}
function feather(p,c,x,y,z,dx,dy,dz,r){
 point(p,c,[x,y,z],[x+dx*.58,y+dy*.67,z+dz*.35],[x+dx,y+dy,z+dz],r)
}
function mantle(p,c,t,x,y,z,a,h,split=0){
 function panel(u,k){
  const angle=(u-.5)*2.66,r=1+.29*k+.067*Math.sin(u*43)*k;
  return [x+Math.sin(angle)*a*r,y-k*(h-.29*Math.abs(2*u-1)-split*(.5+.5*Math.cos(8*Math.PI*u))),z-.37*k-.37*r*Math.cos(angle)+.043*Math.cos(16*u)]
 }
 patch(p,c,panel,32,10);
 tube(p,t,Array.from({length:32},(_,i)=>panel(i/31,.957)),.021)
}
// body, armor, trim, light, weapon, headdress, shoulder, width, height multiplier
const order={
 grunt:'soldier 373344 5b5363 a47544 ff8437 spear kettle guard 1 1.24',
 bones:'skull d2bd95 584747 b59968 67edff cutlass skull ribs .92 1.19',
 caster:'veil 8a5f92 42204c d09855 fc73ff wand hood robes .94 1.32',
 goblin:'imp 77a64b 843d2b e8ac3c fff269 knife ears sack 1.04 1.13',
 sentinel:'titan 3f3c50 51516c b3955c ff5421 halberd tower guard 1.1 1.41',
 revenant:'skull b5ab99 2e4456 709ea7 72ffcf saber veil rags .92 1.48',
 frostlobber:'imp 77adbb 335487 bbebfc 69faff shard fur pack 1.12 1.23',
 blinkstalker:'veil 473957 352339 b05da9 ff45ce claws cowl knives .88 1.5',
 sunpriest:'veil f0d39b e3d0ac e2a133 fff081 sun mitre robes .96 1.59',
 marblestatue:'titan cccbc3 b9bcbc bfa775 ffd663 mace laurel stone 1.21 1.46',
 siegeknight:'titan 363349 474659 bf7844 ff6c31 hammer horns shield 1.14 1.56',
 royalarcanist:'veil 967d83 363670 c6994c 6be0ff star turban robes .97 1.56',
 prison_guard:'soldier 393940 43495b ae7649 ff6332 cudgel cage shield 1.08 1.39',
 prison_pike:'soldier 513d40 49363b b76d41 ff9e36 pike spike mail .94 1.46',
 chain:'titan 284054 295560 8cbaae 74ffdf hook diver chains 1.1 1.39',
 archer:'veil 635252 713128 d8a345 ffa134 bow falcon quiver .94 1.27',
 warden:'titan 453d49 36475e c39857 73eafa greatblade broken cloak 1.04 1.39',
 'officer-shield':'titan 577388 2a4969 a3daeb 78f9ff flail bear shield 1.1 1.33',
 'officer-spear':'soldier 315579 395381 c6f1ff 6ee6ff lance wing mail .91 1.35',
 sorcerer:'veil 96aeca 365c97 a0efff 42f4ff ice glacier fur .93 1.36',
 colossus:'titan 502d31 412e32 cd6332 ff7716 forge chimney furnace 1.34 1.27',
 marblecolossus:'titan e9dfcd b7bfc6 ecb54c fff471 fist temple stone 1.13 1.25',
 king:'titan 4b335d 291d42 b19056 bf60ff greatblade crown cloak 1.04 1.54',
 tyrant:'titan 503174 291640 ce854c f547fb ruin shards wings 1.21 1.66',
 voss:'titan 477d75 183249 d2a14f 45ffd8 anchor admiral coat 1.06 1.43',
 engineer:'soldier a46448 803921 e7aa50 ffad22 wrench visor pack 1.18 1.39',

 sable:'soldier 9b6458 472138 e9ac51 ff874a saber pirate coat .88 1.38',
 prison_bell:'titan 60493d 584038 d7994e ffad33 bell belfry chains 1.17 1.41',
 prison_unbound:'veil 79618e 362349 b88bba f542fe orb irons wings 1.09 1.54'
};
const beasts={
 pet_emberpup:'wolf e27e3f 9f3a25 ffa838 1 .88',
 pet_cinder:'wolf 703329 351e28 ffc279 1 1.03',
 pet_shepherd:'wolf bf8a54 432831 ffc059 1 .94',
 pet_spiritwolf:'wolf 6c96ca 3b517f c7f7ff 1 .91',
 pet_stonewhelp:'lion 89879c 524765 9cfcff 1 .89',
 choir:'jaw 739753 375737 a2ffd1 1.37 .798',
 dustjackal:'wolf be7140 643221 fed473 1.13 .79',prison_hound:'wolf 4e4657 733833 ff6846 1.22 .95',
 charger:'lion 81443a 3b2230 ffa934 1.42 1.06',cragspitter:'lion bfa467 995038 efb13c 1.21 .81',
 sporeback:'tortoise 738749 843d44 c2ff5c 1.47 .79',frostshell:'tortoise 5c9398 4983ae 99faff 1.37 .85',
 magmaskit:'beetle 672936 2e2234 ff6432 1.46 .61',prison_maw:'jaw 5b3c3e 453740 ff652a 1.47 1.02'
};
const spirits={
 pet_wisp:'b5eaff 4589b8 ebffff 1',pet_mender:'89d481 247166 f8f6a5 1',
 pet_coinsprite:'f9bb51 b66328 fff0ad 1',pet_gravewraith:'9164c0 322748 e2bcff 1',
 flyer:'725b9c 38305e ffd778 1.41',shadeling:'674d89 28193f e979ff 1.27',sparkling:'a997ea 5539a2 fff979 1.16',
 galewisp:'8bdfdc 48809c ffffce 1.51',voidtether:'9455a4 381e50 ea89ff 1.32',
 slime:'71ac53 326446 dbff61 1.25',slimelet:'9cc754 6a9025 fbff99 1.04',
 toxling:'9eb647 49744a e4ff57 1.34',frostling:'76c6e7 3c6cac a2fbff 1.34',emberling:'e2612d 8b2e33 ffe057 1.44',
 embertotem:'914334 39222a ffb935 1.41',bosscrystal:'8a58ce 392047 f6a7ff 1.28',prison_vessel:'8d4236 372834 ff9934 1.25',
 mimic:'6c3324 55232b eeca57 1.47'
};
export const roster=['brute','thornboar',...Object.keys(order),...Object.keys(beasts),...Object.keys(spirits)];
function blade(p,c,d,w,h,bend){
 // A forged cutting bevel, fuller, spine and point.
 for(const sign of signs){
  const f=(u,t)=>{
   const a=(u*2-1),tip=step(.71,1,t),b=bend*t*t;
   return [a*w*(1-.945*tip)*(1+.16*Math.sin(t*5))+b,t*h,.047*sign*(1-Math.abs(a))*(1-tip)]
  };
  patch(p,sign>0?c:silver,f,6,12);
  tube(p,silver,Array.from({length:11},(_,i)=>f(sign>0?.063:.938,i/10)),.009)
 }
 tube(p,d,Array.from({length:9},(_,i)=>[bend*(i*.09)**2,h*i*.09,.051]),.013)
}
function weapon(o,id,tool,c,d,l){
 const p=group(o.weapon,.906,1.127,.255,-.191,.37);
 if(tool==='shard'){gem(p,'+'+l,0,.167,.135,.287);return}
 if(tool==='fist'||tool==='claws'){
  for(let s of signs)for(let i=-1;i<=1;i++){
   const q=s===1?o.forearmR:o.forearmL;
   if(tool==='fist'&&i===0)soft(q,c,s*.908,1.09,.291,.434,.436,.481,.125);
   else if(tool!=='fist')feather(q,silver,s*(.91+.094*i),1.19,.369,s*i*.041,-.429,.37,.047)
  }
  return
 }
 if(tool==='bow'){
  // The string centre travels with the draw wrist, its tips stay on the bow.
  p.rotation.set(0,0,0);
  for(const s of signs){
   const path=[[0,0,0,.041],[-.024,s*.273,.11,.058],[0,s*.62,.096,.043],[0,s*.924,-.153,.032],[0,s*1.027,-.106,.005]];
   horn(p,d,path);horn(p,c,path.map(([x,y,z,r])=>[x,y,z+.032,r*.73]));
   const cord=rod(p,bone,[0,s*.926,-.149],[0,0,-.146],.012);cord.name='bowstring';
   feather(p,gold,0,s*.248,.132,.017,s*.23,.131,.039)
  }
  rod(p,hide,[0,-.131,0],[0,.131,0],.046);
  return
 }
 const sword=['knife','cutlass','saber','greatblade','ruin'].includes(tool);
 const staff=['sun','star','wand','ice','orb','chime'].includes(tool);
 const pole=['lance','spear','halberd','pike','anchor'].includes(tool);
 const a=sword?.257:staff?1.643:pole?1.42:1.122;
 const b=sword?.291:staff||pole?.973:.584;
 rod(p,hide,[0,-b,0],[0,a,0],.053,.044);rod(p,d,[0,-b-.049,0],[0,-b+.037,0],.071);
 for(const y of [-.156,.156,a-.12,a-.028])rod(p,d,[0,y,0],[0,y+.047,0],.066);
 const tip=group(p,0,a,0);
 if(sword){
  p.rotation.x=tool==='knife'?.968:.593;p.rotation.z=tool==='ruin'?-.56:-.375;
  const big=tool==='ruin'||tool==='greatblade';
  blade(tip,big?steel:silver,l,big?.149:.088,big?1.703:tool==='knife'?.641:1.099,big?0:.201);
  for(const s of signs)feather(tip,d,0,0,0,s*(big?.357:.236),.113,.034,.067);
  gem(tip,l,0,.076,.075,.082);
  if(tool==='ruin')for(let i=0;i<5;i++)feather(tip,black,.114,.209+.237*i,0,.137,.184,0,.061)
 }else if(staff){
  p.rotation.x=.127;
  for(const s of signs)horn(tip,d,[[0,-.07,0,.067],[s*.196,.163,0,.041],[s*.22,.37,0,.029],[s*.142,.52,0,0]]);
  if(tool==='sun'||tool==='star')for(let k=0;k<10;k++)feather(tip,d,.211*Math.sin(k*.628),.243+.211*Math.cos(k*.628),0,.129*Math.sin(k*.628),.131*Math.cos(k*.628),0,.053);
  if(tool==='chime')bell(tip,0,.264,0,.218,d);
  else if(tool==='orb')egg(tip,'+'+l,0,.243,0,.164,.164,.164);
  else gem(tip,'+'+l,0,.245,0,tool==='ice'?.214:.139)
 }else if(pole){
  p.rotation.x=.547;
  blade(tip,silver,l,.078,tool==='lance'?.831:.55,0);
  if(tool==='pike'||tool==='halberd')feather(tip,d,0,.022,0,.272,.336,.046,.133);
  if(tool==='anchor'||tool==='halberd')for(const s of signs)horn(tip,steel,[[0,0,0,.088],[s*.251,.028,0,.108],[s*.41,.144,0,.095],[s*.411,.328,0,0]]);
  if(tool==='lance')for(let j=0;j<3;j++)feather(tip,l,0,0,0,(j-1)*.174,.452,0,.055)
 }else if(tool==='hook'||tool==='wrench'){
  for(const s of tool==='hook'?[1]:signs)horn(tip,silver,[[0,-.073,0,.089],[s*.124,.033,0,.094],[s*.17,.211,0,.066],[-s*.018,.32,0,tool==='hook'?0:.065]])
 }else if(tool==='bell')bell(tip,0,.007,0,.36,d);
 else if(tool==='mace'||tool==='cudgel'||tool==='flail'){
  egg(tip,steel,0,.06,0,.179,.272,.179);
  for(let k=0;k<9;k++)feather(tip,d,.137*Math.sin(.698*k),.06,.137*Math.cos(.698*k),.137*Math.sin(k*.698),.052,.137*Math.cos(k*.698),.067)
 }else{
  p.rotation.z=-.45;
  const f=tool==='forge'?1.34:1;
  soft(tip,steel,0,0,0,.723*f,.371*f,.416*f,.055);
  for(let s of signs)soft(tip,d,s*.29*f,0,0,.096*f,.419*f,.461*f,.035);
  gem(tip,l,0,0,.224*f,.132*f)
 }
}
function bell(p,x,y,z,r,c){
 const q=group(p,x,y,z);
 patch(q,c,(u,t)=>[r*Math.sin(tau*u)*(.565+.49*t*t),r*(.75-1.54*t),r*Math.cos(tau*u)*(.565+.49*t*t)],22,7,true);
 egg(q,c,0,r*.64,0,r*.574,r*.459,r*.574);loop(q,gold,0,-r*.72,0,r,r,r*.086);
 egg(q,black,0,-r*.814,0,r*.236,r*.262,r*.236)
}


function mask(p,c,d,l,x,y,z,k){
 const q=group(p,x,y,z);q.scale.setScalar(k);
 egg(q,c,0,0,0,.231,.339,.14);
 for(let s of signs){eye(q,s,.088,.046,.117,.054,l,.24,.16);feather(q,d,s*.155,.115,.021,s*.107,.19,-.071,.05)}
 egg(q,black,0,-.116,.124,.043,.089,.019)
}
async function knight(id,data){
 const [kind,skin,coat,trim,lit,tool,hat,kit,width,mult]=order[id].split(' '),c='#'+coat,d='#'+trim,l='#'+lit;
 const giant=kind==='titan',slim=kind==='veil',bare=hat==='ears'||hat==='skull';
 const size=giant?1.19:slim?.817:kind==='skull'?.74:1;
 const spec=[['root',null,[0,0,0]],['body','root',[0,1.262,0]],['head','body',[0,2.39,.051]],['cloak','body',[0,2.202,-.23]]];
 for(const s of signs){
  const S=suffix(s);
  spec.push(['arm'+S,'body',[s*.66,2.117,0]],['forearm'+S,'arm'+S,[s*.832,1.661,0]],['leg'+S,'root',[s*.225,1.198,0]],['shin'+S,'leg'+S,[s*.303,.672,.068]])
 }
 spec.push(['weapon','forearmR',[.906,1.127,.255]]);
 if(id==='archer')spec.push(['nock','weapon',[.906,1.127,.109]],['arrow','nock',[.906,1.127,.109]]);
 if(id==='sable')spec.push(['pistol','forearmL',[-.906,1.127,.255]]);
 const {root,body,offset:o}=await anatomy(data[kind],spec,(x,y,z)=>{
  const a=Math.abs(x),s=suffix(x);
  const head=step(2.312,2.529,y),leg=step(1.342,1.027,y)*step(.638,.539,a),shin=leg*step(.786,.593,y);
  const arm=step(.556-.041*step(1.8,2.24,y),.644+.142*step(1.8,2.23,y),a)*step(.791,.965,y)*step(2.446,2.265,y);
  const hand=step(1.795,1.548,y)*arm;
  return {head,['forearm'+s]:hand,['arm'+s]:arm-hand,['shin'+s]:shin,['leg'+s]:leg-shin,body:Math.max(0,1-head-leg-arm)*step(1.08,1.405,y)}
 });
 recolor(body,(x,y,z)=>y>2.391?('#'+skin):Math.abs(x)>.677&&y<1.35?bare?'#'+skin:hide:y<1.215?hat==='skull'?bone:'#332935':hat==='skull'?bone:c);
 const hd=o.head,q=o.body;
 const masked=['cage','kettle','horns','broken','belfry','tower','chimney','spike','irons','diver','shards','temple','bear','wing','crown','veil'].includes(hat);
 if(!bare){
  egg(hd,c,0,2.907,-.012,.424,.487,.396);
  if(masked)egg(hd,'#241c30',0,2.781,.265,.371,.297,.269);
  if(['hood','cowl','falcon','veil','masks'].includes(hat)){
   const hood=(u,t)=>{
    const a=(u-.5)*tau*.82,r=.428+.144*t;
    return [r*Math.sin(a),3.24-t*.934+.119*Math.cos(a),-.083-r*Math.cos(a)+.15*t]
   };
   patch(hd,c,hood,32,9);for(const s of [0,1])tube(hd,d,Array.from({length:10},(_,i)=>hood(s,i/9)),.023);
   if(hat!=='masks')egg(hd,black,0,2.569,.29,.346,.158,.23);
   feather(hd,c,0,3.132,-.072,0,.293,-.655,.282)
  }
  band(hd,c,0,3.013,.031,.438,.427,.187,.067);
  loop(hd,d,0,2.938,.037,.44,.436,.021,.067)
 }
 for(let s of signs){
  if(hat!=='masks'&&hat!=='skull')eye(hd,s,.153,2.791,masked?.478:.368,masked?.106:.084,l,.205,masked?.334:.27);
  if(masked){
   // Recess the glowing sockets beneath a swept brow and a curved cheek guard.
   const side=(u,k)=>[s*(.103+.293*u+.043*Math.sin(k*Math.PI)),2.77-.287*k+.126*u,.527-.279*u*u-.094*k];
   patch(hd,c,side,15,7);
   tube(hd,d,Array.from({length:15},(_,i)=>side(i/14,.101)),.016);
   feather(hd,c,s*.312,2.839,.317,-s*.191,-.371,.09,.121);
   horn(hd,d,[[0,2.85,.526,.049],[s*.163,2.942,.483,.05],[s*.391,3.029,.269,.011]],.648)
  }
  if(['cage','tower','kettle','spike','irons','belfry','visor'].includes(hat))for(let k=0;k<2;k++)rod(hd,d,[s*(.047+.106*k),2.758,.534],[s*(.046+.061*k),2.495,.441],.017);
  if(['horns','bear','broken','irons','shards','crown','chimney','glacier'].includes(hat)){
   const len=hat==='broken'&&s<0?.178:hat==='shards'?.94:.624;
   horn(hd,hat==='bear'?bone:d,[[s*.246,3.076,.034,.149],[s*.478,3.149,.027,.119],[s*(.47+.262*len),3.098+len*.62,-.053,.074],[s*(.389+.196*len),3.107+len,-.181,.001]],.787,.109)
  }
  if(['wing','falcon','laurel','pirate','admiral','fur','temple'].includes(hat))for(let i=0;i<4;i++){
   if(['pirate','admiral'].includes(hat)&&s<0)continue;
   feather(hd,i%2?d:hat==='falcon'?'#923330':silver,s*.331,2.862+i*.06,.066,s*(.223-.026*i),.087+.104*i,-.286,.077)
  }
  if(hat==='ears')feather(hd,bone,s*.129,2.504,.367,s*.055,.195,.063,.045);
  if(['fur','mitre','glacier','turban','admiral','visor'].includes(hat))for(let j=0;j<3;j++)feather(hd,hat==='visor'?hide:silver,s*(.058+.077*j),2.504,.306,0,-.411+.11*j,-.011,.091);
 }
 if(hat==='diver'||hat==='visor'){
  if(hat==='diver')ring(hd,d,0,2.787,.488,.244,.035);
  else for(let s of signs)ring(hd,d,s*.151,2.797,.425,.119,.029)
 }
 if(hat==='kettle')egg(hd,c,0,2.982,.015,.506,.074,.509);
 if(['temple','tower','chimney','belfry'].includes(hat)){
  band(hd,c,0,3.243,0,.37,.372,.373,0,.173);
  loop(hd,d,0,3.434,0,.336,.332,.043);
  if(hat==='belfry')bell(hd,0,3.527,0,.227,gold)
 }
 if(hat==='masks'){for(let i=-1;i<=1;i++)mask(hd,bone,d,l,i*.43,2.826+.13*Math.abs(i),.558-.212*Math.abs(i),i===0?1.177:.89)}
 if(['shards','crown','glacier','mitre','laurel','turban','temple'].includes(hat)){
  for(let k=0;k<9;k++){
   const a=k*tau/9,x=Math.sin(a),z=Math.cos(a),r=hat==='shards'?.814:hat==='laurel'?.245:.485;
   point(hd,hat==='glacier'?silver:d,[x*.372,3.017,.043+z*.394],[x*.417,3.211,.042+z*.391],[x*.508,3.093+r*(k%2?.636:1),z*.52],.102)
  }
  gem(hd,l,0,3.114,.463,.098)
 }
 if(hat==='pirate'||hat==='admiral'){
  egg(hd,c,0,3.186,0,.502,.32,.476);
  patch(hd,c,(u,t)=>{const a=u*tau,w=.391+t*.287;return [w*Math.sin(a),3.022+t*(.231+.134*Math.cos(3*a)),w*Math.cos(a)]},36,7,true);
  tube(hd,d,Array.from({length:36},(_,i)=>[.678*Math.sin(i*tau/36),3.253+.134*Math.cos(i*tau/12),.678*Math.cos(i*tau/36)]),.031,true);
  gem(hd,d,0,3.225,.651,.132);
  if(hat==='pirate')egg(hd,black,-.153,2.801,.443,.146,.109,.052)
 }
 if(hat==='spike')feather(hd,d,0,3.289,.017,0,.371,0,.123);
 if(hat==='broken'||hat==='falcon'||hat==='spike')for(let i=0;i<7;i++)feather(hd,hat==='broken'?'#386478':'#8e232d',0,3.296-i*i*.004,.224-i*.103,0,.306-i*.026,-.203,.097);
 const cape=['cloak','coat','robes','rags','fur','quiver','wings'].includes(kit);
 if(cape)mantle(o.cloak,kit==='cloak'&&id==='warden'?'#713236':c,d,0,2.344,-.162,.617,kit==='quiver'?1.249:2.109,kit==='rags'?.306:.074);
 if(['robes','rags','coat','cloak','wings','quiver'].includes(kit)){
  const hem=kit==='quiver'?.764:kit==='coat'?.421:.224;
  patch(q,c,(u,t)=>{
   const a=(u-.5)*5.75+Math.PI,r=.419*size+.258*t+.048*Math.cos(17*u)*t;
   return [r*Math.sin(a),1.568-t*(1.564-hem-.1*Math.cos(31*u)),r*.772*Math.cos(a)]
  },39,9);
  for(const s of signs)horn(q,d,[[s*.382,2.226,.232,.041],[s*.21,1.959,.391,.029],[s*.052,1.614,.391,.017]]);
 }
 if(kit!=='ribs'){
  band(q,hide,0,1.381,0,.461*size+.038,.378,.193,.015);
  for(let k of signs)loop(q,d,0,1.378+k*.078,0,.468*size+.037,.384,.016,.018);
  gem(q,d,0,1.353,.379,.107);
  if(!slim||kit==='robes'){
   // A dished breastplate with a high sternum and rolled lower edge.
   const shell=(u,k)=>{
    const a=u*tau,t=Math.cos(a),m=Math.sin(a),front=Math.max(0,t);
    const width=.498+.158*k+.057*Math.sin(k*Math.PI);
    const depth=.367+.04*k+.056*Math.sin(k*Math.PI)+.042*front**7;
    return [size*width*m,1.602+.702*k+.084*m*m-.146*front**4*(1-k),depth*t]
   };
   patch(q,c,shell,44,13,true);
   for(const k of [.023,.963])tube(q,d,Array.from({length:42},(_,i)=>shell(i/42,k)),.025,true);
   if(giant||kit==='guard'||kit==='mail'){
    for(let s of signs){
     const path=[[.024*s,1.584,.469],[.344*s*size,1.754,.361],[.549*s*size,1.914,.277],[.654*s*size,2.181,.176]];
     tube(q,d,path,.021);
     for(const pt of path.slice(1))egg(q,d,...pt,.042,.046,.051)
    }
   }
  }
  if(['robes','cloak','wings','quiver'].includes(kit)){gem(q,d,0,2.012,.451,.172);gem(q,'+'+l,0,2.02,.527,.093)}
 }
 for(const s of signs){
  const S=suffix(s),a=o['arm'+S],f=o['forearm'+S],foot=o['shin'+S];
  if(kit!=='ribs'&&kit!=='knives'){
   if(!slim){
    const t=group(o['leg'+S],s*.276,1.14,.012,-s*.17);
    const scale=giant?1.17:1;
    const lames=(u,k)=>{
     const a=(u-.5)*3.188;
     return [scale*(s*.083+.219*Math.sin(a)),.212-.548*k+.068*(1-Math.cos(a)),scale*(.256+.037*Math.sin(k*Math.PI))*Math.cos(a)+.071]
    };
    patch(t,c,lames,18,6);
    tube(t,d,Array.from({length:19},(_,i)=>lames(i/18,.906)),.017)
   }
   const r=giant?.372:slim?.239:.286;
   egg(a,c,.677*s,2.136,0,r,.207+r*.201,r*1.06);
   loop(a,d,.677*s,2.08,0,r,r*1.068,.033,.019);
   if(['shield','guard','mail','chains','stone','cloak','furnace'].includes(kit)){
    for(let i=0;i<3;i++)feather(a,i===1?d:c,s*(.703+.091*i),2.25-.039*i,.015,s*.128,.247-.036*i,-.041,.077)
   }
   if(kit==='fur'||hat==='bear')for(let i=0;i<6;i++)feather(a,silver,s*(.582+.055*i),2.248,.11,s*.063,-.342,.23,.102)
  }
  const cuff=group(f,s*.884,1.47,.096,.123*s,-.416);
  band(cuff,kit==='chains'?steel:hide,0,0,0,.176*size+.022,.187*size+.021,.288,0,-.153);
  for(const k of signs)loop(cuff,d,0,k*.132,0,.178*size+.022+.014*k,.188*size+.023+.015*k,.024);
  if(kit!=='ribs'){
   band(foot,c,s*.338,.442,.026,.172*size+.019,.188*size+.015,.388,0,-.161);
   loop(foot,d,s*.338,.607,.026,.187*size+.021,.207*size+.01,.026);
   egg(foot,c,s*.319,.678,.229,.159*size,.179,.092)
  }
  if(kit==='wings')for(let k=0;k<6;k++){
   const r=1.183-.109*k;
   feather(o.cloak,k%2?c:d,s*.354,2.193-k*.095,-.157,s*r,1.184-.47*k,-.416,.169)
  }
  if(kit==='chains')for(let k=0;k<6;k++)ring(f,steel,s*.97,1.364-k*.127,.142,.087,.023,0,0,k%2*1.52);
  if(kit==='furnace'){
   rod(q,black,[s*.456,1.924,-.21],[s*.584,3.05,-.337],.165,.18);
   for(let j=0;j<4;j++)loop(q,d,s*.571,2.731+.09*j,-.313,.18,.18,.033);
   for(let j=0;j<4;j++)rod(q,'+'+l,[s*.083,1.838+.089*j,.451],[s*.401,1.838+.089*j,.403],.026)
  }
 }
 if(kit==='shield'||id==='grunt'||id==='engineer'){
  const s=group(o.forearmL,-.938,1.329,.463,-.093,.032,-.128);s.scale.setScalar(id==='grunt'?.612:1);
  const shape=(u,t)=>{const x=2*u-1;return [x*.471*(1-.742*t*t*t),.571-1.34*t+.077*Math.cos(x*2),.167*(1-x*x)]};
  patch(s,c,shape,12,12);
  for(let k of [0,1])for(let axis of [0,1])tube(s,d,Array.from({length:14},(_,i)=>axis?shape(k,i/13):shape(i/13,k)),.034);
  gem(s,d,0,0,.167,.238);gem(s,l,0,0,.296,.115);
  if(id==='engineer'){ring(s,steel,0,0,.183,.282,.057);for(let k=0;k<8;k++){const a=tau*k/8;soft(s,gold,.33*Math.cos(a),.33*Math.sin(a),.17,.146,.068,.081,.017,a)}}
 }
 if(kit==='sack'||kit==='pack'||kit==='quiver'){
  egg(q,hide,0,1.901,-.392,.527,.599,.403);
  if(kit==='quiver')for(let i=0;i<5;i++){
   const x=.279+.073*i;
   rod(q,bone,[x*.539,1.882,-.513],[x,2.713,-.735],.016);feather(q,l,x,2.527,-.68,.071,.209,-.089,.042)
  }
  if(id==='frostlobber')for(let i=-2;i<3;i++)gem(q,l,i*.183,2.371,-.399,.227,i*-.249);
  if(kit==='sack')for(let k=0;k<7;k++)egg(q,gold,.256*Math.sin(k),2.41,.211*Math.cos(k)-.371,.096,.051,.096)
 }
 weapon(o,id,tool,c,d,l);
 signatures(o,id,c,d,l,kit);
 if(id==='archer'){
  const arrow=group(o.arrow,.906,1.127,.109);
  rod(arrow,hide,[0,0,-.035],[0,0,1.147],.017);
  feather(arrow,l,0,0,1.115,0,0,.159,.064)
 }
 return {root,scale:[+width,1,giant?1.07:1],mult:+mult,tool,shape:'knight'}
}


async function animal(id,data){
 const [kind,skin,coat,light,mult,width]=beasts[id].split(' '),d='#'+coat,l='#'+light;
 const spec=[['root',null,[0,0,0]],['body','root',[0,.813,.145]],['head','body',[0,1.211,.717]],['jaw','head',[0,1.093,1.241]],['tail','body',[0,1.16,-1.212]],['sac','body',id==='choir'?[0,.92,1.07]:[0,1.292,-.333]]];
 for(const s of signs)for(const key of ['arm','rear']){
  const a=key+suffix(s),z=key==='arm'?.53:-.841;
  spec.push([a,'root',[s*.409,.894,z]],['paw'+a,a,[s*.421,.48,z]])
 }
 const {root,offset:o,body}=await anatomy(data[kind],spec,(x,y,z)=>{
  const key=(z>-.182?'arm':'rear')+suffix(x),h=step(.727,1.159,z)*step(.499,.888,y);
  const a=step(.91,.44,y)*step(.177,.373,Math.abs(x))*step(.904,.78,z),f=a*step(.561,.328,y);
  const jaw=h*step(1.119,1.032,y)*step(1.12,1.457,z);
  return {jaw,head:h-jaw,['paw'+key]:f,[key]:a-f,body:Math.max(0,1-a-h)*step(.295,.99,y)}
 });
 const pet=id.startsWith('pet_');
 const hd=o.head,dog=kind==='wolf',frog=id==='choir',maw=kind==='jaw',w=dog?.192:maw?.432:.283;
 recolor(body,(x,y,z)=>y<.243||y>1.36&&z<.329?d:z>1.124&&y<1.118?bone:'#'+skin);
 if(pet){
  const pup=id==='pet_emberpup',stone=id==='pet_stonewhelp',spirit=id==='pet_spiritwolf';
  recolor(body,(x,y,z)=>y<.263||z>1.15&&y<1.3||Math.abs(x)<.215&&z>.68&&y<1.295?spirit?'#d8f6ff':'#ffe4c7':y>1.24&&z<.54?d:'#'+skin);
  band(o.body,spirit?silver:id==='pet_shepherd'?'#2b6963':d,0,1.185,.711,.554,.512,.182,.274);
  gem(o.body,'+'+l,0,.783,.966,.111);
  for(const s of signs){
   egg(hd,black,s*.218,1.433,1.364,.081,.098,.057);
   egg(hd,bone,s*.203,1.476,1.412,.022,.026,.014);
   egg(hd,stone?silver:bone,s*.225,1.564,1.296,.073,.036,.056);
   feather(hd,d,s*.214,1.609,.979,s*.181,pup?.31:.486,-.134,.14);
   feather(hd,stone?l:'#eea280',s*.224,1.649,1.08,s*.15,pup?.184:.306,-.104,.069);
   for(let j=0;j<4;j++)feather(o.body,j%2?d:'#'+skin,s*.332,1.41-j*.124,.714,s*.211,-.278,-.234,.119);
   if(stone)for(let j=0;j<4;j++)soft(o.body,j%2?silver:d,s*.36,1.389,-.872+j*.399,.529,.322,.427,.123,.43*s,.12*j);
   if(spirit)for(let j=0;j<4;j++)feather(o.body,j%2?l:silver,s*.364,1.231-j*.078,.663,s*.313,.296-j*.142,-.67,.135);
  }
  if(!spirit&&!stone)egg(o.jaw,'#dc716b',0,1.059,1.721,.072,.099,.07);
  egg(hd,black,0,1.225,1.846,w*.924,.114,.092);
  horn(o.tail,d,[[0,1.134,-1.083,.131],[.13,1.193,-1.439,.169],[.364,1.469,-1.711,.194],[.391,1.86,-1.678,.039]]);
  if(id==='pet_cinder'||pup)for(let j=-1;j<=1;j++)feather(o.tail,j?'#ff9144':l,.391+j*.084,1.663,-1.73,j*.064,.413-.078*Math.abs(j),.155,.098);
  return {root,scale:[pup?1.14:1,+width,pup?.87:stone?.93:1],mult:1,shape:'animal',tool:id}
 }
 for(const s of signs){
  if(!frog)eye(hd,s,maw?.324:.238,1.444,1.329,.096,l,.237,.557);
  for(let j=0;j<4;j++)feather(hd,bone,s*w*.91,1.171,1.412+j*.111,0,-(j===3?.172:.097),.043,.038);
  for(let j=0;j<3;j++)feather(o.jaw,silver,s*w*.873,1.04,1.434+j*.119,0,.119,.051,.03);
  for(let i=0;i<3;i++)feather(hd,d,s*.263,1.447-.089*i,1.151,s*.239,-.16,-.32,.099);
  if(dog){
   for(let i=0;i<6;i++)feather(o.body,d,s*.33,1.457-i*.115,.794,s*.176,-.277,-.391,.163);
   if(id==='prison_hound'){
    band(o.body,steel,0,1.216,.715,.54,.486,.216,.234);
    for(let k=0;k<5;k++)ring(o.body,silver,s*.45,1.139-.082*k,.873-k*.044,.077,.022,0,0,k%2*1.52)
   }
  }
  if(id==='charger')horn(hd,bone,[[s*.284,1.584,1.069,.134],[s*.472,1.633,1.152,.122],[s*.63,1.662,1.393,.079],[s*.661,1.817,1.673,.001]],1,.067);
  if(id==='prison_maw'){
   for(let j=0;j<3;j++)feather(hd,steel,s*.358,1.563-j*.194,1.12,s*.339,.313-j*.188,-.303,.134);
   for(let j=0;j<3;j++)rod(hd,steel,[s*.448,1.292,1.431+j*.127],[s*.44,1.022,1.414+j*.127],.029)
  }
  if(id==='magmaskit')for(let k=0;k<3;k++){
   const z=.399-k*.467,p=k===0?o['arm'+suffix(s)]:o['rear'+suffix(s)];
   horn(p,d,[[s*.397,1.114,z,.11],[s*1.044,1.368,z-.208,.129],[s*1.323,.744,z+.179,.086],[s*1.427,.043,z+.417,.009]]);
   gem(p,'+'+l,s*1.036,1.334,z-.159,.115)
  }
  if(frog){
   egg(hd,d,s*.395,1.57,1.203,.209,.223,.207);eye(hd,s,.388,1.612,1.374,.161,l,.157,.167);
   for(let j=0;j<5;j++)bell(o.body,s*(.41+.058*j),1.697-.051*j,-.72+.281*j,.134,gold)
  }
 }
 if(id==='frostshell'){
  for(let i=-2;i<=2;i++)for(let s of signs)gem(o.body,i%2?d:'#ace7ff',s*.38,1.536-.054*Math.abs(i),i*.345-.2,.358,s*-.575);
  for(let s of signs)feather(hd,silver,s*.32,1.45,1.296,s*.214,.452,-.189,.113)
 }
 if(id==='cragspitter'){
  for(let i=-2;i<=2;i++)for(let s of signs)soft(o.body,i%2?'#965339':'#c68a4c',s*.411,1.36,.37*i-.104,.511,.351,.463,.123,.49*s,.153*i);
  egg(hd,black,0,1.213,1.823,.178,.147,.089);ring(hd,d,0,1.218,1.862,.171,.053)
 }
 if(id==='charger')for(let i=0;i<10;i++)for(let s of signs)feather(hd,i%2?hide:d,s*.297,1.666-.083*i,1.08,s*.253,-.163,-.453,.139);
 if(dog||id==='charger')egg(hd,black,0,1.219,1.851,w*.884,.111,.102);
 if(frog){
  egg(o.sac,l,0,.881,1.061,.389,.346,.441);
  for(let k=-1;k<=1;k++)loop(o.sac,gold,0,.838+k*.123,1.187,.398,.372,.021)
 }else if(id==='sporeback'){
  for(let i=0;i<7;i++){
   const x=.375*Math.sin(2.399*i),z=-.219+.678*Math.cos(2.399*i),r=i===0?.366:.237;
   rod(o.sac,bone,[x,1.397,z],[x,1.798+r,z],.102,.078);
   egg(o.sac,d,x,1.738+r,z,r,r*.593,r);
   for(let j=0;j<4;j++)egg(o.sac,l,x+.59*r*Math.cos(1.54*j),1.739+1.478*r,z+.59*r*Math.sin(1.54*j),.051,.027,.048)
  }
 }else if(!dog&&!['cragspitter','frostshell'].includes(id)){
  for(let i=0;i<5;i++){
   const z=.651-i*.412,y=1.468-.19*(z+.141)**2;
   egg(o.body,d,0,y,z,.6,.247,.281);
   for(const s of signs)feather(o.body,id==='frostshell'?silver:id==='cragspitter'?d:l,s*.29,y+.057,z,s*.239,.367+.047*(i%2),-.219,.129)
  }
 }
 if(!frog)horn(o.tail,d,[[0,1.211,-1.133,.151],[.147,1.201,-1.537,.151],[.34,dog?1.043:.946,-1.841,.129],[.433,dog?1.278:.879,-2.239,0]]);
 return {root,scale:[frog?1.43:1,+width,frog?.815:1],mult:+mult,shape:'animal',tool:id}
}
async function small(id,data){
 const [base,sec,lit,mult]=spirits[id].split(' '),c='#'+base,d='#'+sec,l='#'+lit;
 const gel=id.startsWith('slime'),mimic=id==='mimic',totem=['embertotem','bosscrystal','prison_vessel'].includes(id);
 const spec=[['root',null,[0,0,0]],['body','root',[0,.222,0]],['head','body',[0,1.276,.094]],['tail','body',[0,.844,-.13]],['sac','body',[0,1.057,-.023]],['jaw','body',[0,.73,-.41]],...signs.map(s=>['arm'+suffix(s),'body',[s*.37,1.317,0]])];
 const {root,body,offset:o}=await anatomy(data[gel||mimic?'gel':'spirit'],spec,(x,y,z)=>{
  const head=step(1.151,1.491,y),tail=step(.91,.399,y);
  return gel||mimic?{body:1}:{head,tail,body:1-head-tail}
 });
 recolor(body,(x,y,z)=>y<.351?d:c);
 const hd=o.head,q=o.body;
 if(totem||mimic)body.geometry.setIndex([]);
 if(mimic){
  soft(q,hide,0,.421,0,1.591,.763,1.062,.104);soft(o.jaw,c,0,.963,0,1.629,.429,1.103,.127);
  for(const s of signs){
   for(const part of [o.jaw,q])soft(part,gold,s*.557,part===q?.417:.965,0,.154,part===q?.771:.451,1.119,.046);
   eye(o.jaw,s,.316,1.006,.544,.151,l);
   for(let i=0;i<5;i++)for(const part of [o.jaw,q])feather(part,bone,s*(.066+i*.144),part===q?.787:.801,.461,0,part===q?.213:-.217,.063,.059);
   horn(o['arm'+suffix(s)],d,[[s*.691,.654,0,.138],[s*1.08,.853,0,.115],[s*1.206,.241,.26,.08],[s*1.359,.08,.421,.03]])
  }
  horn(o.tail,'#cf4b5a',[[0,.787,-.216,.119],[0,.831,.498,.154],[.146,.614,.861,.118],[.35,.644,1.166,.031]]);
 }else if(totem){
  const crystal=id==='bosscrystal';
  if(!crystal){
   band(q,d,0,.816,0,.433,.433,1.573,0,-.16);
   for(let i=0;i<4;i++)loop(q,gold,0,.139+i*.428,0,.414+.017*i,.414+.017*i,.049)
  }
  for(let j=0;j<6;j++){
   const a=j*tau/6,x=Math.sin(a),z=Math.cos(a);
   if(crystal){
    const spike=group(o.sac,.418*x,.953,.418*z,-x*.491,z*.491);
    gem(spike,c,0,0,0,.311);gem(spike,d,0,-.121,0,.323);
    horn(spike,gold,[[0,-.39,0,.053],[0,-.079,.281,.034],[0,.161,.243,.016]]);
    horn(o.sac,d,[[x*.151,.482,z*.151,.121],[x*.587,.706,z*.587,.093],[x*.61,1.109,z*.61,.053],[x*.497,1.47,z*.497,.013]])
   }
   else feather(q,c,x*.324,1.25,z*.324,x*.276,.788,z*.276,.154);
   if(id==='prison_vessel')for(let i=0;i<3;i++)ring(q,steel,x*.465,.972+i*.157,z*.465,.094,.026,0,0,a+i*1.52)
  }
  gem(o.sac,'+'+l,0,crystal?1.248:1.808,0,crystal?.731:.399);
  if(!crystal)mask(q,gold,d,l,0,.909,.469,.818)
 }else{
  for(const s of signs){
   if(id.startsWith('pet_')){
    const coin=id==='pet_coinsprite',leaf=id==='pet_mender',ghost=id==='pet_gravewraith',arm=o['arm'+suffix(s)];
    egg(hd,ghost?'+'+l:black,s*.194,1.514,.562,.072,.12,.067);
    egg(hd,bone,s*.178,1.569,.617,.028,.034,.018);
    if(ghost){
     egg(hd,d,0,1.586,-.055,.589,.596,.494);
     for(let j=0;j<3;j++)feather(arm,d,s*.312,1.23-j*.113,.06,s*(.54-.067*j),-.343-j*.172,-.54,.162);
     gem(hd,'+'+l,0,1.942,.329,.123)
    }else{
     for(let j=0;j<4;j++)feather(arm,j%2?l:c,s*.278,1.133-j*.084,-.08,s*(.898-.117*j),.659-.224*j,-.285,.124);
     if(leaf)for(let j=0;j<3;j++)feather(hd,j%2?l:d,s*.124,1.782,0,s*.612,.395-j*.194,-.364,.158);
     if(coin){ring(hd,gold,s*.421,1.61,.114,.249,.061);egg(hd,d,s*.396,1.661,.081,.217,.228,.06)}
     if(!coin&&!leaf)horn(hd,l,[[s*.154,1.82,0,.115],[s*.288,2.074,-.017,.094],[s*.267,2.221,-.187,.061],[s*.11,2.338,-.261,.001]]);
    }
    if(s>0){
     if(coin)ring(q,gold,0,1,.373,.203,.049);
     gem(q,'+'+l,0,1,.384,.136);
     for(let k=-1;k<=1;k++)feather(o.tail,k?d:l,k*.143,.764,-.124,k*.148,-.554,-.516,.125)
    }
    continue;
   }
   eye(gel?q:hd,s,gel?.233:.219,gel?.816:1.528,gel?.562:.547,gel?.112:.124,l,gel?.084:.17);
   if(gel){for(let i=0;i<3;i++)egg(q,l,s*(.341+.091*i),.947-.121*i,.311,.04,.058,.031);continue}
   const arm=o['arm'+suffix(s)];
   if(id==='flyer'||id==='shadeling'||id==='galewisp'){
    const bat=id==='flyer';
    const wing=(u,t)=>[s*(.297+u*1.244),1.287+.92*u+.225*Math.sin(4*u)-t*(1-u)*(.948-.077*Math.cos(u*18.84)),.026-u*.532-t*.361];
    patch(arm,d,wing,24,8);
    for(let i=0;i<5;i++)feather(arm,bat?c:l,...wing(.017+i*.19,.047),s*.423,.411-i*.132,-.496,.073);
    tube(arm,c,Array.from({length:17},(_,i)=>wing(i/16,0)),.046);
    if(bat)feather(hd,d,s*.271,1.782,.007,s*.171,.537,-.081,.146)
   }else if(id==='voidtether'||id==='sparkling'){
    for(let i=0;i<3;i++){
     const x=s*(.615+i*.147);
     horn(arm,i===1?l:d,[[s*.276,1.31,0,.103],[x,1.351-.284*i,-.141,.071],[x*1.129,1.687-.378*i,-.282,.041],[x*1.243,1.981-.433*i,-.217,.003]]);
     gem(arm,l,x*1.243,1.981-.433*i,-.217,.092)
    }
   }else{
    horn(arm,d,[[s*.262,1.174,0,.146],[s*.586,.954,.001,.119],[s*.614,.69,.232,.121],[s*.589,.613,.34,.066]]);
    egg(arm,c,s*.605,.625,.344,.136,.154,.149)
   }
   if(id==='toxling')egg(o.sac,l,s*.338,1.032,-.14,.311,.426,.334);
   if(id==='frostling')for(let i=0;i<3;i++)gem(hd,silver,s*(.096+i*.124),1.879-.044*i,.041,.233,-s*i*.356);
   if(id==='emberling')for(let i=0;i<3;i++)feather(hd,i%2?l:c,s*.126*i,1.794,0,s*.081,.741-.133*i,-.264,.125);
   if(id==='galewisp'||id==='sparkling')feather(hd,l,s*.183,1.827,0,s*.424,.34,-.073,.087)
  }
  if(!gel&&!id.startsWith("pet_")){
   for(const s of signs){
    horn(hd,d,[[.043*s,1.538,.586,.03],[s*.189,1.657,.563,.068],[s*.421,1.712,.347,.071],[s*.559,1.802,.084,0]]);
    if(id==='toxling'||id==='emberling'||id==='frostling'){
     for(let j=-1;j<=1;j++)horn(o['arm'+suffix(s)],j===0?l:c,[[.601*s,.634,.417,.046],[(.609+j*.089)*s,.526,.493,.041],[(.584+j*.085)*s,.456,.572,.007]]);
     for(let j=0;j<3;j++)horn(o.tail,j===1?l:d,[[0,.641,-.175,.098],[.104*s,.358,-.361,.081],[s*(.105+j*.121),.306-j*.104,-.421-j*.117,.049],[s*(.094+j*.176),.319-j*.168,-.742,.004]])
    }
   }
  }
  if(id==='flyer'){
   for(const s of signs)feather(hd,bone,s*.163,1.339,.653,0,-.174,.064,.046);
   egg(hd,black,0,1.439,.674,.161,.092,.068)
  }
  if(id==='shadeling'){
   egg(hd,d,0,1.581,-.034,.568,.541,.479);
   for(let k=-2;k<=2;k++)feather(o.tail,d,k*.118,.924,0,k*.153,-.84,-.731,.113)
  }
  if(id==='galewisp'){
   feather(hd,bone,0,1.418,.585,0,-.06,.497,.132);
   for(let s of signs)for(let k=0;k<5;k++)feather(hd,silver,s*.296,1.736-.146*k,.271,s*.197,.288-.142*k,-.424,.107)
  }
  if(id==='sparkling'){
   for(let k=0;k<10;k++){const a=k*tau/10;feather(hd,l,.407*Math.sin(a),1.534+.411*Math.cos(a),0,.397*Math.sin(a),.396*Math.cos(a),-.035,.099)}
  }
  if(id==='voidtether')for(let k=-2;k<=2;k++)horn(o.tail,d,[[.109*k,.992,-.1,.102],[.251*k,.518,-.212,.073],[.292*k,.281,.151,.043],[.318*k,.402,.292,0]]);
  if(id==='slimelet')feather(q,d,.03,1.218,0,.25,.385,-.139,.159);
  if(id==='frostling'||id==='emberling'||id==='voidtether')gem(q,'+'+l,0,1.004,.317,.148)
 }
 return {root,scale:[gel?.96:1,1,1],mult:+mult,tool:id,shape:gel?'gel':mimic?'mimic':totem?'totem':'spirit'}
}
export async function sculpt(id,data){
 if(id==='brute')return {root:await brute(),scale:[1,1,1],shape:'bull',mult:2.13,tool:'hammer'};
 if(id==='thornboar')return {root:await boar(),scale:[1,1,1],shape:'animal',mult:1.5,tool:id};
 return order[id]?knight(id,data):beasts[id]?animal(id,data):small(id,data)
}


// Motifs below are read at combat distance, especially in the overhead camera.
function signatures(o,id,c,d,l,kit){
 const q=o.body,h=o.head;
 function collar(y,r,front){
  for(let i=0;i<3;i++)loop(q,i===1?d:c,0,y+i*.068,0,r-.05*i,.504-.039*i,.05,front)
 }
 function strap(side){
  const line=[[.688*side,2.333,-.154],[.659*side,2.267,.231],[.402*side,2.104,.452],[0,1.892,.491],[-.288*side,1.648,.401],[-.424*side,1.413,.194]];
  tube(q,hide,line,.071);
  for(let p of line.slice(1,5))egg(q,d,...p,.073,.075,.091)
 }
 const royal=id==='king'||id==='tyrant',stone=id==='marblecolossus',forge=id==='colossus';
 if(royal||stone||forge||id==='warden'){
  collar(2.289,stone||forge?.817:.744,.154);
  for(let s of signs){
   for(let k=0;k<3;k++){
    const r=.463-.042*k,y=2.155-.147*k,a=o['arm'+suffix(s)];
    egg(a,k===0?d:c,s*(.689+.068*k),y,0,r,.213,r*.941);
    loop(a,k%2?d:c,s*(.69+.068*k),y-.079,0,r*.947,r*.911,.024)
   }
   const foot=o['shin'+suffix(s)];
   soft(foot,c,s*.36,.241,.19,.451,.338,.639,.09);
   for(let k=0;k<3;k++)loop(foot,k===1?d:c,s*.339,.356+.123*k,0,.236,.254,.041);
   if(stone||forge){
    const a=o['forearm'+suffix(s)];
    band(a,c,s*.916,1.406,.111,.352,.342,.423,.036,.148);
    for(let k=0;k<3;k++)loop(a,d,s*.916,1.221+.164*k,.12,.354,.348,.037);
    for(let k=-1;k<=1;k++)soft(a,stone?'#d1c9bd':steel,s*(.9+.154*k),1.079,.453,.156,.329,.182,.043);
    for(let k=0;k<4;k++)feather(q,d,s*(.119+.137*k),2.226,.439,0,-.445+.038*k,0,.034)
   }
   if(royal){
    const a=o['arm'+suffix(s)];
    for(let k=0;k<4;k++)feather(a,k%2?d:c,s*(.565+.105*k),2.241,0,s*(.25+.075*k),.832-.146*k,-.16,.118);
    for(let k=0;k<5;k++)feather(o.cloak,k===0?d:c,s*(.269+.116*k),2.164,-.364,s*(.17+.134*k),-1.993+.146*k,-.476,.168);
    for(let k=0;k<4;k++)feather(h,k%2?d:black,s*(.183+.05*k),2.764,.34,s*.061,-.532-.057*k,.032,.05)
   }
  }
  if(royal){
   for(const s of signs){
    horn(h,d,[[.047*s,2.822,.508,.04],[.172*s,2.706,.541,.047],[.281*s,2.769,.433,.016]]);
    for(let i=0;i<3;i++)horn(q,i===0?d:c,[[0,1.637+i*.116,.471,.047],[.253*s,1.802+i*.111,.47,.071],[.529*s,1.93+i*.129,.316,.005]])
   }
   gem(h,l,0,2.76,.561,.046);
  }
  if(stone){
   for(let j=-2;j<=2;j++)rod(h,bone,[j*.111,2.49,.473],[j*.119,2.732,.512],.042);
   egg(h,c,0,3.379,.02,.514,.203,.474);
   for(let i=0;i<10;i++){const a=i*tau/10;rod(h,bone,[.394*Math.sin(a),3.06,.394*Math.cos(a)],[.394*Math.sin(a),3.336,.394*Math.cos(a)],.044)}
  }
  if(forge){
   for(let k=-2;k<=2;k++)rod(h,'+'+l,[k*.062,2.53,.489],[k*.076,2.712,.534],.019);
   for(let s of signs)for(let i=0;i<3;i++)feather(o.cloak,i%2?l:d,s*(.521+i*.137),2.251,-.271,s*.124,1.183-i*.328,-.114,.114)
  }
  if(id==='warden'){strap(1);for(let i=-2;i<=2;i++)feather(h,steel,i*.071,2.694,.507,i*.033,-.319,.049,.057)}
 }
 if(['grunt','prison_pike','prison_guard','sable','goblin','engineer','archer','frostlobber','chain'].includes(id))strap(id==='archer'?-1:1);
 if(id==='archer'||id==='blinkstalker'){
  collar(2.248,.483,.135);
  for(let j=0;j<2;j++)horn(o.cloak,j?d:c,[[-.155,2.311,-.302,.094],[-.446,2.23,-.676,.097],[-.733,1.982,-.98,.077],[-1.019,1.728+j*.344,-1.114,.001]],.391);
  if(id==='blinkstalker')for(let s of signs)for(let j=0;j<3;j++)feather(q,d,.371*s,2.164-.122*j,-.086,s*.397,.34,-.15,.072)
 }
 if(id==='voss'||id==='sable'){
  for(const s of signs){
   for(let j=-1;j<=1;j++)feather(o['arm'+suffix(s)],d,.818*s,2.179,j*.137,s*.151,-.242,.032,.067);
   for(let j=0;j<4;j++)egg(q,d,s*.236,1.669+.136*j,.431,.042,.044,.038);
   if(id==='sable')for(let j=0;j<5;j++)feather(h,j%2?black:hide,s*.324,2.939-j*.095,-.081,s*.111,-.716,-.294,.111)
  }
  if(id==='sable'){
   rod(o.pistol,steel,[-.918,1.24,.34],[-.918,.761,.522],.076,.064);
   rod(o.pistol,gold,[-.918,.842,.493],[-.918,.733,.538],.082);
   soft(o.pistol,hide,-.9,1.173,.379,.156,.204,.235,.046);
  }else for(let j=-2;j<=2;j++)feather(h,d,j*.071,2.54,.35,j*.093,-.612+.054*Math.abs(j),.087,.089)
 }
 if(id==='engineer')for(let k=0;k<8;k++){const a=tau*k/8;soft(o.cloak,d,.589*Math.cos(a),1.996+.584*Math.sin(a),-.651,.238,.198,.133,.02,a)}
 if(id==='prison_bell'){
  bell(o.cloak,0,2.792,-.666,.873,d);
  for(let s of signs)for(let j=0;j<5;j++)ring(q,gold,s*(.116*j),1.703+j*.099,.441,.099,.021,0,0,j%2*.927)
 }
 if(id==='prison_unbound')for(let i=0;i<9;i++)feather(h,i%2?d:l,Math.sin(i*.698)*.32,3.153,Math.cos(i*.698)*.263,.142*Math.sin(i*.698),.416+.186*Math.cos(i*2.1),-.173,.105);
 if(id==='bones'){
  for(let i=-2;i<=2;i++)soft(h,bone,i*.067,2.539,.392,.06,.114,.078,.026);
  for(let s of signs){
   egg(h,black,s*.149,2.802,.346,.138,.144,.113);egg(h,'+#9beeff',s*.149,2.802,.447,.049,.048,.027);
   for(let j=0;j<5;j++)horn(q,bone,[[0,2.146-.131*j,.387,.041],[.21*s,2.125-.13*j,.342,.05],[s*(.464-.027*j),2.072-.124*j,.073,.048],[s*.248,2.092-.126*j,-.209,.024]])
  }
 }
 if(id==='sorcerer')for(let i=-3;i<=3;i++)feather(o.cloak,i%2?d:silver,i*.171,2.147,-.226,i*.163,.953-.152*Math.abs(i),-.31,.154);
 if(id==='sunpriest')for(let i=-3;i<=3;i++)feather(h,d,i*.093,3.181,.014,i*.038,.666-.084*Math.abs(i),-.139,.079);
 if(id==='officer-shield')for(let s of signs)for(let k=0;k<6;k++)feather(o['arm'+suffix(s)],k%2?c:silver,s*(.541+k*.071),2.231,.037,s*.139,-.426,.169,.112);
 if(id==='officer-spear')for(let k=0;k<4;k++)feather(o.cloak,silver,.48,2.264,-.32,.19,.649-.14*k,-.528,.084);

}
