import {district,clamp} from './chapter-art.js?v=2465';
let active;
const snow='#e1f8ff',fir='#113544',ice='#80ccde',dark='#222338',oak='#723b2a',rope='#45292d',brass='#efa346',trim='#ffe6a1',red='#c53219',amber='#ff6819',green='#158187';
function beacon({box,drum,gem},x,y,z,angle=0){
 box(oak,x,y+39,z,6,85,6);drum(brass,x,y+77,z,9,13,9);
 gem(trim,x,y+88,z,13,15,13);
 const rag=(c,offset,h,w,sz)=>box(c,x+Math.cos(angle)*offset,y+h,z-Math.sin(angle)*offset,w,sz,4,0,angle);
 rag(red,13,58,22,31);rag(amber,30,69,22,10);rag(amber,30,47,22,10);rag(trim,9,58,6,34);
}
function shelter({box,rail,gem},x,y,z,width){
 for(const s of [-1,1]){
  const a=x+s*width;
  box(oak,a,y+47,z,11,98,12);
  rail(oak,[a,y+88,z],[x,y+140,z],6);
  box(snow,x+s*width*.5,y+119,z,width*1.16,13,102,0,0,-s*.43);
  box(green,x+s*width*.5,y+108,z,width*1.16,9,114,0,0,-s*.43);
  gem(brass,a,y+73,z+17,19,31,19);gem(trim,a,y+72,z+19,15,23,20);
 }
 box(red,x,y+103,z+57,31,34,5,0,0,.78);box(trim,x,y+103,z+61,15,15,4,0,0,.78);
}
// The old freight line crosses the outside of the basin. Its broken
// carrier hangs over the gorge, clear of the ice steps and the stone run.
function oldLift({mesh},g,k){
 const rust='#ab4623',cream='#ffe4a2',blue='#298baf';
 function rim({rail,drum},x,y,z,r,c){
  for(let i=0;i<16;i++){
   const point=a=>[x+r*Math.cos(a),y+r*Math.sin(a),z];
   const a=i*Math.PI/8;
   rail(c,point(a),point(a+Math.PI/8),r*.083);
   if(i%2===0)rail(c,[x,y,z],point(a),r*.045);
  }
  drum(oak,x,y,z,r*.55,r*.31,r*.55,Math.PI/2);
  drum(brass,x,y,z+r*.19,r*.3,r*.18,r*.3,Math.PI/2);
 }
 function mast(parts,x,y,z,h){
  const {box,rail,drum,gem}=parts;
  for(const s of [-1,1]){
   const a=x+s*60;
   box(dark,a,y+10,z,41,25,55);
   box(oak,a,y+h/2,z,22,h,23);
   for(let j=0;j<=4;j++)box(j===3?brass:rust,a,y+20+(h-30)*j/4,z,27,8,31);
   rail(oak,[a,y+h-68,z],[x,y+h,z],7);
   gem(snow,a,y+h+9,z,38,16,43);
   drum(brass,a,y+h-55,z+17,21,28,17);drum(amber,a,y+h-55,z+24,16,24,15);
  }
  box(dark,x,y+h,z,188,21,41);box(snow,x,y+h+12,z,191,8,45);
  rim(parts,x,y+h-47,z+19,39,brass);
 }
 const route=mesh(parts=>{
  const {rail,box,gem}=parts;
  // Leave the two central stones free even when looking downhill.
  for(const [x,y,z,a] of [
   [-1390,175,-362,3.14],[-1790,186,-406,3.14],[-2170,163,-289,3.14],
   [-2365,146,-157,-1.57],[-2573,103,392,3.14],[-3050,95,594,3.14],
   [-3500,125,302,1.57],[-3407,148,38,1.57],[-3342,166,-296,2.8],
   [-3330,165,-451,2.9],[-3215,197,-770,1.57],[-3250,242,-1196,1.57],
   [-3360,251,-1684,1],[-2996,274,-2100,0],[-2500,290,-2132,0]
  ])beacon(parts,x,y,z,a);
  for(const [x,z,y] of window.BFSnowbound.floes){
   // Thin blue seams and four brass corner caps delineate the jump tops.
   for(const s of [-1,1]){
    box(blue,x+s*40,y+1.9,z,5,1.5,84);
    for(const d of [-1,1])box(trim,x+s*36,y+2.5,z+d*40,17,2,5);
    for(let j=0;j<4;j++)gem(j%2?'#4c97c2':'#9ad9e3',x+s*43,y-16,z+j*22-34,13,27+j*5,24);
   }
  }
  // Tram shoes embedded in the ice point across the broken span.
  for(const [x,z,y] of [[-2470,-270,145],[-3220,-260,168]])for(const d of [-1,1]){
   const s=x< -3000?1:-1;
   rail(trim,[x-9*s,y+4,z+d*18],[x+9*s,y+4,z],2.4);
  }
  for(const [x,y,z] of [[-2230,143,-305],[-2720,65,541],[-3130,75,421],[-3540,113,129],[-3204,208,-1030],[-3148,227,-1445],[-3380,241,-1673],[-2710,264,-2171]]){
   gem('#5587a2',x,y-8,z,106,70,91);
   gem(snow,x,y+9,z,96,49,86);
   for(let i=0;i<3;i++)gem(ice,x-33+i*34,y+39,z-14,20,97-i*18,24,.21,0,i*.22-.13);
  }
 });
 const station=mesh(parts=>{
  const {box,gem,drum,rail}=parts;
  // The pulleys stand on stone outcrops beyond the walkable boundary.
  for(const [x,y,z,h] of [[-3895,160,-737,208],[-3785,48,308,202]]){
   gem('#344d67',x,y-375,z,274,810,250);
   box('#49657d',x,y-40,z,179,78,118);
   box(snow,x,y-3,z,188,7,126);mast(parts,x,y,z,h);
  }
  for(const s of [-1,1]){
   rail(rope,[-3895+s*32,331,-718],[-3840+s*32,251,-196],3);
   rail(rope,[-3840+s*32,251,-196],[-3785+s*32,213,327],3);
  }
  for(const x of [-3800,-3710,-3620,-3530,-3440,-3350,-3290]){
   box(oak,x,190,-821,11,50,11);box(snow,x,216,-821,15,5,15);
   if(x< -3290)rail(rope,[x,204,-821],[Math.min(x+90,-3290),204,-821],2);
  }
  for(const x of [-3732,-3368]){
   for(let j=0;j<3;j++){
    const a=x+(j-1)*29,z=-762-j*13;
    drum(oak,a,182,z,29,36,29);drum(dark,a,193,z,31,5,31);drum(snow,a,201,z,30,4,30);
   }
  }
  // Old planks line the station. The stone circles remain on bare ground.
  for(let i=0;i<23;i++){
   box(i%3?oak:'#986046',-3715+15*i,166,-560,14.6,2.8,68);
   for(const z of [-532,-588])box(brass,-3715+15*i,168,z,2,1.5,2);
  }
  for(const x of [-3750,-3348]){
   beacon(parts,x,165,-568,0);
   for(let j=0;j<4;j++)gem(snow,x+11*j-16,165,-581,43,9+3*j,29);
  }
 });
 const chair=mesh(({box,rail,drum})=>{
  box(oak,0,-131,0,126,10,106);
  for(const s of [-1,1]){
   const a=s*55;
   box(rust,a,-92,0,9,69,100);box(brass,a,-57,0,11,6,104);
   rail(dark,[a,-59,0],[s*32,0,0],4);
   drum(dark,s*32,0,0,23,12,23,0,0,Math.PI/2);
   for(let j=0;j<3;j++)box(cream,a+s*5,-83,-26+j*19,2,9,14,.62);
  }
  for(let j=0;j<6;j++)box(j%2?oak:'#a06a39',-44+17*j,-124,0,16,5,94);
  box(snow,0,-118,4,91,8,75);box(brass,0,-87,48,113,6,6);
 },-3873,298,-503);
 // A low winch on the east post leaves the user-side socket visible.
 k.winchArt=true;
 const drive=mesh(parts=>{
  const {box,drum,rail}=parts;
  for(const s of [-1,1]){
   box(oak,156+s*27,402,-2194,11,43,53);
   box(brass,156+s*27,417,-2194,14,7,56);
  }
  drum(dark,156,409,-2194,35,55,35,0,0,Math.PI/2);
  for(let j=0;j<9;j++)drum(j%2?rope:oak,132+6*j,409,-2194,38,5,38,0,0,Math.PI/2);
  rail(rope,[156,428,-2194],[156,453,-2210],3);
  box(dark,156,397,-2169,62,27,10);
  box(amber,156,392,-2162,36,3,4);
 });
 const gear=mesh(parts=>rim(parts,0,0,0,19,brass),156,424,-2159);
 const coils=mesh(({box,gem})=>{
  for(let i=-2;i<=2;i++){box(amber,156+8*i,398,-2161,5,13,6);gem(cream,156+8*i,398,-2157,4,10,3)}
 });
 let fitted=!!g.storyState?.flags['ff.heater'],turned=fitted?1:0;
 return (dt,reduced)=>{
  const {x,z}=window.BFHubDialogue?.active?.roadEye||g.p;
  route.visible=x< -450&&z> -3090;
  chair.visible=station.visible=x< -2150&&z> -2080;
  if(chair.visible)chair.rotation.z=.15+(reduced?0:.055*Math.sin(g.time*1.6));
  const active=!!g.storyState?.flags['ff.heater'];
  if(active!==fitted){turned=0;fitted=active}
  drive.visible=gear.visible=Math.abs(x)<1150&&Math.abs(z+2194)<1100;
  coils.visible=active&&drive.visible;
  if(active)turned=reduced?1:Math.min(1,turned+dt*1.55);
  gear.rotation.z=-turned*Math.PI*1.65;
 };
}
// Surveyors mark the safe side in red. The warning and moving wall of
// powder use the same clock as collision, including after a second crossing.
function icefallArt(mesh,g){
 const signals=mesh(parts=>{
  const {box,rail,drum,gem}=parts;
  for(const [z,y,s] of [[-2916,466,-1],[-2725,466,1],[-3456,555,1],[-3650,555,-1]]){
   const x=836;
   box(oak,x,y+48,z,8,112,8);
   if(s<0)box(oak,x-11,y+90,z,31,6,6);
   for(const h of [15,90])drum(brass,x,y+h,z,12,9,12);
   gem(snow,x,y+106,z,14,12,15);
   rail(oak,[x-5,y+96,z],[x+58,y+96,z],3);
   box(red,x+29,y+69,z,43,49,5);
   box(amber,x+29,y+47,z,43,6,6);
   for(const side of [-1,1])rail(trim,[x+29,y+84,z+4],[x+29+side*15,y+58,z+4],3);
   box(trim,x+29,y+68,z+4,4,9,3);
   // Two low markers continue the boundary out towards the edge.
   for(const dz of [31,58]){
    const h=dz===31?24:16;
    drum(oak,x,y+h/2,z+s*dz,10,h+14,10);
    drum(red,x,y+h,z+s*dz,12,14,12);
    gem(snow,x,y+h+8,z+s*dz,12,7,12);
   }
  }
  // A snow-crusted timber pointing west to the survey tents.
  box(oak,516,484,-3022,9,101,11);
  box(fir,502,511,-3020,66,23,13);box(snow,501,524,-3020,68,5,16);
  for(const s of [-1,1]){
   rail(trim,[493,518,-3012],[493+7*s,504,-3012],1.9);
   rail(trim,[474,511,-3012],[484,511+s*6,-3012],1.9);
  }
  box(red,534,482,-3018,53,16,11);box(trim,536,482,-3010,34,3,4);
  for(const s of [-1,1])rail(trim,[555,482,-3010],[545,482+s*5,-3010],1.8);
 });
 const bells=[[-2916,466],[-3650,555]].map(([z,y])=>mesh(({drum,gem})=>{
  drum(rope,0,-7,0,5,13,5);drum(brass,0,-21,0,20,20,20);
  drum(trim,0,-31,0,26,5,26);gem(dark,0,-36,0,8,12,8);
 },813,y+88,z));
 const ridge=mesh(parts=>{
  const {box,rail,drum,gem}=parts;
  // The split in the glacier is framed by two broken curtains of ice.
  for(const [x,z,s,y] of [[1157,-4260,-1,918],[1565,-4230,1,1032]]){
   for(let j=0;j<11;j++){
    const a=x+s*(20+13*Math.sin(j*2)),b=z+(j-5)*28,h=y+Math.sin(j*.9)*31;
    const c=j%2?'#5498b6':'#337a9c';
    drum(c,a,h/2,b,57,h,48);gem(ice,a,h-14,b,59,97,62);
    gem(snow,a,h+14,b,65,30,62);
    const length=90+37*(j%5);
    gem(j%3?ice:'#cff6ff',a-s*25,h+13-length/2,b,21,length,22);
   }
  }
  for(const [x,z,y] of window.BFSnowbound.icefall){
   for(const s of [-1,1]){
    box('#236485',x+44*s,y-10,z,8,25,99);
    for(const h of [0,31])gem(ice,x+s*45,y-31-h/2,z+s*(h-20),14,55+h,15);
    box(brass,x+s*38,y+2,z,7,4,81);
    rail('#204e67',[x+s*16,y+3,z+8],[x,y+3,z-4],3.1);
   }
  }
  for(const [x,z,y] of [[1220,-4078,620],[1240,-4450,700]]){
   for(const s of [-1,1]){
    const a=x+s*67;
    drum(fir,a,y+16,z,13,47,13);drum(brass,a,y+33,z,17,10,17);
    gem(trim,a,y+42,z,15,14,15);
   }
  }
  // Mountaineers' handlines follow the outer drop, never the jumping line.
  const line=[[1440,-3752,630],[1660,-3696,638],[1880,-3708,644],[2120,-3786,651],[2252,-3880,655],
   [2330,-4020,661],[2390,-4230,666],[2300,-4435,675],[2185,-4670,679],[1950,-4778,683],
   [1640,-4862,688],[1420,-4766,694],[1190,-4656,700]];
  for(const [i,[x,z,y]] of line.entries()){
   box(oak,x,y+15,z,11,87,12);drum(brass,x,y+46,z,15,12,15);
   gem(snow,x,y+61,z,21,12,17);
   if(i%3===0){
    drum(dark,x,y+76,z,18,34,18);drum(amber,x,y+77,z,20,23,20);
    gem(trim,x,y+77,z+6,15,18,13);gem(snow,x,y+96,z,31,13,29);
   }
   if(!i)continue;
   const [a,b,h]=line[i-1],mid=[(a+x)/2,(h+y)/2+26,(z+b)/2];
   rail(rope,[a,h+46,b],mid,3);rail(rope,mid,[x,y+46,z],3);
  }
 });
 return reduced=>{
  const {x,z}=window.BFHubDialogue?.active?.roadEye||g.p;
  signals.visible=x> -450&&x<2150&&z< -1770&&z> -4700;
  ridge.visible=x> -280&&z< -2690;
  const slide=g.expedition?.slide;
  for(const b of bells){
   b.visible=signals.visible;
   b.rotation.z=!reduced&&slide?.phase==='warning'?.62*Math.sin((g.time-slide.time)*14):0;
  }
 };
}
// The wind runs west to east across the approach, ending before the first jump.
function crownFlags(mesh,g){
 const sites=[[-148,-4632],[245,-4488]];
 const poles=mesh(({box,drum,gem})=>{
  for(const [x,z] of sites){
   box(oak,x,779,z,8,90,9);
   for(const y of [751,803])drum(brass,x,y,z,12,8,12);
   gem(snow,x,825,z,16,10,17);
  }
 });
 const streamers=sites.map(([x,z])=>mesh(({box})=>{
  box(red,32,0,0,62,17,4);box(amber,48,0,0,7,18,5);
  box(trim,12,0,0,6,18,5);
  for(const s of [-1,1])box(red,72,s*6,0,21,6,4,0,0,s*.14);
 },x-5,816,z));
 return reduced=>{
  const f=g.storyState?.flags;
  poles.visible=Math.abs(g.p.x)<1120&&g.p.z< -3530;
  if(!poles.visible){for(const q of streamers)q.visible=false;return}
  const w=g._siege?.props?.find(q=>q.kind==='shelter'&&q.y>600)?.gale;
  const blowing=w&&w.t<w.life&&!f?.['ff.stay.ridge'];
  const tilt=!blowing?1.38:w.t<w.warning?.72:.11;
  for(const [i,q] of streamers.entries()){
   q.visible=poles.visible;
   q.rotation.y=Math.PI;
   q.rotation.z=-tilt+(reduced?0:(blowing?.11:.018)*Math.sin(g.time*11+i));
  }
 };
}
// Stone markers on the upper road lead to two lamps at the tunnel.
// The falling bank uncovers the lights in order, pointing into the pass.
function caveLights(mesh,g){
 const stone='#3f5267',slate='#7890a5';
 const gate=mesh(({box,drum,gem,rail})=>{
  for(const s of [-1,1]){
   const x=-260+s*110;
   for(const [y,w,h,d,c] of [[747,66,18,74,stone],[757,59,6,68,slate],[824,55,7,63,stone],[830,59,5,68,brass]]){
    box(c,x,y,-5286,w,h,d);
   }
   for(const j of [-1,1])box(stone,x+20*j,791,-5254,6,64,6);
   for(const j of [-1,1])rail(rope,[x+16*j,854,-5266],[x+28*j,847,-5310],3);
   for(let i=0;i<4;i++)gem(snow,x-22+i*15,853,-5261,20,7+i%3*5,17);
   // A hood and a pair of brass straps around each amber pane.
   for(const [y,w] of [[788,22],[813,22],[818,10]])box(brass,x,y,-5250,w,5,13);
   for(const j of [-1,1])box(dark,x+8*j,801,-5248,4,26,9);
   gem(stone,x,818,-5249,29,10,18);
   const u=-260+s*99;
   drum(oak,u,774,-5451,10,79,10);
   for(const y of [797,821])drum(brass,u,y,-5451,22,6,22);
   gem(snow,u,827,-5451,28,11,26);
  }
 });
 const pairs=[0,1].map(i=>mesh(({box,gem})=>{
  for(const s of [-1,1]){
   const x=-260+s*(i?99:110),y=i?809:801,z=i?-5451:-5245;
   box(amber,x,y,z,i?15:13,22,11);
   gem('#ffefad',x,y,z+6,12,19,8);
  }
 }));
 return ()=>{
  gate.visible=g.p.z< -4280&&Math.abs(g.p.x+260)<1000;
  const slide=window.BFSnowbound.breakaway(g.peaks,g.time,g.storyState?.flags?.['ff.reflect.open']);
  for(const [i,m] of pairs.entries())m.visible=gate.visible&&slide>(i?.87:.59);
 };
}
function ridge({person,mesh},g,k){
 const updateLift=oldLift({mesh},g,k),updateIcefall=icefallArt(mesh,g),updateFlags=crownFlags(mesh,g),updateLights=caveLights(mesh,g);
 const W=window.BFWhiteout;
 mesh(parts=>{
  const {box,rail,drum,gem}=parts;
  for(const [i,[x,z,y]] of W.marks.entries()){
   const prev=W.marks[i-1];
   if(prev){
    const [a,b,h]=prev,mid=[(x+a)/2,(h+y)/2+17,(z+b)/2];
    rail(dark,[x,y+33,z],mid,3.6);rail(dark,mid,[a,h+33,b],3.6);
    for(let j=1;j<6;j++){
     const u=j/6;box(j===3?amber:dark,x+(a-x)*u,y+(h-y)*u+17,z+(b-z)*u,9,12,9,0,.6);
    }
   }
   beacon(parts,x,y,z,Math.PI+(i<2?-.95:0));
  }
  for(const x of [-2147,-1922]){
   // Packed canvas, a brass stake and a tag for the destination.
   box(oak,x,238,-1123,54,35,45);
   drum(x< -2000?amber:green,x,264,-1123,22,64,22,0,0,1.57);
   for(const dx of [-19,19]){
    box(brass,x+dx,240,-1123,6,42,48);drum(dark,x+dx,264,-1123,26,5,26,0,0,1.57);
   }
   drum(rope,x-15,283,-1134,5,44,5);gem(trim,x-15,305,-1134,9,14,9);
  }
  for(const x of [-2270,-2005]){
   for(const side of [-1,1]){
    box(side>0?red:amber,x+side*37,257,-1262,111,8,157,0,0,-side*.79);
    rail(fir,[x+side*86,221,-1182],[x,300,-1186],3.7);
   }
   box(snow,x,301,-1262,21,8,161);
   box(dark,x,245,-1305,76,51,6);
  }
  // West house bell with a swinging clapper.
  for(const s of [-1,1])box(oak,-2024+s*38,283,-1127,8,128,10);
  box(oak,-2024,346,-1127,98,10,15);
 });
 const bell=mesh(({drum,gem})=>{
  drum(brass,0,-18,0,31,31,31);drum(trim,0,-36,0,42,8,42);
  drum(rope,0,-4,0,17,10,17);gem(dark,0,-44,0,14,17,14);
 },-2024,342,-1127);
 const screens=[[-2332,220,-1350],[319,740,-4750]].map(([x,y,z],j)=>mesh(({box,rail,gem})=>{
  for(let i=0;i<5;i++){
   const h=104+10*Math.cos(i);
   box(oak,x,y+h/2,z+i*73,9,h,9);gem(brass,x,y+h+5,z+i*73,13,16,13);
   rail(rope,[x,y+h-6,z+i*73],[x+(j?54:-54),y+1,z+i*73-21],2.2);
   if(i<4){
    box(i%2?fir:green,x,y+49,z+i*73+37,6,84,72);
    box(trim,x+3,y+64,z+i*73+37,5,7,73);
    box(amber,x+3,y+79,z+i*73+37,5,10,73);
   }
  }
  if(!j)for(let i=0;i<5;i++)gem(i%2?amber:trim,-2179+i*8,244,-1377,22,30+11*(i%3),28);
 }));
 return (dt,reduced)=>{
  updateLift(dt,reduced);updateIcefall(reduced);updateFlags(reduced);updateLights();
  const f=g.storyState.flags,camp=f['ff.stay.camp'],ridge=f['ff.stay.ridge'];
  bell.rotation.z=reduced||!k.last||f['ff.staked']?0:.45*Math.sin((k.age-k.last)*14)*(1-clamp((k.age-k.last)/1.2));
  screens[0].visible=!!camp;screens[1].visible=!!ridge;
  for(let i=0;i<2;i++){
   const p=ridge?{x:269,y:740,z:-4670+65*i,yaw:-1.6}:{x:(camp?-2240:-2076)+i*94,y:220,z:camp?-1352:-1185,yaw:camp?3:0};
   person('scout'+i,i?'iron_worker1':'iron_worker0',p,dt,{expression:f['ff.staked']?'h':'w',work:f['ff.staked']?.4:0},
    {hat:'hood',coat:'wool',cloth:i?'#b64824':'#1b596a',prop:i?'bandage':'pick'});
  }
 };
}
function sleigh({box,rail,gem}){
 for(const s of [-1,1]){
  box(oak,s*28,4,0,6,8,113);
  rail(brass,[s*28,5,-52],[s*28,24,-74],3);
  for(const z of [-35,35])box(fir,s*28,12,z,7,19,7);
  box(brass,s*31,36,0,6,14,97);
 }
 box(red,0,22,0,67,11,110);
 for(let j=0;j<4;j++)box(oak,0,30,-39+j*25,61,7,23);
 gem(trim,0,46,46,45,30,24);
}
// The lanterns carry the same pennant down from the summit. The sled
// has left its load scattered on the high shelf above the laboratory.
function surveyCamp(mesh){
 const floor=(x,z,h)=>{
  const y=window.__BF3.floorAt(x,z,0,h+44);
  return Number.isFinite(y)&&Math.abs(y-h)<45?y:h;
 };
 mesh(parts=>{
  const {box,rail,gem,drum}=parts;
  function lamp(x,y,z){
   y=floor(x,z,y);
   box(oak,x,y+57,z,8,122,8);
   box(brass,x,y+109,z,13,7,13);
   box(oak,x+16,y+118,z,45,6,7);
   rail(oak,[x,y+92,z],[x+22,y+117,z],3);
   drum(dark,x+32,y+110,z,3,12,3);
   for(const h of [74,102])drum(brass,x+32,y+h,z,24,5,24);
   drum(amber,x+32,y+88,z,21,25,21);
   drum('#fff2a9',x+32,y+88,z,22,19,22);
   for(const dx of [-8,8])box(dark,x+32+dx,y+88,z+8,2,26,2);
   box(red,x-15,y+88,z,24,33,3);box(trim,x-15,y+84,z+2,14,5,2);
  }
  // Dark ribs and broken ice below the lip keep the drawn shelf at
  // collision height and break up the square underlay on the outside.
  const trail=window.BFIceCaves.paths.west;
  for(let j=2;j<15;j++){
   const [x,z,h]=trail[j],[u,v,b]=trail[j-1];
   for(let k=0;k<4;k++){
    const t=k/4,a=x+(u-x)*t,d=z+(v-z)*t,y=h+(b-h)*t;
    const r=j*4+k;
    gem(r%2?'#255271':'#2a6587',a,y-236,d,390,434,394,0,r*.68);
    if(r%2)gem('#6096ad',a,y-94,d,345,145,344,0,r*1.2);
   }
  }
  for(const spot of [[-190,340,84],[266,340,-55],[-224,286,-434],[218,246,-873],
   [-264,241,-1296],[-680,295,-1788],[-946,300,-1928],[-828,301,-1008],
   [-1090,446,97],[-1930,459,-939],[-1656,387,-1507]])lamp(...spot);
  // The work lamps and chart sit beyond the desks, clear of the cell,
  // the pack trail and the downhill tunnel at the opposite end.
  for(const x of [-1720,-1480,-1110])lamp(x,300,-2490);
  for(const x of [-1740,-1510,-1270,-1050]){
   box(fir,x,393,-2516,15,191,15);
   box(brass,x,479,-2516,21,8,21);
  }
  for(const y of [324,410,474])box(oak,-1395,y,-2516,710,12,13);
  for(let i=0;i<29;i++)box(i%3?oak:'#96532f',-1732+i*24,379,-2523,23,154,6);
  box(dark,-1392,413,-2502,191,107,9);
  box('#f5d79d',-1392,413,-2496,174,94,6);
  for(let i=0;i<9;i++){
   const mark=j=>[-1460+j*16,409+23*Math.sin(j*1.35),-2491];
   rail(rope,mark(i),mark(i+1),2);
   if(i%2===0)gem(red,...mark(i),9,9,4);
  }
  for(let i=0;i<8;i++){
   const z=-2490+(i%3)*6,x=-1687+21*i,h=18+(i*13)%17;
   drum([green,amber,ice][i%3],x,425+h*.5,z,15,h,15);
   drum(brass,x,425+h,z,10,7,10);
  }
  box(oak,-1615,421,-2498,193,7,35);
  for(const x of [-1580,-1220]){
   box(green,x,510,-2473,340,13,135,-.23);
   box(brass,x,522,-2408,340,9,7);
   for(let i=0;i<11;i++)box(i%2?fir:green,x-150+i*30,503,-2406,30,31,8);
  }
 });
 const wreck=mesh(sleigh,-1680,525,149);
 wreck.rotation.set(.12,1.05,-.89);
 mesh(({box,gem,rail})=>{
  box(rope,-1560,518,174,70,59,53,0,-.28);
  for(const x of [-1583,-1537])box(brass,x,518,x===-1583?168:180,5,63,57,0,-.28);
  for(let j=0;j<5;j++){
   const x=-1649+j*18,z=92-j*7;
   box(trim,x,504-j*1.1,z,24,2,17,0,j*.53);
   gem(fir,x,506-j*1.1,z,8,4,6);
  }
  rail(rope,[-1717,540,172],[-1760,507,80],3);
  rail(rope,[-1760,507,80],[-1800,510,66],3);
  // Sag the rope between the cliff posts. Preserve the exposed inner edge.
  const edge=[[-944,428,73],[-1127,451,158],[-1323,470,232],[-1482,485,230],[-1669,501,187],[-1830,510,122],[-1998,506,-117],[-2140,500,-347],[-2235,490,-507],[-2211,478,-728],[-2190,465,-954],[-2041,443,-1147]];
  for(const point of edge)point[1]=floor(point[0],point[2],point[1]);
  for(const [i,[x,y,z]] of edge.entries()){
   box(oak,x,y+23,z,10,77,10);box(brass,x,y+55,z,13,6,13);
   if(!i)continue;
   const [a,b,c]=edge[i-1],mid=[(x+a)/2,(y+b)/2+29,(z+c)/2];
   rail(rope,[a,b+49,c],mid,2.4);rail(rope,mid,[x,y+49,z],2.4);
  }
 });
}
// Trail to the lost satchel. Sample each page against the playable slope.
// Folded corners cast a silhouette even against pale ice.
function droppedPages(mesh){
 return mesh(({box,gem,rail})=>{
  const ink='#533022',paper='#ecc887';
  for(const [i,[x,z,yaw]] of [[-1521,-2223,.33],[-1660,-2261,-.14],[-1768,-2268,.49],
   [-1854,-2309,-.32],[-1971,-2336,.12],[-2070,-2400,-.14],[-2181,-2436,.43],
   [-2254,-2520,-.32],[-2280,-2660,.42],[-2285,-2832,.4],[-2217,-2850,-.2]].entries()){
   const floor=window.__BF3.floorAt(x,z,0,340);
   if(!Number.isFinite(floor)||floor<175)continue;
   const y=floor+4,c=Math.cos(yaw),s=Math.sin(yaw);
   const sheet=(colour,u,v,h,w,d)=>box(colour,x+u*c+v*s,y+h,z-u*s+v*c,w,1,d,0,yaw);
   sheet(ink,0,0,-.92,32,23);
   sheet(paper,0,0,0,31,22);
   for(let j=0;j<3;j++)sheet(ink,-3,j*4-5,.67,j===2?10:18,1);
   sheet(red,10,6,.77,5,7);
   if(i%3===2)gem(dark,x-10,y+2,z-5,10,6,7);
  }
  // A broken handrail at the fall, two split sample tubes and a strap.
  for(const [x,z,h] of [[-2361,-2740,48],[-2361,-2858,28]]){
   const y=window.__BF3.floorAt(x,z,0,312);
   box(oak,x,y+h*.5,z,10,h+4,10,.13);
   box(brass,x,y+h-4,z,12,6,12);
   rail(rope,[x,y+h-8,z],[x+8,y+4,z+(h===48?-42:30)],2);
  }
  for(const [x,z] of [[-2326,-2806],[-2182,-2883]]){
   const y=window.__BF3.floorAt(x,z,0,308)+6;
   rail(oak,[x,y,z],[x+29,y,z-17],6);rail(brass,[x+25,y,z-14],[x+28,y,z-16],6.7);
  }
 });
}
function brokenShelf(mesh,g){
 const k=g.iceCaves,paths=window.BFIceCaves.paths;
 const line='#ebb06b',rock='#284965';
 mesh(parts=>{
  const {drum,gem,rail,box}=parts;
  // Put flags along the outer edge on both climbs. The survey shelter
  // sits behind the spare coil, leaving both ways down open.
  const high=paths.lookout;
  for(let i=1;i<high.length;i++){
   const [x,z,y]=high[i],[a,b,h]=high[i-1];
   for(let j=0;j<3;j++){
    const n=i*3+j;
    gem(n%2?rock:'#326481',x+(a-x)*j/3,y+(h-y)*j/3-233,z+(b-z)*j/3,397,394,382,0,n*.7);
   }
  }
  for(const [x,z,y]of [[1540,-1430,110],[1980,-1190,175],[2400,-1090,237],
   [2490,-1360,282],[2350,-1630,310],[2210,-2020,287],[2430,-2600,245],
   [2150,-2920,202],[1910,-3070,171],[1560,-3170,142],[1579,-2850,100],[1645,-2380,100]]){
   const top=window.__BF3.floorAt(x,z,0,y+45);
   beacon(parts,x,Number.isFinite(top)&&Math.abs(top-y)<45?top:y,z,-.32);
  }
  shelter(parts,2480,270,-2407,84);
  box(oak,2480,282,-2420,146,24,45);
  for(let i=0;i<4;i++)box(i%2?red:trim,2495,296+i*4,-2418,71-i*6,5,38,0,.08*i);
  for(let i=0;i<2;i++){
   const x=2450-i*18;
   rail(brass,[x,302,-2417],[x+18,325,-2418],6);
   rail(rope,[x+15,322,-2418],[x+21,330,-2418],8);
  }
  // Break the tidy lip with teeth below the walkable edge. The dark
  // seam continues to the next ice wall without obscuring Hugo.
  box('#244866',1445,43,-2695,184,2,262);
  for(let i=0;i<5;i++){
   gem(i%2?'#447c9e':'#76aac0',1448,51,-2711-i*19,25,36,31,0,.74*i);
   gem(ice,1452+i*19,59,-2703,29,22,21,0,.45*i);
   gem('#5080a1',1452+i*19,54,-2792,36,31,25,0,.31*i);
  }
  gem('#578fa5',1450,38,-2631,103,11,81);
  for(let i=0;i<6;i++)gem('#89bbc5',1387+i*23,43,-2669-(i%2)*14,18+i,4,12,0,.6*i);
  for(let i=0;i<13;i++){
   const z=-2574-20*i;
   for(const side of [-1,1]){
    const x=1445+side*95,r=12+7*Math.sin(i*5+side);
    gem(i%2?'#71b1cf':'#4983a4',x,61,z,r*2,72,37,0,i);
    gem(ice,x-side*4,95,z,27,12,41,0,i);
   }
  }
  for(let i=0;i<11;i++){
   gem('#61a4c9',1358+i*17,67,-2555,32,62,28,0,i);
   gem(snow,1358+i*17,98,-2554,32,8,17,0,i);
  }
  for(const x of [1354,1546]){
   box(oak,x,167,-2550,12,139,14);
   for(const y of [110,195,229])box(dark,x,y,-2550,16,8,18);
   rail(oak,[x,187,-2550],[x,235,-2613],6);
   box(oak,x,235,-2582,12,13,81);
   drum(brass,x,244,-2550,18,9,18);
  }
  box(oak,1450,235,-2612,211,15,14);
  for(const x of [1442,1458])rail(dark,[x,235,-2612],[x,209,-2612],4);
  drum(brass,1450,212,-2612,25,14,25,0,0,Math.PI/2);
  rail(line,[1450,220,-2611],[1546,230,-2609],2);
  rail(line,[1546,230,-2609],[1559,123,-2534],2);
 });
 const coil=mesh(({rail,box})=>{
  // A brass hook on the survey table carries the loose end of the coil.
  rail(rope,[2440,293,-2396],[2440,331,-2396],3);
  rail(brass,[2440,328,-2396],[2440,328,-2370],3);
  for(let j=0;j<4;j++){
   const point=t=>[2440+13*Math.cos(t),310+18*Math.sin(t),-2387+3*j];
   for(let i=0;i<15;i++)rail(j%2?trim:line,point(i*.419),point((i+1)*.419),2.2);
  }
  box(amber,2427,310,-2382,8,9,17);
  rail(line,[2452,308,-2378],[2458,279,-2361],1.8);
  rail(line,[2458,279,-2361],[2476,279,-2326],1.8);
 });
 const stays=mesh(({rail})=>{
  for(const side of [-1,1])rail(brass,[1450+side*96,204,-2612],[1450+side*62,234,-2612],4);
 });
 const tail=mesh(({drum})=>{
  drum(line,0,-.5,0,3.2,1,3.2);
 },1450,210,-2610);
 return ()=>{
  coil.visible=!g.storyState.flags['ic.rope'];
  stays.visible=!!g.storyState.flags['ic.hugo.brace'];
  tail.visible=!!g.storyState.flags['ic.hugo.free'];
  if(tail.visible)tail.scale.y=4+128*clamp(k.rescueT/.64);
 };
}
function departure({mesh,person},g){
 const rescue=brokenShelf(mesh,g);
 const trail=droppedPages(mesh);
 surveyCamp(mesh);
 // Iron between the captive and the real release catch. Clear it immediately
 // for a returning save, including a rescue by the other player.
 const shackle=mesh(({drum,box,rail})=>{
  const steel='#354052',edge='#968375';
  for(const x of [-1340,-1320]){
   drum(steel,x,309,-2230,14,7,15);drum(edge,x,312,-2230,15,2,15);
  }
  for(let i=0;i<16;i++){
   const t=i/15,y=310-6*Math.sin(t*Math.PI),z=-2224+t*20;
   box(i%2?steel:edge,-1324+109*t,y,z,8,i%2?4:2,i%2?2:4,0,-.18);
  }
  rail(steel,[-1341,310,-2224],[-1320,310,-2223],2.2);
 });
 const sled=mesh(sleigh,304,179,-5522);
 sled.rotation.y=-.28;
 return dt=>{
  rescue();
  trail.visible=!g.storyState?.flags?.['ic.notes'];
  shackle.visible=!g.storyState?.flags?.['ic.free'];
  sled.visible=!!g.portal&&g.p.z<-4450;
  for(let i=0;i<2;i++)person(i,i?'iron_worker1':'iron_worker0',sled.visible?{x:280+i*39,y:180,z:-5420,yaw:-1.2}:null,dt,{expression:'w'},{hat:'hood',coat:'wool',cloth:i?'#b64824':'#1b596a',prop:'bandage'});
 };
}
function race({person,mesh},g){
 const W=window.BFWhiteout,M=window.BFSpillway;
 const base=mesh(parts=>{
  shelter(parts,-245,0,797,95);
  for(const dx of [-55,55]){
   const {rail}=parts;
   let last=[-245+dx,97,797];
   for(let i=1;i<=24;i++){
    const t=i/24,next=[-245*(1-t)-215*Math.sin(t*Math.PI)+dx,97+M.height(0,0)*t+340*Math.sin(t*Math.PI),797*(1-t)+M.Z*t];
    rail(dark,last,next,3);last=next;
   }
  }
 });
 const siding=mesh(parts=>{
  shelter(parts,226,0,783,94);
  for(const [x,y,z] of [[226,0,706],[620,180,-564]]){
   for(let i=0;i<6;i++)parts.box(i%2?fir:oak,x,y+2,z-45+17*i,114,5,16);
   for(const side of [-1,1]){
    parts.box(oak,x+side*46,y+19,z-49,12,40,14);
    parts.box(brass,x+side*46,y+39,z-49,16,7,19);
   }
  }
  const {rail,box}=parts;
  for(const s of [-1,1]){
   let last=[226+s*26,9,711];
   for(let i=1;i<=32;i++){
    const t=i/32,next=[226+s*26+394*t+215*Math.sin(Math.PI*t),8+180*Math.min(1,t*1.7),711-1275*t];
    rail(s>0?brass:oak,last,next,4);
    if(i%3===0)box(fir,next[0],next[1]*.5,next[2],9,next[1],10);
    last=next;
   }
  }
 });
 const exit=mesh(parts=>shelter(parts,736,180,-716,83));
 const car=mesh(({box,rail})=>{
  box(oak,0,-7,0,125,12,126);
  for(const dx of [-54,54]){
   box(brass,dx,24,0,10,36,118);
   rail(dark,[dx,3,0],[dx,96,0],4);box(dark,dx,96,0,13,17,35);
  }
 });
 const taxi=mesh(sleigh);
 const team=mesh(sleigh);
 const clouds=Array.from({length:3},(_,j)=>mesh(({gem})=>{
  for(let i=0;i<12;i++){
   const x=(i-5.5)*51,h=66+41*Math.sin(i*3+j);
   gem(i%3?0xdef7ff:0x90cbea,x,h*.34,35*Math.sin(2*i),122,h*1.72,139);
   gem(snow,x+15,h+5,37*Math.cos(i),68,63,67);
   gem(ice,x-7,124+28*Math.cos(i+j),40,15,22,34);
  }
 }));
 return (dt,reduced)=>{
  const f=g.storyState?.flags||{},r=g.iceRun,p=g.p;
  const escaped=g.frostOfficers.escaped||f['ff.escape'],rear=g.frostOfficers.flank||f['ff.flank'];
  const up=r?.transit==='lift',flanking=r?.transit==='flank';
  base.visible=!!escaped&&!!g.portal;
  siding.visible=!!rear;exit.visible=!!rear&&Math.hypot(p.x-736,p.z+716)>308;
  car.visible=up||base.visible&&!r?.active;
  if(car.visible)car.position.set(...(up?[p.x,p.y,p.z]:[-245,0,752]));
  taxi.visible=flanking;if(flanking){taxi.position.set(p.x,p.y-33,p.z);taxi.rotation.y=p.yaw+Math.PI}
  const sliding=r?.active&&!r.transit;
  const escaping=sliding&&!r.returning;
  const leader=escaping&&r.s<M.END-510;
  team.visible=!!leader;
  if(leader){
   const s=Math.min(5400,r.s+216),x=M.center(s,false)-46;
   team.position.set(x,M.height(s,x,false),M.Z-s);
   team.rotation.y=-Math.atan2(M.center(s+6,false)-M.center(s-6,false),12);
  }
  for(let i=0;i<2;i++){
   const pose=leader?{x:team.position.x+(37*i-23)*Math.sin(team.rotation.y),y:team.position.y+9,z:team.position.z+(37*i-23)*Math.cos(team.rotation.y),yaw:team.rotation.y+Math.PI}:escaped?{x:-452-59*i,y:0,z:778,yaw:2.7}:null;
   person('crew'+i,i?'iron_worker1':'iron_worker0',pose,dt,{seated:leader?1:0,expression:leader?'w':'h'},{hat:'hood',coat:'wool',cloth:i?'#b64824':'#1b596a',prop:'bandage'});
  }
  for(const [j,m] of clouds.entries()){
   const s=escaping?r.front-j*78:0;
   m.visible=!!escaping&&s>=0&&s<5200&&r.s-s<1010;
   if(m.visible){
    const x=M.center(s,r.fast);
    m.position.set(x,M.height(s,x,r.fast)+j*47,M.Z-s);
    m.rotation.x=reduced?0:Math.sin(r.time*7+j)*.19;
   }
  }
 };
}
export function syncWhiteout(scene,g,dt){
 const k=g?.peaks?.line||g?.frostOfficers||g?.iceCaves;
 if(active&&(active.k!==k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||g.zone!==3||g.hub||g.side||g.trial||g.bossRush||g.arena)return;
 if(!active){
  const art=district(scene,'Frostfell · High rescue');
  active={k,art,tick:(g.peaks?.line?ridge:g.iceCaves?departure:race)(art,g,k)};
 }
 active.tick(dt,!!window.__BF3?.meta?.reduceMotion);
}
