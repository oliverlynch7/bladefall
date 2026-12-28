// Shared paving, river and distant valley for the three districts of Bellbridge.
import * as T from './three.module.js';
const tau=2*Math.PI;
const brass='#cd8438',gold='#ffd774',ink='#714125',blue='#245975',sea='#128fa1';
function stroke(c,line,width,col){
 c.beginPath();c.moveTo(...line[0]);for(const p of line.slice(1))c.lineTo(...p);
 c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
function shape(c,pts,color){
 c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);
 c.closePath();c.fillStyle=color;c.fill();
}
function ring(c,r,w,col){
 c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function rose(c,x,z,r,fill){
 c.save();c.translate(x,z);c.scale(r/100,r/100);
 for(const [a,w,col] of [[94,11,ink],[94,9,brass],[94,6,gold],[94,4,fill],[83,1.8,gold],[53,2,brass]])ring(c,a,w,col);
 for(let i=0;i<32;i++){
  c.rotate(tau/32);
  if(i%4){shape(c,[[0,89],[-2,86],[0,83],[2,86]],ink);continue}
  const length=i%8?67:109;
  shape(c,[[-18,20],[0,length],[18,20],[0,0]],ink);
  shape(c,[[0,4],[0,length-6],[-15,20]],'#ffe799');
  shape(c,[[0,4],[15,20],[0,length-6]],brass);
 }
 ring(c,13,7,ink);ring(c,13,4,gold);ring(c,5,10,fill);
 c.restore();
}
function wheat(c,x,z){
 c.save();c.translate(x,z);c.rotate(Math.PI/4);
 c.fillStyle='#c2813b54';c.fillRect(-47,-47,94,94);
 for(const s of [103,94]){c.lineWidth=2;c.strokeStyle=s===94?gold:ink;c.strokeRect(-s/2,-s/2,s,s)}
 c.rotate(-Math.PI/4);
 stroke(c,[[0,43],[0,-23]],5,ink);
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const a=-9+15*i;
   shape(c,[[s*3,a],[16*s,a-5],[22*s,a-18],[9*s,a-14]],'#98551f');
   stroke(c,[[4*s,a],[16*s,a-5],[22*s,a-18]],2,gold);
  }
  stroke(c,[[0,44],[13*s,29],[33*s,18],[37*s,6]],4,ink);
 }
 shape(c,[[0,-45],[7,-33],[0,-19],[-7,-33]],'#98551f');c.restore();
}
// Put all the street markings into a single surface so camera movement can never
// produce depth conflicts with the stone below them. Keep the image shared.
function court(root,owned,limestone,w,watch){
 const x0=watch?-760:-920,z0=watch?-1900:-650,width=-2*x0,depth=watch?890:1540;
 const res=window.__BF_META?.().quality==='low' ? .65 : 1.25;
 const canvas=document.createElement('canvas');canvas.width=width*res;canvas.height=depth*res;
 const c=canvas.getContext('2d');
 c.scale(canvas.width/width,canvas.height/depth);c.translate(-x0,-z0);
 c.fillStyle=watch?'#88959c':'#e1c48f';c.fillRect(x0,z0,width,depth);
 if(limestone.image){
  c.save();
  c.filter=watch?'grayscale(1) brightness(.76)':'saturate(.69) brightness(.95)';
  // Filter one small swatch instead of the entire courtyard.
  const tile=document.createElement('canvas');tile.width=508;tile.height=466;
  const b=tile.getContext('2d');b.filter=c.filter;b.drawImage(limestone.image,0,0,508,466);
  c.filter='none';c.scale(.5,.5);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(x0*2,z0*2,width*2,depth*2);
  c.restore();
 }
 c.globalCompositeOperation='multiply';
 if(watch){
  c.fillStyle='#93afce';c.fillRect(x0,z0,width,depth);
 }else{
  // Cool granite footways wrap around a warm central market.
  c.fillStyle='#b2b4a4';c.fillRect(x0,z0,width,depth);
  for(const [x,z,rx,rz,col] of [[10,9,690,446,'#f6debb'],[326,563,561,272,'#e0c996'],[-456,-311,496,263,'#d2b795']]){
   c.beginPath();c.ellipse(x,z,rx,rz,.12,0,2*Math.PI);c.fillStyle=col;c.fill()
  }
 }
 c.globalCompositeOperation='source-over';
 if(watch){
  for(const x of [-118,118]){
   stroke(c,[[x,-1010],[x,-1370]],21,brass);
   stroke(c,[[x,-1010],[x,-1370]],16,blue);
   stroke(c,[[x,-1010],[x,-1370]],3,'#8aeee1');
  }
  rose(c,0,-1370,270,blue);
  for(const s of [-1,1])rose(c,s*475,-1565,78,blue);
 }else{
  c.lineCap=c.lineJoin='round';
  function walk(x,z,pts,width,copper){
   c.beginPath();c.moveTo(x,z);for(const a of pts)c.bezierCurveTo(...a);
   for(const [size,col] of [[width+12,'#766042'],[width+8,'#f8e3ab'],[width+3,copper],[width,'#ffe9c91f'],[width-10,'#c6ab72'],[width-16,'#efd7ae']]){
    c.globalCompositeOperation='source-over';c.lineWidth=size;c.strokeStyle=col;c.globalAlpha=size>=width?.78:.44;c.stroke()
   }
   c.globalAlpha=1
  }
  walk(-960,-304,[[-631,-312,-498,-315,-344,-185],[-204,-63,-211,38,-92,57]],174,'#2c6177');
  walk(-942,474,[[-535,569,-518,247,-412,171],[-317,104,-200,115,-116,55]],130,'#b17542');
  walk(0,-720,[[0,-399,-40,-347,0,-119]],168,'#50707a');
  walk(938,-83,[[695,-84,556,-167,389,-122],[260,-90,247,34,136,42]],153,'#226683');
  walk(982,739,[[594,754,228,649,68,401],[27,345,0,275,0,145]],166,'#974933');
  walk(-5,930,[[-25,588,98,563,274,411],[466,241,363,106,529,-79]],115,'#a57140');
  walk(-734,-265,[[-481,-544,-201,-501,4,-480],[267,-460,442,-431,623,-136]],77,'#7f592d');
  for(const [x,z,w,d]of [[0,30,338,266],[-365,-203,96,86],[376,-99,102,94]]){
   for(const [weight,col]of [[22,ink],[18,brass],[13,cream],[8,blue],[3,gold]]){
    c.beginPath();c.ellipse(x,z,w,d,.09,0,Math.PI*2);c.lineWidth=weight;c.strokeStyle=col;c.stroke()
   }
  }
  c.save();c.translate(0,30);
  for(const [r,width,col] of [[151,23,ink],[151,19,brass],[151,14,gold],[151,11,blue],[141,2,cream],[120,2,brass]])ring(c,r,width,col);
  ring(c,60,36,sea);ring(c,77,4,gold);
  c.restore();rose(c,0,30,134,sea);wheat(c,0,284);
 }
 // Soft contact under masonry, posts and stalls even with real-time shadows off.
 function shade(x,z,rx,rz){
  c.save();c.translate(x,z);c.scale(rx,rz);
  const g=c.createRadialGradient(0,0,.22,0,0,1);
  g.addColorStop(0,'#38202ba1');g.addColorStop(.64,'#41203951');g.addColorStop(1,'#51221800');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 for(const q of [...w.hubArt.city.fixtures,...w.hubArt.city.plots])shade(q.x,q.z,q.w||130,q.d||115);
 for(const q of w.gates)shade(q.x,q.z-27,144,86);
 if(!watch){
  for(const n of w.hubNpcs)shade(n.x,n.z,104,105);
  for(const q of w.hubArt.city.gardens)shade(q.x,q.z,q.w,q.d);
  shade(0,30,65,56);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const geo=new T.PlaneGeometry(width,depth),mat=new T.MeshLambertMaterial({map,color:'#ede9e5'});
 const floor=new T.Mesh(geo,mat);floor.rotation.x=-Math.PI/2;
 floor.position.set(0,watch?72.6:1,z0+depth*.5);floor.receiveShadow=true;
 root.add(floor);owned.push(map,geo,mat);
}
const cream='#ffe6b1';

function backdrop(root,owned,map,night,sea){
 map.wrapS=T.MirroredRepeatWrapping;
 const sky=new T.Mesh(new T.SphereGeometry(1,40,24),new T.ShaderMaterial({
  uniforms:{pan:{value:map},night,sea},side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;
    void main(){dir=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;}`,
  fragmentShader:`varying vec3 dir;uniform sampler2D pan;uniform float night;uniform vec4 sea;
   void main(){
    vec3 n=normalize(dir);
    float u=atan(n.x,-n.z)/3.141593+.48;
    float v=.31+asin(n.y)*1.07;
    vec3 c=texture2D(pan,vec2(u,v)).rgb;
    c=mix(c,vec3(.46,.72,.87),.38*(1.-smoothstep(.3,.65,v)));
    c=mix(c,vec3(.016,.23,.73),smoothstep(.84,1.02,v));
    if(sea.w<=-1.&&sea.x==0.){
     float smoke=sin(21.*n.y+7.*n.x+3.*cos(11.*n.z))*.034;
     vec3 fire=mix(vec3(.95,.34,.13),vec3(.052,.024,.079),smoothstep(.01,.54,n.y+smoke));
     c=mix(c,fire,-sea.w-1.);
    }else if(sea.w!=0.){
     bool east=sea.w>0.;
     float a=smoothstep(-.06,.58,n.y);
     vec3 haze=east?vec3(1.,.75,.43):vec3(.39,.57,.71);
     vec3 high=east?vec3(.06,.44,.7):vec3(.058,.102,.196);
     vec3 air=mix(haze,high,a);
     float veil=sin(53.*n.y+7.*n.x+5.*sin(n.z*7.)+2.*cos(n.y*31.));
     air+=vec3(.2)*smoothstep(-.38,.99,veil)*smoothstep(.03,.23,n.y);
     if(east)air+=vec3(1.,.75,.32)*smoothstep(.948,1.,dot(n,normalize(vec3(.73,.31,-.51))));
     c=mix(c,air,abs(sea.w));
    }
    vec2 cell=vec2(u*225.,v*135.);
    float seed=fract(sin(dot(floor(cell),vec2(82.78,14.9)))*4537.32);
    float stars=step(.958,seed)*smoothstep(.48,.68,v)*(1.-smoothstep(.01,.155,length(fract(cell)-.5)));
    float moon=length(n-normalize(vec3(-.46,.29,-1.)));
    c+=night*vec3(9.,6.,3.)*(stars+1.-smoothstep(.064,.068,moon)+.18*exp(-8.*moon));
    c=mix(c,c*vec3(.052,.105,.245),night);
   gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }));
 sky.frustumCulled=false;sky.renderOrder=-100;root.add(sky);owned.push(sky.geometry,sky.material);
}
function river(root,owned,night,sea){
 const time={value:0};
 const mat=new T.ShaderMaterial({uniforms:{time,night,sea},vertexShader:`
 varying vec3 p;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`
 varying vec3 p;uniform float time,night;uniform vec4 sea;
 float quay(vec2 at,vec2 halfSize){vec2 d=abs(p.xz-at)-halfSize;return length(max(d,0.));}
 void main(){
  vec2 q=p.xz*.03;
  float bank=min(quay(vec2(0.,120.),vec2(920.,770.)),min(quay(vec2(0.,-1455.),vec2(760.,445.)),quay(vec2(1845.,-80.),vec2(565.,690.))));
  float a=sin(q.x*.78+time*.63+sin(q.y*.91))+sin(q.y*2.9-time*.78+sin(q.x*1.7+time*.51));
  float b=sin(q.y*8.2+a+time)+cos(q.x*1.26+a);
  vec3 c=mix(vec3(.009,.18,.23),vec3(.016,.57,.55),.47+.17*a+.049*b);
  c*=.57+.43*smoothstep(5.,116.,bank);
  c+=vec3(.27,.42,.48)*smoothstep(1.72,1.99,b)*smoothstep(.28,1.56,a);
  c=mix(c,vec3(.78,.97,.94),.85*(1.-smoothstep(0.,8.,abs(bank-7.-a*4.))));
  float farSea=smoothstep(880.,2200.,length(cameraPosition-p));
  c=mix(c,vec3(.11,.67,.82),farSea);
  if(sea.w<=-1.&&sea.x==0.){
   c=mix(c,vec3(.143,.04,.066)*(.97+a*.3+b*.19),-sea.w-1.);
  }else if(abs(sea.w)>.0001){
   vec2 delta=p.xz-sea.xy;
   float side=abs(dot(delta,vec2(cos(sea.z),-sin(sea.z))));
   float wake=dot(delta,vec2(-sin(sea.z),-cos(sea.z)));
   float edge=(sea.w>0.?104.:79.)+max(0.,wake)*.35;
   float wave=(1.-smoothstep(7.,51.,abs(side-edge+9.*a)))*smoothstep(-235.,-53.,wake)*(1.-smoothstep(95.,710.,wake));
   bool east=sea.w>0.;
   vec3 deep=east?vec3(.008,.29,.48):vec3(.024,.111,.205);
   vec3 horizon=east?vec3(.84,.72,.55):vec3(.39,.57,.71);
   vec3 ocean=mix(deep*(1.+a*.19+b*.08),horizon,farSea);
   ocean+=vec3(.38,.51,.55)*smoothstep(1.87,1.99,b)*smoothstep(.19,1.55,a)*(1.-farSea);
   c=mix(c,ocean,abs(sea.w));
   c=mix(c,vec3(.88,1.,1.),wave*min(1.,abs(sea.w)*6.)*(.72+.14*b));
  }
  c=mix(c,c*vec3(.052,.105,.245),night);
   gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`});
 const water=new T.Mesh(new T.PlaneGeometry(27000,27000),mat);
 water.rotation.x=-Math.PI/2;water.position.y=-86;root.add(water);owned.push(mat,water.geometry);
 return time;
}
export function buildRiverTown(root,owned,w,texture){
 const tile=texture('./assets/bellbridge/limestone.webp');
 court(root,owned,tile,w,false);court(root,owned,tile,w,true);
 const night={value:0},sea={value:new T.Vector4(0,0,0,0)};
 backdrop(root,owned,texture('./assets/bellbridge/valley.webp'),night,sea);
 quay(root,owned,false);
 const bridge=w.hubArt.city.port?quay(root,owned,true):null;
 const tide=river(root,owned,night,sea);tide.sea=sea;tide.night=night;tide.bridge=bridge;return tide;
}

// A planked quay in long staggered courses. The compass and road marks are cut
// into the board texture so the deck keeps a single collision and drawing plane.
export function quay(root,owned,bridge){
 const w=bridge?360:1130,d=bridge?218:1380;
 const canvas=document.createElement('canvas'),scale=window.__BF_META?.().quality==='low'?1:1.5;
 canvas.width=w*scale;canvas.height=d*scale;
 const c=canvas.getContext('2d');c.scale(scale,scale);
 c.fillStyle='#472823';c.fillRect(0,0,w,d);
 let seed=54;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 c.save();
 if(bridge){c.translate(w,0);c.rotate(Math.PI/2)}
 for(let row=0;row<(bridge?20:69);row++){
  const y=row*(bridge?18:20),h=bridge?18:20;
  for(let x=bridge?0:-190*rnd();x<(bridge?d:w);){
   const l=bridge?218:185+67*rnd();
   c.fillStyle=['#c18350','#a8623d','#bd7844','#d39459','#b57442'][Math.floor(rnd()*5)];
   c.fillRect(x+.65,y+.55,l-1.3,h-1.1);
   stroke(c,[[x+1,y+1.5],[x+l-1,y+1.5]],1.3,'#ffd7839c');
   for(let i=0;i<7;i++){
    const yy=y+rnd()*(h-7)+3,dx=x+10+rnd()*l*.5;
    stroke(c,[[dx,yy],[dx+l*.17,yy-1],[dx+l*(.22+rnd()*.18),yy+.4]],1.45,i%2?'#ffd79835':'#4e210d2c');
   }
   for(const a of [x+6,x+l-6])for(const b of [y+5,y+h-5]){
    c.beginPath();c.arc(a,b,1.35,0,tau);c.fillStyle='#513321';c.fill();
   }
   x+=l;
  }
 }
 c.restore();
 if(bridge){
  for(const y of [18,d-18]){stroke(c,[[0,y],[w,y]],10,ink);stroke(c,[[0,y],[w,y]],5,brass)}
  rose(c,180,109,73,ink);
 }else{
  for(const y of [560,784])stroke(c,[[0,y],[w,y]],5,'#eed475');
  rose(c,434,672,128,blue);
  for(const x of [230,830])rose(c,x,238,59,blue);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const geo=new T.PlaneGeometry(w,d),mat=new T.MeshLambertMaterial({map});
 const deck=new T.Mesh(geo,mat);deck.rotation.x=-Math.PI/2;deck.receiveShadow=true;
 if(bridge)deck.position.set(1100,1.5,-88);else deck.position.set(1845,1,-80);
 if(bridge){
   // Rotate about the bank, using the same deck and floor that remain after arrival.
   geo.translate(w/2,0,0);deck.position.x-=w/2;
   mat.side=T.DoubleSide;
  }
  root.add(deck);owned.push(geo,mat,map);return deck;
}
