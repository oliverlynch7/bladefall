// Derived at display time, including for gear from older saves.
window.BFTreasures=(()=>{
 const records=[
  ['Briarwarden','Green shoots still grow in the guard of the sword that held the orchard road.','#8ae986','leaves'],
  ['Splitwind','A scout used its string to send a lifeline across the ravine.','#ffbf69','plumes'],
  ['Gaoler’s Oath','A jailer struck the locks from a hundred cells and left his keys behind.','#b4c8ec','bars'],
  ['Winterglass','An ice cutter found a blue flame burning inside a glacier.','#8aeaff','crystal'],
  ['Kilnheart','The last smith out of Emberdeep carried a live coal in this hammer.','#ff6835','coals'],
  ['Undertow','When the lighthouse went dark, sailors steered by its luminous tip.','#49efd2','tides'],
  ['Dawn Mirror','Polished every dawn by the keepers of the Sunspire terraces.','#ffdd70','rays'],
  ['Nightfall','Forged at Duskmoor the hour the last watchfire went out.','#bf94ff','eclipse']
 ];
 const families={
  sword:[0,'Hearthguard','The hilt bears the house marks of seven gate wardens.'],
  rapier:[5,'High Tide','A Bellbridge captain wore this blade beneath her oilskins.'],
  great:[2,'The Unbarred Door','The edge bears the teeth of a broken portcullis.'],
  hammer:[4,'Last Ember','Its maker quenched it in the ashes of a fallen foundry.'],
  axe:[0,'Orchard King','A woodcutter carried it the night the trees burned.'],
  shortbow:[1,'Redwing','A courier carried it over the flooded roofs of the old harbor.'],
  bow:[1,'Ternflight','Once drawn by the lookout who spotted the first black sails.'],
  crossbow:[2,'The Lockmaker','Its maker hid the key to his cell inside the trigger.'],
  javelin:[5,'Saltwake','Brought up in a net, point first, after the great storm.'],
  knives:[7,'Quiet Hours','No guard ever heard them leave the sheath.'],
  firestaff:[4,'Old Cinder','The first spark in Bellbridge’s forge came from this staff.'],
  frostwand:[3,'Rimekeeper','A shard of the glacier that swallowed the north road.'],
  arcaneorb:[7,'The Unblinking Eye','A stolen sentinel from the high doors of Duskmoor.'],
  stormrod:[5,'Gale Needle','It drew lightning away from the masts of a refugee fleet.'],
  plaguestaff:[0,'Witchroot','A healer bound the last blighted thorn in living silver.'],
  holyscepter:[6,'Matins','The bells of Sunspire sounded the day its crystal was cut.'],
  flameblade:[4,'Firebreak','Its wielder cut a path through the burning streets.'],
  frostbrand:[3,'Stillwinter','They found its owner’s footprints frozen across an open lake.'],
  runeblade:[2,'The Witness','The prisoners carved their names along the fuller.'],
  venomedge:[0,'Blackbriar','Sap from the oldest hedge stains the blade to this day.'],
  umbrablade:[7,'Vesper','A shard of twilight smuggled out in a courier’s coat.'],
  sunblade:[6,'Daybreak','The first light over Sunspire shines between its twin guards.'],
  lightbringer:[6,'Beacon','Beaten gold from the Watchtower’s original beacon.'],
  voidscythe:[7,'Abyss Blade','Its edge was drawn from the shadow beneath the throne.']
 };
 function record(w){
  if(!w||w.ians||w.intrinsic||!w.arche)return;
  const family=families[w.arche],original=records[w.lineage-1];
  if(!original&&(!family||w.rarity!=='legendary'))return;
  const [name,text,tint,mark]=original||records[family[0]];
  return {name:original?name:family[1],text:original?text:family[2],tint,mark};
 }
 function decorate(w){const r=record(w);if(r)w.name=r.name}
 function prize(rid,arches,canUse,make,armor,seed){
  const usable=arches.filter(canUse);
  if(!usable.length)return {armor:armor(rid,'chest')};
  const id=usable[Math.floor(seed*usable.length)%usable.length];
  const w=make(id,rid);
  if(rid!=='legendary')w.name='Vaultkeeper’s '+w.name;
  return {weapon:w};
 }
 return {record,decorate,prize};
})();
