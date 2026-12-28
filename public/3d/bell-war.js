// One optional battle in the actual city. The wave roster and the convoy are
// session-only. Only the first victory is recorded on the character.
window.BFBellWar=(()=>{
 const flag={x:228,z:-152},dock=1680,lane=-97,exit=396;
 const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const open=m=>!!(m.zoneDone?.abyss||m.zoneDone?.palace||m.zoneDone?.castle||m.ngPlus>0);
 function prepare(g,m,party){
  const city=g.hubArt?.city;if(!city||party||!open(m)||!city.port)return;
  city.muster={...flag,won:!!m.fieldBook?.siegeWon};
 }
 function perks(m){
  const crew=m.allyBook?.joined||[],built=m.guildJobs||[];
  return {crew,heal:crew.includes('nell')||built.includes('garden'),guard:crew.includes('bren')||built.includes('workshop'),
   speed:crew.includes('kit')||built.includes('charts'),bow:crew.includes('tess')||built.includes('balcony')};
 }
 function offer(g,m,api){
  const city=g.hubArt?.city;if(!city?.muster||g._bellWar||g._visit||api.party)return;
  window.__preloadMobTypes?.(['grunt','revenant','caster','siegeknight']);
  const a=perks(m),items=[a.heal&&'Field dressings',a.guard&&'Convoy armor',a.speed&&'Pilot escort',a.bow&&'Rooftop archers'].filter(Boolean);
  api.panel('Siege of Bellbridge','The Legion is coming ashore at Tidewatch. Break the landing, escort three families west across the bridge, then face Marshal Veyr at the Waystone.',
   (items.length?'City defenses · '+items.join(' · '):'Allies and completed city projects can help you here.')+'<br>'+
   (city.muster.won?'Replay · The victory standard is already yours.':'First victory · 180 gold and a permanent victory standard.')+'<br>Optional solo battle · Return to the standard to retreat.','Defend Bellbridge',()=>start(g,m,api));
 }
 function start(g,m,api){
  if(!g.hubArt?.city?.muster||g._bellWar||api.party)return;
  const a=perks(m);
  const w=g._bellWar={...a,phase:0,life:100,x:dock,z:lane,t:0,shot:3,step:0,
   reserve:g.enemies,api,max:api.cap(),pulse:0,clock:4,impact:0};
  if(g.homecoming)g.homecoming.cut=true;
  w.oldRoute=g.departure;g.departure=null;
  g.enemies=[];g.projectiles=[];g.interact=null;g.cityGuide=null;
  g.p.hp=w.max;api.place(dock-129,lane,Math.PI/2);
  api.resume();
  wave(g,[['grunt',1874,-144],['grunt',1828,-19],['caster',1964,-93],['revenant',1900,-306]]);
  api.scene('Tidewatch under siege',{x:1800,z:-97,y:0,h:72},'landing');
 }
 function wave(g,list){
  const w=g._bellWar;
  for(const [kind,x,z] of list){
   const chief=kind==='marshal',type=chief?'siegeknight':kind;
   const e=w.api.spawn(type,x,z,true),hp=chief?1340:type==='siegeknight'?322:type==='caster'?134:186;
   Object.assign(e,{_watch:true,_invader:true,role:null,active:true,dropT:0,hp,maxHp:hp,dmg:chief?55:type==='caster'?26:34,
    speed:chief?86:type==='caster'?59:type==='revenant'?108:78,meleeReach:chief?25:11});
   if(chief){
    w.marshal=e;w.clock=1.75;
    Object.assign(e,{label:'MARSHAL VEYR',elite:true,h:93,r:31,stunT:.5,color:'#b63e38',_marshal:true});
    w.api.scene('Marshal Veyr',e,'enemy');
   }
  }
 }
 function people(g){
  const w=g._bellWar;
  if(!w||w.phase===2)return [];
  return ['grace','martin','ellis'].map((id,i)=>({id,instance:'evac-'+i,x:w.x+i*37,z:lane+(i-1)*32,y:0,
    walking:w.moving,_yaw:-Math.PI/2,faceX:w.x-130,faceZ:lane}));
 }
 function finish(g,won,reason){
  const w=g._bellWar;if(!w)return;
  const api=w.api;
  delete g._bellWar;g.departure=w.oldRoute;g.enemies=w.reserve;g.projectiles=[];g.interact=null;
  g.p.hp=w.max;g.p.dead=false;g.p.downed=false;g.p.invuln=2;
  g._strokeCues=[];g.p.burnT=0;
  api.place(flag.x,flag.z+92,Math.PI);
  const first=won&&!g.hubArt.city.muster.won;
  if(first){g.hubArt.city.muster.won=true;api.reward()}
  api.panel(won?'The bells ring again':'The watch regroups',reason,
   first?'180 gold earned · Your colors fly above the square.':won?'The harbor is safe.':'Your progress is safe. Try again at the standard.',
   won?'Return to the square':'Try again',won?api.resume:api.retry);
 }
 function action(g){
  const w=g._bellWar;
  if(!w||d(g.p,flag)>65)return null;
  return {...flag,y:94,button:'LEAVE',label:'Retreat from the siege',act:()=>w.api.panel('Leave the defense?','The assault will restart at Tidewatch when you return.','Campaign progress is safe.','Retreat',()=>finish(g,false,'The watch will hold until you return.'))};
 }
 function step(g,dt){
  const w=g._bellWar;if(!w)return;
  const p=g.p;
  if(w.failed||p.hp<=0)return finish(g,false,'The defenders carried you back to safety.');
  if(p.x< -466||p.x>2260||p.z< -566||p.z>455){
   w.api.place(w.phase===2?192:w.x-43,lane,Math.PI);
   w.api.message('Hold the road between Tidewatch and the square.');
  }
  w.t+=dt;
  const alive=g.enemies.filter(e=>e._invader&&!e.dead&&e.hp>0);
  w.moving=false;
  if(w.bow&&alive.length&&(w.shot-=dt)<=0){
   w.shot=4.4;
   const q=alive[0];w.volley={x:q.x,z:q.z,t:w.t};
   w.api.volley(q);
  }
  if(w.phase===0&&!alive.length&&!w.counterLanding){
   w.counterLanding=true;
   w.api.message('Second landing! Hold the quay.');
   wave(g,[['siegeknight',1890,-211],['grunt',1960,-68],['caster',1844,92],['revenant',1415,-105]]);
   return;
  }
  if(w.phase===0&&!alive.length){
   w.phase=1;w.api.message('Stay with the families. Clear the road west.');
   if(w.heal)p.hp=Math.min(w.max,p.hp+w.max*.35);
  }
  if(w.phase===1){
   const near=d(w,p)<300,threat=alive.some(e=>d(w,e)<103);
   if(threat)w.life-=dt*(w.guard?1.75:2.8);
   if(w.life<=0)return finish(g,false,'The escort broke at the bridge. Stay close and intercept the raiders.');
   if(near&&!threat){
    w.moving=true;w.x=Math.max(exit,w.x-dt*(w.speed?97:79));
   }
   if(w.x<1510&&w.step===0){
    w.step++;wave(g,[['grunt',1230,-54],['revenant',1205,-137],['caster',1112,-112]]);
   }else if(w.x<1000&&w.step===1){
    w.step++;wave(g,[['siegeknight',699,-104],['grunt',644,-27],['caster',573,-167]]);
   }else if(w.x===exit&&!alive.length&&w.step===2){
    w.phase=2;w.api.message('The families made it. Break Veyr’s command at the square.');
    if(w.heal)p.hp=Math.min(w.max,p.hp+w.max*.35);
    wave(g,[['marshal',-33,-239],['grunt',-155,-194],['caster',-241,-152]]);
   }
  }else if(w.phase===2){
   const e=w.marshal;
   if(!alive.length)return finish(g,true,'All three families reached shelter. The Legion has abandoned the quay.');
   if(e&&!e.dead){
    // Veyr plants his standard, locks his aim, then sends a fan through the
    // street. Step across his aim or take cover behind the Waystone.
    if(w.wind>0){
     w.wind-=dt;
     if(w.wind<=0){
      for(let i=-2;i<=2;i++)w.api.bolt(e,w.dir+i*.24);
      w.clock=e.hp<e.maxHp*.5?3.6:5.7;
     }
    }else if((w.clock-=dt)<=0&&d(e,p)<690){
     w.wind=1.13;w.dir=Math.atan2(p.x-e.x,p.z-e.z);e.stunT=1.17;
     w.api.warn(e);
    }
    if(!w.lastStand&&e.hp<=e.maxHp*.5){
     w.lastStand=true;wave(g,[['revenant',-338,-155],['revenant',319,-218]]);
     w.api.message('Veyr has called his last guard!');
    }
   }
  }
  if(w.phase===1&&w.x>exit)w.goal=w;
  else w.goal=alive.sort((a,b)=>d(a,p)-d(b,p))[0]||w;
 }
 function view(g,mode){
  const ui=document.getElementById('bellWarHud'),w=g?._bellWar;
  if(!ui)return;
  ui.hidden=!w||mode!=='play'||!!window.BFAerth?.hold(g);
  if(ui.hidden)return;
  const p=g.p,target=w.goal||w,chief=w.marshal,dist=d(p,target);
  const text=w.phase===0?'Defend Tidewatch':w.phase===1?(dist>300&&target===w?'Return to the families':w.moving?'Escort the families west':'Clear the bridge'):'Defeat Marshal Veyr and his guard';
  const details=w.phase===1?'Escort · '+Math.ceil(w.life)+'%':chief&&!chief.dead?'Veyr · '+Math.ceil(chief.hp)+' / '+chief.maxHp:g.enemies.filter(e=>!e.dead).length+' raiders';
  const key=text+details;
  if(ui.dataset.last!==key){ui.dataset.last=key;ui.firstElementChild.textContent=text;ui.children[1].textContent=details}
  const arrow=ui.lastElementChild;
  arrow.hidden=dist<116;arrow.style.transform='rotate('+((window.__BF3.meta.camMode==='far'?Math.PI:g.camYaw||0)-Math.atan2(target.x-p.x,target.z-p.z))+'rad)';
 }
 return {open,prepare,offer,start,step,view,people,action,finish,perks,flag};
})();
