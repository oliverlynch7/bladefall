// Run from the repository root with node scripts/test-riftlight.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const dir='public/3d/',read=p=>fs.readFileSync(dir+p,'utf8');
const page=read('index.html').replaceAll('\r',''),ctx=vm.createContext({window:{}});
vm.runInContext(read('treasure.js')+'\n'+read('weapon-portraits.js'),ctx);
const arches=vm.runInContext('('+page.split('const ARCHES=')[1].split(';\nconst ARCHEIDS')[0]+')',ctx);
const portrait=ctx.window.BFWeaponPortrait;
const images=new Set();
function verify(w){
  const path=portrait(w);
  if(w.art==='fist')return assert.equal(path,null);
  assert.match(path,/^icons\/forged\/[a-z0-9-]+\.webp\?v=\d+$/);
  images.add(path.split('?')[0]);
}
for(const [arche,a] of Object.entries(arches)){
  for(const rarity of ['none','common','rare','uncommon','epic','legendary','mythic']){
    for(const el of [null,'fire','ice','poison','holy','arcane','void','storm','lightning']){
      verify({arche,art:a.art,rarity,el,ians:a.ians});
    }
    const lineage=['sword','bow','great','frostwand','hammer','javelin','sunblade','umbrablade'].indexOf(arche)+1;
    if(lineage)verify({...a,arche,rarity,lineage});
  }
}
verify({art:'flintlock',intrinsic:'pirate'});
for(const path of images){
  const buf=fs.readFileSync(dir+path);
  assert.equal(buf.toString('ascii',8,12),'WEBP',path);
  assert(buf.length>512,path);
}
for(const [a,b] of [['shortbow','bow'],['rapier','sword'],['holyscepter','arcaneorb']]){
  const key=id=>portrait({...arches[id],arche:id,rarity:'rare'});
  assert.notEqual(key(a),key(b));
}
const node={hidden:true,textContent:'',parentElement:{firstElementChild:{style:{}},classList:{toggle(){}}}};
ctx.document={getElementById:()=>node};ctx.meta={};
vm.runInContext(page.slice(page.indexOf('const hpDigits='),page.indexOf('function updateBossBar(e)')),ctx);
ctx.setBossHealth(6690.7,7585.7);
assert.equal(node.hidden,false);assert.equal(node.textContent,'6,691 / 7,586 HP');
ctx.setBossHealth(.01,48);assert.equal(node.textContent,'1 / 48 HP');
ctx.setBossHealth(-1,48);assert.equal(node.textContent,'0 / 48 HP');
ctx.setBossHealth(900,48);assert.equal(node.textContent,'48 / 48 HP');
ctx.meta.bossHPNumbers=false;ctx.setBossHealth(18,48);
assert(node.hidden);assert.equal(node.parentElement.firstElementChild.style.width,'37.5%');
const guild=require('../public/3d/guild.js');
assert.equal(guild.count(1),'1 Supply Crate');assert.equal(guild.count(2),'2 Supply Crates');
assert.equal(guild.regions.abbey,'Springfall');
const line=JSON.parse(read('npc-voices/manifest.json')).lines['briar.lewis.prisoners'];
assert.equal(line.text,JSON.parse(read('story/briar-foundation.json')).nodes[line.id].text);
assert(fs.existsSync(dir+line.audio));
console.log(images.size,'weapon portraits, health values, crate counts and Lewis dialogue passed');
