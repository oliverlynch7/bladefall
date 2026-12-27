/* Hide renderables, never bones/parents: attached weapons keep their normal pose. */
export function weaponOnly(root,cam){
 const hidden=[];let grip;
 root.traverse(node=>{
  if(node.name==='WeaponPalmGrip')grip=node;
  if(!node.visible||!(node.isMesh||node.isSprite||node.isPoints||node.isLine))return;
  for(let p=node;p&&p!==root;p=p.parent){
   if(p.userData?._weap||(p.isBone&&/^weapon[lr]$/i.test(p.name.replace(/[^a-z]/gi,''))))return;
  }
  hidden.push(node);node.visible=false;
 });
 // The outward staff stance clears the brim in third person, but puts the
 // crystal past the lens in first person. Cant it forward around the palm
 // only during this render. The mirror and the next pose use the real grip.
 const staff=grip?.visible&&grip.getObjectByName('Ink staff');
 const saved=staff?grip.quaternion.clone():null;
 if(saved){grip.rotateX(.70);grip.rotateZ(-.30);grip.updateMatrixWorld(true)}
 // Frame the hands, string and weapon together. Offset only the local draw.
 const kind=grip?.userData?.gripProfile?.kind;
 const ranged=cam&&grip?.visible&&(kind==='bow'||kind==='crossbow');
 const original=ranged?root.position.clone():null;
 if(ranged){
  const m=cam.matrixWorld.elements,proj=cam.projectionMatrix.elements;
  const right=kind==='bow'?.265:.215,down=kind==='bow'?.265:.305;
  const depth=.43+Math.max(0,proj[5]-1.3)*.42;
  const offset=original.clone().set(0,0,0);
  for(let i=0;i<3;i++)offset.setComponent(i,m[i]*right-m[i+4]*down-m[i+8]*depth);
  root.position.addScaledVector(offset,root.scale.x);
  root.updateMatrixWorld(true);
 }
 return ()=>{
  if(original){root.position.copy(original);root.updateMatrixWorld(true);}
  if(saved){grip.quaternion.copy(saved);grip.updateMatrixWorld(true)}
  for(const node of hidden)node.visible=true;
 };
}
