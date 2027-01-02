import {district,clamp,trail} from './chapter-art.js?v=2549';
const iron='#313448',band='#687289',honey='#efb456',rim='#ffde91',oak='#774336',ash='#ba7850',deep='#422730',red='#ae353e',brick='#8a6258',silk='#ffedbd',blue='#3288cf';
let active;
function siege(art,g,k){
 const {mesh,person}=art;
 mesh(({box,drum,rail,gem})=>{
  for(const [i,{x,z,h,w,d,pitch}] of k.boards.entries()){
   // Rotate around each plank's upper face so the tread meets the next one
   // at the same height as the shared walk surface, even on the diagonal.
   const angle=-Math.atan(pitch),cos=Math.cos(angle),sin=Math.sin(angle),span=d/cos;
   box(deep,x,h-10*cos,z-10*sin,w,10,span,angle);
   box(i%2?ash:oak,x,h-3*cos,z-3*sin,w,6,span-.6,angle);
   for(const side of [-1,1])box(honey,x+side*(w/2-8),h+.4*cos,z+.4*sin,4,1,7,angle);
  }
  if(k.east){
   const pitch=Math.atan(140/580),c=Math.cos(pitch),s=Math.sin(pitch);
   // Hewn stone bank, timber ramps and a reinforced parapet over the yard.
   box(iron,1948,68,-1975,300,140,480);
   for(const z of [-1778,-1874,-1975,-2076,-2172]){
    box(brick,1803,67,z,22,134,24);
    box(band,1803,132,z,28,14,32);
   }
   box(deep,2257.5,66,-1975,335,138,1120);
   for(let j=0;j<32;j++)box(j%2?brick:'#977669',2257.5,136,-1415-(j+.5)*35,335,8,34.4);
   for(const z of k.east.ramps){
    for(let i=0;i<20;i++){
     const x=1510+29*(i+.5),h=7*(i+.5);
     if(h>9)box(iron,x,(h-9)/2,z,29,h-9,320);
     box(i%2?oak:'#945642',x+5*s,h-5*c,z,29/c,10,320,0,0,pitch);
     for(const dir of [-1,1])box(honey,x,h+.6,z+dir*141,6,1.2,8,0,0,pitch);
    }
    for(const dir of [-1,1])rail(ash,[1510,3,z+dir*152],[2090,143,z+dir*152],6);
   }
   for(const z of [-1748,-1900,-2050,-2202]){
    box(deep,2090,161,z,13,48,13);
    box(honey,2090,186,z,14,4,14);
   }
   for(const h of [154,178])box(oak,2090,h,-1975,9,8,474);
   for(const x of [2115,2386]){
    box(oak,x,141,-1975,19,3,1116);
    for(let j=0;j<16;j++)box(honey,x,143,-1448-70*j,5,2,6);
   }
   // Brass corners on the landings and crosses visible from the ramps.
   for(const z of [-1575,-2375]){
    for(const side of [-1,1]){
     box(band,2214,141,z+side*124,191,2,8);
     box(honey,2310,142,z+side*102,9,3,52);
    }
    box(blue,2234,141,z,82,2,82,0,.785,0);
    box(silk,2234,143,z,49,2,15);
    box(silk,2234,143,z-16,15,2,17);box(silk,2234,143,z+16,15,2,17);
   }
   // Infirmary colours mark the single healing pad on the upper walk.
   for(const z of [-1870,-2080]){
    box(oak,2400,206,z,9,135,9);box(honey,2400,275,z,14,9,14);
    box(blue,2395,229,z,4,82,50);
    box(silk,2391,230,z,3,44,9);box(silk,2391,230,z,3,9,34);
   }
   // Frame the passage beneath the wall walk, leaving the sight line open.
   for(const z of [-1396,-1890]){
    const x=z===-1396?1100:949;
    const h=z===-1396?157:178;
    box(iron,x,h/2,z,53,h,49);
    for(const y of [12,h-16])box(band,x,y,z,74,21,63);
    box(honey,x,h-31,z,57,6,54);
   }
  }
  if(k.pen){
   const {x,w}=k.pen;
   box(iron,x,20,-1351,w-4,44,195);
   for(const side of [-1,1]){
    const px=x+side*(w/2-7);
    for(const z of [-1260,-1354,-1444]){
     box(deep,px,58,z,14,116,14);
     box(band,px,110,z,17,9,17);
     box(honey,px,117,z,12,4,12);
    }
    for(const y of [78,103])box(oak,px,y,-1351,9,10,195);
    box(deep,x+side*90,89,-1260,13,172,13);
    drum(honey,x+side*90,174,-1260,17,9,17);
   }
   for(const y of [78,103])box(oak,x,y,-1260,w,10,10);
   box(deep,x,161,-1260,196,10,11);
   for(const side of [-1,1]){
    const px=x+side*73;
    box(red,px,125,-1269,29,71,4);
    box(honey,px,99,-1272,29,4,2);
   }
  }
  // Oven with glowing grate and staggered brickwork, copper pans on hooks.
  box(iron,-852,45,-568,74,90,118);
  box('#ff9140',-813,33,-568,4,46,65);
  for(let j=0;j<6;j++)box(iron,-807,29,-599+j*12,6,48,3);
  for(let j=0;j<4;j++){
   box(j%2?brick:oak,-848,68+j*12,-568,82,11,118);
   for(const s of [-1,1])box(brick,-853,j*16+8,-568+s*49,85,15,21);
  }
  box(deep,-866,151,-568,42,81,52);box(brick,-866,190,-568,54,17,66);
  for(const z of [-614,-565,-522]){
   drum('#be5f3a',-826,120,z,32,20,32);drum(honey,-826,131,z,36,4,36);
   drum(deep,-826,133,z,29,2.5,29);gem('#f59b4a',-826,134,z,24,9,24);
  }
  box(ash,-584,55,-586,64,9,147);
  for(const z of [-653,-518]){
   box(oak,-571,68,z,12,136,12);box(oak,-606,26,z,9,52,11);
  }
  rail(iron,[-572,133,-653],[-572,133,-518],4);
  for(let j=0;j<4;j++){
   const z=-633+j*29;
   box(honey,-573,120,z,3,29,4);
   drum(j%2?ash:band,-573,100,z,24,7,24,0,0,1.57);
   drum(iron,-577,100,z,18,4,18,0,0,1.57);
   gem(silk,-596,66,z,37,17,22);
   box(ash,-595,73,z,21,2,3,0,-.21);
  }
  for(const side of [-1,1]){
   const x=-727+side*69;
   rail(oak,[x,55,-567],[x,380,-861],5);
   for(let j=0;j<5;j++)box(deep,x,37+j*75,-576-65*j,9,55,9);
  }
  box(iron,-365,363,-875,20,61,40);
  drum(honey,-365,398,-875,45,36,45,0,0,1.57);
  for(const dx of [-17,17])drum(iron,dx-365,398,-875,56,6,56,0,0,1.57);
  // Bow slit atop the arrow post, paper plan at the fork.
  for(const z of [-910,-844])box(brick,556,178,z,38,65,40);
  box(band,555,220,-876,46,17,119);
  box(oak,-109,21,-521,37,42,46);box(silk,-109,43,-521,36,3,44);
  for(let j=0;j<3;j++)box(oak,-118+j*9,45,-518,3,1,j===1?32:18);
  gem(red,-120,45,-536,9,6,9);
 });
 const chain=mesh(({rail})=>{rail(honey,[-353,397,-876],[-213,164,-930],4);rail(iron,[-340,406,-876],[-197,167,-930],3)});
 const cart=mesh(({box,rail,drum,gem})=>{
  for(const side of [-1,1]){
   const x=side*49;
   box(oak,x,31,0,14,19,158);
   for(const z of [-49,49]){
    drum(deep,x,22,z,44,17,44,0,0,1.57);
    drum(ash,x,22,z,38,19,38,0,0,1.57);
    drum(honey,x,22,z,15,24,15,0,0,1.57);
    rail(iron,[x,33,z],[side*19,97,z],5);rail(honey,[0,96,z],[side*19,58,z],2.8);
   }
   box(iron,side*18,98,0,9,10,130);
  }
  for(const z of [-49,49])box(oak,0,98,z,58,14,18);
  box(honey,0,47,78,140,8,9);
  for(let i=0;i<9;i++)box(i%2?oak:ash,76,61,-42+i*21,10,96,20);
  for(const y of [19,64,103])box(iron,76,y,42,15,9,196);
  for(let i=0;i<7;i++)gem(honey,66,65,-36+i*26,8,8,8);
 });
 const head=mesh(({drum,box,gem,rail})=>{
  drum(oak,0,0,0,40,168,40,1.57);
  for(const z of [-76,-46,41,81])drum(iron,0,0,z,44,12,44,1.57);
  gem(honey,0,0,-91,55,55,54);
  for(const s of [-1,1]){
   rail(rim,[s*18,10,-88],[s*39,24,-89],7);
   rail(honey,[s*39,24,-89],[s*32,33,-109],5);
   box(red,s*16,6,-105,9,6,10,0,0,s*.25);
  }
  drum(rim,0,0,85,27,7,27,1.57);
 });
 return dt=>{
  const f=g.storyState.flags;
  art.root.visible=g.p.z>-3200;
  chain.visible=!f['rk.gate'];
  const z=window.BFKeepSiege.ramZ(k);
  cart.position.set(44,0,z);
  head.position.set(44,58,z-22*clamp((k.push-4)/.42));
  person('sapper','roadmason',art.root.visible?{x:-150,y:k.down?-17:0,z:-524,yaw:.65}:null,dt,
   {seated:k.down?1:0,expression:k.down?'w':'d'},{name:'Nell',hair:'#4e2734',cut:'bun',chin:'none',cloth:'#925440',prop:'mallet',gesture:'forge'});
 };
}
// The race turns below both store walks. Static timbers share a mesh
// and the wheel needs just one more draw, regardless of blade count.
function waterworks(art,g){
 const {mesh}=art,boards=g.prison?.mill;
 if(!boards?.length)return ()=>{};
 const green='#388785',foam='#a1e1ce',slate='#334855',stone='#536574';
 const stair=mesh(({box,drum,rail,gem})=>{
  for(const [j,o] of boards.entries()){
   const {x,z,w,d,h,across,deckProfile:[[a,ha],[b,hb]]}=o;
   const pitch=Math.atan((hb-ha)/(b-a)),c=Math.cos(pitch),s=Math.sin(pitch);
   // Centre the upper face at the collision surface, including the inclined lips.
   box(j%2?'#965b42':'#a46c4e',x+(across?5*s:0),h-5*c,z+(across?0:5*s),
    across?w/c:w,10,across?d:d/c,across?0:-pitch,0,across?pitch:0);
   for(const side of [-1,1]){
    const X=x+(across?0:side*(w/2-9)),Z=z+(across?side*(d/2-9):0);
    box(deep,X,h-12,Z,across?w+.3:13,13,across?13:d+.3);
    if(j%3===1)drum(honey,X,h+1,Z,5,2,5);
    if(j%6===2&&h>16){
     box(oak,X,h*.5-14,Z,12,h+18,12);
     box(iron,X,h-18,Z,16,8,16);
     if(across){box(oak,X,h+14,Z,9,39,9);box(honey,X,h+35,Z,12,5,12)}
    }
   }
  }
  for(const v of [0,1]){
   const z=v?-3350:-2800,x=v?2420:1770,y=v?80:90,end=v?3160:2790;
   for(const d of [-74,74])rail(ash,[x,y+26,z+d],[end,244,z+d],4);
  }
  // Build the masonry around the lower stair without closing the side doorway.
  for(const x of [727,953])for(const z of [-3070,-3210,-3495,-3650,-3900]){
   const h=z> -3300?207:z> -3700?116:78;
   box(slate,x,h*.45-13,z,44,h+26,54);
   box(stone,x,h-12,z,53,15,63);
   box(honey,x,h-19,z,50,4,58);
   if(z===-3210||z===-3650){drum(iron,x,h,z,25,8,25);gem(foam,x,h+17,z,14,30,14)}
  }
  for(const z of [-3140,-3570])for(const x of [702,978]){
   box(stone,x,62,z,25,151,160);
   box(slate,x,140,z,29,12,163);
  }
  for(const z of [-3283,-3397]){
   rail(ash,[928,105,z],[1180,105,z],4);
   for(const x of [936,1008,1120,1171]){box(oak,x,94,z,9,35,9);box(honey,x,112,z,12,4,12)}
  }
  for(const x of [-77,140,357,574,791]){
   box(stone,x,49,-3950,211,136,42);box(slate,x,120,-3950,224,11,54);
   box(iron,x,51,-3924,43,118,21);gem(foam,x,72,-3912,10,26,9);
  }
  // Warm edges identify individual landings. No trim spans a water gap.
  for(const [x,z] of [[1800,-3700],[1800,-4050],[1950,-4050],[2100,-4050],[2100,-4400]]){
   for(const dx of [-26,26])box(honey,x+dx,81.6,z,4,1,51);
   for(const dz of [-25,25])box(ash,x,81.6,z+dz,47,1,4);
   box(rim,x,81.7,z,11,1,11,0,.785);
  }
 });
 const store=mesh(({box,drum,rail,gem})=>{
  // Waterline, dressed retaining wall, spillways and the dry loading dock.
  box('#14505a',3210,2,-3040,1274,4,947);
  box('#14505a',2070,2,-2780,1012,4,506);
  for(let i=0;i<23;i++){
   const x=2600+(i*131)%1100,z=-2610-(i*173)%857;
   box(i%2?'#328884':'#66afaa',x,4.5,z,21+i%6*5,.8,2);
  }
  for(const z of [-2567,-3565]){
   box(slate,3230,71,z,1230,188,48);
   for(let j=0;j<7;j++){
    const x=2710+j*174;
    box(stone,x,165,z,165,16,59);
    box(slate,x,109,z,42,266,70);
    box(iron,x,241,z,55,18,82);
    box(honey,x,249,z,45,5,72);
   }
  }
  for(let i=0;i<6;i++){
   const z=-2630-i*167;
   box(stone,3753,93,z,110,294,164);
   box(slate,3736,239,z,150,17,164);
   box(oak,3710,287,z,35,171,37);
   box(iron,3710,361,z,42,11,45);
   rail(ash,[3710,285,z],[3710,374,z-83],8);
   rail(ash,[3710,285,z],[3710,374,z+83],8);
   if(i%2===0){box(honey,3687,296,z,13,26,22);gem(rim,3676,295,z,16,35,16)}
  }
  for(const z of [-2688,-3460]){
   for(const x of [3468,3656]){
    box(deep,x,157,z,31,360,29);box(iron,x,332,z,40,18,38);
    rail(ash,[x,306,z],[3562,377,z],8);
   }
   box(honey,3562,373,z,116,9,18);
   box(green,3562,337,z,76,64,8);box(rim,3562,337,z+6,22,22,5,0,0,.785);
  }
  for(const z of [-2870,-3220]){
   box(oak,3669,236,z,27,36,48);box(ash,3669,254,z,31,4,51);
   for(const s of [-13,13])box(iron,3654,237,z+s,3,35,5);
  }
  for(const z of [-2947,-3153]){
   for(const d of [-1,1]){
    box(stone,3080+110*d,30,z,59,112,52);
    rail(ash,[3080+110*d,69,z],[3080,155,z],12);
   }
   drum(iron,3080,155,z,62,31,62,Math.PI/2);
   drum(honey,3080,155,z,41,36,41,Math.PI/2);
  }
  // Feed the paddles from the west sluice.
  for(let i=0;i<6;i++){
   box(i%2?stone:slate,2780,30+50*i,-3045,109,49,170);
  }
  box(iron,2826,315,-3045,222,22,177);
  for(const z of [-3124,-2966])box(ash,2826,338,z,222,33,10);
  box(green,2838,336,-3045,207,17,142);
  for(let j=0;j<9;j++){
   const z=-3109+j*16;
   box(j%3?green:foam,2938,292,z,10,108,15);
   box(j%2?'#4aa5a4':'#409e9a',2918,123,z,16,236,14,0,0,-.15);
   gem(foam,2899,9,z,26,15+j%3*10,30);
  }
 });
 const wheel=mesh(({box,drum,rail})=>{
  drum(deep,0,0,0,52,235,52,Math.PI/2);
  for(let j=0;j<20;j++){
   const a=j*Math.PI/10,c=Math.cos(a),s=Math.sin(a);
   for(const z of [-60,60]){
    box(oak,148*c,148*s,z,24,49,13,0,0,a);
    box(ash,159*c,159*s,z,6,51,17,0,0,a);
    if(j%2===0){
     rail(oak,[0,0,z],[142*c,142*s,z],8);
     drum(honey,147*c,147*s,z,10,24,10,Math.PI/2);
    }
   }
   box(j%2?ash:'#ac6b44',172*c,172*s,0,35,10,145,0,0,a-.18);
   box(iron,186*c,186*s,0,7,14,150,0,0,a-.18);
  }
 },3080,155,-3050);
 return ()=>{
  const p=g.p;
  stair.visible=p.z< -1660;
  wheel.visible=store.visible=p.x>1330&&p.z< -1850;
  if(wheel.visible)wheel.rotation.z=window.__BF_META?.().reduceMotion?0:g.prison.pressClock*.39;
 };
}
function gallery(art,g,k){
 const updateMill=waterworks(art,g);
 const {mesh}=art;
 const flags=[-470,-310].map((x,i)=>{
  mesh(({box,drum,rail})=>{
   drum(iron,x,189,-2044,38,18,38);drum(honey,x,201,-2044,25,6,25);
   box(oak,x,273,-2044,8,169,8);drum(honey,x,362,-2044,14,11,14);
   rail(silk,[x-14,209,-2044],[x-14,345,-2044],1.5);
   box(iron,x,346,-2044,50,6,6);
   drum(honey,x-13,225,-2044,27,13,27,1.57);
  });
  return mesh(({box,gem})=>{
   const c=i?red:blue;
   for(let j=0;j<7;j++){
    const h=i?56:62-9*(3-Math.abs(3-j));
    box(c,4+j*8,-h/2,Math.sin(j)*2,8.3,h,3);
   }
   box(rim,28,-3,0,56,5,6);
   if(i)gem(silk,28,-28,2,28,32,8);
   else for(const s of [-1,1])box(silk,28+s*8,-21,4,6,25,4,0,0,-s*.75);
  },x,272,-2044);
 });
 mesh(({box,gem,rail,drum})=>{
  for(const {x,z,y,w,d,h} of k.posts){
   box(iron,x,y+h/2,z,w,h,d);
   for(let j=0;j<3;j++){
    box(j%2?band:brick,x,y+13+25*j,z,w+2,23,d+2);
    box(iron,x+14*(j%2?1:-1),y+13+25*j,z,3,24,d+4);
   }
   box(honey,x,y+h-4,z,w+6,8,d+6);
  }
  // Larder grain sacks, a weighing beam, and a chapel with votive candles.
  for(let j=0;j<4;j++){
   gem(j%2?silk:ash,-345+j*35,447,-3616,39,38,38);
   drum(oak,-345+j*35,462,-3616,11,11,11);
   for(const s of [-1,1]){
    const x=293+s*(28+j*12);
    drum(silk,x,447+j*3,-3616,7,21+j*6,7);
    gem('#ffb13b',x,463+j*6,-3616,7,13,7);
   }
  }
  for(const s of [-1,1]){
   box(deep,293+s*57,501,-3636,13,160,18);
   rail(honey,[293+s*57,578,-3636],[293,637,-3636],8);
   box(blue,293+s*22,530,-3636,41,147,5);
  }
  box(rim,293,521,-3626,35,35,7,0,0,.785);
  box(silk,293,521,-3620,22,22,7,0,0,.785);
  for(const z of [-3740,-3314])box(band,419,458,z,49,196,50);
  box(iron,419,560,-3527,59,34,495);
  for(let i=0;i<6;i++)box(oak,404+i*17,353,-3527,16,12,425);
 });
 return ()=>{
  const f=g.storyState.flags;
  updateMill();
  art.root.visible=g.p.z< -1110||!!window.BFHubDialogue?.active?.roadEye;
  for(const [i,m] of flags.entries()){
   const raised=f['event.kd.signal.'+(i?'red':'blue')];
   m.position.y+=((raised?343:272)-m.position.y)*.15;
   m.rotation.y=.08*Math.sin(k.age*3+i);
  }
 };
}
function courtyard(art,g,k){
 const {mesh}=art;
 const f=g.storyState.flags,side=f['kd.larder']?-1:1;
 const party=window.BFHomecoming.survivors(g,window.__BF3.meta);
 if(!party.length)return ()=>{};
 // The two passages mirror the larder and chapel. Stay against the existing
 // end walls, behind the braziers and outside the duel's lines of attack.
 const gates=[];
 for(const d of [-1,1]){
  const x=542*d;
  mesh(({box,rail,drum,gem})=>{
   box('#131924',x+6*d,76,-466,6,154,135);
   // The same brass votives and sacks as the shelter upstairs.
   for(let j=0;j<4;j++){
    const z=-466+(j-1.5)*25;
    box('#282735',x+d*2,16+j*23,z,4,12,21);
    if(d>0){
     const y=35+8*(j%2),xx=486+j*9;
     drum(honey,xx,15,-390,8,30,8);
     drum(silk,xx,y-8,-390,7,19+4*(j%2),7);
     gem('#ffb749',xx,y+9,-390,7,12,7);
    }else{
     const xx=-492-j*12;
     gem(j%2?ash:silk,xx,16,-390+j%2*15,29,37,27);
     drum(oak,xx,32,-390+j%2*15,10,8,10);
    }
   }
   for(const j of [-1,1]){
    const z=-466+j*65;
    box(iron,x,74,z,18,149,21);
    for(let i=0;i<6;i++)box(i%2?brick:band,x-6*d,12+i*24,z,23,22,19);
    box(ash,x-9*d,140,z,27,13,28);
    box(oak,x-13*d,99,z,22,7,9);
    drum(iron,x-23*d,112,z,12,23,12);
    drum(rim,x-23*d,113,z,13,13,13);
   }
   box(iron,x-6*d,159,-466,24,22,157);
   box(honey,x-16*d,157,-466,9,4,147);
   box(d>0?blue:red,x-17*d,178,-466,12,48,43);
   gem(silk,x-25*d,178,-466,15,27,22);
   for(const j of [-1,1]){
    rail(iron,[x-18*d,138,-466+j*60],[x-18*d,157,-466+j*34],6);
    rail(ash,[x-14*d,5,-466+j*52],[x-1*d,5,-466+j*52],3);
   }
  });
  gates.push(mesh(({box,gem})=>{
   for(let j=-4;j<=4;j++){
    box(iron,0,80,j*12,8,147,6);gem(ash,0,10,j*12,9,19,7);
   }
   for(const y of [26,98]){box(oak,0,y,0,10,14,117);for(let j=-3;j<=3;j++)gem(honey,-d*6,y,j*14,5,5,5)}
  },x-8*d,0,-466));
 }
 const shadows=party.map(()=>mesh(({drum})=>drum('#4b4c46',0,0,0,35,.8,20)));
 const paths=party.map((_,i)=>[[side*516,0,-465],[side*391,0,-543],
  [side*303,0,-589],[side*(100+i*56),0,i%2?-564:-606,-side*.69]]);
 return dt=>{
  const t=k.rescue,film=window.BFAerth?.shot?.release;
  const still=window.__BF3.meta.reduceMotion||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const open=still&&t>0?1:clamp(t/.61);
  gates[side<0?0:1].position.y=106*open*(2-open);
  for(const [i,id] of party.entries()){
   const u=still&&t>0?8:t-.32-.51*i;
   const p=trail(paths[i],121*u);
   p.onCamera=!!film;
   const n=art.person('survivor'+i,id,u>0?p:null,dt,{expression:'h',send:p.done&&i===0&&!!film});
   shadows[i].visible=!!n;
   if(n)shadows[i].position.set(p.x,.97,p.z);
  }
 };
}
export function syncSortie(scene,g,dt){
 const k=g?.sortie;
 if(active&&(k!==active.k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||k.scene!==g.enemies||g.hub)return;
 if(!active){
  const art=district(scene,'Ruined Keep');
  active={k,art,tick:(g.area===0?siege:g.area===1?gallery:courtyard)(art,g,k)};
 }
 active.tick(dt);
}
