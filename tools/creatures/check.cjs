// Validate the committed browser data. No dependencies or generation step needed.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../../public/3d/enemy-assets/sculpt');
const models=fs.readdirSync(dir).filter(f=>f.endsWith('-1.bin'));
assert.equal(models.filter(f=>f.startsWith('pet_')).length,10);
assert.equal(models.filter(f=>!f.startsWith('pet_')).length,54,'Combat roster changed. Include new models in the review.');
let total=0;
for(const file of models){
 const bin=fs.readFileSync(path.join(dir,file)),buf=zlib.gunzipSync(bin);
 total+=bin.length;
 let offset=buf.indexOf(10)+1;
 const {id,shape,joints,lods,mult,height,base}=JSON.parse(buf.toString('utf8',0,offset));
 assert.equal(file,id+'-1.bin');
 assert.ok(mult>0&&height>0&&Number.isFinite(base),file);
 assert.equal(lods.length,3);
 const keys=new Set();
 for(const [i,[key,parent,...position]] of joints.entries()){
  assert.ok(!keys.has(key)&&parent<i&&parent>=-1&&position.every(Number.isFinite),file+' '+key);
  keys.add(key)
 }
 assert.ok(keys.has('root')&&keys.has('body'),file);
 if(shape==='bull'||shape==='knight')assert.ok(keys.has('weapon'),file);
 if(id.startsWith('pet_')){
  const icon=fs.readFileSync(path.resolve(dir,'../../icons/pets',id+'.webp'));
  assert.ok(icon.includes('ALPH'),id+' transparent background');
  assert.equal(icon.toString('ascii',8,12),'WEBP',id+' inventory art');
  assert.ok(keys.has('head')&&keys.has('tail'),id);
  if(shape==='aerial'||id==='pet_sunwing')assert.ok(keys.has('wingL')&&keys.has('wingR'),id);
  if(shape==='animal')assert.ok(keys.has('pawarmL')&&keys.has('pawrearR'),id)
 }
 if(id==='king')assert.ok(keys.has('jaw'),'dialogue rig');
 if(id==='archer')assert.ok(keys.has('nock')&&keys.has('arrow'));
 let last=18300*3;
 for(const [n,count] of lods){
  assert.ok(n>0&&count>0&&count%3===0&&count<=last,file);last=count;
  for(let i=0;i<n;i++,offset+=20){
   let sum=0;
   for(let k=0;k<4;k++){
    const joint=buf[offset+12+k],weight=buf[offset+16+k];sum+=weight;
    if(!weight)continue;
    assert.ok(joint<joints.length,file);
    // Catch traversal-order mistakes on the deformed body. Rigid accessories may cross the centre.
    const name=joints[joint][0];
    if(weight<255&&/^(arm|leg|rear|shin|forearm)[LR]$/.test(name)){
     const x=buf.readInt16LE(offset);
     assert.ok((name.endsWith('L')?-x:x)>=-2,file+' mirrored '+name)
    }
   }
   assert.equal(sum,255,file+' weights')
  }
  for(let k=0;k<count;k++,offset+=2)assert.ok(buf.readUInt16LE(offset)<n,file+' index')
 }
 assert.ok(last<=2850*3,file+' low-detail budget');
 assert.equal(offset,buf.length,file+' length')
}
console.log(models.length+' actors, '+models.length*3+' meshes, '+total+' bytes. Bindings, weights, indices and triangle budgets passed.');
