// Region GLBs are self-contained. Retrying on a separate request lets a lost
// response settle without queuing behind Three's in-flight URL cache.
export async function loadKit(loader,url,accept,_progress,fallback){
 for(let attempt=0;attempt<2;attempt++){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),attempt?6500:4500);
  try{
   const res=await fetch(url,{signal:controller.signal,cache:attempt?'reload':'default'});
   if(!res.ok)throw Error('Scenery '+res.status);
   const data=await res.arrayBuffer();
   const kit=await loader.parseAsync(data,url.slice(0,url.lastIndexOf('/')+1));
   accept(kit);
   return;
  }catch(error){
   if(attempt)fallback(error);
  }finally{clearTimeout(timer)}
 }
}

// Only immutable source data may stay warm. Instances, actors, lights and
// event handlers belong to the outgoing scene even on a large desktop.
const kits=new Map();
export function constrained(){
 return window.__BF_META?.()?.quality==='low'||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=2;
}
export function ownKit(id,loading,geometry,reset){
 kits.set(id,{loading,geometry,reset});
 return loading;
}
export function retireKits(keep){
 for(const [id,record] of kits){
  if(id===keep||(id==='hub'&&!constrained()&&!window.__BF_HUB_FALLBACK))continue;
  const token=record.release={};
  record.loading.then(()=>{
   if(record.release!==token||kits.get(id)!==record)return;
   for(const entry of record.geometry()?.values()||[])entry.geo?.dispose();
   record.reset();
   kits.delete(id);
  });
 }
 const retained=kits.get(keep);
 if(retained)retained.release=null;
}
export function residentKits(){return [...kits.keys()]}
