// Sample visibility over a Fibonacci sphere in the bind pose. A small offline depth
// buffer catches contact shade from a neighbouring part (e.g. hood on cheek).
// No runtime texture, lighting pass or per-frame work.
export function shade(pos,normal,indices,colors,attributes,lit){
 const count=pos.length/3,W=256,depth=new Float32Array(W*W);
 const X=new Float32Array(count),Y=new Float32Array(count),Z=new Float32Array(count);
 const light=new Float32Array(count),sum=new Float32Array(count);
 const steps=24;
 for(let k=0;k<steps;k++){
  const y=(k+.5)*2/steps-1,r=Math.sqrt(1-y*y),u=Math.cos(k*2.39996),v=Math.sin(k*2.39996);
  const x=u*r,z=v*r;
  let l=1e9,a=1e9,b=-1e9,t=-1e9;
  for(let i=0,j=0;i<count;i++,j+=3){
   X[i]=v*pos[j]-u*pos[j+2];
   Y[i]=r*pos[j+1]-y*(u*pos[j]+v*pos[j+2]);
   Z[i]=pos[j]*x+pos[j+1]*y+pos[j+2]*z;
   l=Math.min(l,X[i]);b=Math.max(b,X[i]);a=Math.min(a,Y[i]);t=Math.max(t,Y[i])
  }
  const q=(W-3)/Math.max(b-l,t-a);
  for(let i=0;i<count;i++){X[i]=(X[i]-l)*q+1;Y[i]=(Y[i]-a)*q+1}
  depth.fill(-1e9);
  for(let i=0;i<indices.length;i+=3){
   const A=indices[i],B=indices[i+1],C=indices[i+2];
   const ax=X[A],ay=Y[A],bx=X[B],by=Y[B],cx=X[C],cy=Y[C];
   const lo=Math.ceil(Math.min(ax,bx,cx)),hi=Math.floor(Math.max(ax,bx,cx));
   const bot=Math.ceil(Math.min(ay,by,cy)),top=Math.floor(Math.max(ay,by,cy));
   const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
   if(Math.abs(det)<1e-6)continue;
   for(let py=bot;py<=top;py++)for(let px=lo;px<=hi;px++){
    const m=((px-ax)*(cy-ay)-(py-ay)*(cx-ax))/det;
    const n=((py-ay)*(bx-ax)-(px-ax)*(by-ay))/det;
    if(m<0||n<0||m+n>1)continue;
    const h=py*W+px;
    depth[h]=Math.max(depth[h],Z[A]*(1-m-n)+Z[B]*m+Z[C]*n)
   }
  }
  for(let i=0,j=0;i<count;i++,j+=3){
   const d=x*normal[j]+y*normal[j+1]+z*normal[j+2];
   if(d<=0)continue;
   const index=Math.round(X[i])+W*Math.round(Y[i]);
   sum[i]+=d;
   if(depth[index]>Z[i]+.94/(q*d))light[i]+=d
  }
 }
 for(let i=0;i<count;i++)light[i]/=sum[i]||1;
 for(let it=0;it<2;it++){
  sum.fill(0);
  const w=new Uint16Array(count);
  for(let j=0;j<indices.length;j+=3){
   const a=indices[j],b=indices[j+1],c=indices[j+2];
   sum[a]+=light[b]+light[c];sum[b]+=light[c]+light[a];sum[c]+=light[a]+light[b];w[a]+=2;w[b]+=2;w[c]+=2
  }
  for(let i=0;i<count;i++)if(w[i])light[i]=.6*light[i]+.4*sum[i]/w[i]
 }
 for(let i=0;i<count;i++){
  if(lit[i])continue;
  const g=1.069-.734*light[i]+.039*Math.sin(pos[3*i]*67+pos[3*i+1]*49)*Math.sin(pos[3*i+2]*43);
  for(let j=0;j<3;j++)attributes[6*i+j]=colors[3*i+j]*=g
 }
}
