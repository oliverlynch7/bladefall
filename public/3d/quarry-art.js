import {district,clamp} from './chapter-art.js?v=2465';
let active;
const iron='#364052',wood='#6b3725',gold='#ffc455',brass='#c28136',red='#dd3622',linen='#ffefd4',pine='#bf7542';
function build(scene,g,q){
 const art=district(scene,'Quarry winch'),{mesh}=art;
 const tracks=mesh(({box,rail,drum})=>{
  for(const z of [491,538,670,708]){
   const span=z>600?333:1110,X=z>600?-134:-49;
   box(iron,X,3,z,span,4,6);box(brass,X,5.4,z,span,1.3,1.5);
  }
  for(let x=-565;x<=510;x+=37)box(wood,x,1,513,16,3,68);
  for(const x of [-324,54]){
   box(wood,x,39,711,13,79,13);box(brass,x,74,711,17,9,17);
   drum(iron,x,48,711,50,29,50,Math.PI/2);
   drum(brass,x,48,711,41,32,41,Math.PI/2);
   for(let j=0;j<4;j++)box(wood,x,48,728,6,43,4,0,0,j*.786);
   drum(gold,x,48,729,15,12,15,Math.PI/2);
   rail(brass,[x,28,697],[x+44,9,531],3);
  }
  // Anchored trestle falling away into the ravine.
  for(const sign of [-1,1])rail(iron,[-149+sign*50,5,493],[-360+sign*50,-197,-227],5);
  for(let j=0;j<17;j++){
   const t=j/16;box(wood,-149-211*t,-4-203*t,489-716*t,125,9,18,0,.25);
  }
  for(const [x,z,y] of [[-362,294,23],[-401,145,58],[-452,-58,105],[-500,-213,142]]){
   box(wood,x,y-244,z,20,476,20);box(brass,x,y-16,z,27,9,27);
  }
 });
 const shuttle=mesh(({box,drum})=>{
  for(let j=-2;j<=2;j++)box(j%2?wood:pine,0,3,17*j,105,7,16.6);
  for(const t of [-1,1]){
   box(brass,t*49,13,0,7,11,83);
   box(wood,t*49,32,27,7,52,8);
   drum(gold,t*49,59,27,14,6,14);
  }
  for(const t of [-1,1])box(gold,2,7,11*t,32,1.5,6,0,-t*.6);
 });
 const carts=q.loads.map((o,i)=>mesh(({box,gem,drum})=>{
  box(wood,0,27,0,146,16,65);
  for(const sign of [-1,1]){
   for(const j of [-1,1]){
    drum(iron,j*48,16,sign*25,37,14,37,Math.PI/2);
    drum(brass,j*48,16,sign*27,24,16,24,Math.PI/2);
    drum(wood,j*48,16,sign*30,12,16,12,Math.PI/2);
   }
   for(let j=0;j<3;j++)box([pine,wood,'#985639'][j],0,42+14*j,sign*32,142,13,6);
   for(const x of [-59,59]){
    box(iron,x,54,sign*36,8,54,5);
    for(const y of [36,68])drum(gold,x,y,sign*39,4,3,4,Math.PI/2);
   }
   box(iron,sign*71,52,0,5,47,68);
   if(!i){
    box(red,0,65,sign*37,87,47,6);
    drum(gold,0,65,sign*41,49,6,49,Math.PI/2);
    drum(red,0,65,sign*44,38,7,38,Math.PI/2);
    box(linen,0,65,sign*48,16,16,4,0,0,Math.PI/4);
   }
  }
  for(let j=-2;j<=2;j++)for(let k of [-1,1])gem(['#898683','#bea28b','#b88057'][(j+3+k)%3],j*26,77+8*Math.sin(j*6+k),k*14,41,45,43,.45,j*.5);
 }));
 const stairs=mesh(({box,rail})=>{
  for(const o of q.planks){
   const {x,z,h,w}=o;
   box(pine,x,h-6,z,w,12,39);
   box(gold,x,h,z+16,w-5,2,5);
   for(const s of [-1,1])box(iron,x+55*s,h-10,z,11,18,38);
  }
  for(const s of [-1,1])rail(wood,[-302+55*s,-16,376],[-467+55*s,119,-224],9);
 });
 function tick(){
  art.root.visible=g.p.z> -1790;
  shuttle.position.set(q.car.x,0,q.car.z);
  carts.forEach((m,i)=>{
   const v=q.car.loads[i];
   m.position.set(v.x,v.y,v.z);
   if(!i){m.rotation.x=-.25*clamp(-v.y/42);m.rotation.y=.274*clamp(-v.y/29)}
  });
  const t=clamp((g.boss?.markRoll-.58)/.42);
  stairs.visible=!!q.bridge||t>0;stairs.position.y=q.bridge?0:-420*(1-t);
 }
 return {...art,q,tick};
}
export function syncQuarry(scene,g){
 const q=g?.marksmanArena?.quarry;
 if(active&&(active.root.parent!==scene||q!==active.q)){active.dispose();active=null}
 if(!q)return;
 active??=build(scene,g,q);active.tick();
}
