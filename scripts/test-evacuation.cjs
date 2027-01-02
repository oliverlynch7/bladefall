// First-clear cinematics should remember exactly who made the trip.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{};
let caption;
const el=()=>({append(child){this.children.push(child)},children:[],remove:noop,classList:{add:noop,remove:noop}});
const env={addEventListener:noop,document:{createElement:el,body:{append(node){caption=node.children[1].textContent}}}};
env.window=env;
vm.runInNewContext(fs.readFileSync('public/3d/homecoming.js','utf8'),env);
const h=env.BFHomecoming,meta={bellbridge:true,zoneDone:{},camMode:'far'};
for(const awning of [false,true])for(const rescue of [false,true]){
 const flags=Object.freeze({'event.home.awning':awning,'beth.rescued':rescue});
 const g={storyState:{flags},p:{x:0,z:0},area:-1,bruteArena:{},portal:{z:0}};
 h.step(g,1/60,meta,noop,noop);
 const group=h.evacuees(g);
 assert.deepEqual(group,g.gateWelcome.people);
 const ids=Array.from(group,a=>a[0]);
 assert.deepEqual(ids,['thomas',...(awning?['roadbaker','townkite','townskip']:['roadcook']),...(rescue?['beth','bethBrother']:[])]);
 const positions=[[0,0]];
 for(const [,x,z] of group){
  assert(Math.abs(x)<=54);
  assert(positions.every(([a,b])=>Math.hypot(a-x,b-z)>46));
  positions.push([x,z]);
 }
 const city={hub:true,hubArt:{city:{}},p:{x:1120,z:2000}};
 h.arrive(city,0,230,null,2,group);
 caption=null;
 city.transit={};h.step(city,1/60,meta,noop,noop);
 assert.equal(caption,null);
 city.transit=null;h.step(city,1/60,meta,noop,noop);
 assert.equal(caption.includes('May'),awning);
 assert.equal(caption.includes('Beth'),rescue);
 assert(h.presenting(city));
 env.BFChestReveal={pending:true};
 assert(h.camera(city,'play',meta));
 city.p.z-=55;
 assert(!h.camera(city,'play',meta));
 h.step(city,3.4,meta,noop,noop);
 assert(!h.presenting(city));
 assert(env.BFChestReveal.pending);
 h.step(city,10,meta,noop,noop);
 h.arrive(city,1,300,null);
 h.step(city,.2,meta,noop,noop);
 assert(!/May|Beth/.test(caption));
}
assert.equal(h.evacuees({}).length,2);
console.log('All four gate parties, spacing, city arrival, skip and next chapter checked.');
