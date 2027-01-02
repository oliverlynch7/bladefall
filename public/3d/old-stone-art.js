import * as T from './three.module.js';
import {landscape} from './briar-landscape.js?v=2539';

// The western road rises through grain fields, spans the falls, then turns
// back through the hillside orchard. Terrain and bridge use the walking data.
export function buildStoneRoad(parent,g){
 const B=window.BFOldStone,{road,starts,edge,south,north,center,span}=B;
 const root=new T.Group();root.name='Old Stone Bridge';parent.add(root);
 const {ground,matte,lit,water,groups,geos,rand,tint,group,tri,quad,finish,box,drum,beam,bark,wood,gold,light,separate}=landscape(702);
 const {cos,sin,PI,abs}=Math;
 const masonry='#967963',cap='#c9ab80',dark='#5d534a',moss='#7b8c38';
 const arch=-center;
 function oak(x,y,z,k){
  drum(x,y,z,k*.1,k*.1,k*1.42,.52,bark,8,k*.14);
  for(let i=0;i<5;i++){
   const a=i*2.4,X=x+cos(a)*k*.46,Z=z+sin(a)*k*.4,h=y+k*(1.1+i*.13);
   beam([x,y+k*.61,z],[X,h,Z],k*.09,bark);
   drum(X,h-k*.19,Z,k*.47,k*.46,k*.63,.59,['#62742c','#928d32','#738b39','#a8aa43','#b59632'][i],8);
   if(i<3)for(let j=-1;j<2;j++)drum(X+22*j,h-25,Z+k*.45,6,5,10,.6,j?'#bc3c17':'#f5bd2e',6);
  }
 }
 function tower(x,y,z,h,r){
  drum(x,y-76,z,r,r,h+76,.89,masonry,10);
  for(let j=0;j<5;j++)drum(x,y+j*h/5,z,r*(1.04-j*.021),r*(1.04-j*.021),10,1,cap,10);
  drum(x,y+h,z,r,r,38,1.06,dark,10);
  for(let i=0;i<9;i++){
   const a=2*PI*i/9;
   box(x+r*.91*cos(a),y+h+46,z+r*.91*sin(a),34,27,34,cap);
   drum(x+r*.925*cos(a),y+h-58,z+r*.925*sin(a),7,7,30,1,gold,6,0,lit);
  }
  box(x,y+h+82,z,5,146,5,bark);
  for(let i=0;i<5;i++)box(x-11-i*19,y+h+131-i*2,z+sin(i*1.4)*7,21,46-i*6,4,i===0?'#bf8738':'#982734');
 }
 // Both approach decks are composed of cross sections with the same height
 // as the simulated walker. The path narrows to a supported timber catwalk.
 const strips=[-1,-.82,-.51,-.36,-.29,-.11,.11,.29,.36,.51,.82,1];
 for(let i=0;i<2;i++){
  for(let t=starts[i];t<edge;t+=20){
   const a=road(i,t),b=road(i,t+20),deck=i===1&&t<1380;
   group(t+i*6000);
   const at=(q,u,h=0)=>[q.x,q.y+h,q.z+u*q.w];
   if(deck){
    const d=2*Math.max(a.w,b.w);
    box(a.x-10,155.8,a.z,19.8,11,d,rand()<.45?'#ad7645':'#94613e');
    if(t%80===0)for(const s of [-1,1]){
     const z=a.z+s*(a.w-4),c=road(i,t+80);
     box(a.x,100,z,12,231,12,bark);
     beam([a.x,205,z],[c.x,205,c.z+s*(c.w-4)],7,wood);
     box(a.x,217,z,17,6,17,cap);
    }
    continue;
   }
   for(let j=0;j<strips.length-1;j++){
    const u=strips[j],v=strips[j+1],color=['#72832f','#919239','#ab9e4e','#be9d5c','#c4a673','#cdae76','#c4a673','#be9d5c','#ab9e4e','#949343','#72832f'][j];
    quad(at(a,u,1.75),at(a,v,1.75),at(b,v,1.75),at(b,u,1.75),tint(color,.94+rand()*.08),ground);
   }
   for(const s of [-1,1]){
    const inner=(i?1:-1)===s;
    const join=t>=center-span-16&&t<center+span+16&&inner;
    if(join)continue;
    quad(at(a,s,1.6),at(b,s,1.6),at(b,s,-a.y-210),at(a,s,-a.y-210),tint('#88715c',.89+.08*sin(t/104)));
    const z=a.z+s*a.w;
    if(t%80===0&&t>2090){
     const r=32+rand()*49,y=inner?-14:rand()*93;
     drum(a.x,-145,z+s*r*.83,r*.95,r,a.y+145+y,.69,'#847563',8);
     if(!inner||t<3550){
      drum(a.x,a.y+y,z+s*r*.83,r*.76,r*.72,12,.81,moss,7);
      if(t%240===0)oak(a.x,a.y+y,z+s*(r+18),78+rand()*51);
     }
    }
    // Grain heads and poppies, with open sight lines toward the span.
    if(t>2460&&t<4080)for(let k=0;k<7;k++){
     const [X,Y,Z]=at(a,s*(.56+rand()*.42),.9),h=(i?6:13)+rand()*(i?15:33);
     const x=X-rand()*18;
     tri([x-2,Y,Z-2],[x+4,Y+h,Z],[x+2,Y,Z+2],i?'#7f932c':'#bf992d');
     if(!i)tri([x+1,Y+h-7,Z-1],[x+10,Y+h+10,Z+1],[x+7,Y+h-4,Z+2],'#ffe47a');
     if(rand()<.058)drum(x+4,Y+h,Z,4,4,6,.8,i?'#fff8c6':'#ea4528',5);
    }
    if(t%240===0&&!(inner&&t>3960))light(a.x,a.y,z-s*28,73);
    if(t>=1460&&t<4020&&inner&&t%40===0){
     box(a.x,a.y+27,z-s*4,8,61,8,bark);
     const c=road(i,t+40);beam(at(a,s,46),at(c,s,46),6,wood);
    }
   }
  }
 }
 group(4450);
 for(const i of [0,1]){
  const a=road(i,edge);
  for(let j=-4;j<=4;j++)drum(-edge-58,-130,a.z+j*a.w/4,76,56,454+rand()*70,.55,'#756454');
  tower(-4799,220,a.z-23,243,86);
 }
 // Three stone arches. Real voids under the dressed stone rings reveal the
 // spillway on the outer side of the gorge.
 const z1=-3090,z2=-4390,bay=(z1-z2)/3;
 for(let j=0;j<=3;j++){
  const z=z1-j*bay;
  box(arch,-35,z,span*2+19,408,75,masonry);
  for(const y of [14,51,159])box(arch,y,z,span*2+28,20,96,cap);
  if(j===3)continue;
  for(let k=0;k<22;k++){
   const curve=(l,r)=>[z-bay*.5+cos(PI*l/22)*r,6+sin(PI*l/22)*r*.84];
   const [u,h]=curve(k,bay*.45),[v,H]=curve(k+1,bay*.45);
   for(const s of [-1,1]){
    const x=arch+s*span;
    quad([x,h,u],[x,H,v],[x,214,v],[x,214,u],k%3===1?'#897564':masonry);
    beam([x+s*3,h,u],[x+s*3,H,v],28,k%2?'#b59774':cap);
   }
   quad([arch-span,h,u],[arch+span,h,u],[arch+span,H,v],[arch-span,H,v],dark);
  }
 }
 box(arch,200,-3760,span*2,38,1470,masonry);
 for(let k=0;k<54;k++){
  const z=-3060-26*k;
  for(let j=0;j<6;j++)box(arch+(j-2.5)*57,219.9+rand()*.33,z,56.8,4,25.85,tint('#b59a80',.82+rand()*.24));
 }
 for(const s of [-1,1]){
  const x=arch+s*(span-8);
  for(let k=0;k<16;k++){
   const z=-3080-k*90;
   box(x,238,z,24,35,89.7,masonry);box(x,258,z,29,7,89.7,cap);
   if(k%4===0){
    box(x,242,z,40,70,39,dark);light(x,278,z,68);
    if(s<0){
     box(x,382,z,5,184,5,bark);box(x,463,z,7,7,82,wood);
     for(let a=-3;a<=3;a++){const h=97-abs(a)*9;box(x,457-h/2,z+10*a,4,h,10,abs(a)===3?'#e7b953':'#9f2534')}
    }
   }
  }
 }
 // Below the crossing, water tumbles over a rock lip into the valley.
 box(-3870,-68,-3760,2900,5,1410,'#237078',water);
 for(let j=0;j<28;j++){
  const z=-3090-j*52,h=j<8||j>19?304+sin(j*1.8)*94+rand()*74:341+sin(j*.6)*5;
  drum(-5190,-151,z,204,85,h+155,.83,'#595856',8);
  if(j<8||j>19){oak(-5210,h,z,128);continue}
  quad([-5010,h-8,z-26],[-5010,h-8,z+27],[-4940,-60,z+31],[-4940,-60,z-28],tint('#91dee0',.78+rand()*.27),water);
  drum(-5010,h-13,z,12,34,14,.82,'#e4fbf8',7);
  for(let k=0;k<3;k++){
   const u=z-22+16*k;
   quad([-5005,h-8,u],[-5005,h-8,u+3],[-4936,-60,u+10],[-4936,-60,u],k===0?'#c3f5f7':'#8bcedf',water);
  }
  for(let k=0;k<4;k++)drum(-4930+rand()*100,-71,z,42,29,14+rand()*25,.63,'#dcf9ed',7);
 }
 const spray=new T.Group();root.add(spray);const batch=separate();
 for(let j=0;j<110;j++)drum(-4890+rand()*102,-59+rand()*60,-3510-rand()*486,3+rand()*4,3,6,.71,'#bcf5ef',5);
 finish(spray,batch);
 const chunks=[];
 for(const [id,parts]of groups){
  const chunk=new T.Group();root.add(chunk);finish(chunk,parts);
  const i=id>=11?1:0,t=(id+.5)*520-i*6000;
  chunks.push([chunk,road(i,t),id===8]);
 }
 return {
  tick(game,p){
   root.visible=p.z< -1080&&p.x<1450;if(!root.visible)return;
   for(const [chunk,a,span]of chunks)chunk.visible=span||Math.hypot(p.x-a.x,p.z-a.z)<2180;
   if(!window.__BF3?.meta?.reduceMotion){spray.position.y=9*sin(game.time*2.7);spray.position.x=14*cos(game.time*2.7)}
  },
  dispose(){for(const geo of geos)geo.dispose();for(const m of [matte,ground,water,lit])m.dispose();}
 };
}
