// Run with page.evaluate(renderPortraits, keys) on a blank page under /3d/.
// Produces WebP portraits from the same detail mesh and idle animation as the game.
export async function renderPortraits(keys) {
 const T=await import('./three.module.js'),{loadCreature}=await import('./creature-cast.js?v=2485');
 await import('./hydra.js');
 const {createHydra}=await import('./hydra-art.js?v=2484');
 const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 gl.setSize(360,360);
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,50);
 scene.add(new T.HemisphereLight(0xfff2d4,0xd5c7ef,1.57));
 for(const [color,power,x,y,z] of [[0xffdfb5,2.6,-3,5,4],[0x9ae2ff,3.26,3,4,-4],[0xb8dfff,.73,2,1,3]]){
  const key=new T.DirectionalLight(color,power);key.position.set(x,y,z);scene.add(key)
 }
 // Warm and cold edge lighting on a soft background shared by both journal sizes.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=300;
 const ctx=canvas.getContext('2d'),bg=ctx.createRadialGradient(149,116,11,149,116,218);
 bg.addColorStop(0,'#535663');bg.addColorStop(.62,'#243141');bg.addColorStop(1,'#101824');
 const portraits={};
 for(const id of keys){
  const stage=new T.Group();scene.add(stage);
  let hero,hydra;
  const sea=id==='hydra';
  if(sea){
   hydra=createHydra(stage);stage.scale.setScalar(.00216);
   hydra.update({hydraArena:{elapsed:.43,head:1,state:'idle',x:4,y:120,z:110,broken:[],retreat:0,seq:1},enemies:[0,1,2].map(hydraIndex=>({hp:10,hydraIndex}))})
  }else{
   hero=await loadCreature(id);stage.add(hero.scene);
   const mesh=hero.scene.children[0];mesh.geometry=hero.decode(0);
   const mixer=new T.AnimationMixer(hero.scene);mixer.clipAction(hero.animations.find(a=>a.name==='Idle')).play();
   mixer.update(.53);stage.updateMatrixWorld(true);mesh.skeleton.update()
  }
  const yaw=sea?.08:id==='pet_sunwing'?.573:hero.sculpt.shape==='animal'?(id==='choir'||id==='prison_maw'?.46:.846):.344;
  const tilt=sea?.16:['galewisp','sparkling','magmaskit','frostshell'].includes(id)?.481:.141;
  stage.rotation.set(tilt,-yaw,0);stage.updateMatrixWorld(true);
  if(!sea)hero.scene.children[0].skeleton.update();
  const box=new T.Box3().setFromObject(stage,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  const torso=!sea&&['knight','bull'].includes(hero.sculpt.shape);
  const span=sea?3.25:torso?size.y*(id==='tyrant'?.969:.823):Math.max(size.x,size.y)*1.107;
  if(torso){center.y=box.max.y-.422*span;center.x=0}
  if(sea)center.set(0,.376,.248);
  cam.left=cam.bottom=-span/2;cam.right=cam.top=span/2;
  cam.position.copy(center);cam.position.z+=9;cam.lookAt(center);cam.updateProjectionMatrix();gl.render(scene,cam);
  if(id.startsWith('pet_'))ctx.clearRect(0,0,300,300);
  else{ctx.fillStyle=bg;ctx.fillRect(0,0,300,300)}
  ctx.drawImage(gl.domElement,0,0,300,300);
  portraits[id]=canvas.toDataURL('image/webp',.925).split(',')[1];
  if(sea)hydra.dispose();
  else{
   hero.scene.children[0].skeleton.dispose();hero.scene.children[0].material.dispose();
   for(const g of hero.levels)g?.dispose()
  }
  scene.remove(stage)
 }
 gl.dispose();return portraits
}
