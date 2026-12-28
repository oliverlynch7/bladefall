// One turntable, shared between entries. Never reparent a live actor.
import * as T from './three.module.js';
import {loadCreature} from './creature-cast.js?v=2485';
import {clone} from './jsm/utils/SkeletonUtils.js';
let viewer,serial=0,frame;
const models=new Map();
export async function present(slot,id,still){
 const token=++serial;
 cancelAnimationFrame(frame);
 let pack=models.get(id);
 if(!pack){
  pack=await loadCreature(id);
  if(token!==serial||!slot.isConnected)return;
  if(models.size>=5){
   const key=models.keys().next().value,p=models.get(key);models.delete(key);
   for(const g of p.levels)g?.dispose();
   p.scene.traverse(o=>o.material?.dispose());
  }
  models.set(id,pack);
 }
 if(!slot.isConnected)return;
 const renderer=viewer??=new T.WebGLRenderer({alpha:true,antialias:true});
 const scene=new T.Scene(),model=clone(pack.scene);
 model.traverse(o=>{if(o.isSkinnedMesh){o.geometry=pack.decode(1);o.frustumCulled=false}});
 scene.add(model);
 const size=new T.Box3().setFromObject(model,true),center=size.getCenter(new T.Vector3()),ext=size.getSize(new T.Vector3());
 const pivot=new T.Group();scene.add(pivot);pivot.add(model);model.position.sub(center);
 const camera=new T.PerspectiveCamera(34,1,.01,5000);
 const sun=new T.DirectionalLight(0xffebcf,2.3),rim=new T.DirectionalLight(0x8dbfff,2.7);
 sun.position.set(3,5,6);rim.position.set(-3,4,-4);scene.add(sun,rim,new T.HemisphereLight(0xfffafa,0x957d8c,1.85));
 const cv=renderer.domElement;
 slot.replaceChildren(cv);cv.style.cssText='width:100%;height:100%;cursor:grab;touch-action:none';
 let yaw=.42,drag,last=0;
 const draw=now=>{
  if(!slot.isConnected||token!==serial||!slot.contains(cv)||window.__BF3?.mode!=='journal')return;
  if(now-last>=33||!last){
   const w=slot.clientWidth,h=slot.clientHeight;
   if(w&&h){
    if(cv.width!==w||cv.height!==h)renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    const d=Math.max(ext.y,Math.hypot(ext.x,ext.z)/camera.aspect)*2.14;
    camera.position.set(0,d*.16,d);camera.lookAt(0,0,0);
    if(!still&&drag==null&&last)yaw+=Math.min(66,now-last)*.00045;
    pivot.rotation.y=yaw;renderer.render(scene,camera);
   }
   last=now;
  }
  frame=requestAnimationFrame(draw)
 };
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=e.clientX};
 cv.onpointermove=e=>{if(drag!=null){yaw+=(e.clientX-drag)*.014;drag=e.clientX}};
 cv.onlostpointercapture=()=>drag=null;
 draw(performance.now());
}
