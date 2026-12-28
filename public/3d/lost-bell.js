// The ninth bell. Inscription and reward receipts live alongside each
// character's discoveries. No additional slots or global storage.
(function(root){
 'use strict';
 const sites={
  2:[2,-1010,-3320,0,'Read the quarry invoice','The bell passed through a prison gate. Find the broken arrow tower in Ruined Keep.'],
  4:[4,855,-780,150,'Read the sentry’s ledger','A ship carried the bell away. Search the wreck on the western side of Storm Coast.'],
  10:[8,-1630,-1250,170,'Ring the drowned bell','']
 };
 const notes=[
  'Climb the three storehouses above the west river crossing. Start at the striped cargo by the willow.',
  'A freight mark points to the far end of the bridge in Hollow Canyon. Check the western bend.',
  sites[2][5],sites[4][5],
  'Bring the salvaged bell down to the smugglers’ vault below the west storehouses.',
  'The ninth bell is home. Visit the west vault for salvage.'
 ];
 const mask=m=>m?.fieldBook?.tide||0;
 function hint(m){return notes[[1,2,4,8,16,32].findIndex(i=>!(mask(m)&i))]}
 function install(r,seat){
  const s=sites[r.i];if(!s)return;
  const [bit,x,z,y,label,clue]=s;
  for(const d of [92,65,124,0,171,226])for(let j=0;j<12;j++){
   const a=seat({x:x+d*Math.cos(j*.524),z:z+d*Math.sin(j*.524),y});
   if(!a||r.rides.some(v=>Math.hypot(v.a.x-a.x,v.a.z-a.z)<107))continue;
   r.bellClue={...a,bit,label,clue};return;
  }
 }
 function prompt(g,m,api){
  const r=g.expedition,b=r?.bellClue,p=g.p;
  if(!b||r.scene!==g.enemies||g.voyage||r.active||b.enemy||!p.onGround||p.dead||p.downed||mask(m)&b.bit||Math.hypot(p.x-b.x,p.z-b.z)>85||Math.abs(p.y-b.y)>45||!api.near(p,b))return;
  return {...b,y:b.y+82,act(){
   if(mask(m)&b.bit||b.enemy||g.expedition!==r)return;
   if(b.bit<8){api.claim(b.bit,1);api.notice('The ninth bell',b.clue);return;}
   if((mask(m)&7)!==7){api.notice('Three missing marks',hint(m));return;}
   const e=api.spawn('grunt',b.x,b.z,false);
   root.BFCampaignElites.setup(e,5);
   const hp=Math.round(e.maxHp*7.8);
   Object.assign(e,{y:b.y,sy:b.y,elite:true,tideWarden:true,label:'Venn, the Wreckmaster',hp,maxHp:hp,dmg:Math.round(e.dmg*1.15),
    h:102,r:26,active:true,dropT:0,ceClock:1.25,ceHomeX:b.x,ceHomeZ:b.z,ceHomeY:b.y,color:'#54f0d3'});
   b.enemy=e;api.chime();api.notice(e.label,'Slip between the bolts. At half health he rushes you.');
  }};
 }
 function phase(e){
  if(e.hp<=e.maxHp*.5&&!e.tideTurn&&e.ceState==='hunt'){
   e.tideTurn=true;e.ceKind='cliff_lunge';e.speed*=1.25;e.color='#e9c980';
  }
 }
 root.BFLostBell={mask,hint,install,prompt,phase};
})(globalThis);
