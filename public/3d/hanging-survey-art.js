import {district} from './chapter-art.js?v=2465';
const pine='#ca8440',oak='#74442f',deep='#462b2b',iron='#414453',gold='#ffbb36',teal='#218eaa',cream='#ffde94';
let active;
function build(scene,g,s){
 const art=district(scene,'Hanging survey'),{mesh}=art,r=s.rope;
 const decks=mesh(({box,gem,rail,drum})=>{
  for(const [i,o] of s.decks.entries()){
   const {x,z,h,w,d}=o;
   const n=Math.ceil(d/21);
   for(let j=0;j<n;j++)box([oak,'#9c5d39','#ae7044','#99603b'][(i+j)%4],x,h-2,z-d/2+(j+.5)*d/n,w,5,d/n-.56);
   for(const sign of [-1,1]){
    const X=x+sign*(w/2-11);
    box(deep,X,h-9,z,15,13,d-.5);
    box(['low','net'].includes(o.survey)?teal:gold,X,h+1.3,z,6,2,d-3);
    for(const k of [-1,1])drum(iron,X,h+2.6,z+k*(d/2-7),4,2,4);
    if(o.survey==='lookout'||i%3===0){
     box(oak,X,h-217,z,11,418,13);
     rail(deep,[X,h-94,z],[X-sign*46,h-10,z],5);
    }
   }
  }
  // Tall tripods with two cloth tails. The low trail has one notched tail.
  for(const [x,z,y,high] of [[506,-284,253,0],[657,-294,282,1],[776,-462,329,1],[815,-986,201,1],[798,-1282,147,1],[480,-598,171,0],[493,-870,139,0],[497,-1096,106,0],[600,-1378,87,0]]){
   for(const side of [-1,1])rail(deep,[x+side*10,y,z],[x,y+90,z],2.6);
   gem(cream,x,y+92,z,12,15,12);
   for(let i=0;i<=high;i++){
    box(high?gold:teal,x+13,y+76-i*21,z,34,13,3,0,.1,-.22);
    box(high?'#f39528':'#229eba',x+35,y+71-i*21,z-2,16,9,3,0,.1,.23);
    box(cream,x+38,y+75-i*21,z-2,9,3,3.3,0,.1,.2);
   }
  }
  // Staggered sandstone outcrops shade the bend and screen it from the perch.
  for(const [x,z,h] of [[845,-715,282],[830,-878,240],[455,-1212,180]]){
   for(let i=0;i<4;i++)gem(['#9d5537','#b36139','#b76f40','#d99759'][i],x+7*Math.sin(i*9),h-250+67*i,z,93-i*4,169,142,0,i*.05);
  }
 });
 const shades=[-650,-855,-1080].map(z=>mesh(({box})=>{
   const y=z===-650?164:z===-855?139:112;
   for(const d of [-44,44])box(deep,475,y+52,z+d,9,107,9);
   for(let j=0;j<5;j++)box(j%2?'#307b87':'#22505a',519,y+103,z+19*j-38,110,3,18.8,0,0,-.12);
 }));
 mesh(({box,rail,drum})=>{
  // The boom is offset from the arc of the player and from the rope anchor.
  box(oak,884,341,r.z,23,547,23);box(iron,884,550,r.z,29,32,29);
  rail(deep,[884,455,r.z],[741,603,r.z],10);
  box(pine,801,611,r.z,231,18,20);
  drum(iron,r.x,r.y,r.z,40,27,40,0,0,Math.PI/2);
  drum(gold,r.x,r.y,r.z,27,31,27,0,0,Math.PI/2);
  // Surveyor’s map, divider and spyglass.
  box(deep,774,355,-392,32,54,37);box(cream,774,383,-392,32,3,35);
  rail(iron,[765,386,-395],[779,386,-384],1.2);rail(iron,[765,386,-395],[779,386,-401],1.2);
  rail(gold,[774,390,-404],[779,408,-437],4);
 });
 const line=mesh(({drum,box})=>{
  drum('#f8bd60',0,-r.length/2,0,4,r.length,4);
  for(const side of [-1,1]){
   box(iron,side*15,-r.length,0,8,8,9);box(gold,side*21,-r.length,0,5,9,9);
  }
  box(cream,0,-r.length,0,24,6,6);
  for(let i=0;i<4;i++)drum(i%2?teal:oak,0,6*i+6-r.length,0,8,6,8);
 },r.x,r.y,r.z);
 function tick(){
  art.root.visible=g.p.z> -2340;
  for(const [k,m] of shades.entries()){
   const z=[-650,-855,-1080][k],p=g.p;
   m.visible=p.y>215||Math.abs(p.x-520)>230||p.z>z+70||p.z<z-340;
  }
  const a=g.grip;
  line.rotation.x=a?.r===r?a.q:BFTraversal.resting(g,r);
 }
 return {...art,s,tick};
}
export function syncSurvey(scene,g){
 const s=g?.canyon?.survey;
 if(active&&(s!==active.s||active.root.parent!==scene)){active.dispose();active=null}
 if(!s)return;
 active??=build(scene,g,s);active.tick();
}
