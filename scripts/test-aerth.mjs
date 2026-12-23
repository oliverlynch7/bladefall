import {registerHooks} from 'node:module';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
registerHooks({resolve(s,c,next){return s==='three'?{url:new URL('../public/3d/three.module.js',import.meta.url).href,shortCircuit:true}:next(s,c);}});
const [{GLTFLoader},T,{revisedClips,enemyAsset},{officerClips},{makeMimic}]=await Promise.all([
 import('../public/3d/jsm/loaders/GLTFLoader.js'),import('../public/3d/three.module.js'),import('../public/3d/enemy-motion.js'),import('../public/3d/officer-motion.js'),import('../public/3d/mimic3d.js')
]);
const types='grunt flyer emberling frostling toxling shadeling sparkling goblin bones slime slimelet caster charger mimic dustjackal cragspitter galewisp thornboar sporeback sentinel revenant bosscrystal frostshell frostlobber magmaskit embertotem blinkstalker voidtether sunpriest marblestatue siegeknight royalarcanist brute warden archer sorcerer colossus king tyrant marblecolossus officer-shield officer-spear prison_pike prison_guard prison_hound prison_vessel prison_bell prison_maw prison_unbound'.split(' ');

const {bindPerformance,performanceState,act,resetPerformance}=await import('../public/3d/enemy-performance.js');
const {enemyActionState}=await import('../public/3d/enemy-action-state.js');
globalThis.window={};
const moves=new Set(),flat=[];
let samples=0;
for(const type of types){
 let g;if(type==='mimic')g=makeMimic();else{const d=await readFile(new URL('../public/3d/'+enemyAsset(type).replace('./',''),import.meta.url));g=await new GLTFLoader().parseAsync(d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength),'');}
 const root=g.scene,bones=[];root.traverse(o=>{if(o.isBone||/^mimic(Jaw|Body|Arm[LR])$/.test(o.name))bones.push(o);});
 const original=g.animations.map(c=>{c.name=c.name.split('|').pop();return c;});
 let clips=g._revisedAnimations||revisedClips(root,type,original);if(type.startsWith('officer-'))clips=officerClips(root,type.slice(8),clips);

 const rec={root,type},mix=new T.AnimationMixer(root);
 bindPerformance(rec);
 const e={x:0,z:0,y:0,h:55,yaw:0,type,hp:90,maxHp:90};
 const next=clips.filter(c=>c.name.startsWith('Windup'));
 let changed=false;
 for(const clip of next){
  const action=mix.clipAction(clip);mix.stopAllAction();action.reset().setLoop(T.LoopOnce,1).play();
  const move=clip.name.split('_')[1]||(/charger|brute/.test(type)?'windT':'meleeW');
  for(let j=0;j<=12;j++){
   action.time=clip.duration*j/12;mix.update(0);
   const base=bones.map(b=>b.quaternion.clone());
   const scale=root.scale.clone();
   const a=performanceState(rec,e,{phase:'Windup',key:move,remaining:(13-j)/13},1/12,{p:{x:50,z:0}});
   moves.add(a.key);act(rec,e,false);
   for(const [i,b] of bones.entries()){
    assert(Math.abs(b.quaternion.length()-1)<1e-5,type+' invalid pose');
    if(!b.quaternion.equals(base[i]))changed=true;
   }
   if(!root.scale.equals(scale))changed=true;
   resetPerformance(rec);
   for(const [i,b] of bones.entries())assert(b.quaternion.equals(base[i]),type+' accumulated pose');
   assert(root.scale.equals(scale));samples++;
  }
 }
 if(!changed)flat.push([type,bones.map(b=>b.name)]);
 mix.stopAllAction();mix.uncacheRoot(root);
}
assert.deepEqual(flat,[]);
for(const [e,key] of [[{frostOfficer:'spear',offClock:1,offState:'wind'},'thrust'],[{marbleGuardian:true,mcClock:1,mcState:'wind',mcKind:'hammer'},'hammer'],[{finalKing:true,akState:'wind',akClock:2,akKind:'line'},'beam']]){
 const a=enemyActionState(e);assert.equal(a.move,key);assert.equal(a.phase,'Windup');
}
console.log('Verified '+samples+' wind-up samples on '+types.length+' rigs and '+moves.size+' styles. Pose layers release without drift.');

// The pause contract is local. Killing or skipping must release it. Loading an already active
// boss may leave the drop timer one floating-point step below zero.
const noop=()=>{},div=()=>({classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},style:{setProperty:noop},dataset:{},querySelector:()=>({}),append:noop,replaceChildren:noop});
const nodes=new Map(),document={body:div(),getElementById(id){if(!nodes.has(id))nodes.set(id,div());return nodes.get(id)}};
let ms=100;
const windowMock={};
vm.runInNewContext(await readFile('public/3d/aerth.js','utf8'),{window:windowMock,document,performance:{now:()=>ms},innerWidth:1280,innerHeight:720});
const api=windowMock.BFAerth;
for(const [mp,reduce] of [[true,false],[false,true],[false,false]]){
 const boss={boss:true,type:'brute',active:true,hp:100,maxHp:100,x:0,z:0,h:115,dropT:-1e-16};
 const g={p:{x:0,z:260,hp:100},boss,enemies:[boss],time:1,area:-1};
 const frame=()=>api.frame(g,true,mp,{reduceMotion:reduce},'outskirts');
 frame();assert.equal(api.hold(g),!mp&&!reduce);
 if(api.shot){
  assert(api.camera(g).from.every(Number.isFinite));api.stop();assert(!api.hold(g));frame();assert(!api.shot);
  boss.hp=38;boss.windT=.4;frame();assert(!api.shot,'never interrupt the committed cast');
  boss.windT=0;frame();assert(api.shot.phase);ms+=1550;frame();assert(!api.shot);
 }
 g.p.dodgeTimer=.18;ms+=1000;assert(api.evade(g));assert(!api.evade(g),'one reward per roll');
 api.hit(g,boss,g.p,'ice',true,false);
 assert(api.events.some(q=>q.kind==='frost'&&q.crit));
 ms+=3600;frame();assert.equal(api.events.length,0);
}
console.log('Solo, co-op and reduced-motion timing, wind-up priority, dodge and elemental event lifetime passed.');
