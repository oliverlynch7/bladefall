import * as T from './three.module.js';
import {yard} from './frontier-art.js?v=2443';
const {PI,cos,sin,abs,min,max}=Math;
const wood='#884931',oak='#b77746',dark='#372a33',wire='#b79862',bronze='#d99844',reed='#759448',
  jade='#308475',water='#205461',purple='#775583',cloth='#eae0b5',amber='#ffd785',blue='#a4f9e9';
const rnd=i=>{const n=sin(i*24.5278+.45)*7223;return n-Math.floor(n)};
function postBoat(a,x,y,z,won){
 a.ship(x,y,z,94,224);
 a.box(jade,x,y+29,z+16,68,49,85,0,'wood');a.box(dark,x,y+50,z+16,82,9,103,0,'wood');
 for(let k=-1;k<=1;k++)a.box(amber,x+k*18,y+33,z+59,12,18,2,0,'glow');
 a.post(wood,x,y+61,z-19,4,123);a.flag(x,y+123,z-19,cloth,29,46);
 for(const dx of [-22,0,22])a.part('taper','cloth','#d4b57d',x+dx,y+17,z-49,19,29,18);
 if(won)a.lamp(x,y+60,z+26,1.23,blue);
}
export function buildMail(root,q){
 const {kit,batch}=yard(root),a=kit(root),{x,z,won}=q;
 postBoat(a,x+124,-24,z,won);
 a.person(x,0,z,purple,'#5f3a2a',1.23);
 a.post(purple,x,59,z,23,8,'cloth');a.box(bronze,x,57,z+10,9,3,5);
 a.box(wood,x,19,z-43,48,38,42,0,'wood');
 for(let i=0;i<5;i++)a.box(cloth,x,39+i*1.6,z-43,24,1.5,15,i*.22);
 if(won){
  a.post(dark,x-8,53,z+50,5,106);a.lamp(x-8,97,z+50,1.6,blue);
  for(let i=0;i<3;i++){
   const xx=x-53-i*24,zz=z-49+i*22;
   a.person(xx,0,zz,[jade,wood,reed][i],'#834736',1.03-i*.09);
   a.box(cloth,xx,24-i*2,zz+11,14,9,2);
   a.box('#bd443a',xx,25-i*2,zz+12.5,4,4,1);
  }
 }
 batch();
}
export function buildMarsh(r){
 const root=new T.Group(),{kit,node,batch,own}=yard(root),a=kit(root),{part,rope,box,post,lamp}=a,M=window.BFMarsh;
 root.name='Whispering Marsh · The letters that called back';
 const pond=new T.Mesh(own(new T.PlaneGeometry(9800,9300)),own(new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexShader:`varying vec2 field;
   void main(){vec4 p=modelMatrix*vec4(position,1.0);field=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`varying vec2 field;
   uniform float clock;
   void main(){
    vec2 uv=field*vec2(0.016,0.075);
    float wind=sin(uv.y+sin(uv.x*1.6+clock*.51)*1.2+clock*.91);
    float ripples=sin(uv.y*2.6+uv.x*1.8+2.0*wind-clock*.63);
    float sky=.5+.5*cos(field.y*.006+cos(field.x*.009+.7*wind));
    float edge=.5+.5*sin(field.x*.021+sin(field.y*.034)*2.0);
    float shine=smoothstep(.76,.998,ripples)*smoothstep(.5,.95,wind);
    vec3 color=mix(vec3(.014,.061,.064),vec3(.048,.245,.209),.14+sky*.53+edge*.17+wind*.09+ripples*.05);
    color+=vec3(.072,.16,.154)*shine;
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })));
 pond.position.set(0,-24,-400);pond.rotation.x=-PI/2;root.add(pond);
 for(let j=0;j<515;j++){
  const x=rnd(j)*3470-1700,z=rnd(j+531)*4450-2460;
  box(j%3?'#39757a':'#64a69b',x,-23.6,z,9+63*rnd(j+64),.3,1+rnd(j+44)*3,0,'water');
  if(j%5||abs(x)<770&&z>-1930&&z<1180)continue;
  const k=.65+rnd(j-5)*1.74;
  part('taper','wood',dark,x,96*k,z,30*k,245*k,38*k);
  for(let l=0;l<4;l++){
   const b=l*1.57+j,xx=x+cos(b)*71*k,zz=z+sin(b)*77*k,y=(215+24*sin(b))*k;
   rope(wood,[x,140*k,z],[xx,y,zz],16*k);
   part('rock','cloth',l%2?'#32595a':'#406859',xx,y,zz,170*k,115*k,161*k);
   for(let u=0;u<3;u++)part('cap','cloth','#537458',xx+u*14,y-70*k,zz+23,11*k,126*k,10*k,PI);
  }
 }
 function sedge(x,z,k){
  for(let i=0;i<6;i++){
   const b=i*2.38,l=k*(24+15*rnd(14+i));
   rope(i%2?reed:'#afaa54',[x,-25,z],[x+cos(b)*15,-24+l,z+sin(b)*18],3,'cloth');
  }
 }
 for(const q of r.streets){
  const {x,z,w,d,surface}=q;
  if(surface==='tree'){
   for(const dz of [-31,0,31])rope(dz?dark:wood,[x-w/2,-22,z+dz],[x+w/2,-22,z+dz],45);
   for(let i=0;i<6;i++)box(i%2?wood:oak,x-w*.44+i*w/6,-3,z,w/6-.8,6,88,0,'wood');
   continue;
  }
  if(surface==='marsh'||surface==='chapel'){
   const stone=surface==='chapel';
   box(stone?'#837c70':'#718343',x,-18,z,w,36,d,0,stone?'flagstone':'cloth');
   for(let j=0;j<32;j++){
    const b=j*PI/16,scale=1/max(abs(cos(b)),abs(sin(b))),xx=x+cos(b)*scale*w/2,zz=z+sin(b)*scale*d/2;
    part('rock','stone',stone?'#5e6a64':'#52683f',xx,-22,zz,56,42,58,j);
    if(!stone&&j%2===0&&abs(xx+cos(b)*46+312)>51&&abs(xx+cos(b)*46-506)>56)sedge(xx+cos(b)*46,zz+sin(b)*44,1.24);
   }
  }else{
   const n=Math.ceil(d/20);
   for(let i=0;i<n;i++)box(i%2?oak:'#985d39',x,-5,z-d/2+d/n*(i+.5),w,10,d/n-.65,0,'wood');
   for(const h of [-1,1])box(dark,x+h*w*.39,-18,z,12,16,d,0,'wood');
  }
 }
 // A family's knock is repeated in the lights across the eaves and on the creek.
 for(let j=0;j<87;j++){
  const a=j*2.39,x=-315+cos(a)*(282+42*rnd(j)),z=290+sin(a)*(243+28*rnd(j));
  if(abs(x+312)<48||abs(z-294)<60)continue;
  for(let k=0;k<4;k++){
   const xx=x+sin(k+j)*24,zz=z+cos(k*2-j)*17;
   part('post','cloth',k%2?'#80ac72':'#397659',xx,-23,zz,15+k,1,16+k);
   if(k===1&&j%2===0)part('rock','cloth','#f5c7a3',xx,-20,zz,7,6,7);
  }
 }
 // The split trunk is exposed along the sides of the hand-cut walking surface.
 for(const d of [-1,1]){
  rope(wood,[-85,-14,294+d*45],[180,-17,294+d*45],33);
  for(let i=0;i<4;i++){
   const x=-25+i*50;
   rope(dark,[x,-11,294+d*42],[x+21,4,294+d*83],16);
   rope(oak,[x+21,4,294+d*83],[x+48,21,294+d*88],8);
   part('rock','cloth',i%2?'#5b813d':'#87a24a',x+46,19,294+d*93,76,32,44);
  }
 }
 for(const h of M.islands){
  for(let j=0;j<61;j++){
   const x=h.x+rnd(j+100)*459-226,z=h.z+rnd(j+203)*285-135;
   part('rock','cloth',j%2?'#63763c':'#829457',x,.1,z,11+rnd(j+300)*21,1.3+j%3*.25,13,0,j);
   if(j%5===0)part('rock','cloth','#ffcb78',x,3,z,4,6,4);
  }
  for(let j=0;j<13;j++){
   const x=h.x+j*37-222,z=h.z+132+16*rnd(j);
   if(abs(x+312)<75||abs(x-506)<62||h.x>0&&x<h.x-150)continue;
   for(let k=0;k<4;k++)rope(k%2?'#889c3d':'#6c8438',[x,0,z],[x+sin(j*k)*9,11+k*4,z+k*4],2,'cloth');
  }
 }
 const windows=r.houses.map(h=>{
  const {x,doorZ:z,i,pattern}=h;
  const y=116+i*7,tint=[['#39595b',jade,'#48506b'],['#af5b33','#774334','#aa643e'],['#513b5f',purple,'#764362']][i][r.houses.indexOf(h)%3];
  for(const sign of [-1,1]){
   for(const dz of [-28,29])post(dark,x+sign*47,54,z+dz,9,110,'wood');
   rope(wood,[x+sign*46,2,z+26],[x-sign*46,45,z+26],5);
   part('box','wood',dark,x+sign*31,y+11,z,83,10,102,0,0,-sign*.59);
   part('box','masonry',tint,x+sign*31,y+17,z,81,5,99,0,0,-sign*.59);
   for(let j=0;j<3;j++)box(oak,x+sign*37,68+j*11,z+39,21,9,7,0,'wood');
  }
  box([wood,'#845136','#874a3a'][i],x,76,z,101,77,74,0,'wood');
  part('box','wood',oak,x,121,z,39,39,67,0,0,PI*.25);box(oak,x,41,z,116,8,85,0,'wood');
  box(dark,x,79,z+39,53,44,5,0,'wood');box(bronze,x,99,z+43,54,4,5);
  post(dark,x-25,131,z-19,13,58);
  const style=(r.houses.indexOf(h)*2+1)%5;
  for(const d of [-1,1]){
   const edge=x+d*49;
   post(dark,edge,83,z+37,7,85,'wood');
   for(let j=0;j<7;j++)box(j%2?'#c28958':oak,edge,50+j*9,z+36,10,3,12,0,'wood');
   rope('#cca66c',[x,149,z+52],[x+d*67,106,z+52],6);
   rope(dark,[x+d*11,140,z+49],[x+d*40,115,z+49],7);
   for(let j=0;j<7;j++){
    const dx=d*(8+j*9.3),y=151-j*6.28;
    box(j%2?tint:dark,x+dx,y,z,6,4,107,0,'wood');
   }
   for(let j=0;j<4;j++)box(j%2?oak:wood,x+d*51,79,z-32+j*20,4,58,12,0,'wood');
   if(d===1&&style>1)for(let j=0;j<4;j++){
    const y=80+j*7;
    rope(wire,[edge+5,y,z+31],[edge+5,y+4,z-35],1.4);
   }
  }
  box(dark,x,152,z,10,9,114,0,'wood');
  box(oak,x,54,z+44,66,5,12,0,'wood');
  for(let j=0;j<4;j++)box(wood,x-24+j*16,111,z+38,14,8,6,0,'wood');
  if(style===0||style===3){
   lamp(x+44,34,z+46,.68);
   for(let j=0;j<5;j++)part('rock','cloth',j%2?'#9ab451':'#5a7845',x-30-j*4,56+j*4,z+48,13,22,10);
  }else{
   const dx=style===4?-42:42;
   rope(wire,[x+dx,119,z+44],[x+dx,86,z+45],2);
   part('urn','cloth',style===4?jade:'#a34d2b',x+dx,84,z+44,10,14,10);
  }
  // Drying racks and tied nets give each landing a working face.
  if(i===1)a.wheel(x-38,45,z+45,16);
  if(i===2)for(let j=0;j<7;j++){
   rope(cloth,[x-53,93-j*6,z+42],[x-24,84-j*4,z+44],.9);
   rope(cloth,[x-53+j*4,93,z+43],[x-47+j*4,54,z+44],.9);
  }
  if(i===0)for(let j=0;j<3;j++)part('urn','wood',j===1?dark:wood,x+37+j*8,8,z+29+j*5,15,18,14);
  const glow=node(root,x,78,z+43),w=kit(glow);
  for(const dx of [-11,11])w.box(amber,dx,0,0,19,29,3,0,'glow');
  // The same long and short lamps face upward for the overhead camera.
  for(let j=0;j<2;j++){
   w.box(amber,(j-.5)*27,45,11,M.digits[pattern][j]*10,4,9,0,'glow');
   w.box(amber,(j-.5)*27,-101,241,M.digits[pattern][j]*10,.6,5,0,'glow');
  }
  const family=node(root,x,0,z+48);
  kit(family).person(-21,0,0,tint,'#583424',1.06);kit(family).person(7,0,5,reed,'#834736',.72);
  return {glow,family,h};
 });
 const boats=['skiff','rope'].map((line,i)=>{
  const ends=M[line],q=node(),b=kit(q);
  if(!i)b.ship(0,-6,0,79,136);
  else{
   for(let j=-2;j<=2;j++)b.box(j%2?wood:oak,j*18,-6,0,17,11,112,0,'wood');
   for(const dx of [-36,36]){
    b.post(bronze,dx,15,0,7,41);
    rope(wire,[ends[0].x+dx,38,ends[0].z+37],[ends[1].x+dx,38,ends[1].z-35],3);
   }
  }
  for(const d of [-1,1]){
   const h=ends[+(d===-1)];
   post(dark,h.x-58,26,h.z,5,111);
   a.flag(h.x-59,81,h.z,cloth,26,43);
   lamp(h.x+56,0,h.z);
  }
  return {q,line,ends};
 });
 postBoat(a,-510,-19,992,false);
 const postman=node(root,42,0,-1700);kit(postman).person(0,0,0,purple,'#754e3c');
 kit(postman).ship(16,-18,-164,92,182,true);
 for(const q of r.posts.filter(q=>q.kind==='arch')){
  box('#425560',q.x,91,q.z,53,188,55);
  box('#bd9565',q.x,185,q.z,67,13,67);
  part('taper','stone','#6d7773',q.x,201,q.z,48,34,47);
  lamp(q.x*.9,22,q.z,1.7,blue);
 }
 for(const dx of [-1,1]){
  for(let j=0;j<7;j++){
   const x=(j+1)*53*dx;
   box('#43555c',x,44,-1809,50,170,54);
   box('#817754',x,133,-1809,54,11,58);
  }
  for(let j=0;j<15;j++){
   const b=j/14*PI;
   part('box','stone','#989482',dx*397,186+sin(b)*158,-1245+cos(b)*145,46,62,41,-b);
  }
 }
 part('ring','metal',bronze,0,228,-1811,215,215,81);
 for(let j=0;j<8;j++){
  const b=j*PI/4;
  rope(bronze,[0,228,-1811],[cos(b)*92,228+sin(b)*92,-1811],8,'metal');
 }
 for(let i=-6;i<=6;i++){
  box(i%2?'#6a7972':'#687874',0,.51,-1390+i*55,720,1,52,0,'flagstone');
  for(const d of [-1,1]){
   const x=d*361;
   box('#cc9966',x,1,-1390+i*55,6,2,53,0,'metal');
   part('box','masonry','#bdaa80',d*334,1,-1390+i*55,17,2,17,0,.785);
  }
 }
 for(let i=-3;i<=3;i++){
  const x=i*103;
  box('#415363',x,105,-1812,86,88,53);
  for(const dx of [-41,41])post('#b49365',x+dx,138,-1778,12,196);
  for(let j=-2;j<=2;j++){
   const z=-1787,y=184-j*j*7;
   box(j%2?'#c49557':'#55866f',x+j*14,y,z,13,85-j*j*14,8,0,'masonry');
  }
 }
 const mouths=r.chambers.map(o=>{
  const q=node(root,o.x,0,o.z),b=kit(q);
  q.rotation.y=Math.atan2(-o.x,M.center.z-o.z);
  b.box(dark,0,4,0,98,6,91);b.box(wire,0,8,0,91,3,84);
  for(const d of [-1,1]){b.post(dark,39*d,37,-18,9,62);b.post(bronze,39*d,71,-18,13,10)}
  b.part('bell','metal',bronze,0,55,0,105,91,105,-PI/2);
  b.part('ring','glow',amber,0,55,41,99,99,91);
  b.part('bead','glow',blue,0,55,19,35);
  return q;
 });
 // A broad bullfrog with a split-shell crown. Its chest contracts while the
 // throat inflates, then the forefeet brace as the locked note travels.
 const beast=node(),body=node(beast),mouth=node(body,0,0,34),beak=kit(mouth);
 const moss='#406347',lichen='#91a945',pine='#183b37',lip='#ba8b48',bone='#f0d589';
 const bulb=(q,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>kit(q).part('bead','cloth',c,x,y,z,w,h,d,rx,ry,rz);
 bulb(body,moss,0,5,-27,158,105,138);
 bulb(body,lichen,0,0,-11,147,101,125);
 bulb(mouth,pine,0,18,1,157,73,110);
 bulb(mouth,moss,0,18,9,147,69,104);
 bulb(mouth,lip,0,10,26,155,42,105);
 bulb(mouth,'#311e30',0,9,31,148,35,101);
 bulb(mouth,moss,0,26,28,158,45,107);
 const jaw=node(mouth,0,0,21);
 bulb(jaw,lip,0,-2,18,158,24,94);
 for(let j=-5;j<=5;j++){
  const x=j*12,z=79-24*(j/5)**2;
  beak.part('cap','stone',bone,x,11,z,6,11+5*(j%2),6,PI);
 }
 const feet=[];
 for(const d of [-1,1]){
  bulb(mouth,pine,d*50,50,12,53,58,56);
  bulb(mouth,bronze,d*50,53,22,46,47,45);
  beak.part('bead','glow','#ffcc53',d*50,54,33,37,37,35);
  bulb(mouth,'#1b2329',d*50,54,49,28,9,7);
  bulb(mouth,lichen,d*50,69,15,62,21,65,-.27,0,d*.3);
  bulb(body,moss,d*76,-7,-51,71,66,115,0,d*.3);
  const foot=node(beast,d*76,6,37),f=kit(foot);
  feet.push(foot);
  f.rope(pine,[d*14,1,5],[d*25,36,-8],31,'cloth');
  f.rope(moss,[d*25,36,-8],[-d*14,59,-37],34,'cloth');
  f.post(bronze,d*17,14,6,36,6);
  for(let j=-1;j<=1;j++){
   f.rope(lichen,[d*14,3,6],[d*(17+j*18),1,28-abs(j*6)],10,'cloth');
   bulb(foot,lip,d*(17+j*18),0,28-abs(j*6),16,9,15);
  }
  for(let j=0;j<4;j++){
   const x=d*(23+j*12),z=-55+16*j;
   bulb(body,lichen,x,42-5*j,z,22,19,20);
   kit(body).part('cap','metal',j%2?wire:bronze,x,61-5*j,z,13,58,14,-.4,0,-d*.39);
  }
 }
 const throat=node(mouth,0,-18,29),flash=node(throat),b=kit(throat);
 b.part('bead','cloth',jade,0,0,0,81,64,77);
 for(let j=-2;j<=2;j++)b.part('ring','metal',bronze,0,0,j*9,84-abs(j)*4,68-abs(j)*4,46);
 kit(flash).part('bead','glow','#feffd0',0,0,0,83,67,79);
 const wave=node();
 for(let i=-3;i<=3;i++)kit(wave).part('rock','glow',i%2?blue:'#efffea',i*14,26-abs(i)*4,-i*i*2,18,59-abs(i)*11,24,.2);
 const fringe=node();
 for(let j=0;j<18;j++){
  const b=j*PI/9;
  kit(fringe).rope(reed,[cos(b)*67,0,sin(b)*67],[cos(b)*83,48,sin(b)*83],6,'cloth');
 }
 batch();
 // Group by house or chapel pier so hiding a wall never strands a lit
 // window or a hanging rack in front of the player. Keep instancing intact.
 const panes=r.posts.map(item=>({item,pieces:[],hidden:false})),zero=new T.Matrix4().makeScale(0,0,0);
 for(const mesh of root.children)if(mesh.isInstancedMesh){
  const transform=new T.Matrix4();
  for(let j=0;j<mesh.count;j++){
   mesh.getMatrixAt(j,transform);
   const [x,y,z]=transform.elements.slice(12,15);
   if(y<9)continue;
   const pane=panes.find(({item:h})=>abs(x-h.x)<h.w/2+21&&abs(z-h.z)<h.d/2+22);
   if(pane)pane.pieces.push({mesh,j,transform:transform.clone()});
  }
 }
 function cutaway(world){
  const mode=window.__BF_META?.()?.camMode;
  const blocks=(item,height,pad)=>window.BFCameraOcclusion?.blocks(world,item,2,height,mode,pad);
  for(const pane of panes){
   const h=pane.item,hide=!!blocks(h,h.h+22,h.kind==='stilt'?8:14);
   if(pane.hidden===hide)continue;
   for(const {mesh,j,transform} of pane.pieces){
    mesh.setMatrixAt(j,hide?zero:transform);
    mesh.instanceMatrix.needsUpdate=true;
   }
   pane.hidden=hide;
  }
  mouths.forEach((q,i)=>{
   const c=r.chambers[i];
   q.visible=!r.state.won&&!c.broken&&!blocks(c,116,60);
  });
 }
 r.hasChoirArt=true;
 const dispose=root.userData.dispose;
 root.userData.dispose=()=>{r.hasChoirArt=false;dispose()};
 root.userData.animateFrontier=world=>{
  cutaway(world);
  const t=r.clock,e=r.beast,s=r.state;
  pond.material.uniforms.clock.value=window.__BF_META?.()?.reduceMotion?0:t;
  postman.visible=s.won;
  for(const {glow,family,h} of windows){
   family.visible=h.i<s.saved&&h.pattern===M.islands[h.i].pattern;
   glow.visible=!panes[r.houses.indexOf(h)].hidden&&(family.visible||h.i>=s.saved&&M.signal(h.pattern,t));
   glow.scale.x=h===r.falseDoor&&r.falseTime>0?.65:1;
  }
  for(const {q,line,ends} of boats){
   const u=r[line];
   q.position.set(ends[0].x,sin(t*2)*1.5,ends[0].z*(1-u)+ends[1].z*u);
   q.rotation.z=sin(t*1.7)*.034;
  }

  const active=!!e&&!e.dead&&!s.won;
  beast.visible=fringe.visible=active;wave.visible=false;
  if(!active)return;
  const c=e.choir,wind=c.phase==='wind',inhale=c.phase==='inhale',reel=c.phase==='reel';
  beast.position.set(e.x,e.y,e.z);
  beast.rotation.y=Math.atan2(c.dx,c.dz);
  const lift=wind?1:inhale?max(.08,1-c.time/1.58):0;
  body.position.y=54+lift*20+sin(t*3)*2-(reel?13:0);
  body.rotation.x=-lift*.23+(reel?.19:.03);
  body.rotation.z=reel?.13*sin(c.time*9):0;
  body.scale.z=1-lift*.12;
  jaw.rotation.x=c.lash?.69:wind?.04:lift*.29;
  feet.forEach((foot,i)=>{foot.position.z=35+lift*13+sin(t*4+i*PI)*1.8});
  flash.visible=wind;
  throat.scale.setScalar(.65+lift*.83+(reel?.28:0)+.04*sin(t*6));
  fringe.position.set(e.x,0,e.z);
  fringe.scale.y=inhale||wind?1.1+.26*sin(39*t):.55;
  if(c.lash){
   wave.visible=true;
   wave.position.set(e.x+c.dx*c.lash,3,e.z+c.dz*c.lash);
   wave.rotation.y=throat.rotation.y;
  }
 };
 return root;
}
