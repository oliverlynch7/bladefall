// Coordinates are lot centres. The same frontage drives masonry, the entrance
// trigger, the tour camera, merchant approach positions and street collision.
window.BFHouses=(()=>{
 const homeX=9800;
 const plans=[
  ['quartermaster','Mariner’s Exchange',-603,-98,166,174,1,'#176779','Shop for gear'],
  ['anvil','Ironwake Forge',-674,348,207,212,1,'#b5492d','Forge equipment'],
  ['keeper','The Silk Finch',-1470,325,262,181,0,'#91456e','Change appearance'],
  ['drillmaster','Lionguard Academy',626,-318,195,169,-1,'#284780','Train classes'],
  ['beastkeeper','Willow Sanctuary',630,159,209,177,-1,'#37785e','Meet companions'],
  ['emlyn','Copper Kettle',-1107,161,260,288,0,'#9a4820','News and allies'],
  ['library','Archive of Tides',-1470,16,279,215,2,'#4e528a','Read the Journal']
 ];
 function install(g,city,solid){
  city.houses=plans.map(([id,name,x,z,w,d,turn,color,role])=>{
   const yaw=turn*Math.PI/2,u=Math.round(Math.sin(yaw)),v=Math.round(Math.cos(yaw));
   const dx=x+u*(d/2+13),dz=z+v*(d/2+13);
   const n=g.hubNpcs.find(n=>n.id===id);
   const locked=id==='anvil'&&!city.smith||id==='keeper'&&!city.watch;
   const lot={id,name,x,z,w,d,yaw,u,v,dx,dz,color,role,locked};
   if(n)Object.assign(n,{x:dx,z:dz,facing:yaw,faceX:dx+u*150,faceZ:dz+v*150,shopDoor:true});
   solid(x,z,u?d:w,u?w:d,422,'premises-'+id);
   return lot;
  });
 }
 function place(g,x,z,a){
  const p=g.p;
  Object.assign(p,{x,y:0,z,vx:0,vy:0,vz:0,yaw:a,onGround:true,dashT:0});
  g.cam={x,y:0,z};g.camYaw=a;g.camPitch=.18;
  g.interact=null;g.cityGuide=null;g.cityDistrict=null;
 }
 function enter(g,lot,meta){
  if(g.hubArt.room||lot.locked)return;
  const x=homeX,n=g.hubNpcs.find(n=>n.id===lot.id);
  const obstacles=[];
  for(const [u,v,w,d,h]of [[0,-339,761,20,480],[0,339,761,20,480],[-375,0,20,682,480],[375,0,20,682,480],
    [0,-114,188,52,40],[-305,-22,108,490,105],[305,-22,108,490,105]]){
   obstacles.push({x:x+u,z:v,w,d,h,invisible:true,cameraSolid:false,hubFixture:'shop-floor'});
  }
  const add=(x0,z,w,d,h=100)=>obstacles.push({x:x+x0,z,w,d,h,invisible:true,cameraSolid:false,hubFixture:'shop-floor'});
  for(const sign of [-1,1]){
   if(lot.id==='emlyn')add(150*sign,46,78,78,51);
   if(lot.id==='library')add(172*sign,-184,47,222,190);
   if(lot.id==='anvil')add(146*sign,-256,120,108,sign>0?246:74);
   if(['drillmaster','keeper','beastkeeper'].includes(lot.id))add(161*sign,-227,81,69);
  }
  if(['library','emlyn'].includes(lot.id))add(0,-257,197,58,65);
  const a=g.hubArt.room={id:lot.id,name:lot.name,color:lot.color,x,allies:meta.allyBook?.joined||[]};
  const door={x:lot.dx+lot.u*55,z:lot.dz+lot.v*55,yaw:lot.yaw};
  g._visit={door,lot,n,walls:g.walls,segments:g.segments,departure:g.departure,bounds:g.bounds,goalPos:g.goalPos};
  g.departure=null;g.goalPos={x,z:303};
  g.walls=obstacles;g.segments=[{x,z:0,w:750,d:675}];g.bounds={minX:x-380,maxX:x+380,minZ:-343,maxZ:343};
  if(n)Object.assign(n,{x,z:-164,shopDoor:false,hidden:false,faceX:x,faceZ:100,_yaw:0,task:'shop'});
  place(g,x,165,Math.PI);
  document.getElementById('stagetag').textContent=a.name.toUpperCase()+' · BELLBRIDGE';
 }
 function leave(g){
  const v=g._visit;if(!v)return;
  const {door,lot,n,walls,segments,bounds,departure,goalPos}=v;
  if(n)Object.assign(n,{x:lot.dx,z:lot.dz,shopDoor:true,hidden:true,faceX:lot.dx+lot.u*150,faceZ:lot.dz+lot.v*150,_yaw:lot.yaw,task:null});
  Object.assign(g,{walls,segments,bounds,departure,goalPos,_visit:null});delete g.hubArt.room;
  place(g,door.x,door.z,door.yaw);
 }
 function prompt(g,api){
  const v=g._visit,{x,id}=g.hubArt.room;
  const options=[[0,309,'Return to Bellbridge',api.exit,'EXIT'],
   [0,-90,v.n?'Talk to '+v.n.name:id==='library'?'Read the Journal':'Talk to Emlyn',v.n?()=>api.talk(v.n):id==='library'?api.book:api.news,v.n?'TALK':id==='library'?'READ':'INN']];
  const side={
   emlyn:['Gather allies',api.party],library:['Study the Bestiary',api.creatures],
   keeper:['Inspect your outfit',api.mirror],beastkeeper:['Check companion records',api.pets],
   quartermaster:['Open bag',api.bag],drillmaster:['Review training',api.book],anvil:['Inspect gear',api.bag]
  }[id];
  options.push([236,61,...side,'USE']);
  let d=112,it=null;
  for(const [dx,z,label,act,button]of options){
   const r=Math.hypot(g.p.x-x-dx,g.p.z-z);
   if(r<d){d=r;it={x:x+dx,z,y:80,label,act,button}}
  }
  return it;
 }
 function news(id,m){
  const won=m.zoneDone||{};
  if(m.fieldBook?.siegeWon)return {anvil:'I kept the dents in our bell. We earned them.',beastkeeper:'All the animals made it back from the shelters.',quartermaster:'You held the square. We’re still trading because of you.',keeper:'The children asked for a banner with your colors.',drillmaster:'We teach your defense of Bellbridge here now.'}[id];
  if(won.castle)return 'When the bells rang for you, the whole harbor answered.';
  return {quartermaster:won.abyss?'Salt air on the crates again. Tidewatch steel just came in.':won.ember?'Your freight train brought the first Emberforged weapons.':won.hollow?'You opened the canyon. Look for the new blades in my stock.':'',
   anvil:won.ember?'Smell that? First heat from the foundry since the occupation.':'I thought I’d never see my anvil again. Thank you.',
   beastkeeper:m.returnVisits?.tracks==='done'?'The little one you found follows me everywhere now.':won.keep?'The pens are full of animals brought down from the Keep.':'',
   keeper:won.keep?'That bolt of silk came home with me from the Keep.':'',
   drillmaster:won.frost?'The recruits keep asking how you survived the pass.':''}[id]||'';
 }
 return {install,enter,leave,prompt,plans,news};
})();
