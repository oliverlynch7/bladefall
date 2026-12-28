import {tone} from './npc-ink.js?v=2412a';
const gold='#f0ba62',cream='#fff0c9',ink='#251627';
export function portrait(p,b){
 const {hair:h,skin,cut,chin,hat,cloth:c,metal:m,accent:a,leather:l}=p;
 const {joint,part,oval,round,band,line,box,gem,ring}=b;
 const white=p.ghost?'#ddffff':'#fff6e8',dark=tone(h,.53),shine=tone(h,1.58),brow=tone(h,.4);
 const wide=p.width>1.11,old=hat==='temples'||['recede','bald'].includes(cut);
 const W=wide?16:14.9,H=p.height>1.03?17.5:16.6,D=13.8;
 const faceZ=(x,y)=>D*Math.sqrt(Math.max(.01,1-(x/W)**2-((y-83)/H)**2));
 joint('Head','Torso',0,66,0);
 round(skin,0,83,0,W,H,D,0,0,0,.42);
 const lip=faceZ(0,75);
 for(const s of [-1,1]){
  oval(skin,s*W,81,0,2.55,3.45,2.6,s*-.28);
  oval(tone(skin,.64),s*(W+.55),81.3,2,1.26,1.98,1,s*-.28,0,0,.03);
  if(p.lashes||['stud','tricorn','lens','pins'].includes(hat))ring(gold,s*(W+.75),77.3,1.7,1.56,2,1.5);
  if(p.lashes||p.gesture==='fret'||p.id==='hugo')for(let i=0;i<3;i++){
   const x=s*(7.6+i*1.15),y=78+(i%2)*.6;
   oval(tone(skin,.52),x,y,faceZ(x,y)+.12,.26,.24,.24,0,0,0,0);
  }
  if(old)for(let i=0;i<2;i++)line(tone(skin,.64),[[s*8,78-i,faceZ(8,78-i)+.12],[s*10,78.5-i,faceZ(10,78.5-i)+.1]],[.17,.05],0);
  const k=s>0?'L':'R',x=s*6.15,y=82,z=faceZ(x,y),theta=.41*s;
  const ey=(p.lashes?2.81:p.rest==='c'?1.94:old?2.11:2.42)*(1+.037*((p.seed%5)-2));
  joint('Eye'+k,'Head',x,y,z);
  oval(ink,x,y+.25,z,4.4,ey+.52,.87,.165*s,theta,0,0);
  oval(white,x,y,z+.33,4.08,ey,.84,.148*s,theta,0,0);
  if(p.lashes)line(ink,[[x+s*1.8,y+2.45,z-.5],[x+s*4,y+2,z-1.55],[x+s*5.35,y+3.3,z-2.6]],[.72,.6,.03],0);
  joint('Iris'+k,'Eye'+k,x,y,z);
  const iris=p.ghost||p.rest==='c'?tone(p.eye,1.7):p.eye;
  for(const [color,sx,sy,depth,rw,rh,rd] of [
   [ink,-.33,.05,1.05,2.25,ey*1.02,.51],[iris,-.33,.02,1.25,1.97,ey*.91,.5],
   [ink,-.45,.36,1.58,1.35,ey*.68,.38],['#ffffff',-.94,1.25,1.98,.65,.72,.23],
   [white,.31,-.9,1.86,.26,.28,.16]
  ])oval(color,x+sx*s+Math.sin(theta)*depth,y+sy,z+Math.cos(theta)*depth,rw,rh,rd,.05*s,theta,0,0);
  joint('Brow'+k,'Head',x,86.4,z);
  const thick=p.lashes?.6:wide?1.05:.83;
  line(brow,[[s*2.15,85.91,14.37],[s*5.5,86.62,13.71],[s*8.3,86.95,12.63],[s*11,86.81,10.3]],[.58,thick,thick*.9,.08],.09,6);
  part('Head');
 }
 // Small articulated lips sit in front of the beard and under the nose.
 oval(tone(skin,.91),0,78.9,13.25,wide?1.83:1.26,1.25,1.45,0,0,0,.07);
 const depth=lip+.6;
 joint('Jaw','Head',0,75,depth);
 oval('#401728',0,75,depth,3.28,2.24,.52,0,0,0,0);
 oval('#ea816e',0,73.91,depth+.42,2.09,.81,.21,0,0,0,0);
 oval(white,0,76.26,depth+.43,2.5,.59,.21,0,0,0,0);
 for(const s of [-1,1]){
  joint('Lip'+(s>0?'L':'R'),'Head',0,75,depth);
  line('#50212a',[[0,75,depth+.04],[s*2,75,depth-.03],[s*3.7,75,depth-.38]],[.33,.37,.12],0);
 }
 part('Head');
 if(chin!=='none'){
  const long=chin==='long'||chin==='fork',size=long?chin==='fork'?11:15:chin==='point'?7:3;
  if(chin!=='brush'&&chin!=='wisps')oval(h,0,70,6,10,size*.44+2.53,5.56,0,0,0,.33);
  for(const s of [-1,1]){
   if(chin!=='brush'&&chin!=='point'){
    const end=chin==='fork'?s*4:0;
    line(h,[[s*(W-1.7),82,4],[s*11,75,6],[s*7,71.4,8.4],[end,68-size,10]],[1.6,3.6,3.65,.15],.29,10);
    line(shine,[[s*11,74,9.25],[s*8,71,11.65],[end,68-size,10]],[.1,.78,.01],.05,8);
   }
   if(chin!=='jaw'&&chin!=='short'){
    const big=chin==='brush'||chin==='wisps';
    line(h,[[0,77.45,13.4],[s*3,77.61,13.24],[s*6,77,12.3],[s*(big?11:8),big?77:74,10]],[.46,big?1.39:.74,big?1.68:.9,.08],.12,8);
   }
  }
  if(chin==='long'||chin==='point')line(shine,[[0,72.2,10],[0,68,11],[0,68-size,11.8]],[1.35,3,.1],.18,7);
 }
 // Hair silhouettes. Taper the tips and add a narrower highlight along the comb.
 function lock(path,r,color=h){
  line(color,path,r,.34,8);
  line(shine,path.map(([x,y,z],i)=>[x+.4,y+.32,z+r[i]*.9]),r.map((v,i)=>i===0?.08:v*.16),.03,8);
 }
 const covered=['hood','veil','cap','brim','tricorn','helm','plume','visor'].includes(hat);
 const bound=['band','circlet','goggles','scarf','crown'].includes(hat);
 const cropped=covered||['buzz','bald','recede'].includes(cut);
 oval(dark,0,85,-4.2,W+1,cropped?14:17,11.55);
 if(!covered&&cut!=='bald'&&cut!=='recede')round(h,0,91,-.6,W+1.16,cut==='buzz'?10:12.7,14.1);
 for(const s of [-1,1]){
  const gray=hat==='temples'||p.id==='rose'||p.id==='roland'||p.id==='anvil';
  line(gray?'#beb4a6':h,[[s*10,94,3],[s*(W-1),88,4],[s*(W-1.5),80,6]],[3,2.85,.25],.25,7);
  if(!covered&&['shag','mop','wave','curl'].includes(cut))for(let i=0;i<3;i++)
   lock([[s*9,94-i*3,3-i*4],[s*(W+.1),87-i*3,3-i*4],[s*(W+3),81-i*3,2-i*4]],[3.5,3.35,.1],i===1?dark:h);
  if(!covered&&['braid','bun'].includes(cut))lock([[s*10,94,6],[s*13.8,86,6],[s*12.9,76,8.6]],[2.4,1.92,.03]);
  if(cropped&&!covered&&cut!=='buzz')lock([[s*6,96,-4],[s*12,95,2],[s*(W+3),89,1]],[3.2,3.8,.1]);
 }
 if(!covered&&!bound&&['sweep','wave','shag','mop','bun','braid'].includes(cut)){
  const low=['mop','shag'].includes(cut),flip=p.seed%2?1:-1;
  for(let i=0;i<4;i++){
   const x=flip*(9-i*4),z=12-Math.abs(x)*.26;
   lock([[flip*(6-i*3),99,3],[x*.8,98-i,9],[x-flip*5,94-i,z+1.65],[x-flip*8,low?86+i*.74:90+i*.48,z]],[3,4,3,.07],i%2?h:tone(h,.81));
  }
  lock([[3*flip,98,6],[11*flip,94,8],[15*flip,85,6]],[3.8,3.35,.12]);
  if(cut==='wave')lock([[-9,95,7],[-7,103,7],[5,105,4],[14,101,-2]],[2.6,5,4,.1]);
 }
 if(cut==='curl'&&!covered)for(let i=-3;i<=3;i++){
  const y=(bound?98:94.5)+Math.cos(i*4)*1.9,x=i*4.35,z=11-.034*x*x;
  oval(i%2?h:shine,x,y,z,4.15,4.64,4.1);oval(h,x+.8,y-.3,z+1.54,3.42,3.68,3.45);
 }
 if(!covered&&['crest','slick'].includes(cut))for(let i=-2;i<=2;i++){
  const y=(cut==='crest'?110:103)-Math.abs(i)*3;
  lock([[i*4,92,10],[i*4,98,9],[i*4,y,3],[i*4+3,y-1,-8]],[1.7,3.22,3.39,.09]);
 }
 if(cut==='bun'&&!covered){oval(h,0,100,-8,9.2,9,9);band(a,0,97,-8,[[0,9,9],[2,9.4,9]]);}
 if(bound&&['shag','mop','braid','sweep','bun'].includes(cut)){
  for(let i=-1;i<=1;i++)lock([[i*6,92,10],[i*6+2,98,10],[i*6+4,103,3]],[2.4,3.4,.07]);
 }
 if(cut==='bob'){
  for(let i=-4;i<=4;i++){
   const a=i*.49,k=Math.sin(a);
   lock([[9*k,95,-8*Math.cos(a)],[12*k,88,-12*Math.cos(a)],[13*k,75,-12*Math.cos(a)],[11*k,71+i*.73,-10*Math.cos(a)]],[3.8,5,4,1.2])
  }
  for(let i=0;i<5;i++)lock([[-5+i*2,99,7],[i*3,93,12],[5+i*2,86+i,11]],[2.6,3.1,.18]);
 }
 if(cut==='bunches'||cut==='pony'){
  const single=cut==='pony';
  for(const j of single?[0]:[-1,1]){
   oval(h,j*13,96,-9,7,6,6);oval(a,j*16,94,-12,5,4,5);
   lock([[j*16,94,-13],[j*19,98,-18],[j*20,86,-20],[j*20-4,single?64:74,-19],[j*24,single?57:71,-20]],[3,6,6,4,.1]);
  }
  for(let k=-2;k<=2;k++)lock([[k*4,94,9],[k*3,100,3],[k*3,99,-9]],[2.1,3.3,1])
 }
 if(cut==='coils')for(let j=0;j<10;j++){
  const a=.7*j;
  oval(j%2?shine:h,13*Math.sin(a),95+Math.sin(j*3)*2,10*Math.cos(a),5.4,7,5.5);
  if(j>2&&j<8)oval(h,13*Math.sin(a),81,12*Math.cos(a),6,11,6);
 }
 if(cut==='braid'){
  for(let i=0;i<6;i++)oval(i%2?h:shine,14.75-i*.6,79-i*4.3,4+i*1.55,3.7-i*.26,4,3.6,i%2?.45:-.45);
  oval(a,11.5,55,12.8,2.6,1.54,2.6);gem(h,11,51.5,13,2.2,4.1,2.15);
 }
 headwear(p,b,W);
}
function headwear(p,b,W){
 const {hair:h,skin,cut,chin,hat,cloth:c,metal:m,accent:a,leather:l}=p;
 const {oval,round,band,line,box,gem,ring}=b;
 if(['lens','glasses','monocle','loupe','goggles'].includes(hat)){
  const up=hat==='goggles',bi=up||hat==='glasses',y=up?95:82,z=up?14.5:15.4;
  if(up)band(l,0,92,0,[[0,W+2,15],[6,W+1,14]]);
  for(const s of bi?[-1,1]:[1]){
   const x=s*6.5;
   if(up||hat==='loupe')oval(up?'#275069':'#567579',x,y,z,4.9,4.9,2);
   ring(l,x,y,z+.2,5.2,5.2,6);ring(gold,x,y,z+.65,4.96,4.96,5.2);
   line('#f8ffff',[[x+.6,y+3.7,z+1.68],[x+2.1,y+3,z+1.9],[x+3,y+1.56,z+2]],[.08,.39,.13],0);
   if(!bi)line(gold,[[x+4,y-3,z],[x+7,71,10],[x+9,78,1]],.25,.08,12);
   else line(l,[[x+5*s,y,z],[s*16,y+1,2]],.46);
  }
  if(bi)line(gold,[[-1.6,y,z],[0,y+1,z],[1.6,y,z]],.48);
 }
 if(['band','scarf','circlet','crown','visor','helm','plume'].includes(hat)){
  const crown=hat==='crown',armor=['helm','plume','visor'].includes(hat),k=armor?m:hat==='band'?a:crown?l:c;
  if(armor){
   band(m,0,89,0,[[0,18.5,16.6],[9,17.2,15.3],[15,10,10],[17,1,1]]);
   for(const s of [-1,1])line(m,[[s*15,93,6],[s*16,82,5],[s*13,74,5]],[3,2.9,.62]);
  }
  band(k,0,90,0,[[0,W+3,16.8],[crown?7:4,W+3,16.8]]);
  if(hat!=='band')band(gold,0,90,0,[[0,W+3.2,17.1],[1,W+3.2,17.1]],.16);
  gem(gold,0,92,17,3.1,4.24,1.1);gem(a,0,92,18,2,2.92,1.12);
  if(crown)for(let i=0;i<10;i++){
   const t=i*Math.PI/5,x=Math.sin(t),z=Math.cos(t);
   gem(m,18*x,100,16*z,4.6,i%2?7:13,4.65);gem(a,21*x,100,19*z,1.9,4.5,1.8);
  }
  if(hat==='plume')line(c,[[0,104,0],[0,111,-4],[0,110,-14],[0,98,-22]],[2,4.9,4,.1],.41,12);
  if(hat==='scarf')for(const s of [1,-1])line(a,[[-14,91,-1],[-20,91+3*s,-2],[-25,90+6*s,-2]],[2.3,3,.1]);
 }
 if(hat==='brim'||hat==='cap'||hat==='tricorn'){
  const tri=hat==='tricorn',cap=hat==='cap',k=hat==='brim'?'#b47e3e':c;
  band(k,0,92,0,[[0,18,16],[7,18,16],[13,14,11,0,cap?5:0],[14,2,2,0,cap?7:0]]);
  band(l,0,93,0,[[0,18.4,16.5],[4,18.4,16.5]]);
  if(cap)oval(tone(c,.67),-1,92,9,18.5,1.45,13,0,-.15);
  else band(k,0,92,0,[[0,24,21],[1.5,25,22],[2,24,21]]);
  if(tri)for(const s of [-1,1]){
   box(k,s*10,98,13,12.2,5.6,1.1,s*.17,s*.5);line(gold,[[0,102,19],[s*21,106,8]],.68);
  }
  gem(gold,0,98,tri?20:17,3.1,3.8,1.2);
 }
 if(hat==='veil'||hat==='hood'){
  const fabric=hat==='veil'?tone(c,.75):c;
  band(fabric,0,91,-2,[[0,20,19],[6,19,18],[13,14,13],[18,1,1,-4]]);
  for(const s of [-1,1]){
   line(fabric,[[s*15,96,3],[s*17,84,1],[s*16,70,-3],[s*20,61,-6]],[4.5,5,5,1],.38,9);
   line(a,[[s*17,70,3],[s*17,87,7],[s*12,93,13],[0,95,16]],.8,.16,9);
  }
 }
 if(hat==='scar'||hat==='bruise'){
  for(const i of [0,1])line(tone(skin,.49),[[-8-i*1.45,79,10.7-i],[-10-i*.8,75,8.5-i*.5]],[.57,.04],0);
 }
 if(hat==='patch'){
  oval(l,-6.3,82,14.5,5.15,4.51,1.32,0,-.42);
  line(l,[[-15,78,6],[-6,82,14.7],[2,87,14.8],[14,93,8]],.72,.08,9);
 }
 if(hat==='pencil')line('#ffc35a',[[-14,80,2],[-19,95,5]],.82);
 if(hat==='pins')for(const i of [-1,1]){
  line(gold,[[5*i,98,-5],[14*i,107,-7]],.57);
  gem(a,14*i,107,-7,1.7,2.2,1.7);
 }
 if(hat==='feather'){
  line(a,[[-13,91,3],[-20,99,2],[-22,110,1]],[.4,3.15,.1],.23,10);
  line(gold,[[-13,90,5],[-19,99,5],[-22,110,1]],[.6,.4,.01]);
 }
 if(hat==='flowers'){
  for(const i of hat==='flowers'?[0,1,2]:[0]){
   const x=-13+i*2.6,y=90+i*2,z=10+i*1.35;
   for(let j=0;j<5;j++)oval(cream,x+Math.sin(j*1.257)*1.5,y+Math.cos(j*1.257)*1.5,z,1.27,1.27,1.1);
   oval(gold,x,y,z+1,1,1,1);
  }
 }
}
