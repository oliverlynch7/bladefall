// Data and state tests only. Physical reach and rendered views get separate
// checks in the browser against the built campaign.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx=vm.createContext({});
for(const script of ['living-events','lost-bell','deeds']){
 vm.runInContext(fs.readFileSync(require.resolve('../public/3d/'+script+'.js'),'utf8'),ctx);
}
const {BFMarch:events,BFLostBell:bell,BFDeeds:deeds}=ctx;
assert.equal(deeds.read().march,0);
assert.equal(deeds.read({march:255}).march,255);
assert.equal(deeds.read({march:1088}).march,255);
assert.equal(deeds.read({tide:31}).tide,31);
assert.equal(deeds.read({tide:-6}).tide,0);
assert.match(bell.hint({fieldBook:{tide:2}}),/storehouses/);
assert.match(bell.hint({fieldBook:{tide:5}}),/Canyon/);
assert.match(bell.hint({fieldBook:{tide:7}}),/wreck/);
assert.match(bell.hint({fieldBook:{tide:31}}),/home/);
for(let i=0;i<16;i++){
 const seat=o=>o;
 const r={scene:[],i,rides:[]};
 const n=i/2;
 events.install(r,seat,{});bell.install(r,seat);
 assert.equal(!!r.bellClue,[2,4,10].includes(i));
 if(i%2){assert.equal(r.march,undefined);continue;}
 const used={i,rides:[]};events.install(used,seat,{march:1<<n});assert(!used.march);
 const m=r.march;
 assert(m&&m.n===n&&m.from&&m.label);
 const p={...m.from,onGround:true,hp:1},g={area:0,p,expedition:r,enemies:r.scene};
 const api={near:()=>true,chime(){},notice(){},wave(){},cue(){},result(){},win(x){assert.equal(x,n);awards++}};
 let awards=0;
 const use=()=>events.interact(g,api)?.act();
 g.hub=true;assert(!events.interact(g,api));g.hub=false;
 g.voyage={};assert(!events.interact(g,api));g.voyage=null;
 g.enemies=[];assert(!events.interact(g,api));g.enemies=r.scene;
 const stale=events.interact(g,api);
 assert(stale);use();
 if(n===3||n===4){
  assert(!r.active);events.tick(g,5,api);use();assert(!r.active);
  use();assert(r.active);
  for(let k=0;k<605&&r.active;k++)events.ride(g,r.active,1/60,{},api);
  assert(!m.done&&!m.running&&!r.active&&!awards);
  assert(p.onGround&&Number.isFinite(g.lastSafe.z));
  events.tick(g,5,api);Object.assign(p,m.from);use();use();
  assert(r.active);
 }
 assert(m.running);
 for(let k=0;k<2080&&m.running;k++){
  if(r.active){
   const o=events.obstaclesAt(m,m.tries);
   const jump=o.jump&&events.obstacles[m.tries]-m.f<.05&&m.jump<=0;
   events.ride(g,r.active,1/60,{jx:-o.side,jumpEdge:jump},api);
  }else{
   if(n===1||n===7||n===0)Object.assign(p,m.q);
   if(n===6)Object.assign(p,m.points[m.hits+1]);
   if(n===1||Math.abs(m.aim-m.mark)<.16)use();
   events.tick(g,1/60,api);
  }
 }
 assert(m.done,m.title);assert.equal(awards,1);
 stale.act();assert(!m.running);assert(!events.interact(g,api));
}
console.log('Eight bonuses, retry, completed saves, stale prompts and ninth bell clues passed.');
