// Draw through the existing shared pools. Each invocation supplies the current scene only.
export function paintLegends(g,r,t,{emit,line,box},reduced){
 const {sin,cos,PI}=Math,iron='#283144',gold='#e0ad5e',oak='#70412e',snow='#bbecff';
 const orb=(c,x,y,z,w,h=w,d=w,lit=false)=>emit('orb',c,x,y,z,w,h,d,0,0,lit);
 const tip=(c,x,y,z,w,h,tilt=0)=>emit('spire',c,x,y,z,w,h,w,0,tilt);
 const l=g.legendState;
 if(l?.scene===g.enemies)for(const f of l.fx){
  const s=(g.time-f.t)/.72;if(!(s>=0&&s<1))continue;
  const {x,y,z,color:c}=f;
  if(f.id==='fang'){
   for(let j=0;j<15;j++){
    const a=Math.min(1,Math.max(0,s*1.52-j*.035)),v=1-s;
    const X=f.px+(f.X-f.px)*a+sin(a*8)*22,Y=f.py+(f.Y-f.py)*a+sin(a*PI)*93,Z=f.pz+(f.Z-f.pz)*a;
    const w=(j===0?32:22-j)*Math.min(1,v*4);orb(j%3?c:'#3aa399',X,Y,Z,w,w*.87,w,j%3===1);
    if(!j)for(const k of [-1,1]){tip('#f5edca',X+k*8,Y+14,Z,6,19,k*.39);orb('#ffdc6b',X+k*8,Y+4,Z+10,5,5,5,true)}
   }
  }else if(f.id==='knuckle'){
   for(const j of [-1,0,1]){
    let a=f.yaw+j*.51,u=x,v=z;
    for(let n=1;n<=9&&n<3+18*s;n++){
     const d=n*31,X=x+sin(a)*d+sin(9*n)*12,Z=z+cos(a)*d;
     line(c,u,y+4,v,X,y+4,Z,6*(1-s),true);
     emit('rock',n%2?iron:oak,X,y+4+sin(s*PI)*13,Z,18*(1-s),18*(1-s),17*(1-s),s+n);
     u=X;v=Z;
    }
   }
  }else{
   for(let j=0;j<13;j++){
    const a=j*2.399+s*2,h=sin(PI*s)*79,d=(reduced?22:76)*s;
    const X=x+sin(a)*d,Y=y+22+h*(1+j%4*.22),Z=z+cos(a)*d;
    if(['heart','mask','anvil'].includes(f.id))tip(j%2?c:'#ffda7e',X,Y-21,Z,16*(1-s),57*(1-s),sin(a)*.6);
    else line(c,X,Y,Z,X+sin(a)*12,Y+17,Z+cos(a)*12,5*(1-s),true)
   }
  }
 }
 if(!r)return;
 const s=r.secret;
 if(s&&!s.enemy){
  const {x,y,z}=s;
  if(s.id==='eye'){
   for(const k of [-1,1]){
    line(oak,x+46*k,y,z-12,x+46*k,y+111,z-12,6);
    box('#77387a',x+k*28,y+111,z-12,71,9,70,0,-k*.36);
    orb('#ffc86a',x+42*k,y+82+sin(t*2),z+12,12,22,12,true);
   }
   tip('#41304e',x,y+32,z-18,63,85);orb('#704276',x,y+72,z-18,43,46,42);
   orb(iron,x,y+70,z-5,32,31,28);for(const k of [-1,1])orb('#ffd380',x+k*6,y+73,z+9,4,4,4,true);
   box(oak,x,y+32,z+15,103,9,27);for(let j=-2;j<=2;j++)orb(j%2?'#80ffff':gold,x+j*16,y+44,z+16,9,16,9);
  }else if(s.id==='horn'){
   const h=reduced?0:sin(t*1.7)*3;
   orb('#37516b',x-25,y+35+h,z,138,85,100);orb('#7197ae',x+36,y+50+h,z,85,75,84);
   for(const k of [-1,1]){
    tip(snow,x+36+k*30,y+91+h,z,25,49,-k*.42);
    orb('#4d6e82',x-41+k*45,y+23,z+45,69,48,56);
    line('#1d3547',x+36+k*7,y+52+h,z+40,x+36+k*21,y+55+h,z+36,4);
   }
   for(let j=0;j<6;j++)tip(snow,x-86+j*27,y+65,z-29,23,71+22*sin(j),.45);
  }else{
   emit('beam',oak,x,y+14,z,61,32,61);box(iron,x,y+39,z,38,26,38);box('#643641',x,y+57,z,77,14,46);
   tip(gold,x,y+68,z,22,20);line(oak,x-25,y+66,z,x+4,y+97,z,8);box(iron,x+7,y+97,z,37,25,25,0,-.7);
   for(let j=0;j<9;j++)orb('#ffb04e',x+sin(j)*25,y+68+(t*31+j*13)%72,z+cos(j)*12,4,6,4,true);
  }
 }
 for(const e of g.enemies){
  if(!e.active||e.dead||e.hp<=0||Math.hypot(e.x-g.p.x,e.z-g.p.z)>930)continue;
  if(e._leader){
   const x=e.x-17*cos(e.yaw),y=e.y+e.h,z=e.z+17*sin(e.yaw);
   line('#885032',x,y-26,z,x,y+28,z,2.6);
   for(let j=0;j<4;j++)box(j===3?gold:'#a02e28',x-3-j*5,y+19,z+sin(t*3-j)*2,6,15-j*2,2)
  }
  if(e.legendGuardian){
   const x=e.x,y=e.y,z=e.z,c=e.legendGuardian==='horn'?snow:'#ff8742',a=e.yaw;
   for(const k of [-1,1]){
    const X=x+k*cos(a)*e.h*.25,Z=z-k*sin(a)*e.h*.25;
    emit('rock',iron,X,y+e.h*.65,Z,33,31,32,a);
    tip(c,X,y+e.h*.82,Z,17,30,-k*.43);
   }
  }
 }
 for(const f of r.action?.falls||[]){
  const u=g.time-f.at,v=Math.max(0,u-f.delay),s=Math.min(1,u/f.delay),high=1-s*s*s;
  if(f.kind==='spire'){
   // Keep the sightline to the runner clear while grit spills down.
   // The larger fragments reach the floor at the existing impact time.
   for(let j=0;j<10;j++){
    const a=j*2.4,side=j%2?1:-1,scale=1.0-Math.min(1,v/1.18);
    const X=f.x+side*(22+j%3*17+high*39+v*61),Z=f.z+cos(a)*54-high*31+sin(a)*v*72;
    const Y=f.y+high*(188+j*16)+6+Math.max(0,v*(69+j*6-164*v));
    const size=(9+j%4*3)*scale;
    if(size>0)emit('rock',['#978894','#665e75','#c0a57b'][j%3],X,Y,Z,size*1.5,size*.8,size,a+u,u*.7);
    if(s<1){
     const y=f.y+((j*29-u*187)%121+121)%121;
     line(j%2?'#ffe0ac':'#bbaab3',f.x+sin(a)*44,y+7,f.z+cos(a)*51,f.x+sin(a)*44,y,f.z+cos(a)*51,1.7,true);
    }
   }
   continue;
  }
  for(let j=0;j<14;j++){
   const a=j*2.4,d=28+16*cos(j)+v*98,X=f.x+sin(a)*d,Z=f.z+cos(a)*d;
   const Y=f.y+high*(204+j*17)+16+Math.sin(v*4)*41-v*v*44;
   emit('rock',j%3?'#b77852':iron,X,Y,Z,22,19+j*2,21,a+u,u*.7);
   if(s<1)emit('rock','#e9c390',X,f.y+((j*19-u*183)%104+104)%104,Z,5,4,5,a);
  }
 }
 const q=r.active,route=r.rides.find(x=>x.kind==='convoy'&&!x.off);
 if(route){
  const live=q?.route===route,origin=live?g.p:route.a,x=origin.x,z=origin.z;
  const y=live?origin.y-(q.battle?.leap>0?sin(q.battle.leap*PI/.72)*54:0):origin.y+29;
  for(let j=0;j<(live?2:1);j++){
   const Z=z+j*193;
   if(j)for(const k of [-1,1])line(iron,x+k*36,y-9,Z-111,x+k*36,y-9,Z-84,6);
   box(iron,x,y-9,Z,118,11,176);
   for(let i=-4;i<=4;i++)box(i%2?oak:'#935d3e',x+i*13,y-2,Z,12,5,176);
   for(const k of [-1,1]){
    const X=x+k*56,H=j?81:36;
    box(iron,X,y+6,Z,7,17,176);
    for(let n=-2;n<=2;n++){
     box(iron,X,y+H*.5,Z+n*42,5,H,5);
     orb(gold,X,y+H,Z+n*42,8);
    }
    box(gold,X,y+H,Z,6,4,176);
    for(const p of [-1,1]){
     const a=Z+p*57;
     emit('beam',iron,X+k*6,y-13,a,33,9,33,0,PI*.5);
     emit('beam',oak,X+k*11,y-13,a,27,3,27,0,PI*.5);
     orb(gold,X+k*13,y-13,a,10);
    }
   }
  }
  if(live&&q.battle){
   const b=q.battle,f=q.t*4-b.beat,side=b.action==='attack',rush=Math.min(1,f*1.32);
   const retreat=b.hit?Math.min(1,Math.max(0,(f-.6)*3)):0;
   const X=x+(side?-1:1)*(32-19*rush+32*retreat),Y=y+sin(retreat*PI)*24,Z=z-79+(side?44*rush:10)-retreat*41;
   const red='#972f42',steel='#687b94',bright='#cce4ee';
   for(const k of [-1,1]){
    const step=side?k*sin(f*16)*6:0;
    line(iron,X+k*7,Y+5,Z+step,X+k*6,Y+30,Z,11);
    box('#33222c',X+k*7,Y+5,Z+step,12,10,16);
    orb(steel,X+15*k,Y+43,Z,18,15,21);
    line(iron,X+15*k,Y+41,Z,X+14*k,Y+33,Z+14,10);
   }
   box(red,X,Y+33,Z,25,29,20);
   box(iron,X,Y+27,Z,26,6,21);box(gold,X,Y+27,Z+11,8,6,2);
   box(gold,X,Y+40,Z+11,8,8,2,0,PI*.25);
   orb(steel,X,Y+57,Z,28,29,27);
   box(iron,X,Y+57,Z+11,24,10,6);box(gold,X,Y+56,Z+15,3,15,3);
   for(const k of [-1,1])box('#ffbc68',X+k*6,Y+58,Z+15,7,2,2,0,.21*k,true);
   tip(red,X,Y+75,Z,11,17,.25);
   if(side){
    box(iron,X-16,Y+32,Z+15,19,30,6);box(gold,X-16,Y+32,Z+19,12,12,2,0,PI*.25);
    line(gold,X+4,Y+38,Z+14,X+25,Y+38,Z+14,4);
    const swing=Math.max(0,Math.min(1,(f-.61)*4.4));
    line(bright,X+14,Y+35,Z+14,X+16,Y+81-swing*54,Z+11+swing*36,6);
   }else{
    line(oak,X,Y+36,Z+2,X,Y+36,Z+34,7);
    for(const k of [-1,1]){
     line(steel,X,Y+36,Z+29,X+24*k,Y+36,Z+18,5);
     line(b.hit?gold:snow,X+24*k,Y+36,Z+18,X,Y+36,Z+6,1);
    }
    const bolt=Math.min(1,Math.max(0,(f-.48)*2.85)),bx=X+(x-X)*bolt,bz=Z+18+bolt*70;
    if(f<.88)line('#ffac59',bx,Y+36-21*bolt,bz,bx,Y+32-21*bolt,bz+22,4,true);
   }
  }
 }
}
