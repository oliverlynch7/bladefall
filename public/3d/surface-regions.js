// Claim disjoint rectangles before emitting coplanar scenery. Collision stays unchanged.
export function claimSurface(ledger,o,key='ground'){
  const prior=ledger.get(key)||[];ledger.set(key,prior);
  let pieces=[{a:o.x-o.w/2,b:o.x+o.w/2,c:o.z-o.d/2,d:o.z+o.d/2}];
  for(const old of prior)pieces=pieces.flatMap(p=>{
    const a=Math.max(p.a,old.a),b=Math.min(p.b,old.b),c=Math.max(p.c,old.c),d=Math.min(p.d,old.d);
    if(a>=b||c>=d)return[p];
    return[{a:p.a,b:a,c:p.c,d:p.d},{a:b,b:p.b,c:p.c,d:p.d},{a,b,c:p.c,d:c},{a,b,c:d,d:p.d}].filter(q=>q.b-q.a>.01&&q.d-q.c>.01);
  });
  prior.push(...pieces);
  return pieces.map(p=>({...o,x:(p.a+p.b)/2,z:(p.c+p.d)/2,w:p.b-p.a,d:p.d-p.c}));
}

// Static, axis-aligned scenery only. The first solid owns a shared face.
// Clip the overlap in 3D so stair risers and the sides of trim stay intact,
// including when two boxes have different heights. Work in the builder's
// local coordinates, before instancing. No mesh or camera work per frame.
export function claimBox(placed,x,y,z,w,h,d,emit){
  if(!Number.isFinite(x+y+z+w+h+d)||Math.min(w,h,d)<=0)return;
  const box=[x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2];
  const eps=.0001;
  const overlaps=[];
  for(const old of placed){
    if(box[3]<=old[0]||box[0]>=old[3]||box[4]<=old[1]||box[1]>=old[4]||box[5]<=old[2]||box[2]>=old[5])continue;
    overlaps.push(old);
  }
  // Crossing solids with no coincident outward faces need no extra instances.
  // If we do split, account for every neighbour so the cuts cannot expose
  // another matching face. Record actual pieces, including the new edges.
  if(!overlaps.some(old=>box.some((v,i)=>Math.abs(v-old[i])<eps))){
    placed.push(box);emit(x,y,z,w,h,d);return;
  }
  let parts=[box];
  for(const old of overlaps){
    parts=parts.flatMap(p=>{
      for(let i=0;i<3;i++)if(p[i+3]<=old[i]||p[i]>=old[i+3])return [p];
      const cuts=[],core=p.slice();
      for(let i=0;i<3;i++){
        if(old[i]-core[i]>eps){
          const low=core.slice();low[i+3]=old[i];cuts.push(low);core[i]=old[i];
        }
        if(core[i+3]-old[i+3]>eps){
          const high=core.slice();high[i]=old[i+3];cuts.push(high);core[i+3]=old[i+3];
        }
      }
      return cuts;
    });
    if(!parts.length)return;
  }
  placed.push(...parts);
  for(const [a,b,c,u,v,s] of parts)emit((a+u)/2,(b+v)/2,(c+s)/2,u-a,v-b,s-c);
}
