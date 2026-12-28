// Vertex paint owns the split in the costume. Add light at the seams in
// bind space so moving limbs keep the same markings throughout a strike.
export function lightKing(m,awakened,time,reduced){
 let u=m.userData.infusion;
 if(!u){
  u=m.userData.infusion={value:0};
  const previous=m.onBeforeCompile;
  m.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer);
   shader.uniforms.voidPulse=u;
   shader.vertexShader='varying vec3 kingBind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkingBind=position;');
   shader.fragmentShader='uniform float voidPulse; varying vec3 kingBind;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float power=abs(voidPulse);
    float leftMask=voidPulse<0.?1.-smoothstep(-.016,.014,kingBind.x):1.;
    float veins=smoothstep(.13,.74,diffuseColor.b-.26*diffuseColor.g);
    float frost=1.-smoothstep(.0,.018,abs(kingBind.x+.006*sin(47.*kingBind.y)));
    float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
    totalEmissiveRadiance+=vec3(.53,.073,1.)*power*leftMask*(.75*veins+.24*rim+.36*frost);
   `);
  };
  m.customProgramCacheKey=()=> 'duskmoor-infusion-1';
  m.needsUpdate=true
 }
 u.value=(awakened?1.03:-.71)*(reduced?1:1+.238*Math.sin(time*.0046))
}
export function kingGesture(rec,e,talking,reduced){
 const a=rec.acting,b=a.bones;
 a.scale.copy(rec.root.scale);
 for(const [bone,rest] of a.saved)rest.copy(bone.quaternion);
 a.applied=true;
 if(talking){
  const g=window.__BF3.G,voice=window.BFPerformance?.sample('abyss_king');
  const open=voice?.open||0,cue=window.BFAerth?.partner;
  rec.root.rotation.y=Math.atan2(g.p.x-e.x,g.p.z-e.z);
  const beat=reduced?0:cue?.beat||0;
  if(b.jaw)b.jaw.rotation.x+=.34*open;
  b.head.rotation.x+=.067*open+(cue?.gesture==='fear'?-.199:.104)*beat;
  b.armL.rotation.x-=(cue?.gesture==='command'?1.013:.474)*beat;
  b.forearmL.rotation.x-=.294*beat;
  b.armR.rotation.x+=.293;
  return
 }
 // Keep the landing, crouch and arm extension locked to the replicated
 // clock even when the game drops a frame or a remote client joins late.
 const t=5-e.akClock,returning=t>2.5;
 const crouch=Math.max(0,1-Math.abs(t-(returning?4.508:.34))/.338);
 const u=Math.max(0,Math.min(1,returning?(t-2.83)/1.633:(t-.46)/1.57));
 const flight=Math.sin(Math.PI*u);
 b.body.rotation.x+=.438*crouch+(returning?-.156:.468)*flight;
 b.head.rotation.x-=.23*crouch+.26*flight;
 b.armL.rotation.z-=flight*(returning?1.172:.417);
 b.armR.rotation.z+=flight*(returning?.78:.336);
 b.armL.rotation.x-=flight*(returning?.268:1.123);
 b.armR.rotation.x+=flight*.582;
 b.cloak.rotation.x+=flight*.795;
 rec.root.scale.y*=1-.128*crouch
}
