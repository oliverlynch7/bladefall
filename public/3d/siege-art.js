/* Reuse Aerth's batched, depth-tested meshes. All coordinates are in world space. */
(function(root){
'use strict';
const {sin,cos,PI,min,max,abs,hypot}=Math;
const TAU=PI*2,clamp=x=>max(0,min(1,x));
function draw(g,kit,still,low){
 root.BFAfterlight?.draw(g,kit,still,low);
 root.BFMarch?.draw(g,kit,still,low);
 const s=g._siege;
 if(!s||s.party||!g.expedition||s.run!==g.expedition||s.run.scene!==g.enemies||g.voyage||s.run.active||g.hub||g.area<0)return;
 const {dab,line,stone,wood,glint,haze,round}=kit,p=g.p,t=still?0:s.age;
 const gold='#ffcf70',bronze='#ac6943',dark='#393042',iron='#545160',hot='#ff7122',sun='#fff1a1',blue='#86e9ff',pale='#d3fbff',violet='#c48aff';
 const shine=(x,y,z,r,c)=>{dab(glint,c,x,y,z,r,r*2,r);dab(glint,c,x,y,z,r*2,r*.42,r*.42)};
 const visible=q=>hypot(p.x-q.x,p.z-q.z)<1200&&abs(p.y-q.y)<525;
 function flame(x,y,z,n,k){
  for(let j=0;j<n;j++){
   const u=(j*.618+t*1.12)%1,xx=x+sin(j*41+u*.55)*k*17,zz=z+cos(j*19)*k*22,h=k*(16+sin(j*46+t*7)*6);
   dab(glint,j%3===0?sun:j%2?hot:'#ff4920',xx,y+h+u*13,zz,k*(8-u*4),h,k*7,sin(t*5+j)*.23);
   if(j%3===0)dab(glint,gold,xx+u*21,y+u*k*98,zz,1.4,3,1.4);
  }
  if(!low)dab(haze,'#703521',x,y+48*k,z,30*k,46*k,33*k);
 }
 for(const q of s.props){
  if(!visible(q))continue;
  const {x,y,z}=q;
  switch(q.kind){
   case 'fern':{
    for(let j=0;j<(low?13:24);j++){
     const a=j*2.4,r=42+38*sin(j*17),u=cos(a),v=sin(a),X=x+u*r,Z=z+v*r,h=35+14*cos(j*3+t*.9);
     const c=j%3===0?'#48885b':j%3===1?'#81b156':'#366658';
     line(stone,c,X,y,Z,X+u*36,y+h,Z+v*36,12,6);
     line(stone,'#b0dc70',X+u*27,y+h*.81,Z+v*27,X+u*39,y+h+6,Z+v*39,4);
    }
    break;
   }
   case 'crag':{
    dab(stone,'#84553d',x,y+37,z,75,87,72,.16,.42);
    dab(wood,'#ae7653',x,y+58,z,38,65,37,.12,.52);
    dab(stone,'#dfad74',x-7,y+118,z,56,16,53,-.19);
    for(let j=0;j<3;j++)line(wood,'#704431',x-45,y+29+j*27,z,x+46,y+15+j*27,z,4,46);
    break;
   }
   case 'brazier':case 'chain':{
    for(const j of [-1,1])line(wood,bronze,x+j*62,y,z,x+j*60,y+156,z,6);
    line(wood,dark,x-80,y+156,z,x+80,y+156,z,7);
    if(!q.spent){
     for(const j of [-1,1])line(round,iron,x+j*42,y+154,z,x+j*30,y+91,z,2.6);
     if(q.kind==='brazier'){
      dab(round,dark,x,y+93,z,41,24,41);dab(round,bronze,x,y+105,z,46,7,46);flame(x,y+107,z,12,1.35);
     }else{
      for(let i=-2;i<=2;i++)line(wood,iron,x+i*20,y+90,z,x+i*20,y+149,z,3);
      line(wood,bronze,x-49,y+93,z,x+49,y+93,z,5,42);
     }
     shine(x,y+74+sin(t*3)*3,z,7,gold);
    }
    break;
   }
   case 'shelter':{
    const side=x< -500?1:-1;
    for(let j=-2;j<=2;j++){
     // Keep the base of the wall but cut the section between the hero
     // and camera. A player in the lee must still be able to see their feet.
     const cut=y>600&&root.BFCameraOcclusion?.blocks(g,{x:x-side*35,z:z+40*j,w:32,d:34},y,y+131,root.__BF_META?.().camMode,16);
     const h=cut?4:50+12*cos(j*4);
     dab(wood,'#617489',x-side*35,y+h,z+40*j,19,h,19);
     dab(stone,pale,x-side*35,y+h*2,z+j*40,31,11,32);
    }
    break;
   }
   case 'ice':{
    for(let j=0;j<8;j++){
     const a=j*TAU/8,u=cos(a),v=sin(a),k=q.split?clamp(q.split.t*.8):.13;
     if(!q.spent)line(glint,pale,x+u*18,y+3,z+v*18,x+u*(32+k*100),y+3.4,z+v*(32+k*100),1.6);
     dab(stone,q.spent?'#487291':'#6cbfd3',x+u*119,y+4,z+v*119,20,q.spent?14:6,8,.25,-a);
    }
    break;
   }
   case 'sluice':{
    for(const i of [-1,1]){
     const X=x+i*345;
     // Recess the channel mouths into the floor. This is a walkway
     // across a live stream, including the approach to the shelter.
     dab(wood,dark,X,y+1,z,29,1.5,116);
     for(const side of [-1,1])dab(wood,bronze,X+side*26,y+3,z,3,2,116);
     for(let j=-4;j<=4;j++){
      dab(wood,iron,X,y+3,z+j*25,24,2,5);
      if(j<4)dab(glint,hot,X,y+2.5,z+j*25+12,20,1,4);
     }
    }
    break;
   }
   case 'valve':{
    dab(round,iron,x,y+31,z,21,62,21);
    for(const k of [12,45,57])dab(round,bronze,x,y+k,z,26,7,26);
    for(let j=0;j<8;j++){
     const a=j*PI/4,b=a+PI/4;
     line(wood,q.spent?iron:hot,x+cos(a)*30,y+67,z+sin(a)*30,x+cos(b)*30,y+67,z+sin(b)*30,4);
     if(!(j%2))line(wood,bronze,x,y+67,z,x+cos(a)*30,y+67,z+sin(a)*30,3);
    }
    if(!q.spent)shine(x,y+84,z,6,gold);
    break;
   }
   case 'mirror':{
    for(const i of [-1,1]){
     const X=x+i*107;
     dab(round,'#dccfbe',X,y+23,z,20,42,20);
     dab(stone,'#5d9cb6',X,y+79,z,22,49,19,.12,t*.75);
     for(const k of [-1,1])line(wood,bronze,X,y+127,z,X+k*26,y+81,z,3);
     shine(X,y+129,z,5,gold);
     line(glint,s.mirror===q?sun:gold,X,y+82,z,x,y+5,z,1.5);
    }
    dab(haze,gold,x,y+8,z,104,17,100);
    break;
   }
   case 'folio':if(!q.spent)dab(wood,'#6f3c39',x,y+13,z,34,13,24,.12);break;
  }
 }
 for(const a of s.actors){
  const {x,y,z}=a;
  if(a.projection){
   for(let j=0;j<14;j++){
    const b=j*2.41+t*.7,h=(j*13+t*39)%150;
    dab(glint,j%3?violet:gold,x+cos(b)*48,y+h,z+sin(b)*48,1.9,8*a.alpha,1.7);
   }
   dab(haze,'#794aee',x,y+42,z,55,96,46);
  }else{
   dab(stone,'#9d694e',x,y-66,z,127,92,96);
   dab(wood,'#ba8454',x,y-10,z,68,10,55);
   if(!a.fired&&a.aim){
    const c=a.age<1.04?gold:'#ff6943';
    line(glint,c,x,y+48,z,a.aim.x,a.aim.y,a.aim.z,.92);
    shine(x,y+48,z,4+5*clamp(a.age*.6),sun);
   }
  }
 }
 if(s.i===14&&p.z< -640&&p.z> -2900&&!g.storyState?.flags?.['cg.alarm']&&!g.storyState?.flags?.['cg.entry']){
  const x=s.eyeX||0,y=125;
  for(let j=0;j<16;j++){
   const z=-930-j*110;
   dab(haze,'#9970ec',x,y+43,z,201,65,135);
   if(j%3===0)line(glint,violet,x,y+15,z,0,780,-1970,2);
  }
  dab(stone,dark,0,775,-1970,137,99,86);
  dab(glint,violet,0,779,-1890,58,15,20);dab(glint,sun,0,779,-1870,7,28,8);
 }
 for(const f of s.effects){
  if(!visible(f))continue;
  const {x,y,z,t:u}=f,v=clamp(u/f.life),k=1-v;
  switch(f.kind){
   case 'roof':{
    for(let j=-2;j<=2;j++){
     const X=x+j*29,Y=y+12+max(0,1-u*1.7)**2*160-j*7;
     dab(wood,j%2?'#74392a':'#442028',X,Y,z,12,8,44,.11*j,.27*j,.14);
     if(u>.36)flame(X,Y+7,z,6,min(1,k*3.4));
    }
    break;
   }
   case 'fire':if(u>=f.delay&&u<f.delay+2.7)flame(x,y,z,12,1.75*min(1,(u-f.delay)*5,(f.delay+2.7-u)*3));break;
   case 'arrow':line(glint,gold,x,y,z,x-f.vx*.12,y-f.vy*.12,z-f.vz*.12,2.8);shine(x,y,z,4,sun);break;
   case 'cage':{
    const Y=y+4+96*(1-clamp(u*2.6)**2);
    for(let j=-3;j<=3;j++)line(wood,iron,x+j*15,Y,z,x+j*15,Y+55,z,3);
    dab(wood,bronze,x,Y,z,53,5,48);break;
   }
   case 'spill':for(let j=0;j<10;j++)flame(x+sin(j*5)*min(u*242,155),y,z+cos(j*5)*min(u*242,155),4,min(1,k*4));break;
   case 'gale':{
    if(f.warning&&(f.t<f.warning||still||g.storyState?.flags?.['ff.stay.ridge']))break;
    for(let j=0;j<(low?20:52);j++){
     const X=x+f.sign*((t*490+j*141)%1150-570),Y=y+12+(j*31)%109,Z=z+sin(j*71)*356;
     line(glint,j%2?pale:blue,X,Y,Z,X-f.sign*64,Y+4,Z+5,1.45);
     if(j%6===0)dab(haze,pale,X,Y,Z,114,28,36);
    }break;
   }
   case 'split':if(u>1.43)for(let j=0;j<17;j++){
    const h=(u-1.43)*2.7,a=j*2.4,r=55+h*20;
    dab(stone,j%2?blue:pale,x+cos(a)*r,y+max(0,h*(112-h*62)),z+sin(a)*r,12,26*k,13,a+h);
   }break;
   case 'lava':{
    const X=x+f.sign*(-335+max(0,u-1.35)*108);
    for(let j=-9;j<=9;j++){
     const Z=z+j*29,flow=sin(j*.72+t*2.8)*9,X0=X+flow;
     dab(wood,'#813224',X0,y+3,Z,47+6*cos(j*9),3,15);
     dab(glint,hot,X0,y+6,Z,39+sin(j+t*6)*5,2,15);
     const a=sin((j-1)*.72+t*2.8)*9;
     line(glint,gold,X+1.5*a,y+8,Z-14,X+1.5*flow,y+9,Z+15,5+2*sin(j*3));
     for(const side of [-1,1])dab(stone,'#491f22',X0+side*46,y+7,Z,8+sin(j)*3,6,19,.25,j*.87);
     if(j%3===0)flame(X0,y+7,Z,4,.63);
    }break;
   }
   case 'steam':for(let j=0;j<23;j++){
    const Z=z+sin(j*63)*min(450,u*852);
    dab(haze,pale,x+sin(j)*87,y+48+35*sin(t*2+j),Z,51*k,88*k,69*k);
   }break;
   case 'bolt':{
    if(u<1.75){
     for(let j=0;j<11;j++)dab(glint,blue,x+sin(j*17)*37,y+(t*155+j*41)%159,z+cos(j*17)*32,2,12,2);
     dab(haze,'#85acee',x,y+241,z,92,36,76);shine(x,y+197,z,9,blue);
    }else for(let j=0;j<7;j++)line(glint,j%2?blue:pale,x+sin(j*6.9)*21,y+67*j,z,x+sin((j+1)*6.9)*21,y+67*(j+1),z,19*k);
    break;
   }
   case 'pages':for(let j=0;j<5;j++)if(!((f.bits||0)&1<<j)){
    const a=root.BFSiege.leaf(f,j);
    dab(wood,'#fceabc',a.x,a.y,a.z,11,1,8,.42,j+t,.45);
    shine(a.x,a.y+12,a.z,3,gold);
   }break;
   case 'command':{
    const b=f.to;
    line(glint,violet,x,y+65,z,x+(b.x-x)*v,y+65+(b.y-y-35)*v,z+(b.z-z)*v,k*3);break;
   }
   case 'ray':line(glint,sun,x,y+30,z,f.to.x,f.to.y+29,f.to.z,k*5);break;
   case 'fall':{
    const d=clamp((u-1.13)/.97),lean=d*d*1.52;
    for(let j=0;j<6;j++){
     const l=26+j*42,h=l*cos(lean),r=145-l*sin(lean)+sin(t*11+j)*4;
     dab(wood,'#675c72',x+r*f.ux,y+h,z+r*f.uz,35,20,36,0,Math.atan2(f.ux,f.uz),-lean);
     if(j%2===0)dab(glint,violet,x+r*f.ux,y+h+20,z+r*f.uz,29,2,30,0,Math.atan2(f.ux,f.uz),-lean);
    }break;
   }
   case 'rubble':for(let j=0;j<12;j++){
    const r=clamp(u*1.6)*(76+32*sin(j));
    dab(stone,j%2?dark:iron,x+r*cos(j*4),y+max(0,175*u-230*u*u),z+r*sin(j*4),19*k,26*k,24*k,j+t);
   }break;
  }
 }
}
root.BFSiegeArt={draw};
})(globalThis);
