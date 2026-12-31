import * as T from './three.module.js';
// Two layers of silhouettes, drawn at sky depth. Parallax is limited so that
// even on long roads the player cannot reach the edge of a backdrop.
const {sin,cos,PI}=Math;
export function country(root,key,p,seed){
 const low=window.__BF3.meta.quality==='low',n=low?96:208;
 const pos=[],colors=[],col=new T.Color(),dark=new T.Color(p[3]),sun=new T.Color(p[4]);
 const r=()=>((seed=seed*16807%2147483647)/2147483647);
 const point=(a,y,d)=>[sin(a)*d,y*d,cos(a)*d];
 function tri(a,b,c,color){
  pos.push(...a,...b,...c);
  for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
 }
 function span(u,v,b,h,d,tint){
  const a=point(u,b,d),c=point(v,h,d);
  tri(a,point(u,h,d),c,tint);tri(a,c,point(v,b,d),tint);
 }
 for(let layer=0;layer<2;layer++){
  const d=layer?28500:65500,rough=key==='ice'?.29:key==='lava'?.21:.105;
  const base=key==='coast'?.017:layer?.043:.088;
  const samples=Array.from({length:n},(_,i)=>{
   const a=i*PI*2/n;
   const b=.6+.24*cos(a*7)+.16*sin(a*13);
   let h=base+b*rough*(.25+r()*.9)*(layer?.43:1);
   if(key==='canyon')h=base+(layer?.08:.155)*Math.floor((.55+.5*sin(a*12)+.21*sin(a*17))*2)/2+r()*.012;
   if(key==='coast')h=.004+Math.max(0,sin(a*9)-.62)*h;
   return h;
  });
  for(let i=0;i<n;i++){
   const a=i*PI*2/n,u=(i+1)*PI*2/n,h=samples[i],j=samples[(i+1)%n],top=point(a,h,d),next=point(u,j,d);
   const baseA=point(a,-.21,d),baseB=point(u,-.21,d);
   col.set(p[2]).lerp(dark,layer?.55:.04).lerp(new T.Color(p[5]),layer?.24:.43);
   tri(baseA,top,baseB,col);tri(top,next,baseB,col.clone().multiplyScalar(j>h?.82:1.05));
   if(key==='ice'&&h>.21)tri(top,point(u,j,d),point((a+u)/2,h-.05,d),col.clone().lerp(sun,.53));
   if(!layer)continue;
   if(['woods','meadow','haven','ice'].includes(key)){
    for(let k=0;k<4;k++){
     const v=a+(u-a)*k/4,y=h+(j-h)*k/4;
     tri(point(v-.011,y-.015,d),point(v,y+.014+r()*.047,d),point(v+.011,y-.015,d),col);
    }
   }
   if(['sun','castle','ruins','lava'].includes(key)&&r()<.31){
    const w=.012+r()*.017,H=h+.035+r()*.09;
    span(a-w,a+w,h-.05,H,d,col);span(a-w*1.18,a+w*1.18,H-.008,H,d,col);
    if(key!=='lava')tri(point(a-w*1.3,H,d),point(a,H+.045,d),point(a+w*1.3,H,d),col.clone().lerp(dark,.21));
    for(let k=0;k<3;k++)span(a-.004,a+.004,H-.023-k*.025,H-.013-k*.025,d,sun);
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const m=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,uniforms:{shade:{value:new T.Color(1,1,1)}},
 vertexShader:`varying vec3 hue;void main(){hue=color;vec3 drift=vec3(clamp(cameraPosition.xz,vec2(-7600.),vec2(7600.)),0.).xzy;
 vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*(position-drift*.66),1.);gl_Position=q.xyww;}`,
 fragmentShader:`uniform vec3 shade;varying vec3 hue;void main(){gl_FragColor=vec4(hue*shade,1.);
 #include <colorspace_fragment>
 }`});
 const mesh=new T.Mesh(geo,m);mesh.name='Far country';mesh.frustumCulled=false;mesh.renderOrder=-99;root.add(mesh);
 return {triangles:pos.length/9,shade:m.uniforms.shade.value,dispose(){geo.dispose();m.dispose()}};
}

// Time is shared with Bellbridge's bells and lamps. The sky and fog change,
// never the brightness of characters or the visibility of a nearby attack.
export function weather(scene,root,key,p,seed,sky,hills,city){
 const type=({coast:'squall',ice:'flurries',ruins:'rain',castle:'storm',canyon:'sand',lava:'updraft',woods:'mist',sun:'gold dust',meadow:'ash',haven:'sea mist'})[key]||'still';
 const wet=['rain','squall','storm'].includes(type),open=!['crypt','void','lava'].includes(key);
 const thunder=type==='squall'||type==='storm';
 const rain=wet||city?rainfall(root,seed):null;
 const noon=new T.Color(p[5]),warm=new T.Color('#ef9962'),cool=new T.Color('#566997'),shade=new T.Color();
 const meta=()=>window.__BF3.meta;
 function tick(t,player,g,air,state){
  const settings=meta(),still=settings.reduceMotion===true,low=settings.quality==='low',effects=settings.particles!==false;
  const boss=g.hydraArena?!g.hydraArena.freed:!!(g.boss&&!g.boss.dead),skyTime=window.BFHomecoming?.phase||0;
  const night=open?(window.BFHomecoming?.night||0):0;
  const dusk=open?Math.pow(sin(skyTime*PI*2),8):0;
  const squall=.5+.5*cos(t*.076+seed%23);
  const indoor=g.trial||g.sparringRoom||g.riftHall||g.delve||g.ascent||g.kingFinal||g.area===-1&&key!=='coast';
  const storm=indoor?0:city?Math.max(0,(squall-.76)*3.9):wet?.38+.62*squall:0;
  const flash=thunder&&!indoor&&!still&&!boss&&effects?Math.pow(Math.max(0,sin(t*.38+2)),86)*.22:0;
  const mist=['sea mist','mist','flurries','sand'].includes(type)?.32*squall:.14*storm;
  shade.setRGB(1+.25*dusk-.43*night,.99-.13*dusk-.31*night,1-.22*dusk-.09*night).multiplyScalar(1-.13*storm+flash);
  if(sky)sky.tint.copy(shade);
  if(hills)hills.shade.copy(shade);
  if(open&&!city&&scene.fog&&scene.fog.isFog&&!g.voyage){
   scene.fog.color.copy(noon).lerp(warm,dusk*.32).lerp(cool,night*.48).multiplyScalar(1+flash);
   // The overhead Hydra camera starts a full arena length behind
   // the rear ledge. Keep the sea haze beyond the three necks.
   if(g.hydraArena){
    scene.fog.near=1720;
    scene.fog.far=4750*(1-mist*.4);
   }else scene.fog.far=2600*(1-mist*(boss?.4:1));
  }
  if(rain)rain.tick(player,t,!still&&effects&&!g.transit?storm*(boss?.47:1):0,low);
  if(air){
   const a=air.mesh;
   a.visible=effects&&!still;
   const n=a.geometry.attributes.position.count;
   a.geometry.setDrawRange(0,Math.round(n*(low?.42:1)*(key==='ice'?.49+.51*squall:1)*(boss?.55:1)));
  }
  if(state)state.weather={type,storm,night,dusk,low,drops:rain?.count||0};
 }
 return {tick,dispose(){rain?.dispose()}};
}
function rainfall(root,seed){
 const geo=new T.BufferGeometry(),m=new T.LineBasicMaterial({transparent:true,color:'#c9ecff',depthWrite:false});
 const coords=new Float32Array(432*6),pos=new T.BufferAttribute(coords,3);geo.setAttribute('position',pos);
 const mesh=new T.LineSegments(geo,m);mesh.frustumCulled=false;mesh.name='Passing showers';root.add(mesh);
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const drops=Array.from({length:432},()=>[random()*950,random()*490,random()*950]);
 let count=0;
 const wrap=(x,w)=>x-w*Math.floor(x/w);
 function tick(a,t,rate,low){
  count=Math.round((low?136:432)*rate);
  mesh.visible=count>0;if(!mesh.visible)return;
  geo.setDrawRange(0,count*2);m.opacity=.14+.11*rate;
  for(let i=0;i<count;i++){
   const d=drops[i],x=a.x-475+wrap(d[0]+t*93-a.x,950),z=a.z-475+wrap(d[2]-a.z,950),y=(a.y||0)-50+wrap(d[1]-t*546-(a.y||0),490);
   const h=(x-a.x)**2+(z-a.z)**2<4400?0:19;
   pos.setXYZ(i*2,x,y,z);pos.setXYZ(i*2+1,x-.17*h,y+h,z);
  }
  pos.needsUpdate=true;
 }
 return {tick,get count(){return count},dispose(){geo.dispose();m.dispose()}};
}
