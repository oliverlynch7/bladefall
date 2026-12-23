import {companionPortrait} from './companion3d.js?v=2259';
import * as T from './three.module.js';
import * as SkeletonUtils from './jsm/utils/SkeletonUtils.js';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const tau=Math.PI*2;
export function enterInterior({actor,clips,scale,id,meta,save,close,hint,keyAction,chime}){
 const R=window.BFRefuge,home=id===-1,book=R.state(meta),done=R.ids.map(k=>!!meta.zoneDone?.[k]);
 const [title,clue,entry,style,gold]=home?['The Waystation lodge','Your trophies stand along the far wall. The table holds the pages you’ve recovered.','','lodge','#ffc977']:R.rooms[id];
 const stone=style==='cave',ice=id===3,fire=id===4,library=id===6;
 const tint=home?['#ffaa59','#67e6de','#c797ff'][book.color]:gold;
 const quiet=meta.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new T.WebGLRenderer({antialias:meta.quality!=='low',alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(1.55,devicePixelRatio));renderer.shadowMap.enabled=meta.quality!=='low';renderer.shadowMap.type=T.PCFSoftShadowMap;
 const d=document.createElement('dialog');d.id='hearthRoom';d.setAttribute('aria-label',title);
 d.innerHTML='<header><div><small></small><h2></h2></div><button type="button" id="roomBack">Return &nbsp; ×</button></header><section></section><footer><div><strong></strong><p aria-live="polite"></p></div><button id="roomAct" type="button"></button></footer>';
 const find=q=>d.querySelector(q),stage=find('section'),canvas=renderer.domElement;
 d.style.setProperty('--fire',tint);stage.append(canvas);canvas.tabIndex=0;
 find('h2').textContent=title;find('small').textContent=home?(meta.heroName||'Warden')+'   /   '+done.filter(Boolean).length+(done.filter(Boolean).length===1?' trophy':' trophies')+'   /   '+book.pages.length+(book.pages.length===1?' page':' pages'):'Field archive   /   '+(id+1)+' of 8';
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-500,500,375,-375,1,3000);
 scene.background=new T.Color(ice?'#132940':home?'#161b28':fire?'#291318':'#091926');
 const pieces=new T.Group(),mats=new Map(),glows=[],targets=[],blocks=[],dust=[];
 scene.add(pieces);
 const geo={box:new T.BoxGeometry(1,1,1),orb:new T.IcosahedronGeometry(.54,1),shard:new T.OctahedronGeometry(.69),pole:new T.CylinderGeometry(.5,.52,1,10),cap:new T.ConeGeometry(.57,1,10),ring:new T.TorusGeometry(.43,.054,6,24)};
 function part(k,c,x,y,z,w,h,l,r=0,glow=false,parent=pieces){
  const key=c+'|'+glow;
  if(!mats.has(key))mats.set(key,glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.77,metalness:c===brass?.43:.06,flatShading:true}));
  const mesh=new T.Mesh(geo[k],mats.get(key));mesh.position.set(x,y,z);mesh.rotation.y=r;mesh.scale.set(w,h,l);
  mesh.receiveShadow=true;mesh.castShadow=!glow&&h>=10;parent.add(mesh);return mesh;
 }
 const brass='#d19c55',metal='#394156',pine=home?'#864f35':'#513747',dark='#322536',cream='#ffe0a2';
 const block=(...a)=>part('box',...a);
 const floor=home?['#975e3d','#a06a46','#865438','#916047']:ice?['#6b9bb3','#739eb2','#779eaf','#6090ac']:fire?['#6c4944','#805246','#765048','#694239']:library?['#c5b190','#cab897','#bca687','#ac997f']:['#515666','#596272','#4b5161','#596071'];
 const light=new T.DirectionalLight('#fff1cc',2.14);light.position.set(-280,490,230);light.castShadow=true;
 Object.assign(light.shadow.camera,{left:-470,right:470,top:420,bottom:-420,near:1,far:1250});light.shadow.camera.updateProjectionMatrix();
 light.shadow.bias=-.001;light.shadow.mapSize.set(1024,1024);
 scene.add(light,new T.HemisphereLight(ice?'#d4faff':'#ffeace','#7783a6',1.57));
 const points=[];
 function lamp(x,y,z,c,strong=true){
  part('pole',metal,x,y-15,z,14,24,14);part('pole',brass,x,y-4,z,22,6,22);
  glows.push(part('shard',c,x,y+9,z,12,23,12,0,true));
  if(strong&&points.length<4){const l=new T.PointLight(c,25000,198,2);l.position.set(x,y+25,z+10);scene.add(l);points.push(l)}
 }
 function solid(x,z,w,h){blocks.push({x,z,w:w/2+12,h:h/2+12})}
 function target(x,z,label,run,range=67){targets.push({x,z,label,run,range})}
 for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
  const a=i*54,b=j*56;
  block(floor[(Math.abs(i*11+j*7+i*j))%4],a,-6,b,53.2,10,55.3);
  if(home&&j%2===0)block('#553438',a,-.97,b,1,.4,54);
 }
 block('#241f30',0,-23,0,707,26,506);
 const wall=ice?'#588296':home?'#5e3e37':library?'#aba083':fire?'#562d32':'#393b50';
 for(let i=0;i<5;i++)for(let j=0;j<13;j++){
  block((i+j)%3?wall:floor[0],(j-6)*54,(i+.5)*26,-254,53,25,23);
 }
 for(const s of [-1,1]){
  block(wall,s*349,28,0,18,60,507);block(brass,s*349,59,0,19,3,507);
  for(const z of [-218,-65,99,232]){
   block(dark,s*338,55,z,29,114,28);block(brass,s*338,109,z,37,8,37);part('cap',wall,s*338,126,z,47,31,47);
  }
  lamp(s*292,64,185,tint);lamp(s*265,81,-205,tint);
  block(wall,s*216,13,250,267,26,21);block(brass,s*216,28,250,267,5,23);
  block(dark,s*80,30,246,12,63,14);part('shard',tint,s*80,70,246,13,20,13,0,true)
 }
 function shelves(x,z){
  block(pine,x,54,z,95,106,20);
  for(let i=0;i<4;i++){
   block(brass,x,i*25+9,z+4,100,4,24);
   for(let k=0;k<10;k++){const h=12+((i*7+k*5)%10);block(['#924137','#51768c','#ab8050','#475344'][(k*k+i+k)%4],x+9*k-41,i*25+11+h/2,z+13,7,h,12)}
  }
 }
 function barrel(x,z,j){
  part('pole',pine,x,20,z,34,41,34,j);for(const h of [6,32])part('pole',metal,x,h,z,36,5,36,j);
  part('pole','#a27447',x,41,z,29,2,29);
 }
 function table(x,z){
  for(const a of [-1,1])for(const b of [-1,1])block(pine,x+a*36,12,z+b*15,8,26,8);
  block('#6d4230',x,28,z,99,8,52);block(brass,x,32,z,101,2,54);
  for(const s of [-1,1])block(cream,x+s*12,35,z,23,3,31).rotation.z=s*.11;
  for(let k=0;k<4;k++)block('#996746',x-11,38,z-8+k*5,13,.6,1.2);
  solid(x,z,95,46)
 }
 function rug(x,z,w,h,c){
  block(c,x,.4,z,w,1,h);
  for(const s of [-1,1]){block(brass,x+s*(w/2-6),1,z,3,.4,h-10);block(brass,x,1,z+s*(h/2-6),w-11,.4,3)}
 }
 function pennant(x,c,y=102){
  block(c,x,y,-235,44,75,4);block(brass,x,y+38,-234,60,5,6);
  block(c,x,y-37,-235,31,31,4).rotation.z=Math.PI/4;
  part('shard',cream,x,y+4,-230,14,28,5);
 }
 let message=clue,topic=home?'Make yourself at home':'Find the keeper’s page',active,frame,prev=performance.now(),t=0,ended=false;
 let pat=0,resetTechnique,technique,flight,ax=0,az=0,gate,seal,goal,pet,portrait,styleIndex=book.color,pageIndex=0;
 const puzzle={open:!home&&book.pages.includes(id)};
 const exhibit=[],count=done.filter(Boolean);
 if(home){
  rug(0,38,237,352,'#873a40');
  for(let j=0;j<4;j++)block(brass,0,1.5,-91+j*84,26,1,26,Math.PI*.25);
  for(const s of [-1,1]){
   shelves(278*s,-226);pennant(s*116,s>0?'#73465c':'#255d69');
   if(count>=2){barrel(s*305,-110,s);barrel(s*289,-73,s)}
   if(count>=4){rug(s*249,110,106,104,'#285358');block(pine,s*249,11,127,77,22,31);block('#688a88',s*249,24,127,76,6,32);solid(s*249,127,76,30)}
  }
  // The fireplace and the opening promise share the same four knocks.
  block(metal,0,71,-222,128,143,35);block('#211726',0,34,-201,81,65,8);
  for(const s of [-1,1])block('#79574b',s*49,34,-189,20,76,34);
  block(brass,0,74,-189,137,12,44);
  for(let j=-3;j<=3;j++)glows.push(part('shard',j%2?cream:tint,j*9,23,-186,21,38+11*Math.cos(j),18,0,true));
  solid(0,-202,120,55);target(0,-157,'Change the hearth light',()=>{
   styleIndex=(styleIndex+1)%3;book.color=styleIndex;save();
   const color=['#ffaa59','#67e6de','#c797ff'][styleIndex];for(const a of glows)a.material.color.set(color);for(const l of points)l.color.set(color);
   d.style.setProperty('--fire',color);say('Two knocks, then two','The signal you made with Thomas. You kept your promise to come home.');
  });
  for(let i=0;i<8;i++){
   const s=i<4?-1:1,x=s*(i%4<2?185:273),z=i%2?44:-112;
   const [,boss,item,c]=window.BFDeeds.trophies[i];
   block('#3a3040',x,15,z,48,30,45);block(brass,x,33,z,55,6,52);block('#312a3a',x,37,z,50,4,48);solid(x,z,45,41);
   if(done[i]){
    const group=new T.Group();group.position.set(x,64,z);pieces.add(group);exhibit.push(group);
    if(i===0||i===6){
     part('orb',c,0,0,0,34,34,18,0,false,group);part('shard',brass,0,1,9,11,18,6,0,false,group)
    }else if(i===1||i===5){
     for(let j=0;j<(i===1?1:3);j++){const ring=part('ring',c,0,(j-1)*13,0,i===1?26:16,i===1?43:23,15,j%2*1.2,false,group);ring.rotation.z=.42}
    }else if(i===7){
     part('pole',c,0,-7,0,27,9,27,0,false,group);for(let k=0;k<6;k++)part('cap',brass,12*Math.cos(k*tau/6),4,12*Math.sin(k*tau/6),9,22,9,0,false,group);
    }else for(let k=-1;k<=1;k++)part('shard',c,k*7,0,0,10,36-Math.abs(k)*8,12,0,false,group).rotation.z=-k*.32;
   }else block('#66535d',x,40,z,15,2,15,Math.PI/4);
   target(x,z,done[i]?item:'Empty plinth',()=>say(done[i]?boss:'Trophy '+(i+1),done[i]?item+' · You brought this back from the encounter.':'Complete the encounter with '+boss+' to fill this place.'),72);
  }
  table(-144,155);target(-144,155,'Read your archive',()=>{
   const next=book.pages[pageIndex++%book.pages.length];
   if(next===undefined)say('Your archive','Collect a hidden cache, then explore the passage beside its blue pennant. Each room holds one page.');
   else say(R.rooms[next][0],R.rooms[next][2]);
  },89);
  if(meta.petActive){
   pet=new T.Group();pieces.add(pet);
   const spec=window.__BF3.PETS?.[meta.petActive],c=spec?.color||'#ce8c50';
   part('orb',c,0,12,0,22,18,28,0,false,pet);part('orb',c,0,23,10,22,22,20,0,false,pet);
   for(const s of [-1,1]){part('cap',c,s*7,34,10,9,13,10,0,false,pet);part('orb','#202032',s*5,24,19,3,4,3,0,false,pet)}
   // Use the equipped companion's own rig. The carving stands in while its asset streams.
   companionPortrait(meta.petActive).then(root=>{
    if(!root)return;
    if(ended){root.userData.portraitDispose?.();return}
    const bounds=new T.Box3().setFromObject(root,true),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
    const k=53/Math.max(.01,size.x,size.y,size.z);
    root.scale.multiplyScalar(k);root.position.multiplyScalar(k);
    root.position.sub(new T.Vector3(center.x,bounds.min.y,center.z).multiplyScalar(k));
    pet.clear();pet.add(root);portrait=root;
   }).catch(()=>{});
   const id=meta.petActive,name=meta.petNames?.[id]||spec?.name||'Companion';
   pet.position.set(143,0,164);
   target(143,164,BFRoad.friends[id]?.[3]||'Visit '+name,()=>{
    pat=t+1.4;chime();say(name,name+' '+BFRoad.greet(meta,id,save));
   });
  }
 }else{
  if(stone){
   for(let j=0;j<37;j++){
    const x=j<19?(j-9)*35:(j%2?319:-319),z=j<19?-225:((j-19)%9-4)*47,h=74+Math.cos(j*7)*27;
    part('orb',j%2?wall:floor[1],x,h*.35,z,88,h,69,j);
    part('shard',gold,x-11,h*.68,z+11,21,38+(j%4)*17,22,j).rotation.z=.31*Math.sin(j);
   }
  }else{
   for(const s of [-1,1]){
    pennant(s*93,gold);
    if(library||id===2||id===7)shelves(s*216,-221);
    else for(let k=0;k<5;k++)barrel(s*(153+k*34),-192+Math.sin(k*5)*24,k);
    if(fire)for(let j=0;j<3;j++)block('#ff6928',s*(55+j*95),0,80,9,1,270,0,true);
    for(let j=0;j<3;j++){const x=s*302,z=-115+j*107;block(pine,x,51,z,23,102,22);block(brass,x,99,z,39,11,36)}
   }
  }
  const [left,right,bypass,clue2]=R.locks[id];
  const X=id%2?-280:280;
  // The threshold is local to each region. Keep two clear approach lanes along the sides.
  const diamond=(x,y,z,w,c)=>{block(c,x,y,z,w,.9,w,Math.PI*.25)};
  function basket(x,z){
   part('pole','#875431',x,13,z,45,27,45);
   for(const h of [5,22])part('pole','#bf8f50',x,h,z,47,4,47);
   for(let k=0;k<11;k++)part('orb',k%3?'#c63424':'#e7a138',x+Math.sin(k*2)*Math.min(k*3,17),36-k*.75,z+Math.cos(k*2)*Math.min(k*3,17),12,12,12);
  }
  if(id===0){
   rug(0,75,107,256,'#733d31');
   for(const s of [-1,1]){
    basket(s*116,-142);basket(s*255,-123);
    block(pine,s*185,33,-42,166,36,30);
    for(let j=0;j<5;j++)barrel(s*(119+33*j),-41,j);
   }
   for(let k=0;k<7;k++)part('orb',k%2?'#c63424':'#efae33',110+21*k,5,179+15*Math.sin(k*1.7),10,10,10);
  }else if(id===1){
   for(const x of [-196,-161])block(metal,x,.8,80,7,3,282);
   for(let j=0;j<10;j++)block('#976445',-179,.3,-35+j*29,72,1.4,10);
   for(const s of [-1,1]){
    for(let i=0;i<4;i++)block('#654433',s*(85+i*66),66,-39,16,142,18);
    block('#906542',s*193,135,-39,245,19,23);
   }
   for(const s of [-1,1]){
    const x=184*s;
    for(const k of [-1,1])part('orb',metal,x+k*23,12,-142,24,24,36);
    block('#755442',x,32,-140,80,32,50);
    for(let j=-2;j<=2;j++)part('shard',j%2?gold:'#3d5961',x+j*13,52,-138,23,29+Math.cos(j)*10,24,j);
   }
  }else if(id===2){
   rug(0,96,168,269,'#232c52');
   for(const s of [-1,1]){
    const x=s*196;
    block(pine,x,63,-37,206,14,20);
    for(let j=-2;j<=2;j++){
     const u=x+j*34;
     block('#b6ccde',u,65,-25,7,85,6);part('shard',cream,u,110,-25,11,23,6);
     block(brass,u,33,-25,24,5,6);
    }
   }
   for(let i=0;i<10;i++)block('#302b32',-116-15*i,1,143+Math.sin(i*2)*8,7,1.5,14,-1.25);
  }else if(ice){
   for(const s of [-1,1]){
    for(let k=0;k<12;k++){
     const x=s*(84+21*k),h=47+Math.cos(k*2)*33;
     part('shard',k%2?'#dcfaff':'#87d6fb',x,68,-33,23,h+68,29,k).rotation.z=.27*Math.cos(k);
    }
    for(let j=0;j<5;j++)diamond(s*(64+43*j),.3,96+Math.cos(j)*51,42,'#a8dbeb');
    for(const h of [16,41])part('pole',metal,s*185,h,-135,55,8,55);
    part('pole',gold,s*185,29,-135,43,20,43,0,true);
   }
  }else if(fire){
   for(const s of [-1,1]){
    const x=s*172;
    block(metal,x,76,-210,150,151,72);
    block('#301f25',x,47,-165,96,84,26);
    block('#ff6722',x,36,-150,81,56,7,0,true);
    for(let j=-2;j<=2;j++)block('#673332',x+j*17,36,-142,6,65,7);
    for(const h of [87,137])block('#ad6546',x,h,-208,159,12,92);
    for(let j=1;j<=5;j++)block('#9b6343',s*152,3,j*28,85,6,20);
   }
   block('#835f49',207,4,168,89,6,6,.1);block(metal,249,5,164,24,9,24,.1);
  }else if(id===5){
   for(const s of [-1,1]){
    const x=s*168;block('#18606c',x,.5,96,227,1,254);
    for(let j=0;j<15;j++)block('#5abfbc',x+78*Math.sin(j*4),1.2,12+j*14,21+12*Math.cos(j),1,2);
    for(let k=0;k<9;k++)block('#82553c',x,3,15+k*19,92,6,16,k*.015);
    for(let k=0;k<11;k++){
     const chain=part('ring',k%2?'#855d42':'#ba895e',s*(91+k*20),115-Math.sin(k*.29)*51,-25,30,39,30,k%2?1.15:0);
     chain.rotation.z=1.4;
    }
   }
  }else if(library){
   for(const s of [-1,1]){
    for(const u of [144,247])shelves(s*u,-55);
    for(let j=0;j<7;j++)diamond(s*(35+j*29),.6,83+Math.sin(j)*45,24,['#327895','#ae4b47','#b39449'][j%3]);
   }
   for(let k=0;k<8;k++)block('#e9c56e',0,1,96,185,.8,4,k*Math.PI/8);
   diamond(0,2,96,61,'#2c6c8a');diamond(0,3,96,37,cream);diamond(0,4,96,24,'#793b50');
  }else{
   rug(0,86,182,276,'#451f58');rug(176,169,261,69,'#562661');
   for(let k=0;k<5;k++)diamond(0,2,36+k*37,19,k%2?gold:'#bb8557');
   for(const s of [-1,1]){
    for(const x of [130,251]){
     part('pole','#322739',s*x,71,-39,38,139,37);
     for(const h of [30,122,142])part('pole',brass,s*x,h,-39,45,8,45);
     part('shard',gold,s*x,164,-39,23,36,25,0,true);
    }
    block('#692b6b',s*186,71,-28,67,104,5);
    part('shard',brass,s*186,74,-22,15,49,5);
   }
  }
  rug(0,-135,136,114,id===6?'#634c89':'#243d54');
  for(const s of [-1,1]){
   const x=s*200;block(wall,x,36,-45,286,72,37);solid(x,-45,286,37);
   for(let j=0;j<6;j++){const X=s*(69+49*j);block(floor[j%4],X,75,-45,47,9,40)}
   block(metal,s*60,62,-45,16,125,44);block(brass,s*60,118,-45,25,11,52);
   lamp(s*60,145,-45,gold,false);
  }
  gate=new T.Group();pieces.add(gate);
  for(let i=-3;i<=3;i++)part('pole',brass,i*15,48,-45,5,96,5,0,false,gate);
  for(const h of [13,78])part('box',metal,0,h,-45,110,9,12,0,false,gate);
  seal=part('shard',gold,0,52,-38,15,24,7,0,true,gate);
  const toggle=(kind,obj)=>{
   const ok=R.choose(puzzle,kind);
   obj.material=seal.material;chime();
   say(ok?'The lock falls away':'One latch is free',ok?'Walk through the open arch and read the page on the desk.':(kind==='lever'?right:left)+' across the room.');
  };
  const leverX=[-209,209,-143,189,-156,168,-207,152][id],wheelX=-leverX;
  if(!puzzle.open)message+=' '+clue2;
  for(const x of [leverX,wheelX]){
   const z=x===leverX?45:76;block(metal,x,19,z,44,38,43);block(brass,x,39,z,49,6,48);solid(x,z,41,39);
   if(x===leverX){
    block(pine,x,57,z,7,36,7).rotation.z=-.38;
    const knob=part('orb',gold,x+7,74,z,17,17,17);
    if(ice||fire)lamp(x,79,z,'#ff933b',false);
    if(library)part('shard','#59beff',x,87,z,24,35,21,0,true);
    if(id===7||id===2){block(id===7?'#722458':'#334887',x-15,75,z,43,36,4);block(brass,x,87,z,6,58,6)}
    target(x,z,left,()=>toggle('lever',knob),79)
   }else{
    const wheel=part('ring',brass,x,63,z,45,45,44);
    for(let k=0;k<3;k++)block(gold,x,63,z,37,3,3).rotation.z=k*Math.PI/3;
    if(id===2){part('cap',brass,x,85,z,36,42,35);part('orb',metal,x,66,z,8,8,8)}
    if(library)part('shard',gold,x,83,z,24,35,21,0,true);
    if(id===7)for(let k=0;k<6;k++)part('cap',brass,x+16*Math.cos(k*tau/6),77,z+16*Math.sin(k*tau/6),8,25,8);
    target(x,z,right,()=>toggle('wheel',wheel),79)
   }
  }
  block('#211c2b',X,1,167,57,2,58);
  for(let k=-2;k<=2;k++)block('#97744b',X,3,167+k*10,49,3,6);
  if(library){shelves(X,179);solid(X,179,82,15)}
  if(id===5)for(let j=0;j<5;j++)part('orb',gold,X+j*5,7+j*5,167+Math.cos(j)*6,4+j,4+j,4+j,0,true);
  target(X,167,bypass,()=>{
   R.choose(puzzle,'vent');hero.position.set(96,0,-127);goal=null;chime();say('Under the wall','A loose chain on this side lifts the portcullis. You can walk back through the arch.');
  },60);
  table(0,-172);target(0,-171,'Recover the page',()=>{
   if(!puzzle.open)return;
   if(R.archive(meta,id)){save();chime()}
   say(title,entry+'   •   Filed in your lodge.');
  },87);
  const route=window.BFRoad?.paths[meta.classId];
  target(0,-39,'Examine the lock',()=>say('The keeper’s lock',left+' and '+right.toLowerCase()+'. '+clue2+(route?' Or use '+route[0]+' at the glowing rune.':'')),52);
  if(route){
   targets.push({x:0,z:99,range:28,practice:true,label:'Practice another technique',run(){
    if(!puzzle.open||hero.position.z<0)return;
    puzzle.open=false;puzzle.lever=puzzle.wheel=puzzle.tunnel=false;
    say('The lock resets','Your page stays filed. Choose a different route through the wall.');
    resetTechnique?.();
   }});
   let [title,tip,kind,c,order]=route;
   const disciplines=BFRoad.families[meta.classId];
   const stations=new T.Group();pieces.add(stations);
   const colors={};
   for(const key of disciplines){
    const spec=BFRoad.techniques[key],tint=spec[3],x=key==='warrior'?-91:key==='ranger'?91:32,z=key==='mage'?134:22;
    const tile=part('ring',tint,x,3,z,50,50,50,0,true,stations);
    tile.rotation.x=-Math.PI/2;colors[key]=tile.material;
    const glyph=(k,c,i,h,j,w,b,d)=>part(k,c,x+i,h,z+j,w,b,d,0,c===tint,stations);
    if(key==='warrior'){
     for(const s of [-1,1])glyph('box',metal,s*10,18,0,18,36,25).rotation.z=-s*.09;
     for(let j=0;j<3;j++)glyph('box',tint,0,6+j*11,14,3,14,3).rotation.z=(j%2?1:-1)*.42;
    }else if(key==='ranger'){
     glyph('pole',pine,0,21,0,5,42,5);
     for(const w of [14,30])glyph('ring',tint,0,43,0,w,w,w);
     part('ring',brass,0,101,-45,31,31,31,0,false,stations);
    }else{
     for(let i=0;i<3;i++)glyph('shard',tint,(i-1)*13,i===1?28:16,0,9,i===1?28:14,9);
    }
    targets.push({x,z,passage:true,range:key==='mage'?53:42,label:spec[0],run(){
     if(flight||puzzle.open)return;
     [title,tip,kind,c]=spec;
     mote.material=colors[key];trail.forEach(o=>o.material=colors[key]);
     flight={time:0,from:hero.position.clone()};goal=null;chime();
     hero.rotation.y=Math.atan2(-hero.position.x,-45-hero.position.z);
     say(title,tip);
    }});
   }
   let step=0;
   const node=new T.Group();pieces.add(node);
   const ring=part('ring',c,0,3,0,66,66,64,0,true,node);ring.rotation.x=-Math.PI/2;
   const gem=part('shard',c,0,25,0,11,20,11,0,true,node);
   const mote=part('orb',c,0,0,0,12,12,12,0,true);mote.visible=false;
   if(kind==='spirit')for(const s of [-1,1])part('orb',dark,s*3,26,6,4,5,4,0,false,node);
   if(kind==='rope'||kind==='shot')part('ring',c,0,100,-45,29,29,29,0,true);
   if(kind==='crush')for(const s of [-1,1])part('box',metal,s*36,62,-23,18,85,10,0,false,gate).rotation.z=.14*s;
   const trail=Array.from({length:10},()=>part(kind==='bridge'?'box':'shard',c,0,0,0,5,7,5,0,true));
   trail.forEach(p=>p.visible=false);
   const marker={passage:true,range:49,run(){
    if(flight||puzzle.open)return;
    chime();
    if(++step<order.length){point();say(title,tip+' Follow the next glint.');return}
    flight={time:0,from:hero.position.clone()};goal=null;hero.rotation.y=Math.PI;
    say(title,tip);
   }};
   targets.push(marker);
   function point(){
    const k=order[step];marker.x=k==='C'?0:k==='L'?-88:88;marker.z=k==='C'?65:123;
    marker.label=title+(order.length>1?' · '+(step+1)+' / '+order.length:'');
    node.position.set(marker.x,0,marker.z);
   }
   resetTechnique=()=>{
    [title,tip,kind,c,order]=route;step=0;point();
    mote.material=gem.material;trail.forEach(o=>{o.material=gem.material;o.scale.set(5,7,5)});
   };
   point();message+=' '+title+' · '+tip+' Or '+disciplines.map(k=>BFRoad.techniques[k][0].toLowerCase()).join(' / ')+'.';
   technique=dt=>{
    stations.visible=node.visible=!flight&&!puzzle.open;
    gem.position.y=26+(quiet?0:5*Math.sin(t*3));
    if(!flight)return;
    const f=flight,start=f.from,u=Math.min(1,(f.time+=dt)/(quiet?.14:1.1));
    const travel=['vault','burrow','phase','rope','bridge','spirit'].includes(kind);
    const move=travel?Math.max(0,(u-.18)/.82):0;
    const dest=kind==='rope'?96:start.x<0?-91:91;
    const arc=kind==='vault'?meta.classId==='skylancer'?176:131:kind==='rope'?134:kind==='bridge'?107:kind==='burrow'?-29:0;
    const path=(v,obj)=>obj.position.set(start.x+(dest-start.x)*v,Math.sin(Math.PI*v)*arc,start.z+(-122-start.z)*v);
    if(travel)path(move,hero);
    hero.visible=!(kind==='phase'&&move>.23&&move<.84);
    mote.visible=true;
    function ray(v,obj){
     obj.position.set(start.x*(1-v)+(kind==='beam'?Math.sin(v*21)*6:0),45+v*49+Math.sin(v*Math.PI)*(kind==='shot'?29:0),start.z+(-42-start.z)*v)
    }
    if(travel&&kind!=='rope'){path(u,mote);mote.position.y+=31}else ray(Math.min(1,u*2),mote);
    trail.forEach((obj,i)=>{
     const v=(i+1)/11;obj.visible=u>v*.65;
     if(kind==='bridge'){path(v,obj);obj.scale.set(43,6,29);obj.position.y-=4}
     else if(kind==='crush'){obj.position.set(start.x+(i-5)*u*22,15+Math.sin(u*3.14)*i*8,start.z-14+i*3);obj.scale.setScalar(14)}
     else if(travel&&kind!=='rope'){path(v,obj);obj.position.y+=18}
     else ray(v,obj)
    });
    if(u>=1){
     trail.forEach(p=>p.visible=false);mote.visible=false;hero.visible=true;hero.position.y=0;
     puzzle.open=true;flight=null;BFRoad.mark(meta,id);save();chime();
     say(title,kind==='spirit'?'“I kept one last page. It’s on the desk.”':'Passage found. Recover the page on the desk.');
    }
   };
  }
 }
 for(let j=0;j<34;j++)dust.push(part('orb',j%2?cream:tint,Math.sin(j*97)*300,15+j*4,Math.cos(j*13)*187,1.2,1.2,1.2,0,true));
 // The player clone borrows the live model's materials. Only its new skeleton is disposed.
 const avatar=SkeletonUtils.clone(actor),hero=new T.Group();scene.add(hero);hero.add(avatar);
 avatar.position.set(0,0,0);avatar.rotation.set(0,0,0);avatar.scale.setScalar(scale);
 avatar.traverse(a=>{if(a.isSkinnedMesh)a.skeleton.pose();if(a.isMesh){a.castShadow=true;a.frustumCulled=false}});
 const mixer=new T.AnimationMixer(avatar);
 const idle=clips.Idle&&mixer.clipAction(clips.Idle),walk=(clips.Walk||clips.Run)&&mixer.clipAction(clips.Walk||clips.Run);
 let walking=false;idle?.play();hero.position.set(0,0,169);hero.rotation.y=Math.PI;
 const keys=new Set(),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),at=new T.Vector3();
 function say(a,b){topic=a;message=b;find('strong').textContent=a;find('p').textContent=b}
 function blocked(x,z){
  return Math.abs(x)>315||z>218||z< -201||blocks.some(r=>Math.abs(x-r.x)<r.w&&Math.abs(z-r.z)<r.h)||gate&&!puzzle.open&&Math.abs(z+45)<27&&Math.abs(x)<68
 }
 function resize(){
  const w=stage.clientWidth||1,h=stage.clientHeight||1,ratio=w/h;
  renderer.setSize(w,h,false);
  const size=Math.max(278,377/ratio);cam.left=-size*ratio;cam.right=size*ratio;cam.top=size;cam.bottom=-size;cam.position.set(0,724,573);cam.lookAt(0,24,-24);cam.updateProjectionMatrix();
 }
 function refresh(){
  let min=1e6,selected=null;
  for(const q of targets){
   if(flight||puzzle.open&&q.passage||!puzzle.open&&q.practice)continue;
   const l=Math.hypot(q.x-hero.position.x,q.z-hero.position.z);
   if(l<q.range&&l<min&&!(puzzle.open&&q.z===-39)){min=l;selected=q}
  }
  if(active!==selected){
   active=selected;find('#roomAct').textContent=active?hint('interact')+' · '+active.label:'Walk or tap to move';
   find('#roomAct').disabled=!active;
  }
 }
 function move(x,z,dt){
  const l=Math.hypot(x,z),pos=hero.position;
  if(!l)return;
  const step=Math.min(183*dt,goal?l:1000);x*=step/l;z*=step/l;
  if(!blocked(pos.x+x,pos.z))pos.x+=x;
  if(!blocked(pos.x,pos.z+z))pos.z+=z;
  hero.rotation.y=Math.atan2(x,z);
 }
 function tick(ms){
  if(ended)return;
  const dt=clamp((ms-prev)*.001,0,.05);prev=ms;t+=dt;
  let dx=+keys.has('right')-keys.has('left'),dz=+keys.has('down')-keys.has('up');
  if(!dx&&!dz&&Math.hypot(ax,az)>.24){dx=ax;dz=az}
  if(dx||dz)goal=null;
  if(goal){dx=goal.x-hero.position.x;dz=goal.z-hero.position.z;if(Math.hypot(dx,dz)<2){dx=dz=0;goal=null}}
  const moving=!!(dx||dz);if(moving!==walking){walking=moving;const next=walking?walk:idle;
   if(next){(walking?idle:walk)?.fadeOut(.14);next.reset().fadeIn(.14).play()}}
  if(!flight)move(dx,dz,dt);technique?.(dt);mixer.update(dt);
  if(gate)gate.position.y=puzzle.open?Math.max(-110,gate.position.y-(quiet?120:dt*260)):0;
  if(!quiet){
   exhibit.forEach((a,i)=>a.rotation.y=Math.sin(t*.78+i)*.47);
   glows.forEach((a,i)=>a.rotation.y=t+i);
   dust.forEach((a,i)=>{a.position.y=8+((i*19+t*7)%129);a.position.x=Math.sin(i*97)*300+Math.sin(t+i)*6});
   points.forEach((a,i)=>a.intensity=24000+Math.sin(t*4+i)*3200);
   if(pet)pet.position.y=pat>t?Math.abs(Math.sin((pat-t)*7))*9:0;
   if(pet)pet.rotation.y=Math.atan2(hero.position.x-pet.position.x,hero.position.z-pet.position.z);
  }
  refresh();renderer.render(scene,cam);frame=requestAnimationFrame(tick);
 }
 function action(e){return ({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'interact'})[e.code]||keyAction(e.code)}
 function bind(e){
  if(e.code==='Tab')return;
  const a=action(e);e.stopImmediatePropagation();e.preventDefault();
  if(e.type==='keyup'){keys.delete(a);return}
  if(e.repeat)return;
  if(e.code==='Escape'||a==='pause'||e.code==='KeyQ'&&!['up','down','left','right'].includes(a))return exit();
  if(e.target?.tagName==='BUTTON'&&['Enter','Space'].includes(e.code)){e.target.click();return}
  if(a==='interact')active?.run();else keys.add(a)
 }
 function exit(){
  if(ended)return;ended=true;cancelAnimationFrame(frame);watch.disconnect();
  document.removeEventListener('keydown',bind,true);document.removeEventListener('keyup',bind,true);
  window.removeEventListener('blur',release);d.close();d.remove();mixer.stopAllAction();mixer.uncacheRoot(avatar);
  portrait?.userData.portraitDispose?.();
  avatar.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.dispose()});Object.values(geo).forEach(a=>a.dispose());mats.forEach(a=>a.dispose());light.shadow.dispose();renderer.dispose();renderer.forceContextLoss();close()
 }
 d.control=p=>{
  if(!p){ax=az=0;return}
  ax=p.x+Number(!!p.buttons[15])-Number(!!p.buttons[14]);az=p.z+Number(!!p.buttons[13])-Number(!!p.buttons[12]);
  if(p.edge('pause')||p.edge('dodge'))return exit();
  if(p.edge('interact'))active?.run();
 };
 const release=()=>{keys.clear();goal=null;ax=az=0},watch=new ResizeObserver(resize);
 canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);if(ray.ray.intersectPlane(ground,at))goal={x:at.x,z:at.z};canvas.focus()};
 find('#roomBack').onclick=exit;find('#roomAct').onclick=()=>{active?.run();canvas.focus()};d.oncancel=e=>{e.preventDefault();exit()};
 document.body.append(d);d.showModal();resize();watch.observe(stage);canvas.focus();say(topic,message);
 document.addEventListener('keydown',bind,true);document.addEventListener('keyup',bind,true);window.addEventListener('blur',release);
 tick(performance.now());return exit;
}
