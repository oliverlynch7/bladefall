const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('public/3d/index.html','utf8');
const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const p={x:0,z:0,y:0,yaw:Math.PI},G={p,enemies:[],camYaw:0},meta={camMode:'shoulder'};
const api={G,meta,MP:{active:false},isCampaignAdventure:()=>true,classFamilyOk:()=>true};
vm.runInNewContext(cut('function losBlocked(','function updateCrumbles(')+
 cut('const PLAYER_SIGHT_COS=','function playerAttack('),api);
const at=(deg,d)=>({active:true,x:d*Math.sin(deg*Math.PI/180),z:d*Math.cos(deg*Math.PI/180),y:0});
const pick=(...foes)=>{G.enemies=foes;return api.projectileAimTarget(p,760)};
for(const view of ['shoulder','fps','far']){
 meta.camMode=view;
 for(const sign of [-1,1]){
  for(const [d,edge] of [[100,70],[220,65],[340,60],[759,60]]){
   p.yaw=view==='far'?0:Math.PI;
   const inside=at(edge*sign,d),outside=at((edge+.1)*sign,d);
   assert.equal(pick(inside),inside);
   assert(api.targetInPlayerSight(p,inside,760));
   assert.equal(pick(outside),null);
   assert(!api.targetInPlayerSight(p,outside,760));
  }
 }
 const center=at(0,700),near=at(40,110);
 assert.equal(pick(near,center),center);
 assert.equal(pick(center,near),center);
 const nearer=at(1,200);
 assert.equal(pick(center,nearer),nearer);
 assert.equal(pick(at(0,761),at(92,15),at(180,.2),{...center,dead:true},{...near,active:false}),null);
 assert.equal(pick(),null);
 G.walls=[{x:0,z:90,w:36,d:24,h:150}];
 assert.equal(pick(center,near),near);
 assert(!api.targetInPlayerSight(p,center,760));
 G.doors=G.walls;G.walls=[];
 assert.equal(pick(center),null);
 G.doors[0].open=true;
 assert.equal(pick(center),center);
 G.doors=[];
 const edge=at(-56,300);G.enemies=[edge];
 assert.equal(api.aimedSkillTarget(p,760),null,'non-projectile skills retain their original cone');
 assert.equal(api.autoAtkTarget(p,{cls:'ranged',arche:'bow',proj:{range:700}}),edge);
 assert.equal(api.shootsOnTap({cls:'ranged',arche:'knives'}),false);
 assert.equal(api.shootsOnTap({cls:'ranged',arche:'javelin'}),false);
}
console.log('Projectile angles, sight lines, homing, range, target choice and non-projectile exclusions passed');
