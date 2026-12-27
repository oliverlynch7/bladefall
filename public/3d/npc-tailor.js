import {tone} from './npc-ink.js?v=2412a';
const gold='#edb757',cream='#ffebc3',ink='#281d30',wood='#964c2c',brass='#bc783b';
export function tailor(p,b){
 const {width:w,skin,cloth:c,metal:m,leather:l,accent:a,prop,coat}=p;
 const {part,joint,oval,band,line,box,gem,ring}=b;
 const dark=tone(c,.45),bright=tone(c,1.4),hide=tone(l,.64),plate=['mail','cuirass'].includes(coat),gown=coat==='gown',rag=coat==='rags';
 const apron=coat==='apron',work=apron||coat==='vest',cuff=plate?m:prop==='bandage'?cream:l,shirt=apron?c:work?m:c;
 joint('Body',null,0,36,0);
 // Kilts and hanging panels belong to the hips and move independently of the chest.
 band(dark,0,29,0,[[0,12*w,8],[6,11*w,8],[11,10*w,7]]);
 if(gown){
  band(c,0,8,0,[[0,18,12],[15,15,11],[31,10*w,7]]);
  band(a,0,8,0,[[0,18.4,12.4],[1.5,18.1,12.25]],.2);
  for(const s of [-1,1])line(gold,[[s*5,38,7],[s*9,9,10]],.49);
 }
 if(['coat','tails','mantle'].includes(coat)||p.hat==='crown'){
  const len=coat==='tails'?7:coat==='coat'?18:12;
  for(const s of [-1,1]){
   line(dark,[[s*6,61,-6],[s*8,36,-7],[s*11,len,-11]],[6.2,6.7,.4],.35,8);
   line(a,[[s*10,55,-9],[s*13.7,33,-10],[s*11,len,-11]],[.55,.8,.18]);
  }
  if(coat!=='tails')band(c,0,len,-9,[[0,16*w,3,-5],[16,14*w,3,-2],[60-len,13*w,3]]);
 }
 for(const s of [-1,1]){
  const k=s===1?'L':'R',x=s*6.35*w;
  joint('UpperLeg'+k,'Body',x,35,0);
  band(hide,x,18,0,[[0,4.4*w,4.5],[9,5.44*w,5.42],[17,5.65*w,5.41]]);
  joint('LowerLeg'+k,'UpperLeg'+k,x,19,0);
  band(l,x,3,0,[[0,5,5.32],[5,4.6,4.32],[16,5.14,5.51]]);
  band(plate?m:hide,x,16,0,[[0,5.29,5.6],[3,5.9,6.25]]);
  band(rag?cream:brass,x,14,0,[[0,5.29,5.6],[1.2,5.36,5.77]],.18);
  oval(l,x,4.1,2.1,5.45,4.65,8.45,0,.09*s);
  band(hide,x,0,2.2,[[0,5.46,8.4],[1.39,5.66,8.73]],.21);
  if(plate){gem(m,x,17,5.58,4.6,6.4,2);gem(gold,x,17,7.41,1.7,2.7,.4);}
 }
 joint('Torso','Body',0,39,0);
 band(shirt,0,36,0,[[0,10*w,7.3],[8,10*w,7.65],[19,13.6*w,9],[24,13.3*w,8.5],[28,8*w,6.5]]);
 band(skin,0,60,0,[[0,6,6],[9,5.9,5.8]]);
 if(plate){
  band(m,0,42,0,[[0,10.8*w,8.48],[10,14*w,9.8],[17,14*w,9.4],[20,11*w,8.5]]);
  for(const s of [-1,1])for(const dy of [0,4])line(a,[[0,47+dy,10],[s*8*w,52+dy,8.3],[s*12*w,54+dy,5.2]],.67);
 }else if(apron){
  const panel=['mara','mentor_pyromancer'].includes(p.id)?cream:l;
  for(const s of [-1,1])line(l,[[s*7,62,-6],[s*8,63,3],[s*6,53,8.5]],1.32);
  box(panel,0,44,8.9,8*w,11,.82);box(panel,0,30,9,10.2*w,6,.72);
  for(const s of [-1,1])oval(gold,s*6.7*w,53,9.9,.78,.78,.42);
  if(p.id==='mara'){box(c,0,49,10,3.28,.99,.36);box(c,0,49,10,1,3.28,.34);}
 }else if(!rag){
  for(const s of [-1,1]){
   const edge=coat==='vest'?c:coat==='tails'?m:bright;
   line(edge,[[s*9*w,62,3],[s*8*w,55,6.9],[s*7*w,45,6],[s*8*w,36,5]],[3,3.6,3.35,3.36],.26,6);
   line(coat==='tails'?gold:a,[[s*9*w,62,6],[s*4*w,54,9.28],[s*4*w,43,7.58]],.57);
  }
  for(const y of [46,50,54])oval(gold,0,y,8.6+(y-46)*.08,.76,.76,.55);
 }else{
  for(const i of [-1,1])box(bright,i*6,48,7.3,2.85,3.32,.57,i*.3,i*.45);
 }
 if(['wool','mantle'].includes(coat)||p.hat==='crown')for(let i=-4;i<=4;i++){
  const v=i*.35;
  oval(coat==='wool'?cream:dark,13*w*Math.sin(v),59+Math.abs(i)*.76,8*Math.cos(v),4.1,4.27,4.54);
 }
 const neck=p.id==='thomas'?p.accent:work||rag?dark:plate?c:a;
 band(neck,0,60,0,[[0,10.6*w,9.65],[3,12*w,10],[6,8.76,8.4]],.31);
 if(!plate&&!rag){
  line(neck,[[9,63,5],[6,59,9],[4,56,10],[1.2,52,11]],[2,3,2,.12]);
  gem(gold,6,60,12,2.5,3,1.25);gem(c,6,60,13,1.47,1.98,.92);
 }
 band(l,0,37,0,[[0,11.4*w,apron?10.5:9],[5,11.4*w,apron?10.5:9]],.25);
 box(gold,0,39.4,apron?10.8:9.44,3.25,2.33,.72);box(hide,0,39.4,apron?11.5:10,2.19,1.32,.33);
 box(l,9*w,38,6.62,3.55,3.6,2.5,0,.48);oval(gold,10*w,39.2,9,.71,.71,.7);
 if(['quiver','pack','coil','sling'].includes(prop)||coat==='vest')line(l,[[-9*w,62,5],[-6,57,9.5],[1,49,10],[9*w,41,6.5]],1.49,.19,7);
 for(const s of [-1,1]){
  const k=s===1?'L':'R',x=s*(13*w+1.84),size=Math.min(1.21,w);
  joint('UpperArm'+k,'Torso',x,59,0);
  const bare=apron||prop==='bandage'||p.gesture==='forge';
  oval(shirt,x,55,0,5.25*size,7.48,5.74);
  band(plate?m:dark,x,51,0,[[0,5.2*size,5.44],[2.3,5.8*size,5.99]],.24);
  oval(bare?skin:shirt,x,48,0,4.4*size,5.83,4.59);
  if(plate||p.id==='ian'){
   band(m,x,55,0,[[0,7.36,7.25],[5,6.64,7.15],[9,3,3.9]]);
   band(gold,x,55,0,[[0,7.44,7.47],[1.18,7.36,7.39]]);
   gem(a,x,60,6.8,2.31,3,1.1);
   if(p.hat==='crown')gem(m,x+s*5,63,0,3.45,8.2,4,-s*.51);
  }
  joint('LowerArm'+k,'UpperArm'+k,x,46,0);
  oval(bare?skin:shirt,x,41,0,4.14*size,7,4.5);
  band(cuff,x,34,0,[[0,3.96*size,4.24],[8,4.77*size,4.93]]);
  band(rag?hide:a,x,35,0,[[0,4.28*size,4.55],[1.4,4.31*size,4.59]],.17);
  if(prop==='bandage'||p.gesture==='forge')for(let j=0;j<3;j++)oval(tone(cream,.83),x,40+1.55*j,0,4.82*size,1.1,5,s*.12);
  if(prop==='shackle'||prop==='chain'){
   band(m,x,35,0,[[0,4.64,4.92],[4,5.16,5.12]]);
   for(let i=0;i<(s===1?2:4);i++)ring(m,x+s*4.9,36-i*3,2.6,1.7,2.09,1,0,i%2*.94);
  }
  joint('Fist'+k,'LowerArm'+k,x,33,0);
  const hand=plate||p.gesture==='forge'||p.gesture==='scout'?l:skin;
  oval(hand,x,31,0,3.72*size,4.35,4.15);
  oval(hand,x-s*2.29,31.8,2.95,1.83,2.61,1.94,s*.43);
  if(s===-1)tool(p,b,x);
 }
 part('Torso');
 accessories(p,b);
}
function tool(p,b,x){
 const {prop,accent:a,metal:m}=p,{line,box,gem,oval,ring,band}=b;
 if(['hammer','mallet','pick','wrench','chisel','tongs'].includes(prop)){
  const k=['wrench','tongs','chisel'].includes(prop)?m:wood;
  line(k,[[x,28,-8],[x,36,13]],1.35);line(gold,[[x,28,-8],[x,28.6,-6.5]],1.59);
  if(prop==='pick')line(m,[[x-10,34,12],[x,36,13],[x+9,34,12]],[.1,2.7,.1],.27,9);
  if(prop==='hammer'||prop==='mallet'){
   box(prop==='hammer'?m:wood,x,36,13,5.7,3.2,3.2);
   for(const s of [-1,1])box(prop==='hammer'?ink:brass,x+s*4,36,13,1,3.54,3.54);
  }
  if(prop==='chisel')box(m,x,36,13,2.3,.94,3.2);
  if(prop==='wrench')for(const s of [-1,1])line(m,[[x,35,10],[x+s*3.1,36,13],[x+s*2.9,37,16]],[1.5,1.58,1.1]);
  if(prop==='tongs')for(const s of [-1,1])line(m,[[x+s*2.4,28,-7],[x,36,10],[x+s*2,37,14],[x+s*.7,37,17]],.71);
 }
 if(prop==='crook')line(wood,[[x,5,0],[x,61,2],[x-1,74,2],[x-6,78,1],[x-10,75,1],[x-9,71,1]],[1.1,1.1,1.32,1.31,1.32,.65],.2,38);
 if(prop==='tray'){
  oval(m,x,35,7,8,.89,9);oval(gold,x,35.4,7,7.9,.63,8.9);
  band(cream,x,36,9,[[0,2.8,2.8],[5,3.7,3.7]]);ring(gold,x-3.8,39,9,1.69,1.69,1.9);
  oval(wood,x,41,9,3.3,.34,3.3);
 }
 if(prop==='book'||prop==='tally'){
  box(p.leather,x,31,4,4.96,6.2,1.7);box(cream,x,31,4.55,4.47,5.75,1.35);box(p.cloth,x,31,6,4.82,6,.41);
  gem(gold,x,31,6.61,2.32,3.2,.55);
 }
 if(prop==='fan')for(let i=-3;i<=3;i++)line(i%2?a:p.cloth,[[x,31,3],[x+i*2.6,41-Math.abs(i),9]],[.52,1.58]);
}
function accessories(p,b){
 const {width:w,prop,accent:a,cloth:c,leather:l,metal:m}=p;
 const {line,box,oval,band,gem,ring}=b;
 const x=-8*w;
 if(prop==='standard'){
  // A back harness keeps the pole with Grant's stride and frees his sword arm.
  box(l,0,49,-10,9,11,4);
  for(const s of [-1,1])line(l,[[s*5,50,-13],[s*9,65,-3],[s*11,55,7]],1.4);
  line(wood,[[0,35,-15],[9,150,-15]],1.8);
  for(const y of [44,58,102,149])oval(gold,(y-35)*.078,y,-15,2.3,2.5,2.3);
  gem(gold,9,156,-15,4,8,3);
  for(let j=0;j<5;j++)box(j===0||j===4?gold:'#a22b39',33,106+j*9,-15,27,4.6,.54);
  for(const s of [-1,1])gem(cream,33,124,-15+s,11,13,.66);
 }
 if(p.id==='nessa'){
  // The rescued bell ringer carries the ship lantern on her pack.
  ring(brass,0,55,-18,5,5,2);oval('#fff3a7',0,45,-18,6,8,6);
  for(const y of [37,53])box(gold,0,y,-18,7,1.4,6);
  for(const s of [-1,1])line(brass,[[s*5,38,-22],[s*5,53,-22]],.95);
 }
 if(prop==='quiver'){
  line(l,[[-5,39,-8],[-15,67,-10]],4.7);
  for(let i=0;i<4;i++){
   const tip=[-18-i*2.1,78-i*1.5,-10+i];
   line(wood,[[-14,65,-10],tip],.49);gem(a,...tip,1.56,4.6,1.5,.38);
  }
 }
 if(prop==='pack'||prop==='sling'||prop==='coil'){
  box(l,0,50,-11,11,11,5);
  line(prop==='pack'?a:c,[[-13,62,-12],[13,62,-12]],4);
  for(const i of [-1,1])line(l,[[i*7,62,-10],[i*9,62,5],[i*10,48,6]],1.34);
  if(prop==='coil')for(let j=0;j<4;j++)ring(cream,x,37-j*.65,8+j*.51,4.81,6.3,4);
 }
 if(prop==='remedy')for(let i=0;i<3;i++){
  const dx=x+i*3.71,z=10.35+i*.47;
  oval(['#5ad7bd','#d83b5e','#48a1c0'][i],dx,36,z,1.98,3.01,1.83);
  box(wood,dx,39,z,1.12,1.41,1.15);
  oval(gold,dx,38,z,1.51,.68,1.43);oval(cream,dx-.55,37,z+1.54,.43,.67,.46);
 }
 if(prop==='square')for(const [dx,dy,u,v]of [[-2,0,.9,8],[1,-7,4,.95]])box(brass,x+dx,35+dy,10.5,u,v,.8);
 if(prop==='float')for(const i of [0,1,2]){
  oval(i===1?cream:'#dd5335',x+i*3,37-i,9+i,1.65,3.4,1.71);ring(wood,x+i*3,40-i,9+i,1,1,1);
 }
 if(['keys','shears'].includes(prop))for(const i of [-1,0,1]){
  ring(gold,x+2*i,39-i,10,1.83,1.93,1.87);
  line(prop==='keys'?gold:m,[[x+2*i,37-i,10],[x+3.2*i,29-i,10]],prop==='keys'?.69:[1.24,.09]);
  if(prop==='keys')box(gold,x+3.2*i+1,30-i,10,1.49,.93,.59);
 }
 if(prop==='scroll')for(const i of [0,1]){
  line(cream,[[x+i*4,29+i*3,10],[x+1+i*4,44+i*2,10]],1.97);
  oval('#a23b2c',x+.4+i*4,37,11,2.22,1.54,1.94);gem(gold,x+.4+i*4,37,13,1,1,.5);
 }
 if(prop==='purse'){
  oval(l,x,35,9,5,5.4,3.6);band(gold,x,38,9,[[0,3.9,3],[1.4,3.9,3]]);
  for(const i of [-1,0,1])oval(gold,x+i*2,35+i,12.8,1.59,1.59,.49);
 }
 if(prop==='plates')for(let i=0;i<3;i++)gem(m,x,32+i*3,10+i,4.3,5.6,1.29);
 if(prop==='bird'){
  oval(wood,x,37,9.6,3.71,2.31,1.87);oval(wood,x+2.5,39,9.6,1.92,1.84,1.84);
  gem(gold,x+4.27,39,10,1.6,.66,1);oval(ink,x+2.78,39.4,11.39,.42,.42,.32);
  gem(brass,x-.78,37,11.21,2.75,1.58,.65,.36);
  line(wood,[[x-1,37,10],[x-5.54,39.43,9]],[1.7,.12]);
 }
 if(['watch','compass','locket','medal','whistle','hourglass','paw','prism','sun','skull','void','chevrons','flame'].includes(prop)){
  const z=['void','sun','chevrons','flame','paw'].includes(prop)?12:10.35;
  line(gold,[[-7,60,9],[0,52,z],[7,60,9]],.39,.13,8);
  if(['watch','compass','locket'].includes(prop)){
   oval(gold,0,50,z,4.3,4.34,1.24);oval(prop==='locket'?a:cream,0,50,z+1,3.48,3.48,.59);
   if(prop==='compass')gem(c,0,50,z+1.8,.9,3.41,.48,.45);
   if(prop==='watch')line(ink,[[0,53,z+1.75],[0,50,z+1.75],[2,49,z+1.75]],.28);
  }else if(prop==='skull'){
   oval(cream,0,52,z,4,3.7,1.95);box(cream,0,49,z,2.34,1.79,1.45);
   for(const s of [-1,1])oval(ink,s*1.72,52,z+1.81,1,1.31,.6);
  }else if(prop==='paw'){
   oval(gold,0,50,z,2.85,2.65,.96);for(let j=-1;j<=1;j++)oval(gold,j*2.97,54-Math.abs(j),z,1.36,1.76,.82,-j*.52);
  }else if(prop==='flame'){
   for(let j=-1;j<=1;j++)line(j?'#cf4628':gold,[[0,46,z],[j*2,49,z],[j*3+1,54-Math.abs(j)*2,z]],[1.48,1.85,.1]);
  }else if(prop==='hourglass'){
   for(const s of [-1,1]){box(gold,0,51+s*4,z,3.54,.67,1.1);line(a,[[0,51,z],[0,51+s*3,z]],[.24,2.45]);}
  }else if(prop==='chevrons')for(let j=0;j<3;j++)line(gold,[[-4,56-j*3,z],[0,53-j*3,z],[4,56-j*3,z]],.76);
  else if(prop==='whistle'){line(gold,[[0,52,z],[0,48,z]],1.2);oval(gold,0,48,z+1,1.94,1.88,1.56);}
  else{
   if(prop==='sun')for(let j=0;j<8;j++)gem(gold,4*Math.sin(j*.785),52+4*Math.cos(j*.785),z,1.26,2.77,1,-j*.785);
   gem(gold,0,52,z,3.8,5.92,1.66);gem(a,0,52,z+1,2.68,4.27,1.56);
   if(prop==='void')gem(ink,0,52,z+2.7,1.31,3,.28);
  }
 }
}
