// Blue Mage study proportions in the rig's rest pose.
export function shapeInk(g,joint,region){
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(joint==='Head'){
   if(region==='eye'){
    const s=Math.sign(x);
    x=(x-s*4.38)*1.24+s*4.38;
    y=83+(y-83)*.69+.27*(Math.abs(x)-4.38)
   }
   if(region==='hat'){
    const k=Math.max(0,(y-92)/16);
    x=x*1.38+11*k*k;z*=1.38;y=92+(y-92)*1.52
   }
   x*=.93;z*=.93;y=71+(y-71)*.98
  }else if(joint==='Torso'){
   const k=Math.min(1,Math.max(0,(47-y)/33));x*=1+.17*k;y-=k*(x/25)**2*6
  }else if(joint.startsWith('UpperArm')&&y>51){
   const f=.24*Math.min(1,(y-51)/10);x*=1+f;z*=1+f
  }
  p.setXYZ(i,x,y,z)
 }
}
const colors={
 healer:'ffebc5 13776e edbe69 a2ffdf 53302f 8b5745 b57454',
 warrior:'53729c 9b2331 ecb959 66eeff 472638 994539 da9064',
 ranger:'226053 183f39 c59450 99ff85 763522 d06a30 bb724b',
 paladin:'d9eaff 2746a1 eab54c fff69f f1bf5d fff1bd a86145',
 berserker:'643431 a22b20 c79862 ff9a23 902213 ef5726 c27951',
 pirate:'283859 a52233 f4b953 62f9ea 392039 9f5341 ac6541',
 ninja:'29294e b41539 9885ca ff526e 151332 494574 c0836e',
 bladedancer:'843d85 d83375 ffbe83 ff9eef 391e55 9e4f96 e69372',
 monk:'ae421d f59728 ffc86c 6cffee 332231 674739 935339',
 skylancer:'3587ae 203d82 dfefff 65faff eee6d5 ffffff b76e51',
 beastmaster:'805032 274b42 d9ac6b 86ef84 4b281f 954628 aa5d3b',
 reaper:'312749 181327 b2a4d8 bd81ff 281e39 483861 92706a',
 necromancer:'235043 162a37 c5c69b 49ffab c4ddec fcffea 84978c',
 chronomancer:'724327 1a5762 f9b94c 83ffff 603023 b97239 9b5b3b',
 stormcaller:'344682 453478 afdeff 74ffff b5dfff eefaff 71434a',
 warlock:'5d287f 321743 d9965d f979ff 392043 ab47be ae6851',
 pyromancer:'952233 41172d ff9822 ffdf62 b62518 ff7822 934132'
};
export function inkDetails(cls,{armor:A,silk:B,gold:G,jewel:J,hair:H,strand:S,skin:F,deep:D,ink:K,leather:L,silver:W,iris,sash,oval:o,crystal:d,taper:t,path:p,arc,gear,loop}){
 const palette=colors[cls].split(' ');
 [A,B,G,J,H,S,F].forEach((m,i)=>{m.color.set('#'+palette[i]);m.emissive.copy(m.color)});
 iris.color.copy(J.color);
 const both=fn=>{for(const s of [-1,1])fn(s)};
 function skull(x,y,z,r){
  const f=Math.sign(z);o(W,x,y,z,5*r,5*r,3*r);o(W,x,y-4*r,z,3.3*r,2*r,2*r);
  both(s=>o(K,x+s*2*r,y,z+f*2.6*r,1.6*r,1.9*r,r,s*.22))
 }
 function feather(x,y,z,s,m,k=1){
  t(m,[[x,y,z],[x+5*s*k,y+6*k,z-3],[x+13*s*k,y+12*k,z-6]],3*k,.5)
 }
 function hood(){
  o(B,0,88,-4,15.6,17,14);
  both(s=>{t(A,[[s*13,70,3],[s*14,87,6],[s*8,97,8],[0,101,5]],4.9);
   p(G,[[s*12,71,10],[s*12,86,11],[s*9,91,14],[0,95,15]],.67)});
  d(J,0,92,15,2,3.5)
 }
 function mask(m){o(m,0,75,9,11.7,5.7,6);p(G,[[-10,79,12],[0,76,15],[10,79,12]],.53)}
 function head(){
  switch(cls){
  case 'healer':
   o(A,0,92,-2,14.5,8,14);loop(B,0,90,0,14.5,14,1.65);
   both(s=>{t(A,[[s*11.8,91,3],[s*14.7,85,-2],[s*14,72,-6]],2.6);
    p(G,[[s*12,89,6],[s*8,89,12],[0,88.5,14.2]],.6);d(J,s*13,79,6,1.2,2.5)});
   d(G,0,91,14.7,2.3,3.6);d(J,0,91,15.4,1.5,2.5);break;
  case 'warrior':
   loop(G,0,89,0,13.7,13.8,1.4);d(J,0,89,15,2.5,3.4);
   both(s=>{o(A,s*13,86,0,3,6,6);for(let j=0;j<3;j++)feather(s*13,85+j*3,-j*2,s,j===1?G:W,.66)});break;
  case 'ranger':hood();feather(-12,90,0,-1,G,1.1);feather(-13,87,1,-1,A);break;
  case 'reaper':hood();mask(K);skull(0,76,13,1.05);both(s=>t(W,[[s*12,78,6],[s*15,85,7],[s*14,96,3]],2));break;
  case 'paladin':

   loop(G,0,89,0,14,14,1.16);both(s=>{for(let j=0;j<4;j++)feather(s*12,83+3*j,0,s,j===3?G:A,.7+j*.1)});d(G,0,92,14,3,6);break;
  case 'berserker':
   both(s=>{t(G,[[s*11,90,0],[s*22,94,1],[s*26,103,2],[s*23,110,2]],5);
    for(let j=0;j<4;j++)t(j%2?S:H,[[s*(j+1)*2,92,2],[s*j*4,102,-3],[s*j*5,114-j*3,-12]],4);
    t(H,[[s*6,78,10],[s*6,71,11],[s*4,62,13]],5)});loop(D,0,90,0,14,14,2);break;
  case 'pirate':
   o(D,0,97,0,17,10,15);both(s=>{o(A,s*10,95,0,18,3,16,s*.38);p(G,[[0,91,15],[s*15,97,12],[s*26,102,0]],1)});
   skull(0,98,15,1);feather(-13,100,-2,-1,B,1.4);o(K,5,83,14,4,3.6,1.5);p(L,[[-9,90,12],[5,83,15],[12,81,7]],.7);arc(G,-14,78,2,2.6,.64);break;
  case 'ninja':mask(D);loop(B,0,90,0,14,14,2.5);o(G,0,90,14,5,2.4,1);d(K,0,90,15,1.5,2);
   sash(1,0,90,-13,20,17,4);break;
  case 'monk':o(H,0,101,-4,6.4,7,6.4);loop(G,0,97,-4,5,5,1.3);loop(B,0,89,0,13.7,13.7,1.9);
   both(s=>arc(G,s*13,78,3,2.8,.65));break;
  case 'bladedancer':
   both(s=>{arc(G,s*13,84,0,5,1);d(J,s*14,76,4,1.5,4);
    t(H,[[s*9,92,-6],[s*19,91,-12],[s*21,71,-17],[s*33,63,-18]],6);
    feather(s*13,90,0,s,B,.85)});d(G,0,89,14,2,4);break;
  case 'skylancer':
   o(A,0,94,-1,14,9,14);loop(W,0,91,0,14,14,1.25);t(B,[[0,100,6],[0,111,-2],[0,105,-23]],5);
   both(s=>{for(let j=0;j<3;j++)feather(s*12,84+j*3,1,s,W,.7+j*.15)});break;
  case 'beastmaster':
   o(A,0,95,-3,16,11,15);o(G,0,93,12,8,4,5);o(K,0,94,16,4,2.4,2);
   both(s=>{d(A,s*11,103,-3,5,10,-s*.36);o(J,s*7,98,10,3,1.3,1.4,s*.34);t(W,[[s*8,94,12],[s*10,90,14],[s*9,85,14]],1.8)});break;
  case 'necromancer':
   both(s=>{t(G,[[s*11,89,0],[s*16,99,0],[s*14,110,-2]],3);t(G,[[s*14,95,0],[s*23,100,0],[s*25,107,0]],2);d(J,s*14,77,3,1.35,4)});
   skull(0,93,13,1.04);break;
  case 'chronomancer':
   o(B,0,101,0,13,13,13);o(A,0,93,0,20,1.6,19);loop(G,0,110,0,9.5,9.5,1);
   both(s=>{arc(G,s*5,96,13,4.25,1);o(J,s*5,96,13,3.4,3.4,1)});gear(0,101,-13,5,9);break;
  case 'stormcaller':
   both(s=>{for(let j=0;j<4;j++)t(j%2?H:S,[[s*(2+j*2),92,2],[s*(6+j*3),99,0],[s*(3+j*5),111-j,-5]],3.6);
    p(J,[[s*12,84,0],[s*23,92,0],[s*18,93,0],[s*26,103,0]],1.3)});break;
  case 'warlock':
   both(s=>{t(D,[[s*10,90,0],[s*23,91,0],[s*23,105,-3],[s*15,114,0]],5);
    loop(G,s*23,100,-2,3.65,3.65,.9);d(J,s*14,79,4,1.6,5)});d(G,0,91,14,4,6);d(J,0,91,16,2,4);break;
  case 'pyromancer':
   both(s=>{for(let j=0;j<5;j++)t(j%2?S:H,[[s*j*2,91,4],[s*(5+j*2),100-j,-3],[s*(1+j*4),116-j*4,-8]],4);feather(s*12,85,0,s,G,.7)});loop(G,0,89,0,14,14,.9);break;
  }
 }

function body(){
  if(cls==='healer'){
   o(L,-7,41,-13,8,6,3);o(A,-7,43,-15,8,3.5,1.7);
   for(const x of [-12,-8])p(W,[[x,40,-13],[x,49,-13]],1.75);
   d(J,-7,41,-16,1.6,2.3);
  }else if(cls==='ranger'){
   o(L,0,50,-16,6,17,6,-.44);
   for(let i=0;i<4;i++){p(G,[[-7+i*2,52,-16],[-16+i*2,73,-17]],.58);d(B,-16+i*2,73,-17,1.8,5,.44)}
  }else if(cls==='chronomancer'){
   gear(0,52,-17,10,14);gear(-10,40,-18,5,9);p(J,[[-5,55,-19],[0,52,-19],[2,59,-19]],.8)
  }else if(cls==='monk'){
   for(let i=0;i<23;i++){const a=i*6.283/23;o(i%4?L:G,14*Math.sin(a),62-8*Math.cos(a),12*Math.cos(a),2.35,2.35,2.35)}
   arc(G,0,50,-16,9,1.2);d(J,0,50,-16,4,7)
  }else if(cls==='pirate'||cls==='necromancer'||cls==='reaper'){
   skull(0,53,-16,1.7);
   both(s=>{if(cls==='pirate')p(W,[[-10*s,41,-16],[10*s,61,-16]],1.2);
    else {skull(15*s,62,7,.83);t(G,[[s*14,59,-3],[s*22,66,-4],[s*24,76,-4]],2.7)}})
  }else if(cls==='warlock'){
   o(K,0,51,-16,11,6,3);o(J,0,51,-19,5,5,2);d(K,0,51,-21,1.5,4);
   both(s=>{d(A,20*s,55,-12,4,10,-s*.86);d(G,23*s,58,-12,1.2,6,-s*.86)})
  }else if(cls==='beastmaster'||cls==='berserker'){
   for(let j=0;j<22;j++){const a=j*6.283/22,x=Math.sin(a),z=Math.cos(a);t(j%3?A:G,[[x*13,67,z*10],[x*19,63,z*13],[x*22,53-4*Math.cos(j),z*16]],3.4)}
   for(let i=-1;i<=1;i++)d(W,i*5,46,-17,1.6,9,-.48)
  }else if(cls==='stormcaller'){
   both(s=>p(J,[[0,60,-13],[18*s,55,-16],[11*s,50,-16],[24*s,44,-20]],1.45));
   d(G,0,50,-17,3,9,-.35)
  }else if(cls==='pyromancer'){
   for(let j=-3;j<=3;j++)t(j%2?J:S,[[j*3,37,-18],[j*4,48,-17],[j*6,63-Math.abs(j)*4,-16]],3.2)
  }else if(cls==='ninja'||cls==='bladedancer'){
   if(cls==='ninja'){
    sash(-1,6,65,-12,24,39,8);
    sash(-1,7,65,-13,15,31,5);
   }else both(s=>sash(s,9,60,-13,19,37,9));
   for(let j=0;j<4;j++)d(j%2?G:J,0,51,-17,1.7,10,j*.785)
  }else{
   arc(G,0,51,-16,8,.94);d(J,0,51,-17,3.5,7);
   both(s=>{for(let j=0;j<3;j++)feather(s*(6+j*2),46+j*4,-15,s,cls==='warrior'?G:W,cls==='warrior'?.54:1.12)})
  }
 }
function shoulder(s){
  const x=15*s;
  if(['ninja','monk','bladedancer','ranger','pirate'].includes(cls)){
   o(cls==='monk'?F:B,x,60,0,6.3,6.7,7.5);
   loop(cls==='monk'?L:G,x,57,0,6.7,7.6,.76);
   if(cls==='ranger'||cls==='bladedancer')for(let j=0;j<3;j++)
    t(j===1?A:B,[[x,64,1],[x+s*4,60-j,3],[x+s*(6+j*2),51+j*2,1]],2.7);
   if(cls==='pirate'){
    o(G,x,63,0,7,2.8,8);for(let i=0;i<6;i++){const a=i*.55;t(G,[[x+s*6*Math.cos(a),63,7*Math.sin(a)],[x+s*7*Math.cos(a),59,8*Math.sin(a)],[x+s*8*Math.cos(a),54,9*Math.sin(a)]],1)}
   }
   return
  }
  o(A,x,61,1,8.2,6.4,9,s*.24);loop(G,x,60,1,8.2,9,.66);
  if(['paladin','warrior','skylancer'].includes(cls)){
   o(A,x,56,1,7.6,4.2,8.6,s*.19);loop(G,x,55,1,7.7,8.6,.69);d(J,x,61,10,2.3,3.2);
   if(cls!=='warrior')for(let j=0;j<3;j++)feather(x,60+2*j,1,s,j===2?G:W,.64+.14*j)
  }else if(cls==='pyromancer'||cls==='stormcaller'||cls==='warlock'){
   for(let j=0;j<3;j++){
    const m=j===1?J:cls==='pyromancer'?S:B;
    if(cls==='stormcaller')d(m,x+s*j*3,65-j,1,2.7,7,-s*.72);
    else t(m,[[x+s*j*2,61,1],[x+s*(5+j*2),66-j*2,1],[x+s*(6+j*3),74-j*3,0]],2.9)
   }
  }else if(cls==='chronomancer')gear(x,61,10,4,8)
 }
 function chest(){
  if(cls==='healer'){
   both(s=>{p(B,[[s*11,66,5],[s*7,58,11],[s*7,35,13]],2.1);p(G,[[s*10,65,6],[s*5,58,12],[s*5,35,14]],.42)});
   p(G,[[0,61,12],[0,49,13]],1.5);p(G,[[-5,56,13],[5,56,13]],1.51);d(J,0,56,14,1.2,2);
  }else if(['warrior','paladin','skylancer'].includes(cls)){
   both(s=>{for(let i=0;i<3;i++)t(i===2?G:W,[[s*2,58-i,11],[s*8,59-i*1.6,10],[s*14,66-i*2,7]],1.25)});
   d(G,0,51,11,2,5)
  }else if(['ranger','pirate','beastmaster','berserker','ninja'].includes(cls)){
   p(L,[[-13,65,7],[-6,58,11],[11,43,7]],2.2);d(G,6,48,10,2,2.6);
   if(cls==='ninja')loop(B,0,70,0,13,11,3.3,3)
  }else if(cls==='bladedancer'||cls==='monk'){
   if(cls==='bladedancer')both(s=>sash(s,8,43,12,10,21,5));
   else both(s=>t(B,[[0,44,11],[s*13,35,12],[s*23,21,6]],3.1));
  }else if(cls==='chronomancer'){
   gear(0,55,12,4,8);arc(G,9,50,9,5,.45,3.15,3.14)
  }else if(cls==='necromancer'||cls==='reaper'){
   skull(0,58,13,1.1);both(s=>{for(let i=0;i<3;i++)p(W,[[s*2,52-i*3,11],[s*7,54-i*3,10],[s*11,58-i*3,7]],.7)})
  }else{
   for(let j=-2;j<=2;j++)d(j%2?G:J,j*3,35-Math.abs(j)*2,13,1.2,4,-j*.17)
  }
 }

 return {head,body,shoulder,chest}
}
