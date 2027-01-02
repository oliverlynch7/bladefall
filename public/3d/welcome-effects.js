// Beacon fires, flower showers, and returning seagulls share the existing
// instanced effects budget. An event can be skipped without losing the upgrade.
export function welcomeEffects(g,{glint,stone,dab,line},still,low){
 if(!g.hubArt?.city||!g.hub)return;
 const c=g.hubArt.city,s=g.homecoming,u=s?.elapsed??10;
 const t=still?0:g.time;
 function fire(x,y,z,color){
  if(Math.hypot(x-g.p.x,z-g.p.z)>720&&u>4)return;
  for(let j=0;j<(low?4:10);j++){
   const v=(t*1.16+j*.313)%1;
   dab(glint,j%2?color:'#fff498',x+Math.cos(j*3)*6+v*5,y+v*32,z+Math.sin(j*2)*5,6-v*5,13-v*10,6-v*4);
  }
 }
 if(c.watch)for(const side of [-1,1]){
  if(c.beacons>=4)fire(side*65,179,-1798,'#ff781c');
  if(c.beacons>=7)fire(463+side*66,179,-1798,'#70d8ff');
 }
 if(!s||still||u>8)return;
 const style=s.zone;
 // The Smith's sparks are timed to the hammer on the shopfront anvil in town-life.
 if(style===1)return;
 if(style===5||style===4){
  const x=style===5?1910:1090,z=style===5?-535:-100;
  for(let i=0;i<7;i++){
   const X=x-220+u*109-i*24,Y=112+i*9+u*19,Z=z+i*35;
   for(const k of [-1,1])line(stone,'#fff9e0',X,Y,Z,X+5,Y+Math.sin(u*8+i)*13,Z+17*k,2.3,5.1);
  }
 }
 const [x,y,z]=[[0,0,317],null,[0,35,-670],[0,107,-1740],[944,0,-96],[1900,0,-500],[463,108,-1740],[0,0,240]][style];
 for(let i=0;i<(low?25:95);i++){
  const r=i*43.34,v=(i*.618+u*.31)%1;
  if(style===3||style===6){
   const a=i%2?1:-1;
   dab(glint,style===6?'#86dcff':'#ffae38',x+Math.cos(r)*v*46+a*66,y+13+v*96,z+Math.sin(r)*34*v,1.27,2.8,1);
  }else{
   dab(stone,['#f8bb55','#b3e1f9','#dd4036','#ffdf9a'][i%4],x+Math.sin(r)*220+28*Math.cos(v*5+r),y+295-291*v,z+Math.cos(r*1.2)*152,2.4,.78,4,r+u*6,r+u*2);
  }
 }
}
