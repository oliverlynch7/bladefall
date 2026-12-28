import * as T from './three.module.js';
import {anatomy,kit,tau,step} from './sculpt-rig.js';
const {group,egg,horn,patch,tube,loop,ring,rod,band}=kit();
const ink='#211926',iron='#4f5262',gold='#d3a45a',bronze='#976136',ivory='#f4e1b6',blood='#732732';
const sides=[-1,1],side=s=>s>0?'R':'L';
const tuft=(p,c,a,b,k,r,f=.76)=>horn(p,c,[[...a,r],[...b,.714*r],[...k,.002]],f,.041,9,9);
const line=(p,c,fn,r,n=18)=>tube(p,c,Array.from({length:n+1},(_,i)=>fn(i/n)),r);
export const faces={
 archer:['ranger','#c7835e','#40232a'],sable:['corsair','#ad6c4f','#231c2a'],
 'officer-spear':['lancer','#99acc9','#dddedf'],king:['regent','#d3976f','#282131'],
 sorcerer:['frost','#a5c6d9','#d2e9e4'],voss:['mariner','#4e977f','#22404a'],
 engineer:['smith','#cc8260','#8c3724'],marblecolossus:['stone','#fff7df','#bdbaa7'],
 tyrant:['regent','#d3976f','#282131'],'officer-shield':['pelt','#c9d9dd','#454859'],
 marblestatue:['stone','#d9d4c6','#988977'],royalarcanist:['regent','#ac818b','#2d2335'],
 frostlobber:['smith','#81acc4','#d4e3e9'],grunt:['smith','#a38873','#352729'],
 caster:['frost','#887296','#514257']
};
export const leaders=new Set('archer warden officer-shield officer-spear sorcerer colossus marblecolossus king tyrant voss engineer sable prison_bell prison_unbound'.split(' '));
export function fit(body,id){
 // Collar seam under the sculpted face, keeping the animated neck continuous.
 const {position:p}=body.geometry.attributes;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y>2.39&&Math.abs(x)<.49){
   const k=step(2.39,2.61,y);
   p.setXYZ(i,x*(1-.67*k),2.39+.192*(1-Math.exp(-(y-2.39)*6)),z*(1-.72*k))
  }
 }
 body.geometry.computeVertexNormals()
}
async function face(h,id,data,l,jaw){
 const [type,skin,hair]=faces[id],rock=type==='stone',animal=type==='pelt'||type==='stag';
 const {body}=await anatomy(data[type],[['pivot',null,[0,0,0]]],()=>({pivot:1}));
 const g=body.geometry,col=g.attributes.color,c=new T.Color(skin);
 for(let i=0;i<col.count;i++)col.setXYZ(i,col.getX(i)*c.r*1.24,col.getY(i)*c.g*1.24,col.getZ(i)*c.b*1.24);
 h.add(new T.Mesh(g,body.material));
 for(const s of sides){
  if(animal){
   egg(h,ink,.266*s,2.878,.372,.134,.091,.11,.29*s,0,.47*s);
   egg(h,'+'+l,.293*s,2.879,.451,.074,.031,.057,.31*s,0,.39*s);
   for(let i=0;i<5;i++)tuft(h,ivory,[.171*s,2.629,.471+i*.071],[.174*s,2.569,.477+.071*i],[.163*s,2.511-(i===3?.099:0),.5+.071*i],.029);
   if(type==='pelt')egg(h,ink,0,2.671,.939,.176,.108,.093);
   continue
  }
  const eye=group(h,s*.139,2.789,.328,.104*s,0,.297*s);
  egg(eye,ink,0,0,0,.103,.053,.047);
  egg(eye,rock?'+'+l:'#ede0cd',0,.001,.011,.087,.036,.044);
  if(!rock){
   egg(eye,'+'+l,-s*.009,.003,.049,.035,.034,.014);
   egg(eye,ink,-s*.009,.003,.059,.016,.026,.009);
   egg(eye,ivory,-.021,.014,.07,.007,.007,.005)
  }
  tuft(h,hair,[.043*s,2.838,.383],[.173*s,2.879,.344],[.281*s,2.86,.252],rock?.044:.031);
  if(['regent','frost','mariner','smith','stone'].includes(type)&&id!=='grunt'&&id!=='marblestatue'){
   const len=({regent:.383,frost:.761,mariner:.607,smith:.251,stone:.363})[type];
   for(let j=0;j<6;j++){
    const x=.034+.049*j,r=len*(1-.104*j),z=.349-.0059*j*j;
    horn(jaw||h,j%3?hair:rock?'#d9d4bf':type==='frost'?'#f2feff':type==='regent'?'#423346':hair,
    [[s*x,2.501+.031*j,z,.061],[s*x*1.177,2.419+.023*j,z+.023,.078],[s*x*.87,2.437-r*.73,z+.152,.048],[s*x*.672,2.411-r,z+.182,.004]],.92,.059,9,12);
   }
   tuft(h,hair,[s*.026,2.603,.39],[s*.111,2.576,.407],[s*.205,2.437,.387],.051)
  }
 }
 if(jaw){
  egg(h,ink,0,2.538,.386,.143,.052,.034);
  egg(jaw,'#a55a55',0,2.527,.419,.117,.028,.037)
 }
 if(animal)return;
 egg(h,hair,0,3.036,-.108,.366,.29,.328);
 for(let i=0;i<14;i++){
  const ang=i*tau/14,x=Math.sin(ang),z=Math.cos(ang),long=id==='sable'||id==='king'||id==='tyrant'||id==='sorcerer';
  const len=(rock?.245:long?.761:.46)*(1-Math.max(0,z)*.96);
  if(rock){
   for(let j=0;j<2;j++)egg(h,j?'#e2dac3':hair,.339*x,3.102+j*.113-len,.32*z,.107,.13,.106,.42*x)
  }else{
   horn(h,hair,[[.177*x,3.176,.188*z-.07,.127],[.29*x,3.091,.296*z-.021,.117],[.327*x,3.033-len*.51,.323*z,.089],[.42*x,3.026-len,.387*z-.068,.006]],.8,.039,8,11)
  }
 }
}
// Each headpiece has its own opening, profile and attachment points.
export async function portrait(o,id,data,c,d,l,bell){
 const h=o.head,b=o.body;
 if(faces[id])await face(h,id,data,l,o.jaw);
 if(id==='archer'||id==='caster'){
  const red=id==='archer',cloth=red?'#953429':c;
  const hood=(u,v)=>{
   const a=(u-.5)*4.412,rad=.481*(1-.872*v**4);
   return [Math.sin(a)*rad,2.304+1.098*v+.11*v*Math.cos(a),-.027-Math.cos(a)*rad+.174*v]
  };
  patch(h,cloth,hood,31,13);
  for(const k of [0,1])line(h,d,t=>hood(k,t),.026);
  for(let i=0;i<3;i++)loop(h,cloth,0,2.354+.068*i,.021,.432,.433,.061,.063);
  if(red){
   for(let j=0;j<6;j++)tuft(h,j%2?'#c55127':gold,[-.329,3.09,-.051],[-.578,3.516-j*.075,-.263],[-.634-.065*j,3.726-.117*j,-.572],.078);
   for(let j=0;j<8;j++)egg(h,j%2?'#5a2a22':'#412027',.341+.042*Math.sin(2*j),2.764-.109*j,.248+.029*j,.089,.11,.095);
   ring(h,gold,.339,2.702,.228,.108,.016,0,0,.671)
  }
 }else if(id==='sable'||id==='voss'){
  const sea=id==='voss';
  egg(h,c,0,3.142,-.027,.472,.287,.429);
  const brim=(u,v)=>{
   const a=tau*u,r=.379+(sea?.334+.218*Math.sin(a)**2:.354)*v;
   return [r*Math.sin(a),3.069+v*(sea?.116+.334*Math.abs(Math.cos(a)):.132+.171*Math.cos(3*a)),r*Math.cos(a)]
  };
  patch(h,c,brim,42,9,true);tube(h,d,Array.from({length:42},(_,i)=>brim(i/42,1)),.031,true);
  if(!sea){
   egg(h,ink,-.157,2.799,.36,.111,.092,.047,.164,0,-.286);
   tube(h,ink,[[-.327,2.727,.096],[-.155,2.803,.393],[.152,2.96,.336],[.376,3.08,.042]],.021);
   for(let j=0;j<5;j++)tuft(h,j%2?gold:ivory,[.402,3.146,0],[.721,3.474-j*.058,-.071],[.871+j*.054,3.704-j*.152,-.219],.087);
   ring(h,gold,.361,2.643,.124,.094,.017)
  }else for(const s of sides){
   for(let i=0;i<3;i++){
    const x=s*(.083+.104*i);
    horn(h,i%2?'#408477':'#255362',[[x,2.574,.27,.097],[1.24*x,2.331,.399,.096],[x*1.56,1.961+i*.057,.481,.053],[2.13*x,2.164,.53,0]])
   }
   for(let j=0;j<4;j++)ring(h,'#b2b39e',s*(.103+.075*j),3.281,.596-.036*j,.045,.019)
  }
 }else if(id==='engineer'||id==='frostlobber'){
  egg(h,c,0,3.05,0,.45,.353,.391);
  if(id==='engineer'){
   egg(h,bronze,0,2.984,.194,.478,.05,.413);
   for(const s of sides){
    egg(h,ink,s*.146,2.804,.357,.141,.13,.086);
    ring(h,d,s*.145,2.804,.436,.113,.029);
    egg(h,'+#7bdde6',s*.146,2.804,.448,.091,.087,.036);
    egg(h,ivory,s*.113,2.838,.482,.031,.023,.014);
    rod(h,d,[s*.26,2.809,.399],[s*.391,2.802,0],.03)
   }
  }else loop(h,ivory,0,2.989,0,.45,.405,.085)
 }else if(id==='marblecolossus'||id==='marblestatue'||id==='officer-spear'){
  const wing=id==='officer-spear';
  if(wing){
   egg(h,c,0,3.09,-.07,.382,.291,.372);
   for(let j=-2;j<=2;j++)tuft(h,j===0?gold:ivory,[j*.059,3.176,.14],[j*.093,3.537,-.096],[j*.098,3.311,-.667],.084);
   for(let s of sides)for(let j=0;j<6;j++)egg(h,'#dfdbcd',s*(.304+.033*Math.sin(j*2.6)),2.752-.109*j,.177+.052*j,.092,.103,.107)
  }
  loop(h,d,0,3.048,0,.384,.376,.036,.071);
  for(let s of sides)for(let i=0;i<7;i++){
   const a=(i+.45)*.298,x=s*.382*Math.sin(a),z=.383*Math.cos(a);
   tuft(h,wing?(i%2?'#cff9ff':iron):d,[x,3.061-.059*Math.cos(a),z],[x*1.261,3.189,z-.096],[x*(wing?1.76:1.303),3.231+(wing?.459:.111)*i/7,z-.193],.063,.469)
  }
 }else if(id==='king'||id==='tyrant'||id==='royalarcanist'){
  if(id==='royalarcanist'){
   for(let j=0;j<4;j++)egg(h,j%2?c:'#503582',0,3.021+j*.073,-.064,.468,.163,.436,.099*(j%2?1:-1));
   ring(h,gold,0,3.161,.397,.119,.026);egg(h,l,0,3.161,.399,.086,.089,.051)
  }else{
   band(h,d,0,3.067,0,.399,.389,.216,.056,-.217);
   for(let j=0;j<11;j++){
    const a=j*tau/11,x=Math.sin(a),z=Math.cos(a),r=j===0?.698:j%2?.48:.29;
    horn(h,d,[[.41*x,3.088,.409*z,.103],[.433*x,3.227,.432*z,.074],[.49*x,3.146+r,.49*z,.003]],.506,.006,6,6);
    const dark=id==='tyrant'||x<-.01;
    egg(h,dark?'+#fbaaff':'#821d44',x*.421,3.081,z*.424,.047,.071,.053);
    if(dark){
     const k=id==='tyrant'?1.49:1.08;
     tuft(h,'+#af5afe',[.418*x,3.117,.418*z],[.47*x,3.231+.26*r,.47*z],[.611*x,3.168+r*k,.589*z],.044);
     if(id==='tyrant'&&j%2===1)tuft(h,'+#edabff',[.509*x,3.39,.497*z],[.625*x,3.679,.623*z],[.696*x,3.758+r,.661*z],.071)
    }
   }
  }
 }else if(id==='officer-shield'){
  for(let s of sides)for(let j=0;j<7;j++)tuft(h,j%2?'#8babc3':'#d6dfdf',[s*.28,2.964-.064*j,0],[s*.544,2.716-.056*j,.113],[s*.613,2.364-.057*j,.191],.122);
 }else if(id==='colossus'){
  // Recessed iron foundry mask and forge door. Humped back carries two exhausts.
  egg(h,iron,0,2.721,.026,.483,.409,.451);
  for(let j=0;j<3;j++){
   loop(h,ink,0,2.536+j*.119,.091,.491,.478,.068);
   loop(h,'+#ff7821',0,2.594+j*.119,.099,.473,.464,.025)
  }
  egg(h,bronze,0,2.976,0,.552,.151,.524);
  ring(h,bronze,0,2.754,.539,.181,.047);
  egg(h,'+#ff9d22',0,2.751,.548,.167,.173,.073);
  egg(h,'+#fff193',0,2.751,.601,.079,.086,.027);
 }else if(id==='prison_bell'){
  bell(h,0,2.894,0,.682,'#a06b38');
  for(let i=-3;i<=3;i++)rod(h,ink,[i*.125,2.632,.543-i*i*.016],[i*.108,2.902,.487-i*i*.013],.035);
  ring(h,gold,0,3.492,0,.151,.053);
 }else if(id==='warden'){
  egg(h,ink,0,2.811,.028,.367,.442,.36);
  for(const s of sides){
   const at=(u,v)=>[s*(.008+.402*u),2.413+.492*v+.157*u,.468-.311*u*u+.058*v-.123*(1-v)**3];
   patch(h,s<0?'#475f73':'#27313c',at,13,8);line(h,d,t=>at(t,.943),.024);
   tuft(h,'+'+l,[s*.053,2.896,.454],[s*.173,2.934,.391],[s*.319,3.053,.218],.034)
  }
  egg(h,c,0,3.112,-.055,.403,.272,.415);
  for(let i=0;i<13;i++)horn(h,i%3?'#7d2924':'#ae4330',[[.015,3.287,.157-i*.037,.079],[.057,3.701-i*.018,-.067-i*.037,.089],[.131,3.881-i*.039,-.65-i*.048,.073],[.249,3.435-i*.054,-1.139,.001]],.751,0,7,11);
 }else if(id==='prison_unbound'){
  egg(h,ink,0,2.828,0,.336,.411,.342);
  for(let j=-3;j<=3;j++)loop(h,j%2?'#96878c':'#645064',0,2.816+j*.091,0,.366-.009*j*j,.379-.009*j*j,.058,.121*Math.sin(j));
  for(let s of sides)tuft(h,'+'+l,[s*.221,2.839,.321],[s*.131,2.785,.388],[s*.022,2.752,.408],.039)
 }else if(id==='grunt'){
  egg(h,iron,0,3.062,0,.401,.277,.409);
  egg(h,c,0,2.964,0,.506,.072,.497)
 }
}


// Distinct shoulder width, trunk volume and stance for the same weapon sockets.
// Applied to all vertices and joint origins in the bind pose, before normalization.
const builds={
 colossus:[1.21,1.26,.76,.77,.29],marblecolossus:[.964,1,1,1,0],
 king:[.91,.94,1.27,.94,.02],tyrant:[1.15,.97,1.27,1.01,.074],
 warden:[.89,.89,1.34,.91,.134],archer:[.906,.881,1.21,.951,.04],
 'officer-shield':[1.129,1.16,.862,1,.093],'officer-spear':[.856,.856,1.29,.946,0],
 sorcerer:[.936,1.06,1.142,1,.124],voss:[1.103,1.157,.91,1.031,.081],
 engineer:[1.067,1.213,.809,1.034,.17],sable:[.903,.934,1.25,.898,.018],
 prison_bell:[1.103,1.278,.843,1,.161],prison_unbound:[.896,.79,1.38,1.074,.118],
 grunt:[.934,.91,1.172,.909,.041],bones:[.916,1,1.16,.826,.16],caster:[.903,.909,1.164,.968,.182],
 goblin:[.968,1.102,.633,1.227,.16],sentinel:[1,1.13,1.16,.83,.016],revenant:[.88,.9,1.267,.929,.186],
 frostlobber:[1,1.138,.707,1.03,.21],blinkstalker:[.967,.941,1.303,.81,.184],sunpriest:[.973,.892,1.193,.842,0],
 marblestatue:[.934,.983,1.16,.862,0],siegeknight:[1.132,1.06,.919,.926,.141],
 royalarcanist:[.862,.98,1.144,.902,.074],prison_guard:[1.047,1.117,.924,.913,.132],
 prison_pike:[.86,.888,1.327,.897,.065],chain:[1.104,1.177,.901,1.061,.043]
};
export function proportion(id,p,joint){
 const [wide,waist,legs,head,bend]=builds[id];
 // Preserve bow, arrow and nock geometry. The archer solver operates in joint space.
 const x=p.x,y=p.y,z=p.z;
 if(id==='marblecolossus')return p;
 if(id==='archer')return p;
 const hand=['weapon','pistol','forearmL','forearmR'].includes(joint);
 const top=joint==='head'?1:hand?0:step(2.298,2.649,y)*(1-step(.354,.612,Math.abs(x)));
 const waistK=step(.722,1.401,y)*step(2.144,1.507,y);
 p.x*=wide+(waist-wide)*waistK+(head-wide)*top;
 p.z*=1+(waist-1)*waistK+.3*(wide-1)*(1-top)+(head-1)*top;
 const extra=(legs-1)*1.12;
 p.y+=extra*(hand?1:step(.013,1.109,y))+(head-1)*(y-2.407)*top;
 p.z+=bend*(hand?.419:step(1.36,2.867,y));
 return p
}
export function regalia(o,id,c,d,l,kit){
 const b=o.body,h=o.head;
 const marble=id==='marblecolossus'||id==='marblestatue',king=id==='king'||id==='tyrant',awakened=id==='tyrant',forge=id==='colossus',fallen=id==='warden';
 const fur=king||id==='officer-shield'||id==='frostlobber'||id==='sorcerer';
 if(forge){
  egg(b,'#32232a',0,2.109,-.328,.827,.724,.64);
  egg(b,ink,0,1.871,.331,.633,.616,.359);
  for(const [r,z,k] of [[.56,.527,bronze],[.446,.621,ink],[.387,.663,bronze]])ring(b,k,0,1.873,z,r,.051);
  egg(b,'+#ff6024',0,1.867,.676,.372,.372,.086);
  for(let j=-2;j<=2;j++)rod(b,iron,[j*.119,1.481+.021*j*j,.758],[j*.119,2.244-.021*j*j,.758],.039);
  for(let j=0;j<12;j++)egg(b,gold,.552*Math.cos(j*.524),1.874+.552*Math.sin(j*.524),.561,.045,.045,.04)
 }
 if(marble){
  // Pleated kilt, draped sash and carved fault lines.
  const pleat=(u,v)=>{
   const a=u*tau,r=(.532+.241*v)*(1+.069*Math.cos(19*a));
   return [r*Math.sin(a),1.336-v*(.607+.156*Math.cos(2*a)),r*.796*Math.cos(a)]
  };
  patch(b,'#e6ded4',pleat,76,6,true);line(b,d,t=>pleat(t,.921),.034,76);
  for(let j=0;j<5;j++)horn(b,j%2?'#cbbda4':'#eddfc8',[[-.58+.046*j,2.313,.11,.101],[-.344+.044*j,2.213,.369,.091],[.302,1.674+.059*j,.412,.103],[.534,1.411+.05*j,.013,.088]]);
  for(const s of sides)tube(b,'#827b75',[[s*.59,2.176,.267],[s*.384,2.119,.383],[s*.307,2.018,.404],[s*.341,1.932,.399],[s*.239,1.871,.357]],.012)
 }
 if(id==='prison_bell'){
  for(let j=0;j<8;j++)egg(h,bronze,.451*Math.sin(j*tau/8),3.057,.451*Math.cos(j*tau/8),.053,.053,.053);
  loop(h,gold,0,3.154,0,.421,.421,.026);
  for(let j=0;j<3;j++)band(b,j%2?bronze:iron,0,1.091+j*.389,0,.811-.071*j,.586-.056*j,.399,0,.187);
  for(let j=0;j<9;j++)ring(b,gold,.112*(j-4),1.634+.031*(j-4)**2,.588-.012*(j-4)**2,.104,.029,0,0,j%2*1.167)
 }
 if(id==='chain'){
  egg(h,'#20404f',0,2.788,.274,.463,.49,.479);
  ring(h,bronze,0,2.814,.665,.335,.044);
  for(let j=-1;j<2;j++)rod(h,bronze,[j*.164,2.517,.753],[j*.164,3.101,.753],.022);
  for(let j of sides)egg(h,'+#89ffce',j*.084,2.86,.742,.043,.042,.027)
 }
 if(id==='sunpriest'){
  egg(h,d,0,2.761,.332,.356,.32,.291);
  horn(h,bronze,[[0,2.811,.571,.129],[0,2.707,.815,.091],[0,2.519,.844,.004]]);
  for(let s of sides)egg(h,ink,.179*s,2.831,.573,.097,.046,.044,.34*s,0,.32*s)
 }
 if(id==='prison_guard'||id==='prison_pike'||id==='sentinel'){
  const cone=id==='prison_pike',tower=id==='sentinel';
  const visor=(u,v)=>{
   const a=(u-.5)*3.58,r=.431+.116*Math.sin(v*Math.PI);
   return [r*Math.sin(a),2.387+v*.642+.186*(1-Math.cos(a)),r*Math.cos(a)+.031]
  };
  patch(h,tower?iron:c,visor,24,8);
  for(let k of [.098,.842])line(h,d,t=>visor(t,k),.021);
  for(let i=-2;i<=2;i++)line(h,i===0?'+'+l:ink,t=>visor(.5+i*.049,.244+t*.436),.021);
  if(cone)horn(h,c,[[0,3.032,0,.459],[0,3.386,.023,.235],[0,3.769,.197,.004]]);
  if(tower)for(let s of sides)rod(h,gold,[s*.42,2.796,0],[s*.42,3.701,0],.097,.063)
 }
 if(id==='prison_unbound'){
  for(let i=0;i<8;i++){
   const a=tau*i/8,r=.296;
   horn(o.cloak,i%2?c:'#624266',[[r*Math.sin(a),1.956,.212*Math.cos(a),.141],[.441*Math.sin(a),1.127,.427*Math.cos(a),.201],[.753*Math.sin(a+.382),.143,.664*Math.cos(a+.382),.009]])
  }
 }
 for(let s of sides){
  const arm=o['arm'+side(s)],f=o['forearm'+side(s)],foot=o['shin'+side(s)];
  if(fur&&(!king||s>0&&!awakened)){
   const colors=king?['#e4d3bc','#978079']:['#f5f0d9','#a2b5c1'];
   for(let j=0;j<12;j++){
    const t=j/11,x=s*(.131+.822*t),z=.439-.149*t*t,y=2.394-.096*t+.048*Math.sin(j*3);
    tuft(b,colors[j%2],[x,y,-.116],[x,y+.013,z],[x+s*(.049+.233*t),y-.239-.134*Math.sin(j*2.4),z+.107],.129);
    tuft(b,colors[(j+1)%2],[x,y+.018,.041],[x,y+.066,z],[x+s*(.09+.19*t),y-.097-.087*Math.sin(j*2.4),z+.132],.099)
   }
  }
  if(fallen||id==='siegeknight'||id==='sentinel'||id==='prison_guard'){
   if(!fallen||s<0){
    for(let i=0;i<(fallen?4:2);i++){
     const at=(u,v)=>{
      const a=(u-.5)*4.215;
      return [s*(.64+.104*i+(.298+.099*v)*Math.cos(a)),2.507-i*.124-.279*v-.101*(1-Math.cos(a)),(.319+.089*v)*Math.sin(a)]
     };
     patch(arm,i%2?iron:c,at,21,6);line(arm,d,u=>at(u,.982),.021)
    }
   }else for(let i=0;i<5;i++)tuft(arm,blood,[.612,2.308,.06],[.838,2.191,.271-.103*i],[1.093,1.815+.094*i,.228-.111*i],.106)
  }
  if(king&&(s<0||awakened)){
   // The left half has already passed through the Gate. A second pass grows
   // a matching set of splintered pauldrons and a fan of suspended blades.
   const edge='+#cf7cff',core='+#fee3ff',glass='#301057';
   egg(h,core,s*.146,2.794,.387,.111,.029,.025,s*.267,0,s*.421);
   tuft(h,edge,[s*.184,2.785,.376],[s*.281,2.812,.318],[s*.405,2.902,.226],.026);
   for(let j=0;j<3;j++){
    const path=(u,t)=>{
     const a=(u-.5)*4.533;
     return [s*(.704+.14*j+(.313+.137*t)*Math.cos(a)),2.548-.167*j-.216*t-.108*(1-Math.cos(a)),(.397+.076*t)*Math.sin(a)]
    };
    patch(arm,glass,path,23,7);line(arm,edge,u=>path(u,.937),.023);
    tuft(arm,glass,[s*(.548+j*.201),2.24,.026],[s*(.759+j*.246),2.445-.11*j,.014],[s*(.896+.436*j),3.014-.208*j,-.152],.213);
    tuft(arm,edge,[s*(.628+j*.212),2.343,.161],[s*(.835+j*.256),2.549-.131*j,.099],[s*(.925+.436*j),3.064-.208*j,-.152],.061);
   }
   for(let j=0;j<4;j++){
    const y=2.163-j*.154;
    tuft(b,glass,[s*.536,y+.167,.218],[s*.34,y,.471],[s*.067,y-.219,.582],.109);
    tuft(b,edge,[s*.532,y+.179,.274],[s*.329,y-.016,.543],[s*.061,y-.246,.593],.026);
    if(s<0){
     const x=s*(.742+j*.113);
     horn(f,glass,[[x,1.306,.377,.091],[x-.024,1.096,.489,.093],[x,.918,.512,.064],[x+.033,.794,.427,.001]]);
     egg(f,edge,x,1.184,.526,.061,.089,.048)
    }
   }
   if(awakened){
    for(let j=0;j<6;j++){
     const x=.953+.495*j-.039*j*j,y=4.292-.223*j-.067*j*j;
     const base=[s*(.342+.113*j),2.207-.151*j,-.411],mid=[s*(.511+.252*j),2.855-.258*j,-.667];
     const end=[s*x,y,-.923-.073*j];
     horn(o.cloak,glass,[[...base,.133],[...mid,.239],[...end,.002]],.447,0,6,8);
     tuft(o.cloak,j%2?edge:'+#7924ef',[base[0],base[1],-.305],[mid[0]+s*.09,mid[1],-.493],end,.067);
     tuft(o.cloak,core,[s*x,y+.083,-.929],[s*(x+.03),y+.167,-.978],[s*(x+.127),y+.369,-1.064],.052);
    }
   }
   if(s<0){
    egg(b,'+#8925f1',0,1.977,.553,awakened?.279:.125,awakened?.381:.162,.114);
    egg(b,core,0,1.977,.653,awakened?.126:.057,awakened?.233:.104,.078)
   }
  }
  if(id==='prison_unbound'){
   for(let j of [-1,1]){
    const end=[s*(1.428+j*.241),2.037+j*.924,.217];
    horn(o.cloak,'#845899',[[s*.416,2.081,-.144,.153],[s*1.042,2.264+j*.463,-.306,.111],[...end,.079]]);
    egg(o.cloak,'#b49fbb',...end,.137,.204,.165);
    for(let a=-1;a<=1;a++)tuft(o.cloak,ivory,end,[end[0]+s*.091*a,end[1]+j*.283,end[2]+.091],[end[0]+s*.149*a,end[1]+j*.361,.473],.051);
    ring(o.cloak,gold,end[0],end[1]-.161*j,end[2],.211,.042,0,1.264)
   }
  }
  if(forge){
   for(let j=0;j<3;j++){
    const p=group(arm,s*(.653+.089*j),2.229-.148*j,0,s*.273);
    const arch=(u,v)=>[s*(.307+.078*v)*Math.cos((u-.5)*4.188),.187-.308*v,.424*Math.sin((u-.5)*4.188)];
    patch(p,j===1?iron:c,arch,21,6);
    line(p,j===1?'#f89031':bronze,t=>arch(t,.941),.029)
   }
   for(let j=0;j<4;j++){
    const x=s*(.748+.099*j);
    horn(f,iron,[[x,1.28,.228,.084],[x,1.089,.46,.09],[x,.979,.438,.076],[x,.934,.29,.058]],1,.103,8,10)
   }
  }
  if(forge||marble){
   const r=forge?.336:.281;
   band(f,forge?iron:d,s*.898,1.454,.106,r,r,.456,.096,.123);
   for(let j of sides)loop(f,forge?bronze:ivory,s*.887,1.454+j*.196,.096,r+.013,r+.023,.039,.079);
   if(forge){
    egg(arm,c,s*.739,2.161,-.014,.419,.449,.451);
    const p=group(b,s*.576,2.418,-.489,-s*.281,-.311),ht=s>0?1.243:.959;
    rod(p,iron,[0,0,0],[0,ht,0],.256,.211);
    for(let j=0;j<4;j++)loop(p,bronze,0,ht-.051-j*.173,0,.231,.231,.042);
    egg(p,'+#ff7d23',0,ht,.014,.192,.029,.187);
    for(let j=0;j<4;j++)egg(arm,bronze,s*(.511+.132*j),2.237,.361,.057,.057,.042)
   }
  }
  if(id==='engineer'||id==='voss'||id==='sable'||id==='officer-spear'){
   const at=(u,t)=>[s*(.674+(.216+.109*t)*Math.cos((u-.5)*4.214)),2.359-.224*t-.132*(u-.5)**2,(.202+.107*t)*Math.sin((u-.5)*4.214)];
   patch(arm,id==='engineer'?iron:c,at,19,7);line(arm,d,u=>at(u,.937),.024);
   if(id==='engineer'||id==='voss')for(let j=0;j<4;j++)egg(arm,d,s*(.714+.079*j),2.139,.269-.011*j*j,.043,.041,.041)
  }
  if(king||id==='sorcerer'||id==='royalarcanist'){
   for(let j=0;j<3;j++)tuft(b,king?blood:c,[s*.241,1.46,.107],[s*(.242+.139*j),.893,.399-j*.131],[s*(.369+.143*j),.129+j*.09,.451-j*.122],.178);
   if(king)for(let j=0;j<8;j++)egg(b,d,s*(.038+j*.063),1.887+.021*j*j*.387,.537-.003*j*j,.051,.051,.04)
  }
  if(id==='sable'||id==='voss'||id==='engineer'||id==='archer'||id==='grunt'){
   for(let j=0;j<3;j++)band(foot,'#483033',s*.367,.228+j*.126,.029,.198,.222,.105,.022);
   if(id==='engineer')for(let j=0;j<3;j++)rod(b,bronze,[s*(.51+.115*j),1.849,-.321],[s*(.49+.222*j),2.814-.181*j,-.493],.105,.091)
  }
 }
}


export function finish(o,id,c,d,l,kit){
 const b=o.body,h=o.head;
 const warrior=['prison_guard','prison_pike','siegeknight','sentinel','warden','officer-shield','officer-spear','grunt','chain'].includes(id);
 const casters=['sorcerer','king','tyrant','royalarcanist','sunpriest','caster'].includes(id);
 const stone=id==='marblecolossus'||id==='marblestatue';
 if(casters){
  const robe=(u,t)=>{
   const a=tau*u,k=.461+t*.354+.044*t*Math.cos(13*a);
   return [k*Math.sin(a),1.398-t*(1.274-.126*Math.cos(2*a)),(.405+.322*t)*Math.cos(a)+.103*t]
  };
  patch(b,c,robe,52,10,true);
  for(const t of [.826,.944])tube(b,d,Array.from({length:52},(_,i)=>robe(i/52,t)),.022,true);
  for(let s of sides)line(b,d,v=>robe(s*(.051+.021*v),v),.02);
 }
 if(id==='warden'){
  for(let s of sides){
   tuft(h,'+#98ffff',[s*.042,2.923,.532],[s*.189,2.981,.482],[s*.327,3.047,.332],.034);
   for(let i=0;i<3;i++)line(h,ink,t=>[s*(.051+.051*i),2.508+.227*t,.481+.041*t-.008*i*i],.016);
   for(let i=0;i<4;i++)tuft(b,blood,[s*.13,1.41,.361],[s*(.173+i*.109),1.154,.443-i*.044],[s*(.299+i*.106),.391+i*.151,.49-i*.086],.126)
  }
  for(let i=0;i<3;i++)loop(b,blood,0,2.329+.049*i,0,.537-.027*i,.485,.073,.106)
 }
 if(id==='sable'||id==='voss'){
  for(let s of sides){
   const lapel=(u,k)=>[s*(.073+.39*k+.177*u),1.389+.982*k+.152*u,.368+.088*Math.sin(Math.PI*k)-.155*u*k];
   patch(b,id==='voss'?'#154862':blood,lapel,6,16);
   line(b,gold,v=>lapel(0,v),.023);
   const collar=(u,t)=>[s*(.324+.278*u+.193*t),2.139+.223*u+.42*t,.345-.513*u-.208*t];
   patch(b,c,collar,9,7);line(b,gold,v=>collar(v,1),.023)
  }
 }
 if(id==='archer'||id==='officer-spear'||id==='blinkstalker'){
  for(let i=0;i<4;i++)band(b,i%2?c:'#47333a',0,1.152+i*.101,0,.49-.017*i,.393,.113,-.026-.023*i);
  for(let s of sides)for(let j=0;j<3;j++)tuft(o['leg'+side(s)],id==='archer'?blood:c,[s*(.144+j*.122),1.346,.297],[s*(.179+j*.143),1.019,.344],[s*(.201+j*.166),.711+.096*j,.324],.101)
 }
 for(let s of sides){
  const foot=o['shin'+side(s)],leg=o['leg'+side(s)],arm=o['arm'+side(s)];
  if(stone){
   for(let j=0;j<3;j++)loop(foot,d,s*.349,.291+.119*j,0,.21,.23,.026);
   for(let j=0;j<5;j++)egg(foot,ivory,s*(.241+j*.065),.091,.396-.017*j,.048,.066,.117);
  }else if(warrior||id==='engineer'||id==='voss'||id==='colossus'||id==='tyrant'){
   const plated=id==='colossus'||id==='engineer'||id==='tyrant';
   const toe=group(foot,s*.379,.129,.198,0,0,s*.126);
   egg(toe,ink,0,-.074,0,.241,.067,.348);
   for(let j=0;j<3;j++)egg(toe,j===1?iron:c,0,.016+j*.034,.238-j*.122,.221+.012*j,.108,.131);
   loop(foot,d,s*.354,.261,.024,.227,.258,.024,.029);
   if(plated){
    band(foot,iron,s*.342,.477,.01,.251,.244,.343,.029,-.172);
    egg(foot,c,s*.309,.638,.187,.227,.211,.137);
    egg(foot,d,s*.313,.652,.311,.079,.088,.041)
   }
  }
  if(id==='bones'){
   for(let j=0;j<5;j++)rod(foot,ivory,[s*.341,.113,.181],[s*(.263+.061*j),.062,.541-.029*j],.027);
   for(let j of [-1,1])rod(foot,ivory,[s*(.329+.05*j),.636,.083],[s*(.36+.056*j),.192,0],.041)
  }
  if(id==='prison_guard'||id==='prison_pike'||id==='grunt'||id==='sentinel'||id==='chain'){
   const cloth=id==='grunt'?'#752d32':id==='sentinel'?'#3c284d':'#4c3634';
   const at=(u,t)=>[s*(.064+.177*u+.07*t),1.377-.607*t+.14*u*t,.406-.045*u+.081*t+.037*Math.sin(8*u)];
   patch(leg,cloth,at,8,7);line(leg,d,u=>at(u,.88),.019);
   if(id==='grunt'||id==='prison_pike')for(let j=0;j<4;j++)rod(arm,iron,[s*(.639+j*.063),2.21,.206],[s*(.641+j*.064),1.874,.219],.056,.042)
  }

 }
}
