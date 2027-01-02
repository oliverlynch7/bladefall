import * as T from './three.module.js';

// One shared cut for every world shard. The stone has split into two swept
// halves, with a thin white-hot rift in the gap. Bake the contrast into the
// facets so it survives everything from cave light to snow glare.
function cut(build){
  const points=[],colors=[];
  const face=(a,b,c,col)=>{
    points.push(...a,...b,...c);
    const rgb=new T.Color(col).toArray();
    colors.push(...rgb,...rgb,...rgb);
  };
  function spire(low,waist,high,rx,rz,palette,angle=0){
    const belt=Array.from({length:6},(_,i)=>{
      const a=angle+i*Math.PI/3;
      return [waist[0]+Math.cos(a)*rx,waist[1]+Math.sin(2*a)*rx*.32,waist[2]+Math.sin(a)*rz];
    });
    belt.forEach((a,i)=>{
      const b=belt[(i+1)%6],mid=a.map((x,j)=>x*.24+b[j]*.25+high[j]*.51);
      const c=palette[i%palette.length];
      face(a,b,low,palette[(i+2)%palette.length]);
      face(b,a,mid,c);face(a,high,mid,palette[(i+1)%palette.length]);face(high,b,mid,c);
    });
  }
  build(spire);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return g;
}
const violet=[0xe7acff,0x812fff,0x4309b3,0xba55ff,0x6121ca,0x36128f];
const frost=[0xfffaff,0xf7c6ff,0x9be9ff,0xfffaff,0xdf9cff,0xffffff];
const gold=[0xffe498,0xc26d37,0xfff5b9,0xffcb66,0x82422c,0xffcf74];
const stone=cut(spire=>{
  spire([-4,-28,1],[-8,2,0],[5,36,-2],8.4,10.6,violet,.2);
  spire([0,-24,-2],[9,-2,0],[16,24,2],6.7,8.7,[...violet].reverse(),-.1);
  spire([-2,-22,0],[1.4,0,.2],[7,27,-1],2.8,10.3,frost);
  for(const f of [-1,1]){
    // A broken gold setting at the foot, on both faces.
    spire([-8,-14,6*f],[-8,2,10*f],[-2,18,5*f],.81,1.24,frost);
    spire([1,-24,4*f],[-8,-14,7*f],[-17,-2,1*f],2.2,2,gold);
    spire([1,-24,4*f],[9,-15,7*f],[17,-6,2*f],2.2,2,gold);
    spire([0,-26,4*f],[1,-17,7*f],[2,-10,7*f],3.4,2,frost);
  }
});
const splinters=cut(spire=>{
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5,x=Math.cos(a),z=Math.sin(a),y=[9,-8,4,12,-3][i];
    spire([20*x,y-8,20*z],[23*x,y,23*z],[26*x,y+10-i,26*z],2.6,2.5,i%2?violet:frost,a);
  }
});
const gem=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const ash=new T.MeshBasicMaterial({vertexColors:true,color:0x887496,side:T.DoubleSide});
const light=new T.DataTexture(new Uint8Array(64*64*4),64,64);
for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const d=Math.hypot(x-31.5,y-31.5)/32;
  light.image.data.set([178,69,255,Math.round(191*Math.max(0,1-d)**2)],(64*y+x)*4);
}
light.magFilter=T.LinearFilter;light.needsUpdate=true;
const aura=new T.SpriteMaterial({map:light,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
const records=new Map();let group;
export function makeRiftShard(){
  const root=new T.Group(),body=new T.Mesh(stone,gem),chips=new T.Mesh(splinters,gem),glow=new T.Sprite(aura);
  root.name='Rift Shard';root.add(body,chips,glow);
  return {root,body,chips,glow};
}
export function syncRiftShards(scene){
  const b=window.__BF3,g=b?.G;
  if(!g){if(group)group.visible=false;return}
  if(!group){group=new T.Group();group.name='Rift Shards'}
  group.visible=true;
  if(group.parent!==scene)scene.add(group);
  const pending=window.BFRiftShards.pending(g.pendingRiftShards),seen=new Set(),time=g.time||0;
  const sites=b.worldRiftShards().filter(o=>!pending.found.includes(o.id)&&!pending.echoes.includes(o.id));
  const reveal=g.riftReveal,age=reveal?time-reveal.start:99;
  const t=b.meta.reduceMotion?0:time;
  if(reveal&&age>=0&&age<1.1&&b.mode!=='npc'&&!window.BFHubDialogue?.active)sites.push({...reveal,id:'pickup',y:reveal.y+age*50,shrink:1-age*.72});
  for(const o of sites){
    seen.add(o.id);
    let r=records.get(o.id);
    if(!r){r=makeRiftShard();records.set(o.id,r);group.add(r.root)}
    const spent=b.meta.riftShards.includes(o.id),rise=o.id==='pickup'?age:0;
    r.body.material=r.chips.material=spent?ash:gem;
    r.root.position.set(o.x,(o.y||0)+36+Math.sin(t*2)*3,o.z);
    r.root.scale.setScalar(o.shrink||1);
    r.body.rotation.set(.19,t*.63+.3,-.12);
    r.chips.rotation.set(.1,-t*.67,.16*Math.sin(t*1.5));
    r.chips.scale.setScalar(1+.055*Math.sin(t*2.1)-rise*.49);
    r.glow.visible=!spent;
    r.glow.scale.setScalar(105+8*Math.sin(t*2.1)+rise*36);
  }
  for(const [id,r]of records)if(!seen.has(id)){r.root.removeFromParent();records.delete(id)}
  window.__riftShard3dDrawn=seen;
}
