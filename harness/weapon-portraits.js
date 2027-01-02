import { protectTestBrowser } from './ux/qa-browser.cjs';
// Run with a local /3d/ server. These are the actual held meshes on an empty
// pair of hand sockets. No runtime rendering, game screenshot or icon artist.
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

export async function bake(browser,url) {
  const page=await protectTestBrowser(browser).newPage();
  const out=new URL('../public/3d/icons/forged/',import.meta.url);
  await mkdir(out,{recursive:true});
  try {
    await page.route('**/hero3d.js*',async route=>{
      const r=await route.fetch();
      await route.fulfill({response:r,body:await r.text()+'\nwindow.forgePreview={equipWeapon,colorWeapon};'});
    });
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.forgePreview&&window.__BF3,null,{timeout:60000});
    await page.exposeFunction('writePortrait',(key,data)=>writeFile(new URL(key+'.webp',out),Buffer.from(data.split(',')[1],'base64')));
    return await page.evaluate(async()=>{
      const T=await import('./three.module.js');
      const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
      r.setSize(384,384,false);
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,20);
      cam.position.z=5;
      const key=new T.DirectionalLight(0xfff1d9,2.15),rim=new T.DirectionalLight(0x91deff,3.2);
      key.position.set(-4,6,5);rim.position.set(3,2,-4);
      scene.add(key,rim,new T.HemisphereLight(0xfffafe,0xa6bcff,1.66));
      const canvas=document.createElement('canvas');canvas.width=canvas.height=160;
      const c=canvas.getContext('2d');c.imageSmoothingQuality='high';
      const shots=new Map();
      const put=w=>{const k=window.BFWeaponPortrait(w)?.split('/').pop().split('.')[0];if(k&&!shots.has(k))shots.set(k,w)};
      for(const [arche,a] of Object.entries(__BF3.ARCHES)) {
        if(a.art==='fist')continue;
        for(const rarity of ['common','rare','epic','mythic','legendary']){
          const w={arche,art:a.art,rarity,ians:a.ians,el:a.el};
          for(const el of [null,'fire','ice','arcane','poison','void','holy'])put({...w,el});
          // Campaign relics keep their region motif across reforges.
          const lineage=['sword','bow','great','frostwand','hammer','javelin','sunblade','umbrablade'].indexOf(arche)+1;
          if(lineage)put({...w,lineage});
        }
      }
      put({art:'flintlock',arche:'flintlock',intrinsic:'pirate'});
      const point=new T.Vector3();
      for(const [k,w] of shots){
        const root=new T.Group(),actor={model:'Warrior',root};
        for(const name of ['HandR','HandL']){
          const hand=new T.Bone();hand.name=name;root.add(hand);
          if(name==='HandR'){const socket=new T.Bone();socket.name='WeaponR';hand.add(socket)}
        }
        await forgePreview.equipWeapon(actor,{model:'Warrior',weapon:w});
        forgePreview.colorWeapon(actor,w);
        const mesh=actor._weap;
        if(!mesh)throw Error('Missing held mesh for '+k);
        const mount=new T.Group(),art=w.art;
        scene.add(mount);
        const saber=root.getObjectByName('PirateSaber');
        if(saber){saber.position.set(-.19,-.27,-.15);saber.rotation.set(0,0,-.75);mount.add(saber)}
        mesh.position.set(0,0,0);
        mesh.rotation.set(.09,-.22,art==='bow'?-.59:art==='scythe'?-.31:-.785,'ZXY');
        if(art==='flintlock'){mesh.rotation.set(.06,-.3,saber?-.53:.51,'ZXY');if(saber)mesh.position.set(-.21,.01,.12)}
        if(art==='cross')mesh.rotation.set(1.12,-.25,.76,'ZXY');
        mount.add(mesh);mount.updateMatrixWorld(true);
        // Fit visible vertices, excluding arrows hidden until an attack.
        const bounds=new T.Box3();
        mount.traverseVisible(o=>{
          const a=o.geometry?.attributes.position;
          if(a)for(let i=0;i<a.count;i++)bounds.expandByPoint(point.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld));
        });
        const size=bounds.getSize(new T.Vector3()),s=1.81/Math.max(size.x,size.y);
        mount.scale.setScalar(s);bounds.getCenter(mount.position).multiplyScalar(-s);
        r.render(scene,cam);
        c.clearRect(0,0,160,160);
        c.shadowColor='#000b';c.shadowBlur=5;c.shadowOffsetY=3;c.drawImage(r.domElement,0,0,160,160);
        c.shadowOffsetY=0;c.shadowBlur=2;c.shadowColor='#c0eaff99';c.drawImage(r.domElement,0,0,160,160);
        const px=c.getImageData(0,0,160,160).data;
        let n=0;
        for(let i=3;i<px.length;i+=4)if(px[i]>100)n++;
        if(n<170)throw Error('Nearly blank portrait '+k);
        await writePortrait(k,canvas.toDataURL('image/webp',.93));
        mount.removeFromParent();
        mount.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
      }
      r.dispose();
      return shots.size;
    });
  } finally {await page.close()}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const browser=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']});
  try{console.log(await bake(browser,process.argv[2]||'http://127.0.0.1:8000/3d/?mute=1'),'portraits')}
  finally{await browser.close()}
}
