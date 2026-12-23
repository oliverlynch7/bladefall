import * as T from './three.module.js';
// Dimensions are percentages of the character's rest height. Bind each rigid shell to its source joint.
export function fit(root,id,awakened=false){
 const knight=id===0,beast=id===1,king=id===2;
 root.updateMatrixWorld(true);
 const base=[],gear=[],motion=[];
 root.traverse(o=>{if(o.isMesh&&o.name!=='Warrior_Sword')base.push(o)});
 const unit=knight?.0291:.01;
 const iron=knight?'#456490':king?'#3b2e5c':'#694435', edge=knight?'#c8dcf1':king?'#c5a2ee':'#d78448',shadow=knight?'#152443':king?'#170e2b':'#322427',trim=beast?'#db924e':'#ecad4e',cloth=knight?'#b41532':king?'#552082':'#245941',lit=knight?'#64edff':king?'#ef80ff':'#b9ff51',black='#070b18',bone='#ffe6ac';
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.38,flatShading:true}),matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,flatShading:true}),glow=new T.MeshBasicMaterial({vertexColors:true});
 let part;
 function joint(name){const a=root.getObjectByName(name);if(!a)throw Error(name);
 part=new T.Group();part.name='Style_'+name;part.scale.setScalar(unit);part.updateMatrixWorld();a.attach(part);gear.push(part);return part}
 function shape(g,c,x,y,z,rz=0,ry=0,rx=0,m=metal){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.userData.color=c;part.add(o);return o}
 function box(c,x,y,z,w,h,d,rz=0,m=metal){return shape(new T.BoxGeometry(w,h,d),c,x,y,z,rz,0,0,m)}
 function oval(c,x,y,z,w,h,d,m=metal){return shape(new T.DodecahedronGeometry(1,0).scale(w/1.85,h/1.85,d/1.85),c,x,y,z,0,0,0,m)}
 function gem(c,x,y,z,w,h,d,m=glow){return shape(new T.OctahedronGeometry().scale(w/2,h/2,d/2),c,x,y,z,0,0,0,m)}
 function ring(c,x,y,z,w,h,d,t=1,m=metal,n=10){
 const g=new T.CylinderGeometry(t*.5,.5,h,n).rotateY(Math.PI/n).scale(w,1,d);
 return shape(g,c,x,y,z,0,0,0,m)}
 function spike(c,x,y,z,w,h,rz=0,m=metal){return shape(new T.ConeGeometry(w/2,h,5),c,x,y,z,rz,0,0,m)}
 function plate(c,points,z,d=1,m=metal){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
 return shape(new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.25,bevelSize:.28,bevelSegments:1}),c,0,0,z,0,0,0,m)}
 function badge(x,y,z,s){gem(trim,x,y,z,10*s,14*s,4*s,metal);gem(black,x,y,z+1.25*s,7*s,11*s,3*s,matte);gem(lit,x,y,z+2.2*s,4.7*s,8*s,2.5*s)}
 const sides=[-1,1];
 const body=joint(knight?'Torso':'body');
 ring(shadow,0,53,0,24,25,18,1.32,matte);
 for(let i=0;i<3;i++){ring(iron,0,46+i*4,0,25+i*2,5.4,19+i,1.09);ring(i===0?trim:shadow,0,44+i*4,0,26+i*2,1,20+i)}
 const width=knight?30:king?46:38;
 ring(iron,0,61,0,width*.78,14,22,1.27);
 for(const s of sides){
 for(let j=0;j<3;j++){
 const x=width*.45-j*1.4,y=66-5*j;
 plate(j===0?edge:iron,[[s*1,y-3],[s*x,y+2],[s*(x-1),y-2],[s*3,y-7]],10+j*.18,1);
 box(j===0?trim:shadow,s*x*.56,y-3.8,11.9,x*.85,.85,1,s*.33)}
 }
 badge(0,60,13,king?1.55:.92);
 ring(cloth,0,68,0,width*.92,7,24,.84,matte);
 ring(king?trim:cloth,0,70.6,0,width*.85,2,22,1.06,matte);
 const waist=joint(knight?'Hips':'body');
 ring(shadow,0,37,0,26,14,18,1,matte);ring('#40252a',0,42,0,29,5,21,1,matte);
 box(trim,0,42,11,8,5.2,1.6);box(shadow,0,42,12,5.4,3,.8);
 plate(cloth,[[-6,39],[6,39],[5,26],[0,21],[-5,26]],11,1,matte);
 plate(trim,[[-5,28],[0,24],[5,28],[5,26],[0,22],[-5,26]],12.1,.45);
 for(let s of sides){
 for(let j=0;j<2;j++){const x=s*(12+j),y=37-j*4;box(iron,x,y,1,9,7,18,s*.23);box(trim,x,y-3,1,9,1.1,18.5,s*.23)}
 for(let j=0;j<3;j++)oval(trim,s*(5+j*3.3),42,10-j*1.1,1.5,1.5,1.5)
 }
 // Layered greaves, gauntlets and overlapping shoulder plates.
 for(const s of sides){
 const side=knight?(s>0?'L':'R'):(s>0?'R':'L');
 const x=s*(knight?7:10.5),ax=s*(knight?12:king?29:21.5),fx=ax+s*(knight?4:2.5);
 joint((knight?'UpperLeg':'leg')+side);
 ring(shadow,x,31,0,12,17,13,1.08,matte);
 joint((knight?'LowerLeg':'shin')+side);
 ring(iron,x,14,0,11,16,13,1.28);
 ring(trim,x,19,0,14,2,15);
 ring(shadow,x,8,0,12,3,14);
 gem(edge,x,21,7.4,13,13,7,metal);gem(iron,x,21,8.9,9,9,6,metal);
 box(trim,x,13,7,1,8,1);
 if(knight)joint('Foot'+side);
 ring(shadow,x,4,2,14,7.6,20,.95,matte);ring(black,x,1.5,2,14.6,2.6,21,1,matte);
 oval(iron,x,5,7,14,7,11);
 joint((knight?'UpperArm':'arm')+side);
 const ay=knight?63:68;
 ring(shadow,ax,ay-6,0,12,17,14,1,matte);
 for(let j=0;j<3;j++){
 const cx=ax+s*(knight?3:1),cy=ay-5+j*4,w=(king?24:19)-j*1.5;
 ring(j===2?edge:iron,cx,cy,0,w,6,21-j, .82);
 ring(j===0?trim:shadow,cx,cy-2.5,0,w+.45,1.45,21.5-j);
 }
 if(king||beast)for(let i=0;i<3;i++){spike(king?iron:bone,ax+s*(i*5-1),ay+9+i*2,-2+i,6,13+i*3,-s*(.13+i*.27));}
 if(knight){badge(ax+s*4,ay,10,.48);for(let i=0;i<3;i++)box(trim,ax+s*(7-i*2),ay-4,8,1.4,2.6,1)}
 joint((knight?'LowerArm':'forearm')+side);
 const fy=knight?45:46;
 ring(iron,fx,fy,3,13,13,14,.83);
 for(let j of [-1,1])ring(j===1?trim:edge,fx,fy+j*5,3,14-j,2,15-j);
 gem(king?lit:trim,fx,fy,10,4,7,2,king?glow:metal);
 if(knight)joint('Fist'+side);
 oval(shadow,fx,fy-9,5,13,13,13,matte);
 for(let i=-1;i<=1;i++)box(iron,fx+i*3,fy-9,10,2.6,5,3);
 }
 joint(knight?'Head':'head');
 if(knight){
 ring(shadow,0,82,2,30,19,27,1.05);
 ring(iron,0,91,2,34,10,31,.77);
 ring(edge,0,96,2,26,5,25,.45);
 ring(trim,0,87,2,35,2,32,.99);
 box(black,0,83,15,25,6.9,3);
 for(const s of sides){
 box(lit,s*6,83,16.7,8.4,1.65,1,s*.14,glow);
 plate(iron,[[s*1,80],[s*13,82],[s*13,74],[s*6,71],[s*1,73]],15,1.5);
 for(let j=0;j<3;j++)box(shadow,s*(4+j*2.6),76.5,17,1,4.4,1,-s*.12);
 box(edge,s*14,81,9,4,16,13,s*.09);
 for(let j=0;j<3;j++)plate(j===0?trim:edge,[[s*14,82+j*3],[s*(20+j*2),85+j*4],[s*(22+j*2),91+j*5],[s*15,88+j*2]],3,2);
 oval(trim,s*16,85,6,6,6,5);
 }
 plate(trim,[[-2,91],[0,95],[2,91],[1,80],[0,78],[-1,80]],17,1);
 badge(0,90,17,.62);
 for(let i=0;i<8;i++){let a=i*.28;box(i%2?'#ae1734':'#de2841',0,92+Math.sin(a)*13,3-i*3.1,5.4,10,5,0,matte)}
 }else if(beast){
 oval('#47612e',0,83,0,34,29,29,matte);
 oval('#739448',0,77,8,29,17,21,matte);
 box(black,0,76,18,18,3,1);
 for(let s of sides){
 plate('#77904a',[[s*9,87],[s*28,94],[s*22,82],[s*12,79]],0,5,matte);
 plate('#af6749',[[s*13,86],[s*24,91],[s*19,84]],5,1,matte);
 box(shadow,s*7,85,13,11,6,5,s*.28,matte);
 box(lit,s*7,85,15.7,6,2.5,1,s*.25,glow);
 box('#526e33',s*7,88,15,13,3,4,s*.32,matte);
 spike(bone,s*8,78,18,3.8,8,-s*.12);
 spike(bone,s*3.2,76,18,1.6,3);
 ring(iron,s*10,94,0,7,7,8,.77);
 spike(bone,s*12,99,0,6,15,-s*.4);
 }
 gem('#76933d',0,81,17,10,10,8,matte);
 ring(iron,0,92,0,34,5,30,.82);ring(trim,0,90,0,34,1.5,30);
 for(let i=0;i<5;i++)box('#422622',0,97-i*.45,-i*3,4,10,4,i*.1,matte);
 }else{
 ring(black,0,86,0,32,25,28,.95,matte);
 for(let s of sides){
 plate(iron,[[s*2,93],[s*19,98],[s*16,79],[s*7,70],[s*10,84]],12,2);
 plate(edge,[[s*6,91],[s*20,100],[s*17,93],[s*2,87]],14,1);
 box(lit,s*6,85,15,8,1.9,2,s*.27,glow);
 for(let j=0;j<3;j++)gem(j===1?lit:edge,s*(5+j*4),76+j,13,3,13+j*2,4,j===1?glow:metal);
 }
 ring(trim,0,97,0,36,3,32,1.04);
 for(let i=0;i<10;i++){let t=i*Math.PI/5;const h=i%2?14:23;spike(i%2?trim:iron,17*Math.sin(t),97+h*.38,15*Math.cos(t),7,h,-.25*Math.sin(t));gem(lit,19*Math.sin(t),100+h*.86,16*Math.cos(t),2,5,2)}
 badge(0,98,17,1.1);
 }

 if(king){
 joint('body');
 // Split crown halo with orbiting shards and a jagged mantle.
 for(let s of sides){
 for(let j=0;j<5;j++){
 const a=.28+j*.294;
 const x=s*Math.sin(a)*31,y=87+Math.cos(a)*31;
 box(trim,x,y,-15,9.3,1,1.1,-s*a);
 gem(lit,x,y,-13,2.3,3,2)
 }
 for(let j=0;j<3;j++){
 const x=s*(24+7*j),y=62-j*4;
 plate(iron,[[s*17,52],[x,y+26+j*5],[x+s*5,y+13],[x+s*2,45-j*5]],-15-j,4);
 plate(j===1?lit:edge,[[x,y+24+j*5],[x+s*4,y+13],[x+s*1,65]],-10-j,1,j===1?glow:metal);
 }
 }
 gem(lit,0,119,-14,5,8,4);
 if(awakened){
 for(const s of sides)for(let j=0;j<5;j++){
 const x=35+j*7,y=116-j*9;
 plate(j%2?'#47215f':'#301945',[[s*23,59],[s*x,y],[s*(x+11),y-19],[s*(x+7),26-j*3]],-18-j,4);
 plate('#db6bfd',[[s*(x-2),y-11],[s*x,y],[s*(x+8),y-17]],-13-j,1,glow);
 }
 }

 joint('forearmR');
 // A suspended fragment of the crown over the right gauntlet.
 for(let j=0;j<4;j++){const a=j*Math.PI/2;gem(iron,34+Math.cos(a)*6,51,20+Math.sin(a)*6,3,12,4,metal)}
 gem(lit,34,57,20,8,18,8);
 }
 if(beast){
 joint('forearmR');
 // Carved wooden oval with stepped bands, central sigil and hammered studs.
 for(let j=-2;j<=2;j++){
 const h=36-4*Math.abs(j);
 box(j%2?'#673824':'#824b2d',24+j*5,42,15,4.9,h,3,0,matte);
 for(let k of [-1,1]){box(iron,24+j*5,42+k*(h/2-1.5),16,5,3,3);oval(trim,24+j*5,42+k*(h/2-1.5),18,2,2,1)}
 }
 for(let k of [-1,1])box(trim,24+k*11.5,42,17,2,28,2);
 gem(shadow,24,42,18,23,25,5,metal);badge(24,42,21,1.3);
 joint('armL');
 for(let i=0;i<3;i++)plate('#30582c',[[-19,69],[-29-i*2,75-i*3],[-33-i*2,62-i*3],[-25,66-i*3]],7-i,1,matte);
 }
 // Merge facets by joint and finish for inexpensive rigid animation.
 for(const group of gear){
 const list=[...group.children];group.clear();
 for(const m of [metal,matte,glow]){
 let xyz=[],rgb=[];
 for(const obj of list.filter(a=>a.material===m)){
 obj.updateMatrix();let g=obj.geometry;if(g.index)g=g.toNonIndexed();g.applyMatrix4(obj.matrix);
 const pos=g.attributes.position,c=new T.Color(obj.userData.color);xyz.push(...pos.array);for(let i=0;i<pos.count;i++)rgb.push(c.r,c.g,c.b);
 }
 if(!xyz.length)continue;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
 const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o)
 }}
 if(!beast){
 const clothMesh=new T.PlaneGeometry(1,1,18,16),v=clothMesh.attributes.position;
 const banner=document.createElement('canvas');banner.width=256;banner.height=384;
 const ctx=banner.getContext('2d');ctx.fillStyle=cloth;ctx.fillRect(0,0,256,384);ctx.strokeStyle=trim;ctx.lineWidth=5;
 ctx.strokeRect(10,-9,236,379);ctx.lineWidth=2;ctx.strokeRect(17,-9,222,371);
 ctx.translate(128,161);ctx.beginPath();ctx.moveTo(0,-77);ctx.lineTo(42,0);ctx.lineTo(0,77);ctx.lineTo(-42,0);ctx.closePath();ctx.lineWidth=7;ctx.stroke();
 ctx.fillStyle=trim;ctx.beginPath();ctx.moveTo(0,-45);ctx.lineTo(19,0);ctx.lineTo(0,45);ctx.lineTo(-19,0);ctx.fill();
 for(let s of [-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(s*46,10+i*18);ctx.lineTo(s*(84-8*i),-36+i*26);ctx.stroke()}
 const tex=new T.CanvasTexture(banner);tex.colorSpace=T.SRGBColorSpace;
 const cloak=new T.Mesh(clothMesh,new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.8,flatShading:true}));body.add(cloak);cloak.frustumCulled=false;
 motion.push(t=>{for(let j=0;j<17;j++)for(let i=0;i<19;i++){
 const u=i/9-1,k=j/16;
 v.setXYZ(j*19+i,u*(knight?12+10*k:20+18*k),68-k*(king?64:52)+k*k*(3*Math.cos(u*10)+Math.sin(t*2+u*3)), -10-k*12-k*k*(6+3*Math.sin(t*2.8+u*4))+Math.sin(u*15)*1.5)
 }v.needsUpdate=true;clothMesh.computeVertexNormals()})
 }
 return {base,gear,tick(t){motion.forEach(f=>f(t));glow.color.setScalar(.91+.09*Math.sin(t*3))}}
}
