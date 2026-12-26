/* Existing allocations are permanent. Only fill unused slots, once per level.
   The same snapshot budget is shared by all classes, including borrowed trials. */
window.BFCharacterStats=(()=>{
 const keys=['health','attack','defense','speed','mana'];
 const blank=()=>Object.fromEntries(keys.map(k=>[k,0]));
 const budget=p=>Math.min(100,10+Math.max(0,Math.floor(Number(p?.level)||1)-1));
 function normalize(value,level=1){
  const a=blank();let left=budget({level});
  for(const k of keys){
   a[k]=Math.min(20,left,Math.max(0,Math.floor(Number(value?.[k])||0)));
   left-=a[k];
  }
  return a;
 }
 const used=a=>keys.reduce((n,k)=>n+a[k],0);
 // Every start gets four offensive points. Different foundations favor
 // endurance, mobility or casting. Offense stays on pace with equipment.
 const start={warrior:[3,4,2,1,0],ranger:[2,4,1,3,0],mage:[2,4,1,0,3]};
 function grow(value,level=1,cls){
  const a=normalize(value,level),base=start[cls]||[2,4,2,1,1],limit=budget({level});
  for(let n=used(a);n<limit;n++){
   let key;
   if(n<10)key=keys.find((k,i)=>a[k]<base[i]);
   else if(a.attack<20&&(n-10)%4!==2)key='attack';
   else{
    // Spread remaining growth by relative investment. Exhausted attributes
    // never consume a level and changing class never reallocates a point.
    const weight=[4,4,3,2,2];
    let best=Infinity;
    for(let i=0;i<keys.length;i++){
     const v=a[keys[i]],score=(v+1)/(weight[i]+base[i]);
     if(v<20&&score<best){key=keys[i];best=score;}
    }
   }
   a[key]++;
  }
  return a;
 }
 const value=(p,k)=>Math.min(20,Math.max(0,Math.floor(Number(p?.allocation?.[k])||0)));
 return {keys,blank,normalize,budget,used,value,grow};
})();
