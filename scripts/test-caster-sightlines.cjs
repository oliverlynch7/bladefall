const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C=require('../public/3d/campaign-elites.js');
const root={BFCampaignElites:C};
vm.runInNewContext(fs.readFileSync('public/3d/hostile-art.js','utf8'),{window:root});
const art=root.BF_HOSTILE_ART;
const caster=extra=>({active:true,hp:40,mid:3,ceKind:'coast_volley',campaignRole:'caster',ceState:'hunt',ceClock:0,ceSerial:0,x:0,y:0,z:0,yaw:0,h:56,...extra});
const g={zone:1,area:0,time:1,enemies:[]},p={x:0,y:0,z:233,hp:60,r:12};
const e=caster(),free=(x,z)=>({x,z,y:0});
const seen=[];
const lane=C.castingLane(g,e,p,(x,z)=>{seen.push(x);if(x<=-96)return free(x,z)});
assert.deepEqual(seen,[48,-48,96,-96]);
assert.equal(lane.x,-96);
const unused=()=>assert.fail('unexpected lane probe');
assert.equal(C.castingLane(g,e,p,unused),lane);
C.step(e,1/60,p,60,false,null,lane);
assert.equal(e.x,-1);
assert.equal(e.z,0);
assert.equal(e.yaw,0,'face the player while sidestepping');
assert.equal(e.ceState,'hunt');
C.step(e,1/60,p,60,true,null,lane);
assert.equal(e.ceState,'wind','a clear shot takes priority');
const aim=[e.ceDX,e.ceDZ,e.ceX,e.ceZ];
for(let i=0;i<40;i++)C.step(e,1/60,{...p,x:210},60,false,null,lane);
assert.deepEqual([e.ceDX,e.ceDZ,e.ceX,e.ceZ],aim);
assert.equal(e.x,-1,'no movement after committing');
assert.equal(C.castingLane(g,e,p,unused),undefined);
const c=caster();
let probes=0;
assert.equal(C.castingLane(g,c,p,()=>{probes++}),undefined);
assert.equal(probes,8,'bounded negative result');
assert.ok(!C.castingLane(g,c,p,unused));
assert.ok(C.castingLane({...g,time:1.5},c,p,free),'retry if cover changes');
assert.ok(C.castingLane(g,caster({campaignRole:null,briarRole:'hex',ceKind:'briar_hex'}),p,free));
for(const props of [{boss:true},{elite:true},{immobile:true},{encReturning:true},{ceState:'recover'},{ceState:'strike'},{stunT:1},{ceKind:'ember_ring'},{ceKind:'cliff_lunge',campaignRole:'runner'}]){
 assert.ok(!C.castingLane(g,caster(props),p,unused));
}
for(const mode of [{trial:true},{side:true},{hub:true}])assert.ok(!C.castingLane({...g,...mode},caster(),p,unused));
assert.ok(!C.castingLane(g,caster(),{...p,y:100},unused));
const runner=caster({briarRole:'runner',ceKind:'briar_runner',campaignRole:null});
C.step(runner,1/60,p,96,true);
assert.equal(runner.z,1.6);
assert.equal(runner.x,0);
const volley=caster({ceState:'strike',ceX:0,ceY:0,ceZ:0,ceDX:0,ceDZ:1,ceClock:.23});
const block={x:0,z:114,w:30,d:28,h:60};
Object.assign(g,{enemies:[volley],obstacles:[block]});
const rays=C.volleyRays(g,volley);
assert.deepEqual(rays.map(r=>r.hit),[false,true,false]);
assert.equal(rays[1].z,100);
assert.ok(C.blocked(volley,p,[block]));
assert.ok(!C.blocked(volley,p,[{...block,h:20}]));
for(const r of rays)assert.ok(C.contains(volley,{...p,x:r.x*.9,z:r.z*.9}),'drawing and attack angles agree');
for(const [extra,hit] of [[{doors:[block]},true],[{doors:[{...block,open:true}]},false],[{walls:[block]},true],[{obstacles:[{...block,y0:130}]},false]]){
 assert.equal(C.volleyRays({obstacles:[],...extra},volley)[1].hit,hit);
}
const draw=e=>{
 const points=[],point=v=>{assert.ok(v.every(Number.isFinite));points.push(v)};
 const shot={...g,enemies:[e]},before=JSON.stringify(shot);
 const strokes=art.render(shot,{quality:'low',particles:false,ribbon:(a,b)=>{point(a);point(b)},glow:point});
 assert.equal(before,JSON.stringify(shot),'art cannot affect simulation');
 assert.ok(strokes>0&&strokes<=17);
 return points;
};
assert.ok(draw(volley).some(q=>q[2]===100));
for(const ceKind of ['coast_volley','dusk_curse','briar_hex']){
 const cast={...volley,ceKind,ceX:440,ceZ:700,ceState:'wind',ceClock:.35};
 assert.ok(draw(cast).every(([x,y,z])=>Math.hypot(x,z)<50&&y>0),'windup stays on actor');
}
assert.ok(draw({...volley,ceKind:'dusk_curse'}).length>0);
const party={enemies:Array.from({length:7},()=>({...volley}))};
for(const [mode,n] of [['low',3],['high',6]])assert.equal(party.enemies.filter(q=>art.replacesCast(party,q,mode)).length,n);
console.log('Caster movement, aim, cover, draw limits and charge checks passed.');
