import * as T from './three.module.js';
import {RoundedBoxGeometry} from './rounded.js';
import ox from './ox-sculpt.json';
import b from './boar-sculpt.json';

import {kit,anatomy,v,step,tau} from './sculpt-rig.js';
const {group,egg,tube,loop,band,mesh,patch,rod,ring,horn}=kit();
const ivory='#ffe8af',dark='#231b24',steel='!#455265',rim='!#8697a5',leather='#5b2b22',brass='!#db9541',gold='!#ffca68',hide='#833b22',seal='#a5231c';
function box(p,m,x,y,z,w,h,d,q,rz=0,rx=0,ry=0){return mesh(p,m,new RoundedBoxGeometry(w,h,d,3,q),x,y,z,rz,rx,ry)}
function eye(p,s,x,y,z,k,yaw,anger){
 const a=group(p,s*x,y,z,s*anger,0,s*yaw);a.scale.setScalar(k);
 egg(a,'#211621',0,0,0,.121,.087,.071);
 egg(a,'+#ff8b0c',0,0,.014,.103,.064,.072);
 egg(a,'+#ffce43',-.016*s,-.003,.071,.047,.049,.024);
 egg(a,'#210d11',-.017*s,0,.089,.021,.042,.01);
 egg(a,'+#fffbcf',-.026*s,.021,.098,.013,.011,.007);
 horn(a,'#362423',[[-.115,.005,.033,.004],[-.055,.052,.065,.013],[.048,.057,.065,.013],[.119,0,.026,.004]]);
}
export async function boar(){
 const {root,offset:o,joints:j}=await anatomy(b,[['base',null,[0,0,0]],['head','base',[0,1.2,.743]],['tail','base',[0,1.185,-1.327]],['chest','base',[0,.67,.37]],...[-1,1].flatMap(s=>[['arm'+(s<0?'L':'R'),'base',[s*.401,.908,.47]],['rear'+(s<0?'L':'R'),'base',[s*.38,.926,-.847]]])],(x,y,z)=>{
  const head=step(.57,1.08,z)*step(.47,.87,y);const paw=step(.29,.39,Math.abs(x))*step(.87,.46,y)*step(.93,.74,z);
  return {[(z>-.2?'arm':'rear')+(x<0?'L':'R')]:paw,head,chest:step(-.78,.1,z)*step(.59,1.42,y)*(1-head)}
 });
 const hd=o.head;
 for(const s of [-1,1]){
  eye(hd,s,.297,1.323,1.368,.90,.735,.255);
  egg(hd,'#22161b',s*.122,.945,1.98,.053,.081,.038,s*.235);
  const tusk=(points,m,groove=.04)=>horn(hd,m,points.map(([x,y,z,r])=>[s*x,y,z,r]),1,groove,24,28);
  tusk([[.2,.746,1.51,.089],[.306,.692,1.612,.108],[.465,.773,1.698,.084],[.572,.96,1.712,.047],[.576,1.133,1.603,.021],[.554,1.213,1.52,.0001]],ivory);
  tusk([[.18,.749,1.5,.106],[.286,.696,1.6,.119],[.343,.702,1.64,.106]],'#b58049',.035);
  tusk([[.254,.886,1.551,.068],[.368,.885,1.595,.061],[.434,.958,1.61,.033],[.463,1.034,1.58,.0001]],'#ecc386');
  for(let k=0;k<4;k++){
   const y=1.323-k*.102;
   horn(hd,k===0?'#5f3328':'#794533',[[s*.341,y,1.17,.107],[s*.435,y-.036,1.07,.091],[s*(.51-k*.012),y-.12,.94,.054],[s*(.555-k*.017),y-.226,.79,.0001]],.54)
  }
  for(let k=0;k<3;k++){
   const y=1.368-k*.026,z=.517-.267*k;
   horn(o.chest,'#31212b',[[s*.419,y+.088,z,.122],[s*(.521-.016*k),y+.279,z-.128,.111],[s*.575,y+.419,z-.264,.068],[s*(.646+.023*k),y+.582-k*.066,z-.424,0]],.84,.058);
  }
 }
 // Short interlocking bristles follow the shoulder ridge.
 for(let i=0;i<14;i++){
  const z=1.185-i*.145,y=1.914-.25*(z-.43)**2-.098*Math.max(.47-z,0),w=.38-(i>10?.12:0);
  for(const s of [-1,0,1]){
   const rise=(s===0?.207:.122)+.058*Math.sin(1.87*i+s*.74),dx=s*(.163+.023*Math.cos(i*.905));
   const a=i<2?hd:o.chest,dy=y-.101*Math.abs(s)+.032*Math.sin(i*5+s);
   horn(a,['#3b202a','#48232a','#522a2a'][(i+1+s)%3],[[dx*.7,dy-.24,z,.148],[dx,dy-.017,z-.066,.109],[dx*1.26,dy+rise*.64,z-.183,.063],[dx*1.47,dy+rise,z-w,.0001]],.84,0,10,12)
  }
 }
 const tl=o.tail;
 horn(tl,'#51312e',[[0,1.21,-1.29,.046],[.085,1.168,-1.482,.039],[.108,.953,-1.578,.026],[.124,.813,-1.523,.027]]);
 horn(tl,'#301d29',[[.123,.874,-1.561,.024],[.123,.787,-1.523,.065],[.136,.691,-1.446,.05],[.162,.656,-1.409,0]],.74);
 return root
}
export async function brute(){
 const {root,offset:o,joints:j,body}=await anatomy(ox,[['base',null,[0,0,0]],['chest','base',[0,1.34,0]],['head','chest',[0,2.67,.225]],['arm','chest',[1,2.42,0]],['guard','chest',[-1,2.42,0]],['weapon','arm',[1.427,1.023,.562]],...[-1,1].map(s=>['leg'+(s<0?'L':'R'),'base',[s*.397,1.18,0]])],(x,y,z)=>{
  const upper=step(1.79,2.37,y);
  const arm=step(.865-.23*upper,1.013+.28*upper,Math.abs(x))*step(2.87,2.52,y)*step(.486,.632,y);
  const head=step(2.14,2.544,y+.45*step(.634,.801,z))*step(.856,.476,Math.abs(x))*step(-.08,.37,z);
  return {['leg'+(x>0?'R':'L')]:step(1.234,.803,y)*step(1.04,.863,Math.abs(x)),head,[x>0?'arm':'guard']:arm,chest:(1-arm-head)*step(1.147,1.684,y)}
 });
 const hd=o.head,c=o.chest;
 {
  for(const s of [-1,1]){
   eye(hd,s,.309,2.929,.849,1.102,.596,.293);
   egg(hd,'#221520',s*.205,2.642,1.355,.072,.083,.059,s*.344);
   ring(hd,brass,s*.729,2.779,.356,.091,.018,0,0,s*.665);
   const sweep=[[.341,3.182,.283,.195],[.531,3.269,.223,.198],[.812,3.31,.172,.151],[1.017,3.446,.209,.11],[1.127,3.701,.317,.061],[1.097,3.904,.474,.001]];
   horn(hd,'#e6c68e',sweep.map(([x,y,z,r])=>[s*x,y,z,r]),1,.043,24,36);
   rod(hd,leather,[s*.457,3.237,.243],[s*.668,3.291,.194],.228,.188);
   rod(hd,brass,[s*.633,3.283,.199],[s*.706,3.296,.193],.207,.191);
   rod(hd,brass,[s*.514,3.257,.227],[s*.546,3.262,.219],.229,.221);
   for(let k=0;k<5;k++){
    const y=2.921-.108*k;
    horn(hd,k%2?'#492425':'#5f3026',[[s*.413,y,.62,.147],[s*.53,y-.107,.543,.116],[s*.558,y-.221,.394,.081],[s*(.6-k*.028),y-.312,.237,.001]],.67)
   }
  }
  ring(hd,gold,0,2.438,1.459,.129,.028);
  for(let i=-4;i<=4;i++) {
   const x=i*.063,z=1.029-i*i*.007;
   horn(hd,i%2?'#492124':'#623025',[[x,2.319,z,.09],[x,2.172,z+.034,.072],[x*.81,2.006+.034*Math.abs(i),z+.014,.047],[x*.642,1.865+.065*Math.abs(i),z-.061,0]],.68)
  }
  for(let k=0;k<10;k++)for(let i=-2;i<=2;i++){
   const z=.747-.107*k,x=i*.124+.024*Math.cos(k*2+i),y=3.54-.726*(z-.34)**2;
   horn(hd,i%2?'#462327':'#3a1d20',[[x,y-.19,z,.144],[x,y-.014,z-.06,.106],[x*.91,y+.076,z-.161,.061],[x*1.04,y+.129-.047*Math.abs(i)+.026*Math.cos(i+1.811*k),z-.278,0]],.79,0,10,10);
  }
 }
 // War belt, split leather apron, and greaves.
 band(o.base,leather,0,1.346,.012,.766,.568,.244,.062,-.073);
 for(let s of [-1,1])loop(o.base,brass,0,1.346+s*.091,.012,.778+s*.022,.576+s*.019,.015,.062);
 for(let k=0;k<14;k++){
  const phi=k*tau/14;
  const apron=(u,t)=>{
   const a=phi+(u-.5)*.488,radial=.035*Math.cos((u-.5)*5)+.036*Math.sin(3*t)+.014*(k%2);
   return [( .719+t*.203+radial)*Math.sin(a),1.251-t*(.457+.245*Math.cos(phi)**4+.091*Math.cos(2*phi)-.1*Math.abs(u-.5))-.047*Math.cos(a),(.531+t*.108+radial)*Math.cos(a)]
  };
  patch(o.base,k===0||k===7?seal:[hide,leather,'#652f2b'][k%3],apron,9,7);
  tube(o.base,k===0||k===7?brass:'#381c1f',Array.from({length:10},(_,i)=>apron(i/9,1)),.016);
  egg(o.base,brass,.781*Math.sin(phi),1.351-.062*Math.cos(phi),.586*Math.cos(phi),.031,.031,.031);
 }
 box(o.base,brass,0,1.28,.632,.314,.299,.072,.032,.785);
 box(o.base,steel,0,1.28,.681,.214,.205,.071,.035,.785);
 box(o.base,'!#ce4325',0,1.28,.72,.115,.115,.072,.022,.785);
 for(const s of [-1,1]){
  const p=s>0?o.arm:o.guard;
  const cuff=group(p,s*1.481,1.376,.311,.058*s,-.562);
  band(cuff,leather,0,0,0,.343,.356,.377,0,-.27);
  for(const y of [-.161,.148])band(cuff,y<0?brass:steel,0,y,0,.352+.259*y,.367+.259*y,.079,0,-.064);
  for(let i=0;i<10;i++)egg(cuff,brass,.354*Math.sin(tau*i/10),0,.36*Math.cos(tau*i/10),.036,.036,.036);
  const boot=group(o[s>0?'legR':'legL'],s*.662,.454,.109,.192*s,.15);
  band(boot,leather,0,0,0,.291,.305,.396);
  for(const y of [-.13,.13])band(boot,y<0?steel:brass,0,y,0,.297,.318,.067);
  box(boot,steel,0,.036,.287,.31,.347,.098,.048,.096*s);
  box(boot,rim,0,.016,.336,.127,.127,.027,.011,.785);
 }
 const baldr=new T.CatmullRomCurve3([[-.98,2.77,-.11],[-.963,2.707,.186],[-.801,2.502,.606],[-.524,2.196,.656],[-.174,1.949,.679],[.204,1.662,.666],[.515,1.434,.41],[.732,1.366,.044],[.593,1.55,-.448],[.179,1.848,-.559],[-.233,2.2,-.719],[-.626,2.577,-.715],[-.873,2.714,-.518]].map(a=>v(...a)),true);
 const shellModel=new T.Mesh(body.geometry,body.material);
 const ray=new T.Raycaster();
 const strap=(u,t)=>{
  const pos=baldr.getPointAt(u),dir=baldr.getTangentAt(u);
  const norm=v(pos.x*.72,.21*(pos.y-1.4),pos.z*1.74).normalize(),side=v().crossVectors(dir,norm).normalize();
  pos.addScaledVector(side,.275*(t-.5));
  if(Math.abs(pos.z)>.272&&pos.y<2.6){
   const s=Math.sign(pos.z);
   ray.set(v(pos.x,pos.y,2*s),v(0,0,-s));
   const hit=ray.intersectObject(shellModel,false).find(h=>Math.abs(h.point.z-pos.z)<.169);
   if(hit)pos.z=hit.point.z+.033*s
  }
  return pos.addScaledVector(norm,.011+.016*Math.sin(t*Math.PI)).toArray()
 };
 patch(c,leather,strap,72,10,true);
 for(let f of [.08,.92])tube(c,'#ad6134',Array.from({length:74},(_,i)=>strap(i/74,f)),.01,true);
 for(let i=0;i<31;i++)egg(c,brass,...strap((i+.5)/31,.49),.027,.026,.028);
 // Layered plates follow the shoulder, each with its own rolled edge.
 for(let k=0;k<3;k++){
  const shell=(u,t)=>{
   let ang=u*tau,r=.051+t*(1.22+.17*k+.097*Math.cos(ang)),s=Math.sin(r);
   return [-1.009-.111*k-.652*s*Math.sin(ang)*(.972-.076*k),2.489-.157*k+.556*Math.cos(r)+.101*s*Math.sin(ang),-.056+.67*s*Math.cos(ang)*(1-.087*k)]
  };
  patch(c,k===0?'!#48576c':steel,shell,48,16,true);
  tube(c,k===0?brass:rim,Array.from({length:54},(_,i)=>shell(i/54,1)),.032,true);
  for(let i=0;i<11;i++)egg(c,brass,...shell(i/11,.891),.036,.036,.036);
 }
 for(let i=-1;i<3;i++){
  const p=[-1.17-.175*Math.cos(i*.97),2.979-.045*Math.abs(i),-.031+.213*i];
  horn(c,rim,[[...p,.117],[p[0]-.055,p[1]+.144,p[2]+.019*i,.089],[p[0]-.234,p[1]+.341-.055*i,p[2]+.053*i,.001]],1,.017);
 }
 // Forged sledge with iron counterweight and a wrapped ash haft.
 const h=group(o.weapon,1.427,1.023,.562,-.4,.568,-.12);
 rod(h,hide,[0,-.762,0],[0,1.648,0],.078,.094);
 for(let i=0;i<9;i++)rod(h,i%3?leather:dark,[0,.327+i*.079,0],[0,.403+i*.079,0],.1,.1);
 for(const y of [-.693,-.359,.325,1.082,1.596])rod(h,brass,[0,y-.047,0],[0,y+.047,0],.122,.122);
 box(h,steel,0,-.742,0,.258,.214,.243,.056);
 box(h,steel,0,1.429,0,1.122,.511,.548,.084);
 for(const s of [-1,1]){
  box(h,brass,.368*s,1.429,0,.078,.572,.594,.036);
  box(h,rim,.572*s,1.429,0,.236,.635,.68,.048);
  box(h,steel,.69*s,1.429,0,.119,.563,.612,.032);
  for(const y of [-1,1])for(const x of [-1,1])egg(h,brass,x*.272,1.429+y*.149,s*.272,.033,.033,.033);
  box(h,brass,0,1.429,.261*s,.328,.328,.087,.023,.785);
  box(h,dark,0,1.429,.312*s,.217,.217,.044,.016,.785);
  box(h,'+#ff6c11',0,1.429,.343*s,.104,.104,.031,.012,.785);
 }
 return root
}
