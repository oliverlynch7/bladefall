import * as T from './three.module.js';
import {campaignMaterial} from './campaign-materials.js?v=2187a';

// One colored surface per material per visible reach of river. No per-grass,
// per-plank or per-tree meshes. Ground vertices are sampled from physics.
export function buildBend(parent,g){
 const B=window.BFLanternBend,{start,end,section,point}=B;
 const root=new T.Group();root.name='Lantern Bend';parent.add(root);
 const ground=campaignMaterial('grass',{vertexColors:true,side:T.DoubleSide});
 const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const water=campaignMaterial('water',{vertexColors:true,side:T.DoubleSide});
 const groups=new Map(),geos=[],chunks=[],colors=new Map();
 const {sin,cos,PI,abs,max,min}=Math;
 let seed=4321;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const tint=(c,v=1)=>{if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c).clone().multiplyScalar(v)};
 let batch;
 function group(t){
  const id=Math.floor(t/520);
  if(!groups.has(id))groups.set(id,new Map());
  batch=groups.get(id);
 }
 function tri(a,b,c,col,mat=matte){
  if(!batch.has(mat))batch.set(mat,{p:[],c:[]});
  const d=batch.get(mat),v=typeof col==='string'?tint(col):col;
  d.p.push(...a,...b,...c);for(let i=0;i<3;i++)d.c.push(v.r,v.g,v.b);
 }
 function quad(a,b,c,d,col,mat){tri(a,b,c,col,mat);tri(a,c,d,col,mat)}
 function finish(target,parts){
  for(const [mat,d] of parts){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(d.p,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(d.c,3));geo.computeVertexNormals();
   const m=new T.Mesh(geo,mat);m.receiveShadow=mat!==lit;target.add(m);geos.push(geo);
  }
 }
 function box(x,y,z,w,h,d,c,mat){
  const a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,a[1],a[2]],p=[b[0],a[1],z+d/2],q=[a[0],a[1],p[2]];
  const up=v=>[v[0],v[1]+h,v[2]],u=up(a),v=up(b),r=up(p),s=up(q);
  quad(u,s,r,v,c,mat);quad(a,u,v,b,c,mat);quad(b,v,r,p,c,mat);quad(p,r,s,q,c,mat);quad(q,s,u,a,c,mat);quad(a,b,p,q,c,mat);
 }
 // Tapered irregular rings let rocks, parapets, tree crowns and sails share the same batch.
 function drum(x,y,z,w,d,h,r,c,n=7,tilt=0,mat=matte){
  const at=(i,k)=>{const a=i*2*PI/n+.24;return [x+tilt*k+cos(a)*w*(k?r:1),y+h*k,z+sin(a)*d*(k?r:1)]};
  for(let i=0;i<n;i++){
   const a=at(i,0),b=at(i+1,0),u=at(i,1),v=at(i+1,1);
   const shade=typeof c==='string'?tint(c,.88+rand()*.22):c;
   quad(a,u,v,b,shade,mat);if(r>.01)tri(u,[x+tilt,y+h,z],v,c,mat);
  }
 }
 function beam(a,b,w,c){
  const l=new T.Vector3(...a),r=new T.Vector3(...b),d=r.clone().sub(l).normalize();
  const v=d.clone().cross(new T.Vector3(0,Math.abs(d.y)>.96?0:1,Math.abs(d.y)>.96?1:0)).normalize().multiplyScalar(w*.5);
  const u=d.clone().cross(v);
  const ring=p=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>p.clone().addScaledVector(v,i).addScaledVector(u,j).toArray());
  const pa=ring(l),pb=ring(r);
  for(let i=0;i<4;i++)quad(pa[i],pa[(i+1)%4],pb[(i+1)%4],pb[i],c);
 }
 const bark='#67412e',rail='#8b6040',wood='#b58352',iron='#354444',gold='#f6bb59',lamp='#fff1a3',cloth='#24857c';
 function light(x,y,z,h=95){
  box(x,y+h/2,z,7,h,7,bark);box(x,y+h-8,z,11,5,11,gold);
  box(x,y+h+12,z,19,24,19,gold,lit);box(x,y+h+12,z,11,21,21,lamp,lit);
  for(const dx of [-10,10])for(const dz of [-10,10])box(x+dx,y+h+12,z+dz,2,26,2,iron);
  drum(x,y+h+24,z,21,21,17,.15,iron,4);
  box(x,y+h,z,26,4,26,iron);
  quad([x,y+h-15,z],[x+22,y+h-17,z+2],[x+30,y+h-54,z+1],[x+4,y+h-48,z-1],cloth);
 }
 function pine(x,y,z,h){
  drum(x,y,z,h*.048,h*.045,h*.68,.52,bark,6);
  for(let k=0;k<3;k++)drum(x,y+h*(.22+k*.2),z,h*(.3-k*.05),h*(.26-k*.04),h*.46,.03,['#204738','#2e6245','#598051'][k],8,h*.032);
 }
 const bank=(t,s,u,dy=0)=>{
  const a=section(t),x=a.x+s*(a.gap+(a.w-a.gap)*u);
  return [x,(s<0?a.west:a.east)+dy,start-t];
 };
 const soil=['#5e753f','#81914d','#9ba15e','#b7aa71','#c4ac75','#b7a474','#969e5b','#7c9248','#586939'];
 const split=[0,.05,.2,.325,.4,.55,.65,.78,.93,1];
 const sea=-29;
 for(let t=0;t<end;t+=20){
  group(t);
  const a=section(t),z=start-t,river=t>=710&&t<4740;
  const b=section(t+20);
  for(const s of [-1,1]){
   const y=s<0?a.west:a.east;
   const stripe=(i,k)=>{

    const fork=min(1,max(0,min(k-335,5040-k)/375));
    const u=split[i];return i===0||i===9?u:u+(randOffset(k,i,s)*.013)*fork;
   };
   for(let i=0;i<9;i++){
    const fork=min(1,max(0,min(t-250,5250-t)/460));
    const col=['#c7b077','#c2ae73','#bca672','#9e9d62','#8b954e','#788a47','#678043','#627341','#586939'][i];
    const v=(k,j)=>bank(k,s,stripe(j,k),1.1);
    quad(v(t,i),v(t,i+1),v(t+20,i+1),v(t+20,i),tint(col).lerp(tint(soil[i]),fork).multiplyScalar(.94+rand()*.095),ground);
   }
   for(const u of [0,1]){
    if(u===0&&!river)continue;
    const p=bank(t,s,u),q=bank(t+20,s,u);
    quad([p[0],sea-45,p[2]],p,q,[q[0],sea-45,q[2]],'#625943');
   }
   // Streamside sedges, meadow flowers and flat worn stepping stones.
   for(let j=0;j<7;j++){
    const u=rand(),[x,,zz]=bank(t,s,u);
    if(Math.abs(zz-B.landing.z)<83&&Math.abs(x-B.landing.x)<101)continue;
    if(Math.abs(t-B.bridge)<96&&Math.abs(x-1140)<372)continue;
    if(u>.32&&u<.67||!river&&u<.3) {
     if(rand()<.15)drum(x,y+1.1,zz,5+rand()*9,4+rand()*4,1,.85,'#a59464',5);
     continue;
    }
    const h=7+rand()*14;
    for(let k=0;k<3;k++)tri([x+k*5,y+1,zz-3],[x-5+k*4,y+h,zz+2],[x-6+k*5,y+1,zz+4],['#778b42','#adc45c','#6c863e'][k]);
    if(rand()<.19)drum(x,y+h-3,zz,4,4,4,.4,rand()>.45?'#ffca68':'#faf2e2',5);
   }
   if(t%80===0){
    const [x,,zz]=bank(t,s,1),width=90+rand()*65,h=70+rand()*136;
    drum(x+s*width*.78,y-68,zz,width,90,h+65,.58,'#5a6155',7,s*24);
    drum(x+s*(width*.78+24),y+h-8,zz,width*.63,56,14,.83,'#536d38');
    if(rand()<.65)pine(x+s*width*1.05,y+h-23,zz,142+rand()*186);
    if(river&&a.gap>68&&Math.abs(t-B.bridge)>130&&!(s<0&&t>1450&&t<1970)){
     const [ix]=bank(t,s,0);
     drum(ix-s*15,sea-15,zz,48,64,y-sea+22,.59,y>20?'#5e6261':'#867960',6,s*9);
    }
   }
   if(t%300===0&&t>80&&t<5860&&!(t>3050&&t<4400&&s<0))light(...bank(t,s,river?.81:.45),73+rand()*28);
  }
  if(river){
   const wave=(row,k,u)=>[row.x+row.gap*u,sea,start-k];
   const bands=[-1,-.94,-.72,-.45,0,.5,.79,.96,1];
   for(let i=0;i<8;i++){
    const l=bands[i],r=bands[i+1];
    quad(wave(a,t,l),wave(a,t,r),wave(b,t+20,r),wave(b,t+20,l),
      tint(['#69b9a8','#349795','#207c82','#156676','#186572','#227e88','#31999a','#75c0ad'][i],.97+.06*rand()),water);
   }
   if(a.gap>150)for(let j=0;j<3;j++){
    const [x]=wave(a,t,rand()*1.85-.93);
    tri([x,sea+.5,z],[x+5+rand()*26,sea+.5,z-4],[x+4,sea+.5,z-2],'#77c7c2',lit);
   }
  }
 }
 function randOffset(t,i,s){return sin(t*.018+i*.56+s*.83)+.65*cos(t*.047+s*i)}
 // Timber crossing, open on both ends. The post pairs frame the landing.
 group(B.bridge);
 const cz=start-B.bridge;
 for(let i=-17;i<=17;i++)box(1140+i*19.6,-4+rand()*.5,cz,19.4,10,170,rand()>.5?'#ac7a4c':'#bd9259');
 for(const s of [-1,1]){
  let last;
  for(let x=810;x<1480;x+=110){
   const z=cz+s*82;
   box(x,0,z,11,115,11,bark);box(x,53,z,14,7,14,iron);
   if(last)for(let i=0;i<4;i++){
    const a=k=>[last+27.5*k,47-10*sin(k*PI/4),z];
    beam(a(i),a(i+1),3,wood);
   }
   if(x===810||x===1470)light(x,0,z,82);last=x;
  }
  box(1140,-10,cz+69*s,687,13,16,bark);
 }
 // High lookout overlooks the first bend, second ridge looks back to the bridge.
 for(const t of [1640,1840,3580,3760]){
  group(t);
  const u=bank(t,1,.055),v=bank(t+130,1,.055);
  for(const p of [u,v]){box(p[0],p[1]+31,p[2],10,68,10,bark);box(p[0],p[1]+60,p[2],14,6,14,gold);}
  for(const h of [22,48])beam([u[0],u[1]+h,u[2]],[v[0],v[1]+h,v[2]],7,rail);
 }
 const post=B.landing,dx=post.x,dz=post.z;
 group(1660);
 // A fan of planks, rope post and a two-tone pennant match the boat.
 for(let i=-3;i<=3;i++)box(dx+9-i*4,0,dz+i*20,106,5,19.8,wood);
 drum(dx,1,dz,11,11,70,.86,bark);
 for(let i=0;i<4;i++)drum(dx,33+i*5,dz,13,13,4.5,1,'#ebc57b');
 light(dx-28,0,dz-71,113);
 // The mill on the bend is a distant reference from the lookout, then
 // passes close on the towpath. The wheel sits in the current, off the trail.
 const mill=new T.Group();root.add(mill);
 const mx=section(3660).x+100,mz=start-3660;
 group(3660);
 for(const s of [-1,1]){
  const x=mx+s*104;
  drum(x,-44,mz-18,69,92,220,.81,'#70665b',8);
  drum(x,157,mz-18,68,85,31,.9,'#8c846a',8);
  box(x,245,mz-18,21,138,21,bark);
  box(x,198,mz-18,32,13,32,wood);
  light(x,188,mz+53,70);
 }
 box(mx,198,mz-18,340,19,135,bark);
 box(mx,305,mz-18,340,13,144,rail);
 for(let i=-2;i<=2;i++)box(mx+i*65,244,mz+34,8,108,8,wood);
 for(let i=-1;i<=1;i++)beam([mx+i*98-48,203,mz+42],[mx+i*98+48,295,mz+42],9,bark);
 for(const s of [-1,1]){
  quad([mx-193,299,mz-18+95*s],[mx-193,391,mz-18],[mx+193,391,mz-18],[mx+193,299,mz-18+95*s],'#8a3725');
  tri([mx+s*169,305,mz-91],[mx+s*169,378,mz-18],[mx+s*169,305,mz+55],wood);
  for(let k=-6;k<=6;k++)beam([mx+k*30,303,mz-18+95*s],[mx+k*30,395,mz-18],6,'#b05837');
 }
 box(mx,393,mz-18,404,9,10,bark);
 batch=new Map();
 const spoke=(i,r,z)=>[r*sin(i*PI/10),r*cos(i*PI/10),z];
 for(let i=0;i<20;i++){
  for(const z of [-18,18]){
   beam(spoke(i,112,z),spoke(i+1,112,z),13,'#815333');
   if(i%2===0)beam([0,0,z],spoke(i,113,z),8,wood);
  }
  quad(spoke(i,97,-31),spoke(i,125,-31),spoke(i,125,31),spoke(i,97,31),'#bd8052');
 }
 box(0,0,-20,31,31,120,iron);box(0,0,45,19,19,7,gold);
 finish(mill,batch);mill.position.set(mx,81,mz+101);
 // The old king's road has lost its outer arches to the river.
 for(const [t,s] of [[1220,1],[3280,-1],[4190,1]]){
  group(t);
  const [x,y,z]=bank(t,s,.94);
  for(let j=0;j<6;j++)drum(x,y+39*j,z,39-j,39-j,38.8,1,j%2?'#a79a80':'#9a8a6c',8);
  box(x,y+230,z,87,23,87,'#b5a58c');
  for(let j=0;j<4;j++)box(x+s*(j*21+3),y+256+25*j,z,86,24,83,'#a99780');
  for(let j=0;j<5;j++)drum(x+j*9*s,y,z+80+rand()*49,18+rand()*19,18,26,.82,'#746e57');
  for(let j=-1;j<=1;j++){
   const q=x+j*24;
   quad([q-13,y+229,z+45],[q+11,y+229,z+45],[q+16,y+95+24*j,z+52],[q-9,y+109+12*j,z+49],j?'#742f23':'#b95332');
  }
 }
 // Broken rock shelves and slow white water break the bank silhouette.
 for(let t=840;t<4660;t+=54){
  group(t);const a=section(t);if(a.gap<106||Math.abs(t-B.bridge)<145)continue;
  for(const s of [-1,1]){
   if(s===-1&&t>1440&&t<1940)continue;
   const x=a.x+s*(a.gap-15-rand()*27),z=start-t,h=8+rand()*24;
   drum(x,sea-1,z,26+rand()*28,34,h,.38,'#607670',6);
   for(let j=0;j<4;j++){
    const u=x-s*(34+rand()*53),v=z-rand()*75;
    tri([u,sea+.72,v],[u+6,sea+.72,v],[u-6+s*10,sea+.72,v-29-rand()*18],'#9fd6c9',lit);
   }
  }
 }
 // Crest banners, stone towers with battlements and pointed roofs beyond the turn.
 function watch(x,z,y,h,r){
  drum(x,y,z,r,r,h,.86,'#90816c',10);
  for(let k=0;k<4;k++)drum(x,y+h*k/4,z,r*(1.04-.035*k),r*(1.04-.035*k),12,1,'#746653',10);
  drum(x,y+h-22,z,r*.91,r*.91,38,1.14,'#b2a07f',10);
  drum(x,y+h+16,z,r*1.23,r*1.23,h*.52,.01,'#2b5960',10);
  for(let a=0;a<6;a++){
   const xx=cos(a*PI/3)*r*.88,zz=sin(a*PI/3)*r*.88;
   drum(x+xx,y+h-70,z+zz,8,8,31,.88,gold,6,0,lit);
  }
  const top=y+h*1.52;
  box(x,top+22,z,4,90,4,iron);
  tri([x,top+64,z],[x+91,top+50,z+8],[x,top+26,z],'#ca5440');
 }
 group(6090);
 for(const s of [-1,1]){
  const x=B.exit.x+s*202,z=B.exit.z-83;
  watch(x,z,-37,273,94);
  light(B.exit.x+s*93,0,B.exit.z+24,131);
  for(let j=0;j<6;j++)box(x+s*(120+j*68),55,z,70,255,65,j%2?'#938772':'#91816e');
  watch(x+s*211,z-380,0,458,114);
  watch(x+s*41,z-575,0,580,105);
 }
 box(B.exit.x,-13,B.exit.z-374,1060,25,744,'#867862');
 box(B.exit.x,115,B.exit.z-480,850,245,120,'#8b7c6b');
 for(const [i,parts] of groups){
  const chunk=new T.Group();root.add(chunk);finish(chunk,parts);chunks.push([chunk,start-(i+.5)*520]);
 }
 groups.clear();
 const ferry=new T.Group();root.add(ferry);batch=new Map();
 const keel=[[-35,44],[-37,-52],[0,-97],[37,-52],[35,44],[0,81]];
 for(let i=0;i<6;i++){
  const v=(j,s,h)=>[keel[j%6][0]*s,h,keel[j%6][1]*s];
  quad(v(i,.8,-7),v(i,1,25),v(i+1,1,25),v(i+1,.8,-7),rail);
  tri(v(i,.95,10),v(i+1,.95,10),[0,10,0],bark);
  beam(v(i,1,25),v(i+1,1,25),6,wood);
 }
 for(const z of [-37,0,38])box(0,20,z,66,6,13,wood);
 light(17,15,-56,67);
 for(const [x,z,col] of [[-10,25,'#a54835'],[13,12,cloth],[-14,-14,'#ca8f48']]){
  drum(x,20,z,12,10,25,.73,col);drum(x,43,z,8,8,12,1,'#da9463');drum(x,51,z,10,10,9,.62,'#553b27');
 }
 finish(ferry,batch);
 const moor=new T.Group();root.add(moor);batch=new Map();
 const fx=dx+122,fz=dz;
 beam([dx,44,dz],[fx-33,0,fz+14],4,'#f2dc94');
 for(let i=0;i<2;i++)quad([dx-6,66,dz],[dx+8,66,dz],[dx+20,110,dz-i*8],[dx-13,104,dz-i*8],i?gold:'#e7603d');
 finish(moor,batch);
 let age=g.storyState?.flags?.['event.woods.ferry']?10:0,prev=g.time;
 return {
  tick(game,p){
   root.visible=p.z<start+1250;if(!root.visible)return;
   for(const [chunk,z] of chunks)chunk.visible=abs(p.z-z)<1560;
   const free=!!game.storyState?.flags?.['event.woods.ferry'],time=game.time||0;
   if(free)age+=min(.1,max(0,time-prev||0));else age=0;prev=time;
   mill.visible=Math.abs(p.z-mz)<1450;mill.rotation.z=window.__BF3?.meta?.reduceMotion?0:-time*.31;
   moor.visible=!free;ferry.visible=age<8;
   if(ferry.visible){
    const t=1660+age*104,f=min(1,age*.45),a=section(t);
    ferry.position.set(fx*(1-f)+a.x*f,sea+sin(time*2)*1.6,start-t);
    ferry.rotation.y=-.85*sin(f*PI)-.4*f;
    ferry.rotation.z=sin(time*2.1)*.034;
   }
  },
  dispose(){for(const geo of geos)geo.dispose();for(const m of [matte,ground,water,lit])m.dispose();}
 };
}
