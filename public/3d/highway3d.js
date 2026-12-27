// Duskmoor's approach is a reunion, not another party or combat mode.
// The bridge reaches beyond Bellbridge even before the column sets out.
const slate='#515563',iron='#343442',cap='#afa592',cream='#efd5a1',gold='#da9d40',red='#952a36',wood='#6a4030';
const hash=n=>{const r=Math.sin(n*9.83)*17341.8;return r-Math.floor(r);};
const top=z=>window.BFTransit.roadHeight(z);
function fort(k,x,y,z,h,w,point){
 const {post,part,box}=k;
 post(x,y+h/2,z,w,h,w,slate);
 for(let j=1;j<5;j++)post(x,y+j*h/5,z,w+6,8,w+6,iron);
 for(const [dy,d,c] of [[6,w+8,cap],[-16,w+21,iron],[-27,w+8,cap]])post(x,y+h+dy,z,d,15,d,c);
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6,s=Math.sin(a),c=Math.cos(a),r=w*.49;
  box(x+s*r,y+h+21,z+c*r,w*.167,32,w*.114,cap,0,a);
  if(j%2)continue;
  for(const v of [.37,.73]){
   box(x+s*r,y+h*v,z+c*r,17,41,10,iron,0,a);
   box(x+s*(r+6),y+h*v,z+c*(r+6),8,32,5,'#ffc672',0,a,0,true);
  }
 }
 if(point){
  part('tip',x,y+h+w*.64,z,w*1.25,w*1.28,w*1.25,'#392e44');
  post(x,y+h+w*1.27,z,8,93,8,gold);
  box(x+w*.27,y+h+w*1.38,z,w*.61,31,4,red);
 }
}
function standard(k,x,y,z,c){
 const {box,part,post}=k;
 post(x,y+104,z,7,210,7,wood);
 part('tip',x,y+217,z,17,32,17,gold);
 box(x,y+194,z,65,5,7,gold);
 part('cloth',x,y+133,z+4,53,117,51,c);
 for(const s of [-1,1])box(x+s*22,y+134,z+10,4,116,3,gold);
 box(x,y+136,z+14,23,23,3,cream,0,0,.785);
 box(x,y+136,z+17,11,11,4,c,0,0,.785);
}
export function muster(k,at,label,open){
 const {box,post,lamp}=k;
 const x=463;
 for(const s of [-1,1]){
  fort(k,x+163*s,-68,-1817,347,83,true);
  standard(k,x+s*126,72,-1743,open?red:iron);
  box(x+s*94,88,-1854,55,30,51,wood);
  box(x+s*94,101,-1854,57,5,54,gold);
  for(const d of [-1,1]){
   post(x+s*106,91,-1868+24*d,23,44,23,iron);
   post(x+s*106,114,-1868+24*d,24,4,24,cap);
  }
  lamp(x+s*133,117,-1743,1.35);
 }
 box(x,347,-1817,277,17,23,iron);
 box(x,358,-1817,277,6,27,gold);
 at(x,-1799,0,()=>label(open?'Duskmoor muster':'Road besieged',0,345,0,191,open?cream:'#dfb59c'));
 if(!open)for(const s of [-1,1])box(x,132,-1781,242,16,16,wood,0,0,s*.33);
 // The first span belongs to the city. No visible break when stepping off.
 pavement(k,0,11);
}
function pavement(k,first,last){
 const {box,post,lamp,part}=k;
 const angle=Math.atan(.098);
 for(let j=first;j<last;j++){
  const z=-1921-j*43,x=463,y=top(z),a=z>-3271?angle:0;
  const damage=(j>9&&j<15||j>19&&j<25),edge=j>17?-1:1;
  box(x,y-35,z,282,57,45,iron,a);
  for(let i=-3;i<=3;i++){
   if(damage&&i===3*edge)continue;
   box(x+i*40,y-4,z,39.6,9,43.1,[cap,'#978b7a','#897f77','#857c77'][Math.floor(hash(i*j+i+33)*4)],a);
  }
  for(const s of [-1,1]){
   const px=x+137*s;
   if(damage&&s===edge){
    for(let n=0;n<4;n++)part('stone',px-s*hash(n+j)*19,y+hash(n*j)*8,z+hash(n+j)*30-15,16+n*6,23,24,slate,.25,n);
    continue;
   }
   box(px,y+8,z,19,37,43.35,slate,a);
   box(px,y+31,z,23,9,43.15,cap,a);
   if(j%6===0){
    post(px,y-173,z,56,442,56,slate);
    box(px,y+55,z,41,10,41,cap);lamp(px,y+60,z,1.3);
    for(const d of [-1,1])box(px,y-135,z+d*65,28,36,217,iron,.85*d);
   }
  }
 }
}

// Dramatic but distant. These towers lead to the existing playable castle
// exterior and its siege rather than creating an additional magical Gate.
export function highway(root,k,r){
 const {box,part,post,lamp}=k,x=463;
 pavement(k,11,40);
 const y=208,z=-3570;
 // Layered cliff fort, a dark drain and an open stair into the outer ward.
 // Scorched planks and iron repairs run across the shattered sections.
 for(const j of [11,14,23,31]){
  const z=-1921-j*43,d=j>17?-1:1;
  for(let i=-2;i<=2;i++){
   const pz=z+i*19,y=top(pz),x=463+(44+hash(i+j)*12)*d;
   box(x,y+2,pz,116,3,16,i%2?'#704838':'#935738',.094,.046*i);
   for(const n of [-1,1])post(x+n*46,y+4,pz,4,3,4,iron);
  }
  for(let i=0;i<18;i++){
   const pz=z+hash(i+j*7)*140-70;
   part('stone',463-d*(91+hash(i+j)*32),top(pz)+2,pz,13+i%4*3,13,18,i%2?slate:iron,0,i);
  }
 }
 for(let j=0;j<56;j++){
  const side=j%2?1:-1,dx=270+hash(j)*1850,pz=-2205-hash(j+10)*2490;
  const w=Math.min(595,dx*.84),h=52+hash(j+8)*309+(j%3===0?185:0);
  part('stone',x+dx*side,h*.27-179,pz,w,h*1.6,w,'#444151',0,j);
  post(x+dx*side,-133,pz,w*.74,245,w*.74,iron);
  if(j%2)part('tip',x+dx*side,h*.56-71,pz,w*.75,h*.93,w*.65,'#433b46',0,j);
 }
 for(const d of [-1,1]){
  const tx=x+d*234;
  box(x+d*707,y+37,z,1175,634,188,slate);
  for(let j=0;j<10;j++){
   const sx=x+d*(225+j*115);
   box(sx,y+345,z,73,96,188,iron);
   box(sx,y+392,z,79,10,192,cap);
   box(sx+38*d,y+114,z+98,13,69,13,'#ff7631',0,0,0,true);
   box(sx,y+289,z+98,118,13,15,cap);
   box(sx,y+102,z+106,38,333,27,iron);
   if(j%3===1)standard(k,sx,y+219,z+132,red);
  }
  fort(k,tx,-111,z+77,839,241,true);
  fort(k,x+719*d,-127,z-36,777,285,false);
  fort(k,x+381*d,-51,z-550,1049,257,true);
  standard(k,x+172*d,y,z+226,red);
  // Broken bascules and abandoned barricades flank a clear march lane.
  for(const j of [14,24,31]){
   const pz=-1918-j*43,py=top(pz);
   for(let n=0;n<6;n++)box(x+d*(189+24*n),py-9*n,pz,24,14,159,wood,0,.07*n,-d*.35);
   part('ring',x+d*154,py+40,pz+43,81,81,29,iron,0,.53);
   for(let h=0;h<5;h++)box(x+d*154,py+40,pz+43,79,5,8,wood,0,.53,h*Math.PI/5);
   part('stone',x+d*154,py+40,pz+43,22,22,22,gold);
   box(x+d*139,py+49,pz,28,67,36,wood,.33);
   box(x+d*143,py+80,pz,33,13,40,gold);
   if(j===24){
    box(x+d*190,py+153,pz,13,228,12,wood,.16,0,-.31*d);
    box(x+d*203,py+202,pz,13,158,12,wood,.16,0,d*.54);
    part('cloth',x+d*206,py+170,pz+15,63,131,57,red,0,.19,.37);
   }
  }
 }
 box(x,y+228,z+13,394,61,192,iron);
 box(x,y+269,z+19,421,25,223,cap);
 for(let i=0;i<15;i++){
  const a=i*Math.PI/14;
  box(x+Math.cos(a)*143,y+83+Math.sin(a)*141,z+104,36,56,53,i===7?gold:cap,0,0,a-Math.PI/2);
 }
 for(let j=0;j<10;j++)box(x,y+10*j,z+45-j*43,253,17,44,slate);
 box(x,y+260,z-360,481,627,142,iron);
 for(let i=-5;i<=5;i++)box(x+i*33,y+178,z-277,11,174-13*Math.abs(i),23,red,0,0,0,true);
 fort(k,x,92,z-798,1104,386,true);
 for(const s of [-1,1])for(let i=0;i<9;i++){
  const j=s*(234+hash(i+s)*740),z=-2792-74*i;
  const h=hash(i)*303;
  part('leaf',x+j,h,z,261,224,284,'#514749',0,0,.39);
  part('leaf',x+j,h+132,z,212,289,219,'#63565a',0,0,.52);
  for(let n=0;n<12;n++)part('tip',x+j+hash(n*i)*101-44,h-85+hash(n+j)*119,z+hash(i*n)*121,23,68,26,n%2?'#ff7325':'#ffbc64',0,0,.24,true);
 }

}
export function marchLight(a,r){
 const f=Math.min(1,r.t*1.65);
 a.tide.sea.value.set(0,0,0,-1-f);
 a.key.intensity*=1-.47*f;
 a.key.color.setRGB(1,.88-.35*f,.76-.4*f);
 a.scene.fog?.color.setRGB(.55-.18*f,.75-.48*f,.86-.55*f);
}
