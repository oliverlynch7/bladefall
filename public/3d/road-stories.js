/* Left on the road. Each physical scene has a before and an after.
   Local observations are independent of multiplayer quest flags and loot rolls. */
(function(root){
 const records=[
  ['Flour on the road','Flour runs from a split sack to a row of little heel prints. The prints turn back for a wooden horse.','The baker has turned the flour cart into a breakfast stall. The little horse sits on the counter.','roadbaker',-550,765,0],
  ['The high line','A hunter’s pack hangs well above the mud. Something has bitten clean through the lower straps.','Three dry packs hang from the line. Someone is teaching the children to tie a higher knot.','roadtrader',-407,-310,0],
  ['A broken axle','The wheel broke under iron restraints. Two sets of bare footprints leave the road here.','The carriers have fitted a new wheel. The first load is blankets for the pass.','roadmason',110,-325,0],
  ['The tally rail','Every notch on the rail is a day in the pens. The last five have been cut with a spoon.','The rail has become a bench. Its maker left the tally facing up.','roadcook',208,-210,220],
  ['Three bowls','Three bowls are laid out in a roofless guardhouse. A Legion arrow has pinned the tablecloth down.','Someone patched the roof with shield boards. Steam rises from all three bowls.','roadcook',-374,80,0],
  ['The locksmith','A ring of bent keys lies among filings. Someone kept trying long after the last key snapped.','The workbench is covered with door handles. These doors can be opened from either side.','roadmason',-130,-330,260],
  ['Snow under canvas','Snow is piling up inside a torn shelter. One boot is still laced to the guy rope.','The new tent has a second skin and a pair of dry boots by the brazier.','roadtrader',348,-182,43],
  ['The blue seam','A lamp lies on its side in the ice. A single scorched handprint points along the seam.','Lanterns mark the way back out. There is enough wick here to burn through the winter.','roadmason',173,-270,300],
  ['The last pour','The iron set in the ladle. A line of tiny hammer marks runs around a broken shackle.','The forge is making ploughshares. The broken shackle is still nailed to its side.','roadmason',-244,-255,100],
  ['Out of shift','The Legion stamped a quota into this beam. The workers scratched their own names underneath.','There are names on both sides of the beam now. The workers choose their own shifts.','roadcook',-90,-320,120],
  ['No sail','A child’s sailboat is wedged in the wreckage. A strip of its sail has been tied around a splint.','The boat has a blue sail again. Nets are drying beside the repaired skiff.','roadtrader',126,-175,30],
  ['The storm watch','A blue signal lamp has been smashed. Someone tried to polish the fragments with a cuff.','A steady blue light shines through new glass. Fishing boats are following it home.','roadmason',-110,-235,40],
  ['Rootbound','The garden wall is split by a root. A clay pot shelters the last living shoot from the sun.','New leaves shade the water jars. Cuttings are wrapped for the lower gardens.','roadbaker',-340,110,120],
  ['The empty shelf','The books are gone. There are still flecks of gilt in the ashes beneath the shelf.','The first books back are handwritten copies. Every spine bears a different hand.','roadtrader',249,95,120],
  ['The courier','A dispatch case is pierced through both sides. Tucked beneath the orders is a letter addressed to Mother.','A small post has opened by the camp. The outgoing tray is full of letters home.','roadtrader',303,302,25],
  ['Bell rope','The bell rope was cut, then wound into a sling. A dented helmet rests inside it.','A new rope runs through the belfry. The old helmet holds the rope maker’s tools.','roadmason',274,1020,0]
 ];
 // An optional rescue is recorded only on the saved character that actually
 // completed it. Residents appear one district back, outside the replay quest.
 const home=[['beth.rescued','bethBrother',0],['kd.free','walter',4],['ic.free','ellis',6]];
 function remember(g,book){
  if(!book||!g.storyState?.flags)return;
  if(g.zone===0&&g.storyState.flags['event.home.awning']){
   book.returned||=[];if(!book.returned.includes('roadbaker'))book.returned.push('roadbaker');
  }
  for(const [flag,id,i] of home)if(g.zone===(i>>1)&&g.storyState.flags[flag]){
   book.returned||=[];if(!book.returned.includes(id))book.returned.push(id);
  }
 }
 function install(g,cleared,seat,book){
  const r=g.expedition,i=r.i,record=records[i];if(!record)return;
  const [title,before,after,id,x,z,y]=record;
  const pos=seat({x,z,y});if(!pos)return;
  // On the narrow mountain bend, stand along the tent instead of
  // beyond the edge. Keep Ellis on his feet on a post-rescue return.
  const folk=seat(i===6?{x:pos.x-5,y:pos.y,z:pos.z+76}:{x:pos.x+(pos.x<0?-60:60),y:pos.y,z:pos.z+25});
  const actor=folk&&Math.hypot(pos.x-folk.x,pos.z-folk.z)>34?{...folk,id,task:id==='roadcook'?'meal':'build'}:null;
  const rescued=home.find(([,who,n])=>n===i&&book?.returned?.includes(who));
  if(actor&&rescued){actor.id=rescued[1];actor.task=actor.id==='walter'?'build':'rest';}
  r.traces=[{...pos,i,title,cleared:false,actor:null,text:before,key:i},
   {...pos,i,title,cleared:true,actor,text:after,key:i+16}];
  r.trace=r.traces[+!!cleared];
 }
 function snapshot(g){
  const t=root.BFExpedition?.valid(g)&&g.expedition.trace;
  return t?{i:t.i,cleared:t.cleared,resident:t.actor?.id}:null;
 }
 function sync(g,s){
  const r=g.expedition;
  if(!s||!r?.traces||r.scene!==g.enemies||r.i!==s.i||typeof s.cleared!=='boolean')return;
  const t=r.traces[+s.cleared];
  if(t.actor){
   const special=home.find(([,who,i])=>s.resident===who&&i===s.i);
   const id=special?s.resident:records[s.i][3];
   t.actor.id=id;t.actor.task=id==='roadcook'?'meal':special&&id!=='walter'?'rest':'build';
  }
  r.trace=t;
 }
 function interaction(g,book,show){
  const t=g.expedition?.trace,p=g.p;
  if(!t||!root.BFExpedition.valid(g)||p.dead||p.downed||!p.onGround||Math.abs(p.y-t.y)>53||Math.hypot(t.x-p.x,t.z-p.z)>87||!root.BFCampaignInteraction.reachable(g,p,t))return;
  return {...t,y:t.y+55,label:(book?.traces?.includes(t.key)?'Read again · ':'Examine · ')+t.title,act:()=>show(t)};
 }
 function notes(book,zones){
  return (book?.traces||[]).map((key,i)=>{
   const n=key%16,a=records[n],repaired=key>=16;
   return {id:'road-'+key,title:a[0]+(repaired?' · After liberation':''),region:zones[n>>1].id,part:n%2,text:a[repaired?2:1],sort:-100+i};
  });
 }
 root.BFRoadStories={records,install,remember,interaction,notes,snapshot,sync};
})(globalThis);
