const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');

// Exercise the real dive, including the cameras and control edges. Stub only
// the art, audio and DOM. Movement through the openings is tested in-browser.
(async()=>{
 const T=await import('../public/3d/three.module.js');
 const {sunkenFleet}=await import('../public/3d/sunken-fleet.js');
 const noop=()=>{},element=()=>({dataset:{},style:{},classList:{toggle(name,on){this[name]=on}}});
 global.document={createElement:element};
 const bell=[-751,165,-93],pearl=[775,158,-239],temple=[1,133,-915];
 function dive(reef=false){
  const edges=new Set(),pivot=new T.Group(),mark=element(),leave=element(),room={querySelector:()=>leave};
  const display={},keys={append:noop};
  const group=(x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);return g};
  const game=sunkenFleet({
   room,mark,keys,meta:{},record:{reef},held:new Set(),edges,group,pack:noop,piece:group.bind(null,0,0,0),
   scene:new T.Scene(),cam:new T.PerspectiveCamera(56,16/9,3,6700),clips:{},
   rig:()=>({pivot,model:new T.Group(),play:noop,mixer:{update:noop}}),
   bind:noop,button(parent,textContent){
    const b={...element(),textContent};
    if(parent===room)display.action=b;
    if(textContent.startsWith('R ·'))display.cycle=b;
    return b
   },
   header(tag,title,text){display.tag=tag;display.text=text},
   announce(text){display.msg=text},finish:noop,chime:noop,haunt:()=>true,
   returnTo(dest,full){display.returned=[dest,full]}
  });
  function step(pos,key){
   if(pos)pivot.position.set(...pos);
   if(key)edges.add(key);
   game.step(0,1,0,0);edges.clear();
  }
  step();
  assert(display.action.hidden);
  return {display,step,mark,leave,game}
 }
 for(const order of [[bell,pearl,temple],[pearl,bell,temple],[bell,temple,pearl],[temple,bell,pearl],[temple,pearl,bell],[pearl,temple,bell]]){
  const [one,two,three]=order;
  const {step,display:d,mark,leave,game}=dive();
  step(one);assert.match(d.action.textContent,/Take light/);
  step(one,'KeyE');assert.match(leave.dataset.note,/reset/);
  if(one!==temple)assert(d.action.classList.shortcut);else assert(d.action.hidden);
  const target=d.text;step(null,'KeyR');assert.notEqual(d.text,target);step(null,'KeyR');assert.equal(d.text,target);
  step(two,'KeyE');assert(d.cycle.hidden);
  const last=d.text;step(null,'KeyR');assert.equal(d.text,last);
  step([0,144,-553]);assert.match(d.tag,/current/);assert.match(d.text,/2 \/ 3 lights/);assert(mark.textContent);
  step(three,'KeyE');assert.equal(leave.dataset.note,'');assert.match(d.text,/claim your gold/);
  assert(!d.returned&&!mark.textContent&&!d.cycle.hidden);
  assert(d.action.hidden||!d.action.classList.shortcut);
  step([0,140,-790]);assert(!mark.textContent&&d.action.hidden);
  step(null,'KeyR');assert.match(mark.textContent,/Rudder exit/);
  step(null,'KeyR');assert.match(mark.textContent,/Cave exit/);
  if(three===temple)game.surface();else step(three,'KeyE');
  assert.deepEqual(d.returned,[three===bell?'wreck':three===pearl?'cave':'shore',true]);
 }
 const replay=dive(true);
 for(const point of [bell,pearl,temple])replay.step(point,'KeyE');
 assert(!replay.mark.textContent&&replay.display.action.hidden);
 assert.match(replay.display.text,/Dive complete/);assert.doesNotMatch(replay.display.text,/gold/);
 const crew=dive();
 crew.step(bell,'KeyE');crew.step([-751,125,211]);
 assert.match(crew.display.action.textContent,/lantern/);crew.step(null,'KeyE');
 assert(crew.display.action.hidden);assert.match(crew.display.msg,/Drowned Bell/);
 crew.step(bell,'KeyE');assert.deepEqual(crew.display.returned,['wreck',false]);
 console.log('All six dive orders, current, exit markers, lantern and replay passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

// A shortcut or early return cannot award Tideglass. Check reload and bonuses
// against the same visitTides callbacks used in the campaign.
{
 const entry=fs.readFileSync(require.resolve('../public/3d/index.html'),'utf8');
 let room,record={},gold=0,saves=0,toast;
 const state={
  G:{expedition:{dive:true},p:{r:12}},MP:{active:false},mode:'play',meta:{},testActive:false,
  inShipwreck:()=>true,BFSiege:{finishBreaker(){}},BFRoad:{book:()=>record},
  window:{__deepRoom:async opts=>{room=opts}},document:{querySelector:()=>null},
  beginPause(){},showGameUI(){},releaseKeyboard(){},resumePlay(){state.mode='play'},
  floorAt:(x,z,r,h)=>h-34,resolveObstacles(){},
  awardGold(base){const n=Math.round(base*1.12);gold+=n;return n},
  persist(){saves++},toast(text){toast=text}
 };
 vm.runInNewContext(entry.slice(entry.indexOf('function visitTides('),entry.indexOf('function expeditionKit(')),state);
 const dive=(dest,full)=>{
  state.visitTides('reef');assert(room?.valid());
  room.returnTo(dest,full);room.close();assert(!room.valid());
  room.returnTo(dest,true);assert.equal(state.mode,'play');
 };
 for(const dest of ['shore','cave','wreck'])dive(dest,false);
 assert.deepEqual([gold,saves,record.reef],[0,0,undefined]);
 dive('cave',true);assert.match(toast,/840 gold/);
 record=JSON.parse(JSON.stringify(record));toast='';
 for(const dest of ['shore','cave','wreck'])dive(dest,true);
 assert.deepEqual([gold,saves,record.reef,toast],[840,1,true,'']);
 console.log('First return pays once, including gold bonuses. No early or duplicate rewards.');
}
