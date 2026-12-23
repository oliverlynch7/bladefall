// Optional field rooms. Only recovered records and the chosen hearth color are persistent.
// Never write coordinates from an interior to the campaign, a peer or a checkpoint.
(function(root){
'use strict';
const rooms=[
 ['The cider cellar','Apples were stacked here for winter. Beneath the empty baskets, a smaller hand has drawn two pairs of marks on a beam.','The orchard families marked which root cellars could shelter a wagonload of children.','cellar','#ffc267','The Toll Collector'],
 ['Quarry underpass','A worn rope snakes into the rock. A pulley squeals somewhere beyond the bend.','Three sets of boot prints lead up the slope. Only the guards walked back down.','cave','#69d3cb','Shale Stalker'],
 ['The empty watchhouse','Rain slips through the shattered roof. A folded warrant lies beneath a gauntlet.','The gaoler listed every prisoner by number. Someone pencilled their names back in.','keep','#ac9aff','The Turnkey'],
 ['The blue tunnel','The last keeper of this shelter left the stove alight. Two trails vanish into the ice.','A researcher scratched a warning into the ice. A body that comes back through the Gate may still have someone waiting inside it.','cave','#76dfff','Rime Hunter'],
 ['Forgotten foundry','The production marks end halfway through a shipment. One ingot is cold enough to touch.','A smith slipped a flaw into the Legion’s spearheads. Each bears the same small notch beneath the socket.','forge','#fa8b4e','Ash Marshal'],
 ['The drowned passage','The tide has washed the mortar from this sea cave. A length of chain has rusted into the floor.','A sailor’s tally records every time the chains were tightened. The creature fought hardest when it heard the winch.','cave','#60dcca','The Salvager'],
 ['The sealed reading room','Dust lies thick on a desk made for two. Sunlight still finds its way through the painted glass.','The librarians saved the names of everyone who asked the orb a question. No second entry bears the same name.','library','#ffe09b','The Indexer'],
 ['A chamber under the stair','The plaster has fallen away. Someone pushed a letter into a crack in the stone.','“He knew the tune we used to sing. He knew the way home. Why did he only ask me to follow him back?”','keep','#d395ff','The Last Escort']
];
// Each lock has a paired action and a short alternate approach.
const locks=[
 ['Lift the press','Turn the cider screw','Crawl through the service passage','A trail of apples ends at a wooden hatch.'],
 ['Pull the handle','Turn the wheel','Slip down the ore chute','A loose plank rattles beside the rail.'],
 ['Lower the pennant','Ring the watch bell','Open the prisoners’ escape hatch','Follow the footprints by the wall.'],
 ['Light the brazier','Release the hot water','Follow the steam vent','The frozen boards near the entrance are starting to thaw.'],
 ['Work the bellows','Cool the casting','Take the ash chute','The coal shovel points to the ash chute.'],
 ['Drop the anchor','Drain the sluice','Swim under the wall','Bubbles are rising from a flooded hatch.'],
 ['Align the blue lens','Align the gold lens','Push aside the false shelf','One shelf stands alone, away from the reading lamps.'],
 ['Raise the standard','Turn the broken crown','Take the servants’ stairs','Faded purple carpet leads to a sealed stair.']
];
const ids=['outskirts','hollow','keep','frost','ember','abyss','palace','castle'];
function read(v){
 const pages=Array.isArray(v?.pages)?v.pages.filter(i=>Number.isInteger(i)&&i>=0&&i<8):[];
 return {pages:[...new Set(pages)],color:[0,1,2].includes(v?.color)?v.color:0};
}
function state(m){
 const book=m.fieldBook||(m.fieldBook=root.BFDeeds.read());
 return book.refuge??=read();
}
function home(g){return !!g?.hub&&!g.riftHall&&!g.sparringRoom&&!g.arena&&!g.escape}
const lodge={x:237,z:427,y:0};
function door(g,m){
 if(home(g))return lodge;
 const w=g?._wild,q=w?.place;if(!q||g.area!==0||w.scene!==g.enemies||w.party||!w.found)return;
 return w.door??(w.door={x:q.x,y:q.y,z:q.z-42});
}
function memo(g,m,api){
 const w=g._wild,q=w?.place;
 if(!q||w.scene!==g.enemies||g.area!==0||api.party)return;
 const cleared=!!m.zoneDone?.[ids[g.zone]];
 w.resettled=cleared;
 if(cleared&&!w.welcome&&g.time>3&&!root.BFHubDialogue?.active){
  w.welcome=true;
  const messages=['Thomas left four fresh marks on the doorpost.','Caleb’s people are carrying supplies up the trail again.','The prisoners have left their numbers on the wall.','Ellis’s trail is marked with amber lamps.','The smiths are forging tools for the journey home.','The sailors have cut the last shackles loose.','The reading lamps are burning again.','The gatehouse belongs to the living again.'];
  api.say('Welcome back, '+(m.heroName||'traveller'),messages[g.zone],q.color);
 }
 // An optional, deterministic visitor on the return journey. Not an exit requirement.
 if(!cleared||w.wandered||g.time<8||g.p.downed||g.p.dead||g.p.hp<=0||g.p.dragonRide||g.area!==0||g._winPending)return;
 const d=Math.hypot(g.p.x-q.x,g.p.z-q.z);
 if(d>560||d<260||Math.abs(g.p.y-q.y)>65||!api.clear(g.p,q))return;
 if(((g.runSeed>>>4)+g.zone)%(w.found?3:5))return;
 w.wandered=true;
 const e=api.visitor(q,rooms[g.zone][5]);
 if(e){w.visitor=e;api.say('A traveller’s warning',e.label+' has been sighted near '+q.title+'.',q.color)}
}
function interact(g,m,go){
 const p=g.p,at=door(g,m);if(!p||p.downed||p.dead||p.dragonRide||!p.onGround||!at||Math.abs(p.y-at.y)>31)return;
 const isHome=home(g),label=isHome?'Enter your lodge':('Explore '+rooms[g.zone][0].replace(/^(The|A) /,v=>v.toLowerCase()));
 if(!isHome&&g.enemies.some(e=>!e.dead&&e.active&&Math.hypot(p.x-e.x,p.z-e.z)<265))return;
 if(Math.hypot(p.x-at.x,p.z-at.z)>(isHome?91:59))return;
 return {x:at.x,z:at.z,y:at.y+78,label,act:()=>{if(door(g,m)!==at||Math.hypot(p.x-at.x,p.z-at.z)>105||p.dead||p.downed||!p.onGround||Math.abs(p.y-at.y)>31)return;
   if(!isHome&&g.enemies.some(e=>!e.dead&&e.active&&Math.hypot(p.x-e.x,p.z-e.z)<265))return;
   go(isHome?-1:g.zone)}}
}
function choose(s,kind){
 if(kind==='lever'||kind==='wheel')s[kind]=true;
 if(kind==='vent')s.tunnel=true;
 s.open=!!(s.lever&&s.wheel||s.tunnel);
 return s.open;
}
function archive(m,i){
 if(!rooms[i]||!Number.isInteger(i))return false;
 const s=state(m);if(s.pages.includes(i))return false;
 s.pages.push(i);return true;
}
root.BFRefuge={read,state,rooms,locks,ids,lodge,home,door,memo,interact,choose,archive};
if(typeof module!=='undefined')module.exports=root.BFRefuge;
})(globalThis);
