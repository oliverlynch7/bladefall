'use strict';
const assert=require('node:assert/strict');
const R=require('../public/3d/refuges.js'),A=require('../public/3d/attire.js'),H=require('../public/3d/hearth.js');
const D=require('../public/3d/deeds.js'),E=require('../public/3d/campaign-elites.js');
const m={fieldBook:D.read({paths:{mage:{first:3}},secrets:[1,1,2]})},chest={slot:'chest',type:'warding',rarity:'epic',defense:33};
const p={gear:{chest},onGround:true,x:1,y:0,z:2,hp:40},g={p,time:3,zone:1,area:0,enemies:[]};
assert.equal(m.fieldBook.paths.mage.first,3);
assert.deepEqual(m.fieldBook.secrets,[1,2]);
assert.deepEqual(R.ids,D.trophies.map(t=>t[0]));
assert.equal(A.current(m,p)[1],'warding.epic');
D.record(g,m,chest);D.record(g,m,{...chest,type:'vigor',rarity:'legendary',name:'Red armor'});
const style=m.fieldBook.attire;
style.chosen[1]='vigor.legendary';style.aura='dawn';
assert.equal(A.current(m,p)[1],'vigor.legendary');
assert.equal(p.gear.chest.type,'warding');assert.equal(p.gear.chest.defense,33);
assert.deepEqual(A.current({...m,showArmor:false},p),[]);
assert.equal(A.read({chosen:['vigor.epic'],aura:'bad'}).chosen[0],'');
assert.equal(A.read({aura:'bad'}).aura,'none');
assert.deepEqual(A.pack(['<div>','swift.rare','x.legendary',42]),['','swift.rare','','','']);
assert.deepEqual(R.read({pages:[-1,0,1,1,2.3,8,{}],color:8}),{pages:[0,1],color:0});
for(let i=0;i<R.rooms.length;i++){
 assert.equal(R.archive(m,i),true);assert.equal(R.archive(m,i),false);
}
const copy=D.read(JSON.parse(JSON.stringify(m.fieldBook)));
assert.deepEqual(copy.refuge.pages,[0,1,2,3,4,5,6,7]);
assert.deepEqual(copy.attire,style);
for(const [n,step] of [[0,0],[2,1],[4,1],[5,2],[8,3]]){
 const rank=A.polish({fieldBook:{refuge:{pages:copy.refuge.pages.slice(0,n)}}});
 assert.equal(rank,step);assert.equal(A.cloth('warding.legendary',rank).etch,step);
 assert.equal(A.cloth('warding.epic',rank).etch,0);
}
assert.equal(R.locks.length,R.rooms.length);
for(const [first,last] of [['wheel','lever'],['lever','wheel']]){
 const lock={};assert.equal(R.choose(lock,first),false);assert.equal(R.choose(lock,first),false);
 assert.equal(R.choose(lock,last),true);
}
assert.equal(R.choose({},'vent'),true);
g._wild={scene:g.enemies,found:true,place:{x:1,z:44,y:0}};
let room;const open=()=>R.interact(g,m,v=>room=v);open().act();assert.equal(room,1);
const pending=open();room=null;
g.enemies.push({active:true,hp:20,x:10,z:12});pending.act();assert.equal(room,null);g.enemies.pop();
g._wild.party=true;assert.equal(open(),undefined);g._wild.party=false;
g.enemies.push({active:true,hp:42,x:11,y:0,z:12});assert.equal(open(),undefined);
const e=g.enemies[0];
H.evade(g);assert.equal(H.counter(g,e,p,false),1.16);assert.equal(H.counter(g,e,p,true),1);
assert.equal(H.counter(g,{boss:true},p,false),1.07);assert.equal(H.counter(g,e,{},false),1);
let mana=0;H.answer(g,e,{text(){},mana(n){mana+=n}});assert.equal(mana,4);
assert.equal(H.counter(g,e,p,false),1);H.evade(g);g.time+=1.2;assert.equal(H.counter(g,e,p,false),1);
H.evade(g);assert.equal(H.counter({...g,enemies:[]},e,p,false),1);
assert.equal(H.school({el:'fire'},null,true),'ice');assert.equal(H.school({el:'ice'},null,true),'fire');
const committed={...e,meleeW:.3},boss={...e,boss:true};
g.enemies.push(committed,boss);H.shatter(g,{x:0,y:0,z:0,kind:2},true,()=>true);
assert.ok(e.exposed>0);assert.equal(committed.exposed,undefined);assert.equal(boss.exposed,undefined);
const lancer={x:0,z:0,y:0,yaw:Math.PI/2,ceKind:'keep_lance',campaignRole:'guard',ceState:'hunt',ceClock:0,ceSerial:0,_route:[{x:88,z:0}],_facingRoute:true};
const player={x:67,z:65,y:0,r:12,hp:25};
E.step(lancer,.016,player,90,true);
assert.equal(lancer.ceState,'hunt');assert.equal(lancer._facingRoute,false);
for(let i=0;i<100&&lancer.ceState==='hunt';i++)E.step(lancer,.016,player,90,true);
assert.equal(lancer.ceState,'wind');
const dx=lancer.ceDX;
E.step(lancer,.016,{...player,x:-67},90,true);
assert.equal(lancer.ceDX,dx);
const canyon=require('../public/3d/lost-canyon.js'),story=require('../public/3d/story-state.js');
const book=require('../public/3d/story/lost-canyon.json');
let state=story.create(),seq=0;
function action(type,fields={}){
 const step=story.transact(state,book,{type,id:'ward-route-'+ ++seq,...fields});
 state=step.state;return step.changed;
}
const talk=choice=>action('choose',{choice,line:state.conversation?.node});
assert.ok(action('open',{npc:'ward'}));assert.equal(talk('bluff'),false);
assert.ok(talk('ask'));assert.ok(talk('back'));action('close');
const at=(x,z)=>canyon.destination({p:{x,z,y:140},storyState:state,storyNpcs:[{id:'ward'},{id:'ruth'}],storyObjects:[{key:'lc.orders'}]});
assert.equal(at(-90,-750).navLabel,'Lift landing');assert.equal(at(-60,-320).navLabel,'West walk');
assert.equal(at(-390,-370).key,'lc.orders');assert.ok(action('world',{key:'lc.orders'}));
assert.equal(at(-631,-629).navLabel,'West walk');assert.equal(at(-435,-405).navLabel,'Lift landing');
assert.equal(at(-72,-330).id,'ward');assert.ok(action('open',{npc:'ward'}));assert.ok(talk('orders'));action('close');
assert.equal(at(-90,-750).navLabel,'Through the holding gate');assert.equal(at(0,-1340).id,'ruth');
assert.ok(action('open',{npc:'ruth'}));assert.equal(talk('curt'),false);assert.ok(talk('help'));assert.ok(state.flags['lc.rescue']);
state=story.create();assert.ok(action('world',{key:'lc.force'}));assert.ok(state.flags['lc.gate.fight']);
console.log('Homecoming gear, records, rooms, counter windows, cover and lance timing passed');
