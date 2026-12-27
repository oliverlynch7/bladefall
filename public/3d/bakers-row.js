// Homefields. Every choice is an ordinary once-only story transaction. Only
// local animation clocks are disposable, including across checkpoint restores.
(function(root){
 const keys=['home.awning','home.tailrace','home.cart'];
 const canvas={x:-789,z:737,end:305,w:118,y:82};
 const height=z=>Math.min(82,Math.max(0,(z-canvas.end)*canvas.y/(canvas.z-canvas.end)));
 const saved=g=>!!g.storyState?.flags?.['event.home.awning'];
 const safeCart=g=>!!(g.storyState?.flags?.['event.home.cart']&&g.storyState.flags['briar.depart']);
 function show(g,o){
  if(!keys.includes(o.key))return true;
  const s=g.storyState;
  if(!g.bakery||s.flags['event.'+o.key])return false;
  switch(o.key){
   case 'home.awning':return !g.rescue||g.rescue.freed;
   case 'home.tailrace':return s.items.dressings>0&&!s.flags['mara.healing'];
   case 'home.cart':return !!s.flags['briar.bridge']&&!s.flags['briar.depart'];
  }
 }
 function install(g){
  const f=g.storyState.flags;
  g.bakery={family:saved(g)?30:null,barge:f['event.home.tailrace']?12:null,
   beds:f['mara.healing']?10:null,wagon:safeCart(g)?12:null,watch:false};
  const add=(i,x,z,y,range,label)=>g.storyObjects.push({key:keys[i],kind:'village',x,z,y,range,label});
  add(0,-789,750,82,111,'Lower the awning · Help May’s family');
  add(1,412,-71,0,95,'Open the mill tailrace · Float the linen');
  add(2,-367,-4127,160,104,'Free the cart · Send cover to the gates');
  g.obstacles.push({kind:'col',x:-790,z:520,w:241,d:23,h:37,structure:true,invisible:true,bakeWall:true});
  // The field already has ground beneath the lane and the mill channel.
  sync(g);
 }
 function sync(g){
  const a=g.bakery;if(!a)return;
  const f=g.storyState.flags;
  if(saved(g)&&!a.open){
   a.open=true;a.family??=0;
   for(let i=0;i<24;i++){
    const z=canvas.z-9-i*18,h=height(z);
    g.obstacles.push({kind:'plat',x:canvas.x,z,w:canvas.w,d:19,h,y0:h-6,slab:6,invisible:true,bakeRamp:true});
   }
   g._obsDirty=true;
  }
  if(f['event.home.tailrace'])a.barge??=0;
  if(f['mara.healing'])a.beds??=0;
  if(safeCart(g))a.wagon??=0;
 }
 function early(g,request){
  const o=g.storyObjects.find(q=>q.key===keys[0]),p=g.p;
  if(!o||!show(g,o)||Math.hypot(p.x-o.x,p.z-o.z)>o.range||Math.abs(p.y-o.y)>65||!root.BFCampaignInteraction.reachable(g,p,o))return null;
  return {x:o.x,y:o.y+58,z:o.z,label:o.label,act:()=>request('world',{key:o.key})};
 }
 function tick(g,dt,host,party,spawn,say){
  const a=g.bakery;if(!a)return;
  for(const n of ['family','barge','beds','wagon'])if(a[n]!=null)a[n]=Math.min(32,a[n]+dt);
  const f=g.storyState.flags,p=g.p;
  function line(key,x,y,z,str){
   if(a[key]||Math.hypot(x-p.x,z-p.z)>265)return;
   a[key]=true;say(x,y,z,str,'#ffe6b1',true);
  }
  if(a.family!=null&&a.family<2)line('thanks',-788,158,699,'May · Follow me over the wall!');
  if(a.family>9)line('welcome',-405,77,217,'May · We all made it!');
  if(a.beds!=null&&a.beds<5)line('treated',-308,95,214,'I can stand again.');
  if(a.barge!=null&&a.barge<3)line('sent',391,89,-52,'Linen away to Mara');
  if(f['event.home.cart']&&!f['briar.depart'])line('ready',-340,272,-4114,'Cart ready · Open the wagon gate');
  // West door is quicker, but a picket can see carried linen here. Keep it
  // clear of the dispensary, the sleepers and the first fight on the road.
  if(host&&!a.watch&&a.barge==null&&g.storyState.items.dressings>0&&!f['mara.healing']&&
   party.some(q=>q.x<313&&q.x>10&&q.z<-107&&q.z>-303&&q.y<95)){
   a.watch=true;
   const e=spawn('grunt',62,-257,false);
   if(e)Object.assign(e,{active:true,dropT:.24,home:{x:151,z:-209,hw:175,hd:114},linenGuard:true});
   say(82,78,-247,'Legion lookout!','#ffc599',true);
  }
 }
 function arena(g){
  const props=g.bruteArena?.props;
  if(!props||safeCart(g)===props.some(q=>q.id==='last-cart'))return;
  if(safeCart(g)){
   const q={id:'last-cart',kind:'cart',x:-203,z:506,w:158,d:90};
   props.push(q);
   g.obstacles.push({kind:'col',autoCol:true,orchardProp:q.id,x:q.x,z:q.z,w:q.w,d:q.d,h:(g.boss?.bruteBreaks&(1<<(props.length-1)))?25:86});
  }else{
   g.bruteArena.props=props.filter(q=>q.id!=='last-cart');
   g.obstacles=g.obstacles.filter(o=>o.orchardProp!=='last-cart');
  }
  if(g.boss)g.boss._brutePathKey=null;
  g._obsDirty=true;
 }
 root.BFBakery={canvas,height,install,show,early,sync,tick,safeCart,arena};
 if(typeof module!=='undefined')module.exports=root.BFBakery;
})(globalThis);
