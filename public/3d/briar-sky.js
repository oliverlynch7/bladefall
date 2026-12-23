import * as T from './three.module.js';
function paint(p,seed){
 const c=document.createElement('canvas'),W=c.width=4096,H=c.height=2048,g=c.getContext('2d');
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const [zen,sky,far,near,sun]=p;
 function gradient(y,h,...cols){const a=g.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>a.addColorStop(i/(cols.length-1),v));g.fillStyle=a;g.fillRect(0,y,W,h)}
 function halo(x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
 function poly(col,...pts){g.fillStyle=col;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fill()}
 function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 gradient(0,1140,zen,zen,zen,sky);gradient(1139,910,sky,near,zen);
 const x=1853,y=922;
 halo(x,y,245,sun+'bb');halo(x,y,102,'#fff7e6aa');
 disc(x,y,36,'#fff9d8');
for(let i=0;i<105;i++){let x=random()*W,y=750+random()*231;for(let n=0;n<9;n++){g.fillStyle='#fff5e82a';g.fillRect(x+random()*110,y+random()*15,random()*100,2+random()*7)}}
 for(let j=0;j<3;j++){
 const col=j===0?far:near,base=1045+109*j;
 g.globalAlpha=j===0?.65:j===1?.78:1;
 for(let x=-300;x<W+260;){
 let width=58+random()*158,h=55+random()*135,y=base-h+37*Math.sin(x*.012);
 let mid=x+width*.48;
 poly(col,[x-40,base+80],[mid,y],[x+width+40,base+80]);
 poly('#0a11284d',[mid,y],[mid-12,y+h*.5],[x+width,base+80],[x+width+40,base+80]);
 if(j===0)poly('#e1faffbb',[mid,y],[mid+width*.2,y+h*.35],[mid+7,y+h*.19],[mid-6,y+h*.36],[mid-10,y+h*.23],[mid-width*.25,y+h*.43]);
 if(j>0)for(let q=0;q<18;q++){let t=random(),a=x+t*width,b=y+Math.abs(t-.48)*h*2-12,r=10+random()*27;for(let n=0;n<3;n++)poly(col,[a,b-r+n*12],[a-6-n*4,b-6+n*13],[a+6+n*4,b-6+n*13])}
 x+=width*.72;
 }
 g.globalAlpha=1;
 gradient(base-100,190,sky+'00',sky+'77',far);
 }
 // Blend the base of the mountain silhouettes into the scene fog.
 gradient(920,180,'#b6ccba00','#b6ccba32','#b6ccbaef',p[5]);gradient(1099,949,p[5],near,zen,zen);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;return tex;
}
function addSky(p,seed){
 const map=paint(p,seed);
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{pan:{value:map},},
 vertexShader:'varying vec3 dir;void main(){dir=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;}',
 fragmentShader:`varying vec3 dir;uniform sampler2D pan;
 void main(){vec3 n=normalize(dir);vec2 uv=vec2(.5+atan(-n.x,-n.z)/6.283185,.5+asin(n.y)/3.141593);
 gl_FragColor=texture2D(pan,uv);
 #include <colorspace_fragment>
 }`,});
 const mesh=new T.Mesh(new T.SphereGeometry(1,48,24),m);mesh.frustumCulled=false;mesh.renderOrder=-100;
 return {mesh,dispose(){map.dispose();mesh.geometry.dispose();m.dispose()}}
}
// Patch only scenery materials. Shared materials are restored when the map is released.
function surfaces(root,key,p){
 const seen=new Map();
 root.traverse(o=>{
 const m=o.material;
 if(!o.isMesh||!(m?.isMeshLambertMaterial||m?.userData?.campaignSurface)||seen.has(m))return;
 const old=m.onBeforeCompile,cache=m.customProgramCacheKey;
 seen.set(m,()=>{m.onBeforeCompile=old;m.customProgramCacheKey=cache;m.needsUpdate=true});
 const prior=cache.call(m);m.customProgramCacheKey=()=> 'realms3-'+key+prior;
 m.onBeforeCompile=function(s,r){
 old.call(this,s,r);s.uniforms.toneRealm={value:new T.Color(p[4])};
 s.vertexShader='varying vec3 posRealm;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec4 realm=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 realm=instanceMatrix*realm;
 #endif
 posRealm=(modelMatrix*realm).xyz;`);
 s.fragmentShader=`uniform vec3 toneRealm;varying vec3 posRealm;
 float rn(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float field(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rn(a),rn(a+vec2(1,0)),f.x),mix(rn(a+vec2(0,1)),rn(a+vec2(1)),f.x),f.y);}
 `+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 uv=posRealm.xz+vec2(.51,.83)*posRealm.y;
 float coarse=field(uv*.038),fine=field(uv*.35),grain=rn(floor(uv*1.65));
 outgoingLight*=.76+.28*coarse+.13*fine+.08*grain;
 float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
 outgoingLight+=toneRealm*(.012+.048*rim);
 #include <opaque_fragment>`);
 };
 m.needsUpdate=true;
 });
 return ()=>seen.forEach(f=>f())
}
function drift(p){
 const count=132,coords=new Float32Array(count*3),geo=new T.BufferGeometry();
 for(let i=0;i<coords.length;i++)coords[i]=Math.random()*1200;
 const pos=new T.BufferAttribute(coords,3);geo.setAttribute('position',pos);
 const m=new T.PointsMaterial({color:p[6],transparent:true,opacity:.84,size:1.95,depthWrite:false,blending:T.AdditiveBlending});
 const mesh=new T.Points(geo,m);mesh.frustumCulled=false;
 let last=0;
 function tick(t,a){const dt=Math.min(.05,t-last);last=t;
 for(let i=0;i<coords.length;i+=3){
 coords[i]+=dt*(8+Math.sin(t+i)*9);coords[i+1]-=9*dt;coords[i+2]+=dt*7*Math.cos(t+i);
 for(let j=0;j<3;j++){const min=j===0?a.x-610:j===1?(a.y||0)-65:a.z-610,len=j===1?385:1220;coords[i+j]=min+((coords[i+j]-min)%len+len)%len}
 }pos.needsUpdate=true}
 return {mesh,tick,dispose(){geo.dispose();m.dispose()}}
}
export function meadow(scene,root){
 const colors=['#2768ae','#ffe7b3','#987fa0','#27535a','#ffd488','#b6ccba','#fff1a8'];
 const sky=addSky(colors,527),air=drift(colors),undo=surfaces(root,'meadow',colors);
 const fog=scene.fog;
 scene.fog=new T.Fog(colors[5],490,1990);
 root.add(sky.mesh,air.mesh);
 return {tick(t,player){air.tick(t,player)},dispose(){sky.dispose();air.dispose();undo();scene.fog=fog}}
}
