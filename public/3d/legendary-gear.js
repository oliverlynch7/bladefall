/* Legendary relics live in the character's field book. One power at a time.
   A clear unlocks the next missing design; repeats never consume bag space. */
(function(root){
'use strict';
const items=[
 ['knuckle','The Brute’s Gauntlets','Charged attacks split the ground in front of you, striking up to four foes. Every 3s.','#ffad5c'],
 ['briar','Briar Mantle','Taking a hit sends a volley of thorns into nearby foes. Every 5s.','#a5ed8a'],
 ['quiver','Falcon’s Quiver','A critical strike sends two splinters into other targets. Every 2s.','#ffc673'],
 ['boot','Galestriders','Dodge through a blow to regain 18 mana and reset your dodge. Every 4s.','#98e4ff'],
 ['key','Jailer’s Key','A kill breaks the momentum of nearby enemies, slowing them for 3s.','#ffbf70'],
 ['chain','Iron Clemency','A charged attack draws nearby foot soldiers toward you. Every 5s.','#ff925c'],
 ['crystal','Winterglass Crown','Every fifth hit chills nearby enemies and releases a shard of ice.','#7cdfff'],
 ['ward','The Last Watch','Taking damage below half health weaves a shield worth 18% of your maximum health. Every 18s.','#adbdff'],
 ['heart','Emberheart','Burning enemies erupt on death, igniting up to five nearby foes.','#ff7141'],
 ['anvil','First Spark','Charged attacks kindle your next direct hit, starting a fire and restoring 8 mana. Every 4s.','#ffbe4e'],
 ['fang','Hydra’s Fang','Critical strikes summon a spectral serpent to bite your target or its nearest ally. Every 2s.','#6dffda'],
 ['shell','Tideglass Shell','A perfectly timed dodge sends a wave of cold out from your feet. Every 3s.','#63d8ff'],
 ['mirror','The Sun Mirror','Every fourth direct hit splits a ray of sunlight between nearby targets.','#ffe38b'],
 ['wing','Dawnfeather','Defeat an enemy to recover 6% of your health and 9 mana. Every 4s.','#ffdd96'],
 ['glass','Hourglass of Duskmoor','Dodge through an attack to slow nearby enemies for 4s. Every 5s.','#daa1ff'],
 ['crown','The Empty Throne','Every seventh hit detonates a shadow at the point of impact, striking up to five foes.','#ae92ff'],
 ['horn','The Sleeper’s Horn','Charged attacks release a roar, staggering nearby foot soldiers. Every 5s.','#bde9ff','Find the sleeping giant in Frostfell.'],
 ['anchor','The Drowned Bell','A kill restores 14 mana and calls lightning onto another enemy. Every 3s.','#63e8dc','Listen below the wrecks of the Sunken Fleet.'],
 ['eye','Lantern of the Lost','Every third hit steals 2% of your maximum health and marks the target with fire.','#f1bdff','Find the lantern merchant after freeing Briar Town.'],
 ['mask','The Ashen Visor','Getting hit charges a blast of fire on your next strike. Every 4s.','#ff9258','Search the abandoned floor of Emberdeep.']
].map(([id,name,desc,color,hint],i)=>({id,name,desc,color,hint,zone:i<16?i>>1:null}));
const byId=new Map(items.map(x=>[x.id,x]));
function read(raw){
 const owned=items.filter(x=>Array.isArray(raw?.owned)&&raw.owned.includes(x.id)).map(x=>x.id);
 return {owned,active:owned.includes(raw?.active)?raw.active:null,scrap:Math.max(0,Math.min(9999,Math.trunc(Number(raw?.scrap)||0)))};
}
function book(meta){meta.fieldBook??=root.BFDeeds.read();return meta.fieldBook.legends??=read()}
function grant(meta,id){
 const l=book(meta);
 if(!byId.has(id)||l.owned.includes(id))return;
 l.owned.push(id);if(l.owned.length===1)l.active=id;
 return byId.get(id);
}
function clear(meta,z){
 if(!Number.isInteger(z)||z<0||z>=8)return;
 return grant(meta,items[2*z].id)||grant(meta,items[2*z+1].id);
}
function equip(meta,id){
 const l=book(meta);if(id!==null&&!l.owned.includes(id))return false;
 l.active=id;return true;
}
function trigger(g,meta,event,e,k){
 const id=meta.fieldBook?.legends?.active,p=g.p;
 if(!id||g._legendChild||p.dead||p.downed||!p.hp||e?.dummy||e?.practice)return;
 let s=g.legendState;
 if(!s||s.scene!==g.enemies||s.id!==id)s=g.legendState={id,scene:g.enemies,ready:-1,count:0,fx:[]};
 if(s.ready>g.time)return;
 const hit=event==='hit',kill=event==='kill',charge=event==='charge',dodge=event==='dodge',hurt=event==='hurt';
 let o=e||p,cd=0,targets=[],power=0,el=null,slow=0;
 const close=(r,source=o)=>g.enemies.filter(a=>!a.dead&&a.active&&a.hp>0&&!a.untargetable&&!a.dummy&&!a.practice&&(!kill||a!==e)&&Math.abs(a.y-source.y)<85&&Math.hypot(a.x-source.x,a.z-source.z)<r&&!k.blocked(source,a)).sort((a,b)=>Math.hypot(a.x-source.x,a.z-source.z)-Math.hypot(b.x-source.x,b.z-source.z));
 const life=ratio=>p.hp=Math.min(k.max,p.hp+Math.ceil(k.max*ratio));
 switch(id){
 case 'knuckle':
  if(!charge)return;
  targets=close(305).filter(a=>(a.x-p.x)*Math.sin(p.yaw)+(a.z-p.z)*Math.cos(p.yaw)>-10).slice(0,4);
  power=.72;cd=3;break;
 case 'briar':if(!hurt)return;targets=close(245).slice(0,4);power=.7;cd=5;break;
 case 'quiver':if(!hit||!g._crit)return;targets=close(325).filter(a=>a!==e).slice(0,2);if(!targets.length)return;power=.86;cd=2;break;
 case 'boot':if(!dodge)return;k.mana(18);p.dodgeCdT=0;cd=4;break;
 case 'key':if(!kill)return;targets=close(320);slow=3;break;
 case 'chain':if(!charge)return;targets=close(270).filter(k.foot);for(const a of targets)k.pull(a);cd=5;break;
 case 'crystal':if(!hit||++s.count%5)return;targets=close(218);power=.48;slow=2;el='ice';break;
 case 'ward':if(!hurt||p.hp>k.max*.5)return;p.shieldHp=Math.max(p.shieldHp||0,Math.ceil(.18*k.max));p.shieldT=Math.max(p.shieldT||0,5);cd=18;break;
 case 'heart':if(!kill||!(e.st?.burn>0||e.legendFire>g.time))return;targets=close(205).slice(0,5);power=1.08;el='fire';break;
 case 'anvil':if(charge){s.primed=true;return}if(!hit||!s.primed)return;s.primed=false;k.mana(8);targets=[e];power=.72;el='fire';cd=4;break;
 case 'fang':if(!hit||!g._crit)return;targets=close(290).slice(0,1);if(!targets.length)return;power=1.05;cd=2;break;
 case 'shell':if(!dodge)return;targets=close(256);power=.82;el='ice';cd=3;break;
 case 'mirror':if(!hit||++s.count%4)return;targets=close(285).slice(0,3);power=.55;break;
 case 'wing':if(!kill)return;life(.06);k.mana(9);cd=4;break;
 case 'glass':if(!dodge)return;targets=close(425);slow=4;cd=5;break;
 case 'crown':if(!hit||++s.count%7)return;targets=close(250).slice(0,5);power=1.32;el='void';break;
 case 'horn':if(!charge)return;targets=close(255).filter(k.foot);for(const a of targets)a.stunT=Math.max(a.stunT||0,.85);cd=5;break;
 case 'anchor':if(!kill)return;k.mana(14);targets=close(460).slice(0,1);power=1.3;cd=3;break;
 case 'eye':if(!hit||++s.count%3)return;life(.02);targets=[e];power=.26;el='fire';break;
 case 'mask':if(hurt){s.primed=true;return}if(!hit||!s.primed)return;s.primed=false;targets=close(200).slice(0,4);power=1.26;el='fire';cd=4;break;
 default:return;
 }
 s.ready=g.time+cd;
 const a=byId.get(id),to=targets[0]||o;
 s.fx=s.fx.filter(q=>g.time-q.t<.72).slice(-3);
 s.fx.push({id,t:g.time,color:a.color,x:o.x,y:o.y,z:o.z,yaw:p.yaw,X:to.x,Y:to.y+24,Z:to.z,px:p.x,py:p.y+32,pz:p.z});
 k.flash(a,o);
 g._legendChild=true;
 try{
  for(const q of targets){
   if(q.dead||q.hp<=0)continue;
   if(slow&&!q.boss)q.slowT=Math.max(q.slowT||0,slow);
   if(el==='fire')q.legendFire=g.time+3;
   if(power)k.strike(q,power,el);
  }
 }finally{g._legendChild=false}
}
root.BFLegends={items,byId,read,book,equip,clear,grant,trigger};
if(typeof module!=='undefined')module.exports=root.BFLegends;
})(globalThis);
