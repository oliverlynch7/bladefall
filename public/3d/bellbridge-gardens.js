// Bellbridge's shrubs, street trees and hanging gardens share one instanced kit.
const tau=Math.PI*2;
const lime=['#487230','#85aa2b','#acce40','#669627','#b3d950'];
const maple=['#ad3021','#e3571f','#fc8323','#e35532','#ffb22e'];
const leaf=['#245938','#387c30','#5d992e','#94b931','#b4d82c'];
const petals=['#ffecc2','#ffad17','#fff7d8','#ffcd36','#d283f4','#ff6e49'];
const wood='#633521',dark='#46312b',brass='#d79939',cream='#ffe0a4';
export function plantCity(kit,city){
 const {part,box,post,lamp}=kit,low=window.__BF_META?.().quality==='low';
 let seed=73215;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647),pick=colors=>colors[Math.floor(rnd()*colors.length)];
 const bush=(x,y,z,r,h,c)=>part('leaf',x,y,z,r,h,r*.92,c,rnd()*.33,rnd()*tau,rnd()*.31);
 function flower(x,y,z,s,c){
  // A stepped cluster of light-facing petals around a contrasting heart.
  const a=rnd()*tau;
  for(let i=0;i<4;i++){
   const b=a+i*tau/4;
   part('leaf',x+s*.35*Math.cos(b),y+s*.13,z+s*.35*Math.sin(b),s*.72,s*.59,s*.72,c,0,b,0,true);
  }
  bush(x,y+s*.39,z,s*.43,s*.55,'#f58318');
 }
 function border(x,y,z,w,d,n,warm=true){
  for(let i=0;i<n;i++){
   const xx=x+(rnd()-.5)*w,zz=z+(rnd()-.5)*d,r=12+14*rnd(),h=12+rnd()*14;
   bush(xx,y+h*.3,zz,r,h,pick(leaf));
   if(!low||i%2===0)flower(xx,y+h*.77,zz,6+rnd()*5,warm?pick(petals):pick(['#da9cff','#bd88ee','#f8e6c1','#519cc7']));
  }
 }
 function ivy(x,y,z,span,h,axis=0){
  for(let i=-2;i<=2;i++){
   const dx=i*span*.21,drop=h*(.45+.55*rnd());
   for(let j=0;j<drop;j+=11){
    const d=dx+Math.sin(j*.08+i*1.67)*4;
    bush(x+(axis?0:d),y-j,z+(axis?d:0),23-j/drop*13,19,pick(leaf));
   }
  }
 }
 function tree(x,y,z,k,colors,trail){
  // Five splayed limbs. Leaf colours get brighter toward the sunlit crown.
  part('bough',x,y+63*k,z,18*k,130*k,18*k,wood);
  for(let i=0;i<5;i++){
   const a=i*2.4,dx=Math.sin(a)*k,dz=Math.cos(a)*k;
   part('bough',x+dx*18,y+103*k,z+dz*18,k*10,k*94,k*10,wood,.46,a);
   part('flare',x+dx*6,y+k*10,z+dz*6,k*12,k*28,k*12,dark,.42,a);
  }
  for(let j=0;j<19;j++){
   const a=j*2.4,f=j/19,dist=(1-f*f)*k*67,xx=x+Math.sin(a)*dist,zz=z+Math.cos(a)*dist;
   const yy=y+k*(136+80*f+18*rnd()),r=k*(58+34*rnd());
   bush(xx,yy,zz,r*1.13,r*.87,colors[Math.floor(f*3)]);
   for(let m=0;m<(low?2:5);m++){
    const b=m*2.4+j;
    bush(xx+r*.42*Math.sin(b),yy+r*(rnd()*.3+.1),zz+r*.42*Math.cos(b),r*(.24+rnd()*.5),r*.44,colors[(j+m)%3+2]);
   }
   if(trail&&j<11){
    for(let m=-1;m<=1;m++){
     const xx=x+Math.sin(a+m*.22)*k*91,zz=z+Math.cos(a+m*.22)*k*91;
     const drop=42+rnd()*65;
     for(let v=0;v<drop;v+=17){
      const q=1-v/drop*.75;
      bush(xx+Math.sin(a)*v*.1,yy-k*v,zz+Math.cos(a)*v*.1,k*23*q,k*38,colors[1+(m+j+1)%4]);
     }
    }
   }
  }
 }
 // Use the same foliage and camera cutaway on the streets as the inner gardens.
 for(const [x,z] of city.streetTrees){
  if(z< -650&&!city.watch)continue;
  tree(x,window.BFBellbridge.height(z),z,.64,Math.abs(x)%3===1?maple:leaf,false);
 }
 // Low borders below the main sightline and slim bronze lamps at the four corners.
 for(const {x,z,w,d} of city.gardens){
  box(x,12,z,w,22,d,'#c08f64');box(x,3,z,w+4,5,d+5,'#896448');box(x,22,z,w+5,6,d+5,cream);
  box(x,26,z,w-7,3,d-7,'#435926');
  for(let i=-1;i<=1;i++)box(x+i*w*.3,12,z+d/2,13,13,2,'#945b2d',0,0,.78);
  border(x,28,z,w-7,d-9,36,z>0);
  const px=x+Math.sign(x)*24,pz=z+25;
  post(px,72,pz,8,110,8,dark);post(px,108,pz,12,7,12,brass);
  lamp(px,117,pz,1.55);
  if(z<0)tree(x,26,z,.78,leaf,false);
 }
 for(const s of [-1,1]){
  border(s*445,14,-325,112,74,35);
  if(s>0)for(const z of [-310,590]){tree(s*800,20,z,1.18,lime,true);border(s*800,19,z,109,86,31)}
  // Garden trees are against the wings of the watchtower, away from the stairs.
  tree(s*364,90,-1370,1.24,maple,false);border(s*364,90,-1370,119,86,34,false);
  // Ramparts and trailing vines below the signal towers.
  ivy(s*196+s*30,108,-565,28,48);ivy(s*476+s*34,103,547,21,51);
  for(let j=0;j<5;j++){
   const x=s*(247+114*j);
   ivy(x,57,-994,47,96);
   if(j%2===1)tree(s<0?(j===1?-236:-783):(j===1?226:776),-40,-2050,1.42,leaf,false);
  }
 }
 for(const {x,z} of city.plots)if(x>1000){
  tree(x,19,z,.95,lime,false);border(x,18,z,114,90,36);
 }
 // Window boxes on occupied storefronts and roof gardens at the edge of the harbor.
 for(const {kind,x,z,w,d,h} of city.fixtures){
  if(!['house','mill','warehouse','chapel'].includes(kind))continue;
  const y=window.BFBellbridge.height(z),s=x<0?1:-1;
  for(const dx of [-.245,.245]){
   const xx=x+w*dx,zz=z+d*.5+9,yy=y+h*.68*.76-29;
   box(xx,yy,zz,51,12,18,wood);box(xx,yy+5,zz,54,3,19,brass);border(xx,yy+6,zz,43,9,8);
   box(x+s*(w*.5+8),yy,z+d*dx,16,12,54,wood);border(x+s*(w*.5+9),yy+5,z+d*dx,10,44,8);
  }
  ivy(x+w*.4,y+h*.65,z+d*.5+14,w*.24,h*.39);
  ivy(x+s*(w*.5+12),y+h*.6,z+d*.41,d*.18,h*.45,1);
 }

 for(const {x,z,w,d} of city.rails){
  const count=Math.floor(Math.max(w,d)/185);
  for(let j=0;j<count;j++){
   const dx=((j+.5)/count-.5),xx=x+(w>d?dx*w:0),zz=z+(w>d?0:dx*d);
   if(xx>916||zz<-1000||Math.abs(zz+830)<160)continue;
   ivy(xx,33,zz,40,48,w<d);border(xx,30,zz,w<d?10:45,w<d?44:11,6);
  }
 }
}
