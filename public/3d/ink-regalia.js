import {mastery} from './ink-mastery.js?v=2444';
export function regalia(cls,tier,parts){
 const {armor:A,silk:B,gold:G,jewel:J,leather:L,silver:W,deep:D,oval:o,crystal:d,path:p,taper:t,loop,arc,gear,crest,group,surface}=parts;
 const royal=tier===2;
 const color=window.BFClassLooks.palette(cls,tier);
 for(const [m,key] of [[A,'armor'],[B,'cloth'],[G,'metal'],[J,'accent'],[L,'leather'],[W,'inlay']]){
  m.color.set(color[key]);m.emissive.copy(m.color)
 }
 if(royal)J.emissiveIntensity=1.45;
 const both=f=>{for(const s of [-1,1])f(s)};
 function shoulders(s){
  const x=s*16;
  if(cls==='monk'){
   for(let j=0;j<7;j++)o(j%2?L:G,x+6*Math.cos(j),61,7*Math.sin(j),1.8,1.8,1.8);
   return
  }
  if(cls==='ninja'||cls==='bladedancer'){
   for(let i=0;i<(royal?3:2);i++)d(i===1?G:A,x+s*i*2,62-i*2,6,2,5,-s*.43);
   return
  }
  o(B,x,64,0,8,4,9);loop(G,x,64,0,8,9,.72);crest(x,63,9,2.4);
  if(royal)loop(W,x,61,0,8,9,.42)
 }
 // Keep the underlying hood, tricorn, topknot or mask visible at every rank.
 function head(){
  const n=royal?3:2;
  both(s=>{
   switch(cls){
    case 'healer':
     for(let j=0;j<n;j++){
      const x=s*(10+j*2.6);
      t(j===1?W:G,[[x,89,8-j*4],[x+s*1.4,94+j*1.5,6-j*4],[x+s*2,99+j*2,1-j*4]],1.65);
     }
     d(J,s*12,88,10,2,4,s*.21);
     if(royal)d(G,s*4,96,12,2.3,8,s*.35);break;
    case 'warrior':
     for(let i=0;i<n;i++)d(i===1?G:A,s*(10+i*3),92+i*2,6,3,7+i,-s*.34);
     if(royal)d(G,13*s,81,5,2.8,8,-s*.15);break;
    case 'berserker':
     t(D,[[s*14,88,4],[s*25,94,4],[s*29,royal?112:105,1]],4.3);
     if(royal)t(J,[[s*19,90,8],[s*27,99,6],[s*29,112,2]],1.5);break;
    case 'pirate':
     if(s===-1)for(let j=0;j<n;j++)t(j%2?parts.cream:parts.crimson,[[-12,99,-3],[-24,111,-5],[-30-j*3,111-j*5,-8]],3,.52);
     if(royal)d(G,s*12,97,13,2,5,-s*.6);break;
    case 'ninja':
     if(royal){d(A,s*10,78,9,3.5,6,s*.2);d(J,s*9,78,12,1,3,s*.36)}
     else d(G,s*12,87,6,1.45,5,-s*.5);break;
    case 'bladedancer':
     for(let j=0;j<n;j++)d(j===1?J:G,s*(13+j*2),91-j,5,1.6,6,-s*(.4+j*.35));break;
    case 'reaper':
     t(W,[[s*13,83,4],[s*19,98,3],[s*12,royal?113:105,1]],2.9);
     if(royal)d(J,s*12,99,10,1.8,6,-s*.26);break;
    case 'paladin':
     for(let j=0;j<n;j++)d(j===1?J:G,s*(4+j*4),94-j,13-j*2,2.2,(royal?12:8)-j,-s*(.2+j*.32));break;
    case 'monk':
     for(let j=0;j<n;j++)o(j===1?G:J,s*13,83-j*2.8,5,1.25,1.4,1.3);
     if(royal)o(G,s*4,98,0,1.55,1.55,1.55);break;
    case 'ranger':
     if(s===-1)for(let i=0;i<n;i++)t(i===1?B:A,[[-12,90,0],[-19,95,-3],[-20-i*4,105-i*3,-9]],2.7,.48);break;
    case 'beastmaster':
     t(G,[[s*11,95,1],[s*21,104,0],[s*18,royal?120:112,-3]],3);
     for(let i=0;i<n;i++)t(G,[[s*19,99+i*4,1],[s*(24+i*2),102+i*4,1],[s*(24+i*2),107+i*4,1]],1.5);break;
    case 'skylancer':
     for(let j=0;j<n;j++)t(j===1?G:W,[[s*12,90,1],[s*18,96,-4],[s*(20+j*4),109-j*4,-12]],2.4,.4);break;
    case 'mage':
     for(let i=0;i<n;i++)d(i%2?G:J,s*(17+i*2),98+i*2,3-i*3,2,7+i,-s*.7);
     if(royal){p(G,[[s*24,92,1],[s*25,84,1],[s*24,80,1]],.44);d(J,s*24,77,1,1.65,4)}
     break;
    case 'pyromancer':
     for(let i=0;i<n;i++)t(i===1?G:J,[[s*12,90,0],[s*(19+i),98,-i*3],[s*(16+i*4),112-i*4,-10]],2.4,.53);break;
    case 'stormcaller':
     p(J,[[s*12,93,6],[s*20,100,4],[s*15,100,3],[s*22,112,0]],1.15);
     if(royal)d(W,s*11,102,-1,2,14,-s*.22);break;
    case 'warlock':
     for(let i=0;i<n;i++)d(i===1?J:G,s*(7+i*4),96-i*3,10-i*2,2,7,-s*.42);break;
    case 'necromancer':
     for(let i=0;i<n;i++)d(i===1?J:parts.cream,s*(7+i*3),94-i,9,1.75,7,-s*.35);break;
    case 'chronomancer':
     gear(14*s,87,6,4,8);
     if(royal){gear(11*s,104,9,6,10);d(J,12*s,110,11,1.4,4)}break
   }
  })
 }
 function adept(){
  both(s=>{
   // Fitted shoulder emblems and mantle edging.
   const gem=(m,x,y,w,h,a)=>d(m,x*s,y,-5,w,h,-s*a);
   switch(cls){
    case 'healer':{
     const wing=(u,v)=>[s*(11+u*16+v*4),70-14*v-8*u*u+6*Math.sin(Math.PI*v),-5+16*Math.sin(v*Math.PI*.8)];
     surface(A,wing,10,12);
     for(const side of [0,1])p(G,[wing(side,0),wing(side,.5),wing(side,1)],.8);
     for(let j=0;j<5;j++)d(j%2?G:W,s*(15+j*3),64-j*1.65,9,2.35,6,-s*.6);
     break;
    }
    case 'mage':
     for(let j=0;j<3;j++){gem(j===1?J:A,18+j*4,70-j*3,3.7,12-j,.28+j*.28);gem(W,18+j*4,70-j*3,1,8,.28+j*.28)}
     break;
    case 'pyromancer':
     for(let i=0;i<3;i++){
      d(A,s*(18+i*3),67-i*3,2,6,12-i,-s*(.4+i*.25));
      d(G,s*(18+i*3),67-i*3,6,2,10-i,-s*(.4+i*.25));
      d(J,s*(18+i*3),67-i*3,7,.9,7-i,-s*(.4+i*.25))
     }break;
    case 'warrior':
     for(let i=0;i<3;i++)gem(i===1?G:A,18+3*i,70-i*4,3.3,10,.55+i*.3);
     break;
    case 'paladin':
     gem(A,20,65,8,13,.18);d(G,20*s,65,2,3,10,-s*.18);d(J,20*s,68,4,2,3);break;
    case 'berserker':case 'beastmaster':
     for(let i=0;i<4;i++)gem(i%2?G:D,17+3*i,66-i*3,3,12-i,.31+.3*i);break;
    case 'pirate':
     for(let i=0;i<5;i++)p(G,[[s*(12+i*2),65,7],[s*(18+i*2),62,4],[s*(20+i*2),54,1]],.75);
     gem(B,21,58,6,15,.4);break;
    case 'skylancer':case 'ranger':
     for(let i=0;i<4;i++)t(i%2?A:G,[[12*s,62-i*2,-5],[24*s,66-i*4,-6],[s*(28+i),77-i*6,-10]],3.6,.35);break;
    case 'ninja':
     for(let i=0;i<2;i++)gem(i?D:G,17+i*2,65,2,16,.55);break;
    case 'bladedancer':
     for(let i=0;i<6;i++)gem(i%2?B:G,17+2*i,68-i*2,2,10,.2+i*.28);break;
    case 'chronomancer':gear(20*s,68,-8,8,10);break;
    case 'monk':
     for(let j=0;j<6;j++)o(j%2?G:L,s*(16+7*Math.sin(j*.53)),68-j*3,-6,3,3,3);break;
    case 'reaper':
     t(W,[[s*12,60,-9],[s*24,70,-9],[s*24,82,-10]],4.4,.58);
     gem(J,24,62,2,5,0);break;
    case 'warlock':
     gem(D,20,68,7,14,.47);gem(G,23,68,5,10,.47);gem(J,25,68,3,7,.47);break;
    case 'necromancer':
     for(let i=0;i<3;i++)gem(i===1?J:A,18+i*4,69-i*4,3,10,.33+.33*i);break;
    case 'stormcaller':
     for(let i=0;i<2;i++)p(i?G:J,[[12*s,62,-8],[26*s,76-i*8,-8],[20*s,76-i*8,-8],[30*s,85-i*8,-8]],1.15);break;
   }
   if(['healer','mage','pyromancer','warlock','necromancer','reaper','stormcaller','chronomancer','monk'].includes(cls)){
    const stole=(u,v)=>[s*(4+u*5+v*6),44-v*29+5*v**5*Math.abs(u-.5),11+v*7-u*1.1];
    surface(A,stole,6,8);
    for(const u of [0,1])p(G,[stole(u,0),stole(u,.5),stole(u,1)],.42);
    d(J,s*11,22,16.7,1.3,3,-s*.2)
   }
  })
 }
 function body(){
  both(s=>{
   p(G,[[s*3,44,10],[s*9,49,9],[s*14,60,7]],.7);
   for(let i=0;i<3;i++)d(i===1?J:G,s*(9+i*2),40-i*2,6-i,2.3,6,-s*.36);
   p(G,[[s*4,53,-16],[s*13,48,-17],[s*16,32,-18]],.68);
   d(J,s*16,31,-18,2,4)
  });
  // Inlaid front panels are kept inside the leg envelope on short tunics.
  const tall=['healer','mage','warlock','stormcaller','pyromancer','reaper','chronomancer','necromancer','monk'].includes(cls);
  if(tall)both(s=>{
   p(G,[[s*5,42,10],[s*7,30,14],[s*12,17,16],[s*16,12,14]],.57);
   for(let i=0;i<(royal?4:2);i++)d(i%2?G:J,s*(7+2*i),31-5*i,14+i*.65,1.35,3.1,-s*.36)
  });
  if(!royal){adept();return}
  mastery(cls,parts)
 }
 return {head,body,shoulders}
}
