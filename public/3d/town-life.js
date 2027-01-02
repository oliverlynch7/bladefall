import * as T from './three.module.js';
import {makeCharacter} from './npc-character.js?v=2438';

// Decorative residents have no interaction hitboxes. Shop keepers and story actors
// stay owned by npc3d, so returning to a service always works at the same spot.
const {sin,cos,hypot,PI}=Math,tau=2*PI,clamp=t=>Math.min(1,Math.max(0,t));
let active;
function route(nodes,t,speed){
 const legs=nodes.map(([x,z,wait=0],i)=>{
  const [a,b]=nodes[(i+1)%nodes.length];
  return {x,z,wait,a,b,d:hypot(a-x,b-z)/speed};
 });
 t%=legs.reduce((n,l)=>n+l.d+l.wait,0);
 for(const {x,z,a,b,d,wait} of legs){
  if(t<=wait+d){const f=clamp((t-wait)/d);return [x+(a-x)*f,z+(b-z)*f,Math.atan2(a-x,b-z),f>0]}
  t-=wait+d;
 }
 return [...nodes[0].slice(0,2),0,false];
}
function create(scene,g,city){
 const root=new T.Group(),actors=new Map(),owned=[];
 root.name='People of Bellbridge';scene.add(root);
 const egg=new T.SphereGeometry(.5,9,7),box=new T.BoxGeometry(),cone=new T.ConeGeometry(.5,1,7);
 const inks=new Map();owned.push(egg,box,cone);
 function part(parent,geo,color,x,y,z,w,h,d,lit=false){
  if(!inks.has(color)){
   const m=lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color});
   inks.set(color,m);owned.push(m);
  }
  const q=new T.Mesh(geo,inks.get(color));q.scale.set(w,h,d);q.position.set(x,y,z);parent.add(q);return q;
 }
 const shadow=new T.MeshBasicMaterial({color:'#341930',opacity:.23,transparent:true,depthWrite:false});
 owned.push(shadow);
 function shade(parent,w,d){const m=new T.Mesh(egg,shadow);m.scale.set(w,.24,d);parent.add(m);return m}
 const focus=new T.Vector3(),cam=()=>g.eye||g.p;
 const level=Math.min(7,Math.max(0,Object.keys(window.__BF3.meta.zoneDone||{}).filter(k=>window.__BF3.meta.zoneDone[k]).length-1));
 const label=document.createElement('canvas');label.width=640;label.height=88;
 const ctx=label.getContext('2d'),tex=new T.CanvasTexture(label);tex.colorSpace=T.SRGBColorSpace;
 const paper=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}),bubble=new T.Sprite(paper);
 bubble.visible=false;root.add(bubble);owned.push(paper,tex);
 let written='',heard=-40,said=false;
 function speak(text,x,y,z){
  if(!city||window.BFHubDialogue?.active||window.__BF3.mode!=='play'||hypot(x-g.p.x,z-g.p.z)>252)return;
  if(written!==text){
   written=text;
   ctx.clearRect(0,0,640,88);ctx.font='600 31px Georgia';ctx.textAlign='center';
   const w=Math.min(630,ctx.measureText(text).width+44);
   ctx.fillStyle='#102030ed';ctx.strokeStyle='#e6b66c';ctx.lineWidth=3;
   ctx.beginPath();ctx.roundRect(320-w/2,8,w,63,18);ctx.fill();ctx.stroke();
   ctx.fillStyle='#fff2cc';ctx.fillText(text,320,50,w-29);tex.needsUpdate=true;
  }
  bubble.position.set(x,y,z);
  const w=Math.min(245,Math.max(126,focus.set(x,y,z).distanceTo(cam())*.54));
  bubble.scale.set(w,w*88/640,1);bubble.visible=true;
 }
 function person(id,x,z,face,moving,pose={},key=id,ground){
  const y=ground??(city?window.BFBellbridge.height(z):0),eye=cam();
  if(Math.min(hypot(x-eye.x,z-eye.z),hypot(x-g.p.x,z-g.p.z))>radius)return;
  let a=actors.get(key);
  if(!a){
   a=makeCharacter(id);actors.set(key,a);root.add(a.root);
   const child=id.startsWith('town');
   a.root.scale.setScalar((child?41:61)*a.profile.height/a.nativeH);
   if(child)a.joints.Head.scale.multiplyScalar(1.13);
   a.shade=shade(root,child?23:33,child?14:20);
   a.root.rotation.y=face;
  }
  a.root.visible=a.shade.visible=true;
  a.shade.position.set(x,y+2.1,z);
  a.root.position.set(x,y+1.6,z);
  const ang=face-a.root.rotation.y;
  a.root.rotation.y+=Math.atan2(sin(ang),cos(ang))*Math.min(1,dt*9);
  a.tick(dt,{moving,reduce,...pose});
  return a;
 }
 let radius=840,dt=.016,reduce=false,prev;
 const low=window.__BF3.meta.quality==='low';
 const pets=[];
 function pet(x,z,fur,cat){
  const group=new T.Group();root.add(group);
  const body=part(group,egg,fur,0,13,0,13,14,24);
  const head=part(group,egg,fur,0,20,10,16,15,15);
  const white='#ffedca',dark='#271d2a';
  part(group,egg,white,0,18,16,10,7,8);
  part(group,egg,dark,0,19,20,3,2,2);
  const feet=[];
  for(const s of [-1,1]){
   part(group,cat?cone:egg,cat?fur:'#693c30',s*6,cat?28:19,9,cat?6:5,cat?9:13,6).rotation.z=-s*.28;
   part(group,egg,dark,s*3.8,21,16.4,2,2.6,2);
   for(const v of [-1,1])feet.push(part(group,egg,fur,4.1*s,7,7*v,4.7,12,5));
  }
  const tail=part(group,egg,fur,0,19,-13,4,18,4);tail.rotation.x=-.43;
  group.scale.setScalar(cat?.76:1.19);shade(group,19,28).position.y=.6;
  pets.push(t=>{
   const u=t*(cat?.37:.52),X=x+72*cos(u),Z=z+35*sin(2*u);
   group.visible=hypot(X-g.p.x,Z-g.p.z)<690;
   group.position.set(X,1.8,Z);group.rotation.y=Math.atan2(-sin(u),Math.cos(2*u));
   body.position.y=13+Math.abs(sin(t*9))*.8;
   head.rotation.z=sin(t*2)*.12;
   tail.rotation.z=.56*sin(t*9);tail.position.x=-sin(t*9)*3.6;
   feet.forEach((m,i)=>{const swing=sin(9*t)*(i===0||i===3?1:-1);m.rotation.x=swing*.51;m.position.y=7+Math.abs(swing)});
  });
 }
 let ball,bench,forge,sparks=[],lanterns=[];
 if(city){
  pet(389,130,'#bb6a32',false);if(!low)pet(-339,-199,'#565265',true);
  ball=part(root,egg,'#b75e32',0,0,0,12,12,12);
  forge=city.smith&&city.houses?.find(q=>q.id==='anvil');
  if(forge){
   // A brief exterior performance uses the real shop door. Keep the
   // interactive keeper inside and remove the stand after the shot.
   bench=new T.Group();root.add(bench);
   bench.position.set(forge.dx+48,0,forge.dz-23);
   const slab=(c,x,y,z,w,h,d,lit=false)=>part(bench,box,c,x,y,z,w,h,d,lit);
   slab('#624036',0,8,0,23,16,22);
   for(const y of [3,13])slab('#372932',0,y,0,24,2,23);
   slab('#434152',0,17,0,20,4,18);slab('#302f3e',0,21,0,12,8,10);
   slab('#55576a',0,26,0,20,5,32);slab('#908894',0,29,0,20,1,32);
   slab('#f28039',0,30,-4,7,2,26,true);slab('#ffda72',0,31,0,5,1,15,true);
   for(let i=0;i<10;i++)sparks.push(part(bench,egg,i%2?'#fff1a5':'#ffb34a',0,0,0,2,3,2,true));
  }
  // Lamplighters' lanterns trace the open routes, with no additional real-time lights.
  const glow=document.createElement('canvas');glow.width=glow.height=96;
  const c=glow.getContext('2d'),rad=c.createRadialGradient(48,48,1,48,48,47);
  rad.addColorStop(0,'#fff3ac');rad.addColorStop(.28,'#ffb43366');rad.addColorStop(1,'#ee783000');
  c.fillStyle=rad;c.fillRect(0,0,96,96);
  const map=new T.CanvasTexture(glow),mat=new T.SpriteMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  owned.push(map,mat);
  for(const {x,z} of g.hubArt.lamps){
   const q=new T.Sprite(mat);q.position.set(x,87,z);q.scale.setScalar(121);root.add(q);lanterns.push(q);
  }
  if(!city.watch||!city.port){
   const x=city.watch?851:-91,z=city.watch?-137:-554;
   for(let i=0;i<3;i++)part(root,box,'#985836',x,6+i*9,z,59-i*6,9,17).rotation.y=i*.13;
   for(const s of [-1,1])part(root,box,'#3c3840',x+15*s,16,z,3,30,23);
  }
  // Banners for rescued districts. Each successive victory adds a new house color.
  for(let i=0;i<=level;i++){
   const x=(i%2?1:-1)*(272+Math.floor(i/2)*96),z=-637;
   part(root,box,'#714737',x,66,z,4,130,4);
   part(root,cone,'#ffc766',x,139,z,9,17,9);
   part(root,box,['#18609a','#aa3921','#337e65','#6292c1','#db631b','#228e95','#db8e20','#643b96'][i],x,107,z,43,53,2);
   part(root,box,'#edc275',x,87,z+1,43,4,3);
   part(root,box,'#edc275',x,111,z+2,15,15,2).rotation.z=.785;
  }
 }
 const baker=[[-372,145,2],[-283,147],[-267,306],[-82,309],[84,331,1.5],[276,316],[314,64,2],[221,68],[96,99],[-252,101]];
 const trader=[[-484,-114,2.4],[-343,-113],[-327,83],[-290,130,2.3],[-463,154],[-488,75]];
 const dock=[ [1560,-120,1],[1810,-107],[1953,140],[1742,252,2],[1518,227],[1435,33]];
 function tick(){
  const now=g.time||0;
  reduce=!!window.__BF3.meta.reduceMotion;
  dt=Math.min(.08,Math.max(.001,prev==null?.016:now-prev));prev=now;
  if(window.__BF3.mode!=='play'&&!g.transit)dt=0;
  const t=reduce?0:now;
  radius=low?540:865;
  for(const a of actors.values())a.shade.visible=a.root.visible=false;
  bubble.visible=false;
  if(!city){
   const a=g.gateWelcome?.elapsed;
   if(!a)return;
   for(const [i,[id]] of g.gateWelcome.people.entries()){
    const row=Math.floor(i/2);
    const v=clamp((a-i*.45)/(7-row*.64));
    if(!v)continue;
    const side=i%2?1:-1;
    person(id,side*(166-102*v),-368-v*(672-row*62),PI-side*.19,v<1&&!reduce,{expression:'h'});
   }
   return;
  }
  const s=g.homecoming,zone=s?.zone,u=s?.elapsed??20,arrival=zone===0&&u<8;
  for(const pet of pets)pet(t);
  if(lanterns.length)lanterns[0].material.opacity=.16+.72*window.BFHomecoming.night;
  if(bench){
   bench.visible=zone===1&&u>0&&u<3.7&&!s.cut&&!reduce&&!g.transit&&window.__BF3.mode==='play';
   if(bench.visible){
    person('anvil',forge.dx+30,forge.dz-50,.54,false,{work:window.BFHomecoming.hammer(t)},'return-smith');
    for(const [i,m] of sparks.entries()){
     const v=(t%1.48-1.26+i*.006)*4.4;
     m.visible=v>0&&v<1;
     if(m.visible)m.position.set(v*35*cos(i*8),32+sin(v*PI)*(12+i*2),v*34*sin(i*8));
    }
   }
  }
  const inTown=window.BFHomecoming.night<.85;
  ball.visible=inTown;
  if(inTown){
   const f=t*.62%2,hit=f%1,X=118+Math.abs(f-1)*139;
   ball.position.set(X,8+25*Math.abs(sin(hit*PI*2))*(1-hit*.77),367+sin(hit*PI)*9);
   for(const [i,id] of ['townkite','townskip'].entries()){
    const kick=clamp(1-Math.abs(i?f-1:Math.min(f,2-f))*5);
    const a=person(id,i?104:271,367, i?PI/2:-PI/2,false,{chat:kick,expression:'j'});
    if(a?.joints.UpperLegL&&!reduce)a.joints.UpperLegL.rotation.x=-kick;
   }
  }
  const [x,z,yaw,walk]=route(baker,t+6,56);
  const near=hypot(x-g.p.x,z-g.p.z)<158;
  if(!said&&near&&now>4&&!arrival){said=true;heard=now}
  const hello=now-heard<3.6;
  person('roadbaker',x,z,hello?Math.atan2(g.p.x-x,g.p.z-z):yaw,walk&&!reduce,{chat:hello?1:0,expression:'h'});
  if(hello)speak(window.__BF3?.meta?.fieldBook?.returned?.includes('roadbaker')?'You got my family out. First loaf’s yours!':window.BFHomecoming.thanks[level],x,78,z);
  const [a,b,r,m]=route(trader,t+3,44);
  const chat=!m&&b===130;
  person('roadtrader',a,b,chat?1.9:r,m&&!reduce,{chat:chat?1:0});
  if(!low){
   person('roadcook',-250,115,-1.1,false,{chat:chat?1:0,expression:'j'});
   if(chat&&!hello)speak(t%40<20?'Fresh loaves today?':'Two for the watch, please.',a,76,b);
   if(t%24>18&&!bubble.visible)speak('Warm from the oven!',-250,76,115);
  }
  const orders=g.hubArt?.guild;
  if(orders){
   const site=window.BFGuild.jobs.find(j=>j.id===orders.built.at(-1)&&window.BFGuild.rise(orders,j.id)<1);
   if(site){
    const x=site.x+42,z=site.z+39;
    person('iron_worker2',x,z,-2.68,false,{work:window.BFHomecoming.hammer(t)},'guild-worker');
    if(!low)person('roadmason',site.x-41,z,2.82,false,{mend:.5},'guild-mason');
   }
   if(orders.patients&&orders.built.includes('garden')&&Math.hypot(g.p.x+711,g.p.z+590)<145&&t%16<4&&!bubble.visible)
    speak('Nell, the Springfall cuttings took!',-698,121,-590);
  }
  if(!city.watch)person('roadmason',-87,-524,PI,false,{work:window.BFHomecoming.hammer(t)});
  else{
   person('roadmason',-111,-1084,2.44,false,{chat:zone===2&&u<4?1:0});
   const [x,z,yaw,m]=route([[-425,-1130],[456,-1130,1.3],[459,-1600,2.6],[132,-1560],[-218,-1540],[-223,-1130]],t+16,64);
   person('canyon_north',x,z,yaw,m&&!reduce);
  }
  if(city.watch&&!city.port)person('iron_worker2',842,-110,PI,false,{mend:.82});
  if(city.port){
   const [x,z,yaw,m]=route(dock,t+3,59);
   person('iron_worker1',x,z,yaw,m&&!reduce,{expression:'h'});
   person('iron_worker0',1882,-482,2.56,false,{chat:.5});
  }
  const convoy=g.transit;
  const walkingIn=convoy?.inbound&&convoy.id===0;
  if(convoy?.party&&(zone===1||zone===2)&&!reduce){
   for(const [id,dx,dz] of s.people){
    const {x,y,z}=window.BFTransit.point(zone,convoy.t+dx/630,true);
    person(id,x,z+dz,PI/2,true,{expression:'h'},'return-'+id,y);
   }
  }
  if(zone===2&&u>0&&u<3.7&&!s.cut&&!reduce&&!convoy&&window.__BF3.mode==='play'&&
     s.people?.some(q=>q[0]==='keep_escape0')){
   const lift=g.gates?.find(q=>q.zi===3&&q.open&&!q.side);
   if(lift){
    const {x,z}=lift,lead=clamp((u-.3)/1.8);
    person('keep_escape0',x-62,z+123,.95,false,{mend:1-lead,send:lead>.92,expression:'h'},'return-keep_escape0');
    person('keep_escape1',x+22,z+114,PI-.7,false,{expression:'h',chat:.6},'return-keep_escape1');
    person('keep_escape2',x-13,z+85-96*lead,PI,lead>0&&lead<1,{expression:'h'},'return-keep_escape2');
   }
  }
  if(s?.people&&!reduce&&(walkingIn||arrival)){
   // Keep the children in front where the player can see them. All six
   // possible walkers fit between the two pillars, even with both rescues.
   const {x,z}=walkingIn?convoy.pos:{x:s.x,z:s.z-clamp(u/8)*965};
   for(const [id,dx,dz] of s.people){
    person(id,x+dx,z+dz,PI,true,{expression:id.startsWith('town')?'j':'h'});
   }
  }
  if(zone===7||level===7)person('lewis',386,-292,-.3,false,{send:sin(t*2)>.5,expression:'j'});
 }
 return {root,g,city,tick,dispose(){root.removeFromParent();for(const a of actors.values())a.dispose();for(const o of owned)o.dispose()}};
}
export function syncTown(scene,g){
 const city=g?.hub&&g.hubArt?.city;
 const gate=!g?.hub&&g?.bruteArena&&g.gateWelcome;
 if(active&&(active.g!==g||active.root.parent!==scene||(!city&&!gate)||active.city!==city)){active.dispose();active=null}
 if((!city&&!gate)||!g.p)return;
 active??=create(scene,g,city);
 active.tick();
}
