// Freight cars, sleepers and the first truss stay at the siding. The other
// bank, tunnels and foundry are allocated only for a passenger.
const rust='#934227',iron='#273246',oak='#754430',brass='#d6a155',ember='#ff8331';
const rand=i=>{const n=Math.sin(i*9.4567)*7256.34;return n-Math.floor(n);};
function rails(k,from,to){
 const n=Math.ceil((from-to)/26),z=(from+to)/2;
 for(const x of [-42,42]){
  k.box(x,78,z,9,9,from-to,iron);
  k.box(x,83,z,10,3,from-to,'#b9bfc2');
 }
 for(let i=0;i<n;i++)k.box(0,73,from-(i+.5)*(from-to)/n,137,7,16,i%2?'#694536':'#936443');
}
function viaduct(k,from,to){
 const {box,post}=k;
 box(0,52,(from+to)/2,151,34,from-to,'#766653');
 for(const s of [-1,1]){
  box(s*76,52,(from+to)/2,9,26,from-to,iron);
  for(let z=from-67;z>to;z-=190){
   post(s*63,-48,z,30,188,30,'#766759');
   box(s*63,21,z,42,22,42,'#51494a');
   for(const d of [-1,1])box(s*63,6,z+41*d,21,15,105,oak,-d*.66);
  }
 }
}
export function siding(k,at,label,open){
 const {part,box,lamp,post}=k;
 rails(k,-1740,-2480);viaduct(k,-1900,-2480);
 for(const d of [-1,1]){
  const x=d*105;
  box(x,85,-1820,58,26,150,'#755945');
  for(let j=0;j<8;j++)box(x,100,-1756-j*18,61,5,17,oak);
  for(let j=-1;j<=1;j++){
   const px=d*150,z=-1833+j*79;
   post(px,149,z,15,153,15,iron);
   post(px,205,z,21,17,21,brass);
   box(px,231,z,109,8,87,rust,0,0,-d*.24);
   box(px-d*54,242,z,7,11,87,brass);
   for(let i=-2;i<=2;i++)box(px,236,z+i*16,112,3,3,brass,0,0,-d*.24);
  }
  lamp(d*99,128,-1745,1.2);post(d*99,109,-1745,11,38,11,iron);
  post(d*89,204,-1969,15,285,15,iron);
  box(d*89,294,-1969,28,76,29,iron);
  for(let i=0;i<3;i++)part('post',d*89,315-i*22,-1952,18,8,18,(open?i===2:!i)?(open?'#6affa4':'#ff6552'):'#1e2423',Math.PI/2,0,0,true);
  for(let i=0;i<3;i++){
   const z=-2014-i*106;
   box(d*97,136,z,10,158,12,iron);
   box(d*97,213,z,11,13,108,iron);
   box(d*97,136,z,9,11,190,oak,i%2?.99:-.99);
   box(d*97,122,z,14,13,106,brass);
  }
 }
 box(0,341,-1969,220,12,24,iron);
 at(0,-1952,0,()=>label(open?'Emberdeep line':'Track closed',0,339,0,182,open?'#ffe6a1':'#c8d1d6'));
 if(!open)for(const d of [-1,1])box(0,129,-1758,151,14,12,rust,0,0,d*.4);
}
export function wagon(k){
 const {part,post,box,lamp}=k;
 box(0,-13,0,131,14,147,iron);
 for(let i=-4;i<=4;i++)box(14*i,-3,0,13.6,6,140,i%2?'#a96434':'#ba7b45');
 for(const s of [-1,1]){
  for(const d of [-1,1]){
   const z=d*44;
   for(const [x,w,c] of [[45,35,iron],[51,26,brass],[54,11,iron]])post(s*x,-15,z,w,7,w,c,0,0,Math.PI/2);
   box(s*61,21,d*65,8,54,9,iron);
   box(s*61,47,d*65,11,7,11,brass);
   lamp(s*59,51,d*65,.74);
  }
  box(s*61,17,0,7,37,126,rust);box(s*61,37,0,9,6,141,brass);
  for(let j=-2;j<=2;j++)box(s*61,14,j*23,12,49,6,iron);
  box(0,15,s*67,112,27,6,oak);box(0,30,s*67,119,4,8,brass);
 }
}
export function hauler({box,post,lamp,part}){
 // The hauler uncouples at the terminal for the downhill return.
 box(0,-14,-87,22,12,49,iron);
 box(0,3,-197,118,32,178,iron);
 post(0,46,-201,93,163,93,'#395062',Math.PI/2);
 for(let i=0;i<5;i++)post(0,46,-122-i*39,97,6,97,brass,Math.PI/2);
 for(const [z,w,c] of [[-116,85,iron],[-112,65,rust],[-109,53,iron],[-106,28,brass]])post(0,46,z,w,5,w,c,Math.PI/2);
 for(const s of [-1,1]){
  box(s*48,44,-114,15,62,23,rust);lamp(s*48,75,-112,.8);
  for(let i=0;i<4;i++)post(s*49,-11,-141-38*i,42,13,42,iron,0,0,Math.PI/2);
 }
 post(0,111,-255,23,56,23,iron);
 part('flare',0,143,-255,43,22,43,rust,Math.PI);post(0,155,-255,43,6,43,brass);
}

function fields(k){
 const {box,part,post}=k;
 for(const s of [-1,1]){
  box(s*697,-60,-3263,1273,129,1554,'#819949');
  for(let j=0;j<5;j++){
   const z=-2660-j*257;
   for(let i=0;i<12;i++){
    const x=s*(189+i*39);
    box(x,9,z,37,14+rand(i+j)*10,237,(j+(s>0))%2?(i%2?'#e4b345':'#e5c067'):(i%2?'#91ac53':'#758d41'));
   }
   for(let n=0;n<7;n++)post(s*126,26,z+n*39-117,7,43,7,oak);
   for(const y of [23,38])box(s*126,y,z,6,6,264,'#e1c390');
   for(let i=0;i<4;i++){
    const x=s*((j===4?385:224)+rand(i+j*12)*449);
    post(x,34,z-133,16,64,16,oak);
    for(let h=0;h<4;h++)part('leaf',x+Math.sin(h*5)*28,89+rand(i+h+j)*41,z-133+Math.cos(h*5)*29,102,128,112,(h+j)%3?'#697f34':'#a2ad38');
   }
   const x=s*(702+rand(j+s)*224);
   box(x,63,z,168,117,173,j%2?'#ece0b0':'#ab5039');
   for(const a of [-1,1])box(x+a*49,141,z,123,24,193,j%2?rust:'#34445d',0,0,-a*.55);
   for(const a of [-1,1])box(x-s*85,70,z+a*47,9,47,36,'#ffdb78');
   box(x-s*85,35,z,8,64,32,oak);
   for(let n=0;n<4;n++)post(x-s*125,28,z+n*45-76,45,39,45,'#dd9743',0,0,Math.PI/2);
  }
 }
}
function tunnel(k){
 const {box,part,post,lamp}=k;
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,dx=Math.sin(a),dy=Math.cos(a);
  box(dx*218,175+dy*218,-5140,132,49,2600,'#252534',0,0,-a);
  for(let j=0;j<14;j++){
   const z=-3850-198*j;
   box(dx*189,175+dy*189,z,105,22,23,j%3?'#56352d':'#604937',0,0,-a);
   if(j%3===0)box(dx*176,175+dy*176,z,98,5,15,brass,0,0,-a);
  }
 }
 for(const d of [-1,1]){
  for(let j=0;j<14;j++){
   const z=-3850-198*j;
   box(d*134,158,z,53,11,17,iron);
   lamp(d*121,164,z,1.55);
   if(j%2)box(d*126,94,z,12,53,12,oak);
   for(let i=0;i<9;i++){
    const x=d*(399+i*182),h=546+rand(i+j*48)*574;
    if(j===0||j===13)part('stone',x,h*.37,z-107,435,h,385,'#51454a');
   }
  }
  for(const y of [113,240])post(d*155,y,-5140,9,2594,9,'#5f4544',Math.PI/2);
 }
 for(let i=0;i<5;i++)part('stone',i*167-334,647,-4000,721,466,667,'#625750');
}
function smelter(k){
 const {box,post,part}=k;
 box(0,-72,-7725,3100,77,2600,'#4c2529');
 for(const d of [-1,1]){
  box(d*231,16,-7445,211,24,2060,'#ff6d1a',0,0,0,true);
  for(let j=0;j<7;j++){
   const z=-6620-246*j;
   box(d*168,104,z,83,83,132,'#503634');
   box(d*168,149,z,90,11,142,iron);
   for(const x of [134,202]){
    box(d*x,292,z,19,288,22,iron);
    for(let l=0;l<3;l++)box(d*x,198+l*82,z,27,13,28,brass);
   }
   box(d*168,448,z,108,21,47,rust);
   for(let i=0;i<6;i++){
    const x=d*(461+i*132);
    part('stone',x,341,z,365,927,330,j%2?'#3c3035':'#583634');
   }
   post(d*247,195,z,129,443,129,iron);
   for(let n=0;n<6;n++)post(d*247,143+n*50,z,135,9,135,n%2?rust:ember,0,0,0,n%2===0);
   post(d*287,239,z-123,79,502,79,'#ffa638',0,0,0,true);
   for(let i=0;i<12;i++)part('leaf',d*(102+rand(i*j)*170),rand(j*57+i)*264,z-i*17,6,15,6,'#ffbb3c',0,0,0,true);
  }
  box(d*111,109,-7506,91,12,299,brass);
  box(d*152,126,-7512,7,35,178,iron);
 }
 for(const z of [-6700,-7120,-7587,-7862]){
  box(0,393,z,611,22,61,iron);
  for(let i=-5;i<=5;i++)box(43*i,367,z,12,57,26,rust,0,0,.4);
 }
 box(0,211,-8004,578,661,147,'#302a34');
 for(let i=-3;i<=3;i++)box(31*i,195,-7927,18,251-12*i*i,11,'#ff902f',0,0,0,true);
 box(0,836,-7441,1520,274,2313,'#503339');
}
export function railway(root,k,r){
 rails(k,-2480,-7874);viaduct(k,-2480,-7874);
 fields(k);
 if(!r.inbound){tunnel(k);smelter(k);}
}
// Apply after normal town lighting. Never replace the shared fog or add
// moving lights to the scene for a short ride.
export function trainLight(a,r){
 const clamp=n=>Math.max(0,Math.min(n,1));
 const u=-r.pos.z,tunnel=clamp((u-3750)/330),forge=clamp((u-5880)/750);
 a.key.intensity*=1-.84*tunnel;
 a.fill.intensity+=.36*forge;
 a.key.color.setRGB(1,.86-.58*forge,.61-.56*forge);
 if(a.scene.fog)a.scene.fog.color.setRGB(.51-.47*tunnel+.35*forge,.76-.74*tunnel+.041*forge,.91-.86*tunnel);
}
