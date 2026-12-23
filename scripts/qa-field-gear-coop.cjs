async root=>{const ctx=await root.context().browser().newContext();try{const p=await ctx.newPage();if(!/^http:\/\/(127[.]0[.]0[.]1|localhost):/.test(root.url()))throw Error('Open the local game first');await p.goto(root.url());return await (async page=>{
 const url=page.url();
 if(!/^http:\/\/(127[.]0[.]0[.]1|localhost):/.test(url))throw Error('Use an isolated local profile');

 const context=await page.context().browser().newContext(),guest=await context.newPage(),errors=[],checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)};for(const p of [page,guest])p.on('pageerror',e=>errors.push(e.message));
 try{
 for(const p of [page,guest]){await p.goto(url);await p.waitForFunction(()=>window.__BF3&&HERO3D?.ready);await p.evaluate(async()=>{const b=__BF3;await b.briarReady;b.loadMode('rl');b.meta.run=null;b.meta.bank=null;b.meta.originSeen=b.meta.introSeen=true;b.meta.classUnlocked={warrior:true};b.meta.hubTutDone=true;b.meta.classId='warrior';b.meta.riftShards=[];b.meta.autoAttack=false;b.meta.classes.warrior={rank:10,xp:0,v2:1,ch:{}};b.openHub();window.qaPackets=[];});}
 await page.evaluate(()=>{const m=__BF3.MP;m.active=true;m.isHost=true;m.myId='h';m.conns=[];window.qaListeners={};m.wireGuest({open:true,send:d=>qaPackets.push(JSON.parse(JSON.stringify(d))),on:(k,f)=>qaListeners[k]=f});qaListeners.open();});
 await guest.evaluate(()=>{const m=__BF3.MP;m.active=true;m.isHost=false;m.myId='g';m.hostConn={open:true,send:d=>qaPackets.push(JSON.parse(JSON.stringify(d)))};});
 const flush=async()=>{for(let i=0;i<2;i++){for(const d of await guest.evaluate(()=>qaPackets.splice(0)))await page.evaluate(d=>qaListeners.data(d),d);for(const d of await page.evaluate(()=>qaPackets.splice(0)))await guest.evaluate(d=>__BF3.MP.onGuestData(d),d);}};
 await page.evaluate(d=>qaListeners.data(d),await guest.evaluate(()=>({t:'hello',p:__BF3.MP.selfState()})));await flush();await page.evaluate(()=>{const b=__BF3;b.meta.zoneDone.outskirts=true;b.enterZone(0,-1);});
 await flush();
 const status=async p=>p.evaluate(()=>{const b=__BF3,g=b.G;return [g.zone,g.area,g.runSeed,g.boss?.hp,b.meta.gold,b.meta.zoneMax,b.meta.zoneDone.outskirts]});
 const pos=async()=>{await guest.evaluate(()=>qaPackets.push({t:'pos',p:__BF3.MP.selfState()}));await flush()};
 await pos();
 const sync=async()=>{await page.evaluate(()=>{__BF3.syncCampaignPartyHealth();__BF3.MP.broadcast()});await flush()};
 await sync();
 const start=await status(page),other=await status(guest);
 ok('Shared Brute arena and seed',other[1]===-1&&start[2]===other[2]);
 const swing=async()=>{await guest.evaluate(()=>{const b=__BF3;b.hitEnemy(b.G.boss,55,b.G.p,0,0,null)});await flush();await sync()};
 await swing();
 ok('Armour rejects early hit',(await status(page))[3]===start[3]);
 await page.evaluate(()=>Object.assign(__BF3.G.boss,{bruteStaggers:1,bruteState:'stagger',bruteClock:3}));await sync();
 await swing();
 const wounded=await status(page),mirror=await status(guest);
 ok('Guest hits in opening and host shares boss HP',wounded[3]<start[3]&&wounded[3]===mirror[3]);
 await page.evaluate(()=>{qaListeners.close();__BF3.syncCampaignPartyHealth()});
 await guest.evaluate(()=>{__BF3.MP.leave('Disconnected');__BF3.openHub()});
 await page.evaluate(()=>{const m=__BF3.MP;window.qaListeners={};m.wireGuest({open:true,send:d=>qaPackets.push(JSON.parse(JSON.stringify(d))),on:(k,f)=>qaListeners[k]=f});qaListeners.open()});
 await guest.evaluate(()=>{const m=__BF3.MP;m.active=true;m.isHost=false;m.myId='g';m.hostConn={open:true,send:d=>qaPackets.push(JSON.parse(JSON.stringify(d)))}});await flush();
 await page.evaluate(d=>qaListeners.data(d),await guest.evaluate(()=>({t:'hello',p:__BF3.MP.selfState()})));await flush();await pos();await sync();
 const joined=await status(guest);
 ok('Reconnect restores boss and seed',joined[1]===-1&&joined[2]===start[2]&&Math.abs(joined[3]-wounded[3])<2);
 await page.evaluate(()=>{const b=__BF3;Object.assign(b.G.boss,{bruteStaggers:2,bruteState:'stagger',bruteClock:3});b.hitEnemy(b.G.boss,1e5,b.G.p,0,0,null)});await sync();
 ok('Boss defeated by host',await page.evaluate(()=>__BF3.G.boss.dead));
 const before=await status(guest);
 const repeat=await page.evaluate(()=>{__BF3.zoneClear();return qaPackets.find(p=>p.t==='campaignClear')});
 await flush();
 const paid=await status(guest);
 await guest.evaluate(pkt=>__BF3.MP.onGuestData(pkt),repeat);
 ok('Independent reward and no duplicate payment',paid[4]>before[4]&&paid[5]===1&&paid[6]&&paid[4]===(await status(guest))[4]);
 return {checks,errors};
 }finally{await page.evaluate(()=>{__BF3.MP.active=false;__BF3.MP.conns=[];});await context.close()}
})(p)}finally{await ctx.close()}}