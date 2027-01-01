// Real class permissions, both hybrid trainings and safety while in motion.
const assert=require('node:assert/strict');
const R=require('../public/3d/road-legacy.js');
function scene(zone,cid){
 const [kind,label,[x,z,y],end,gate]=R.crossings[zone],flags={},enemies=[];
 const p={x:x+(kind==='ranger'?110:42),z,y,onGround:true,hp:70};
 const g={zone,area:0,p,time:0,enemies,storyState:{flags},_wild:{scene:enemies,place:{title:'Found'}}};
 const m={classId:cid,fieldBook:{road:R.read()}};
 const api={pose(){},cancel(){},className:k=>k,spark(){},save(){},landing:()=>true,clear:()=>true,go:q=>Object.assign(p,q)};
 const tick=(dt=.15)=>{g.time+=dt;R.partyTick(g,m,api)};
 const use=()=>R.interact(g,api)?.act();
 if(gate){tick();assert.equal(g._road.path,null);flags[gate]=true}
 tick();return {m,g,p,api,v:g._road.path,tick,use};
}
const expected={
 warrior:'w',monk:'w',berserker:'w',paladin:'wm',reaper:'wm',ninja:'wr',bladedancer:'wr',pirate:'wr',
 ranger:'r',skylancer:'r',beastmaster:'r',warlock:'rm',
 mage:'m',stormcaller:'m',healer:'m',pyromancer:'m',chronomancer:'m',necromancer:'m'
};
assert.deepEqual(Object.keys(R.families).sort(),Object.keys(expected).sort());
for(const [cid,skills] of Object.entries(expected))for(const zone of [0,1,2])for(const weapon of [null,{art:'sword'},{art:'wand'}]){
 const {p,g,v,tick,use,m}=scene(zone,cid);
 const before=JSON.stringify(g.storyState);
 p.weapon=weapon;use();tick(1.6);
 if(zone===0){use();tick(1)}
 const ok=skills.includes(v.kind[0]);
 assert.equal(v.opened,ok,cid+' '+v.kind);
 assert.equal(R.book(m).shortcuts,ok?1<<zone:0);
 assert.equal(JSON.stringify(g.storyState),before);
 if(ok){Object.assign(p,v.a);use();assert.equal(p.z,v.z.z);use();assert.equal(p.z,v.a.z)}
}
{
 const {api,p,g,v,tick,use}=scene(1,'pirate');
 p.x=v.a.x+24;assert.equal(R.interact(g,api).trail.move,true);assert.match(R.interact(g,api).label,/Step back/);use();tick(1);assert(!v.opened);
 p.x+=81;api.clear=()=>false;assert(!R.interact(g,api));
 api.clear=()=>true;use();api.clear=()=>false;tick(1);assert(!v.opened);
 api.clear=()=>true;
 assert.match(R.interact(g,api).trail.prompt,/Shoot the ladder rope/);
 use();tick(1);assert(v.opened);
 assert.equal(R.guidance(g),'Walk to the lowered ladder');
 p.x=v.a.x+45;assert.equal(R.guidance(g),undefined);
 assert.equal(R.interact(g,api).trail.prompt,'Cross to Found');
 use();assert.equal(R.interact(g,api).trail.back,true);
 use();p.x=v.a.x+120;tick(7);assert.equal(R.guidance(g),undefined);
}
{
 const {api,p,g,v,tick,use,m}=scene(0,'mage');
 const hint=()=>R.interact(g,api).trail;
 assert.equal(hint().note,'Requires Warrior training');
 use();tick();assert.match(hint().note,/paladin/);assert.doesNotMatch(hint().note,/warlock/);
 assert(!v.opened);p.x+=90;tick();p.x-=90;tick();assert.equal(hint().prompt,'Check eligible classes');
 m.classId='paladin';tick();assert.match(hint().prompt,/orchard wall/);
 use();tick(1);assert.match(hint().prompt,/again/);assert(!v.opened);
}
// The spring asks for movement while ringing. Missing the window must
// bring the bell back without changing the excursion's discovery state.
{
 const wild=require('../public/3d/excursions.js');
 const {g,p,api}=scene(1,'ranger');
 Object.assign(g._wild,{zone:1,area:0,folk:[],home:{x:20,z:10},
   place:{x:p.x,z:p.z-68,y:p.y,kind:'falls'}});
 api.say=()=>{};
 const bell=()=>wild.interaction(g,{},api);
 bell().act();assert.equal(bell().trail.move,true);
 g.time+=6;assert(!bell().trail);assert(!g._wild.found);
 assert.equal(bell().label,'Sound the hidden bell');
}
for(const action of ['walk','jump','change','die','obstruct']){
 const {g,p,v,tick,use,m,api}=scene(2,'healer');
 use();tick(.7);assert(v.phase>.3&&!v.opened);assert.match(R.guidance(g),/Keep still/);
 if(action==='walk')p.z+=12;
 if(action==='jump')p.onGround=false;
 if(action==='change')m.classId='warrior';
 if(action==='die')p.dead=true;
 if(action==='obstruct')api.clear=()=>false;
 tick(1);assert.equal(v.phase,0);assert(!v.opened);assert.equal(R.guidance(g),undefined);
}
for(const zone of [3,6]){
 const {g,p,v,tick,use,api}=scene(zone,zone===3?'ranger':'monk');
 const o=v.other;Object.assign(p,o.a);p.x+=zone===3?120:45;
 use();tick(2);if(!v.opened){use();tick(2)}
 assert(v.opened&&o.opened);assert.deepEqual(v.z,o.z);
 const original=p.z;api.landing=()=>false;use();assert.equal(p.z,original);
 const stale=R.interact(g,api);api.landing=()=>true;g.enemies=[];stale?.act();assert.equal(p.z,original);
}
console.log('18 classes × 3 techniques × 3 loadouts, interruptions, sight lines, dual approaches and stale scenes passed.');

const journey=require('../public/3d/campaign-journey.js');
const westGarden=[[0,-1400,200],[-800,-1550,160],[-1450,-1740,180],[-1620,-2140,180],[-1390,-2370,200]];
const guide=(p,key)=>journey.guide({p,zone:6,area:0,storyState:{flags:{'pc.court':true}},court:{walks:{westGarden}}},{key});
for(const key of ['pc.west.lower','pc.west.upper']){
 for(let i=1;i<=3;i++){
  const [x,z,y]=i===1?[-1200,-1070,80]:westGarden[i-1];
  const next=guide({x,y,z},key);
  assert.deepEqual([next.x,next.z,next.y],westGarden[i]);
 }
 assert(!guide({x:-981,y:340,z:-2475},key).journeyVia);
}
assert(!guide({x:1390,z:-1880,y:180},'pc.east.lower').journeyVia);
console.log('Sunspire west garden approach follows the ramp instead of the upper balcony.');
