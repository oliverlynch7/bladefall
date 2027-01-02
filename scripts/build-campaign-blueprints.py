"""Build reviewable level plans from browser-captured geometry plus authored intent.

Usage: python scripts/build-campaign-blueprints.py BEFORE.json CURRENT.json
Room atlas: python scripts/build-campaign-blueprints.py --rooms Atlas421.json
Capture CURRENT with capture-campaign-blueprints.cjs in a disposable browser profile.
The two inputs are initial puzzle states; the maps are not navigation meshes.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/design/campaign-geography'
OUT.mkdir(parents=True, exist_ok=True)

# Main routes are names exported by the actual builders. Stops are real object/NPC IDs.
# The notes explain the spatial job of each branch, not just its story name.
# Optional excursions sit on the existing surface. The return at each end
# requires walking the branch first. Do not change heights, hazards or gates.
EXCURSIONS = [[-1140, -1850, 0, 'Honeyfoot Hollow', 'fox', 'The orchard keepers marked their path with an amber paw.'], [-1320, -1780, 0, 'The Singing Spring', 'falls', 'Listen beneath the water for the bell under the cliff.'], [128, -2620, 0, 'The Last Gaoler', 'duel', 'A broken jail key lies beside a deserted watch post.'], [-3550, -675, 165, 'Twin Embers', 'pair', 'Follow the orange flags to the broken lift west of camp. Run across both stones before the first goes dark.'], [-1920, -2470, 160, 'The Cinder Warden', 'duel', 'The hammer has stopped. The embers still glow.'], [-1890, -1360, 40, 'Smuggler’s Grotto', 'falls', 'A sea cave hides behind the runoff from the cliff.'], [1780, -1010, 160, 'Sun and Moon', 'pair', 'Two lenses share a single beam.'], [1910, -2370, 220, 'The Gilded Courier', 'fox', 'Someone taught the foxes to carry sealed messages.']]
PLANS = [
dict(title='Briar Town · Homefields',module='index.html',main=['villageMill','lane4To8','millSouth','lane8To10','lane10To12'],
 idea='A village and its working farmland, divided by one real millrace. Home, treatment, mill and escape gate form the northward journey.',
 steps=[('thomas','Start at home','Thomas establishes the danger close to familiar houses.'),('mara','Help the neighbors','Find roots in the garden and dressings through the store’s open front doorway; return to the treatment station.'),('briar.water','Hold the sluice closed','Move the grain crate along the clear working lane west of the mill.'),('briar.mill.plate','Hold the plate down','Body weight stops the feed temporarily; crate weight keeps it closed.'),('briar.jam','Free the wheel','Reach the jam beside the stopped machinery.'),('briar.bridge','Restore the crossing','Cross only after the bridge has moved.'),('briar.depart','Leave through the wagon gate','Clear the bridge guards, then enter the woods.')],
 branches=[('home.farm.supplies','West farm loop','Recover supplies along the farm valley; the lane returns toward the mill.'),('home.grain.hopper','Granary loft','Shallow timber treads reach the loft. The nearby west watchpost uses two separate20-tread stone flights (7 rise /28 run), east approach and south return; no overlapping stair blocks.'),('home.orchard.wheel','Orchard lookout','Two shallow timber stair flights reach the picking deck. The working walkway leads to a lookout coin coffer; a separate stair returns to ground.'),('home.bell.alarm','Watchtower','Use the elevated warning post; keep it visually distinct from the mill.')],
 protect='Keep the millrace open. Broad soil may catch ordinary falls, but must not replace the working bridge. The western ford remains a separate route.',
 review='From the repaired mill, head west through the Flooded Hamlet and over the old stone bridge to the cart. The central lane returns to the village. See old-stone-bridge.svg. Homefields district rebuild2342: authored village-to-mill field lane; supply/workshop/orchard and granary/watchtower loops; enclosed planted boundaries; west tower-return stair and varied picking-deck jumps. See briar-district-plan.json for builder-owned route and boundary coordinates. Existing journey pass: joined earth trails and destination boards, a physical crate/plate west of the mill, and a lowering crossing on the main trail at x=180. Normal movement checks cover Thomas to the wagon gate plus the granary and orchard climbs. Large farm loops remain. Human pacing feedback remains outstanding.'),
dict(title='Briar Town · Black Woods',module='index.html',main=['campTrail'],
 idea='Clearings around an occupied camp and a signal tower. The ground approach and a genuine canopy crossing meet at the same objective.',
 steps=[('lewis','Read the situation','Lewis stands at the forest entrance, before the route divides.'),('woods.signal.crank','Stop the signal','Fight through the camp to the ground crank, or use the canopy cable instead.'),('exit','Reach Bellbridge road','Follow the shelter track past Lewis to Lantern Bend. Take the low bank or high lookout and switch at the central footbridge. Protect the optional ferry landing. See lantern-bend.svg.')],
 branches=[('woods.signal.cable','Canopy alternative','Climb separated perches and cut the cable from above; missing a jump returns to forest ground.'),('woods.tracks.release','Root hollow','Follow the tracks, climb the roots and open the lower hollow.'),('woods.rescue.release','Rescue ledge','Reach the rope above the stranded survivor and return along the camp trail.'),('rv.tracks.snare','Trapped dog clearing','Follow the west ground trail through the forest boundary opening; free the snared dog.'),('rv.tracks.cage','Hanging dog cage','Climb the short west ledges to lower the cage. Both rescues save the Beastkeeper turn-in immediately.')],
 protect='Preserve the gaps between canopy perches and the tower descent. Trees frame clearings, not invisible barriers across the walking lanes.',
 review='Briar journey pass implemented: signed ground and canopy approaches, ground-storey signal guards and joined forest trails. Physical traversal checks cover both signal routes and the loft shard, followed by the Brute encounter. Existing side rescues and perch gaps remain. This is not a human playtest.'),
dict(title='Hollow Canyon · Winding Cliffs',module='hollow-cliffs.js',main=['approach','lookout'],
 idea='Follow Caleb’s cloth around the western mesa, under the arch and back to the transport. The optional Wreck spur climbs from the fork to a level 88-unit corner and descends to the wagon road. Keep the trestle between the two tracks clear of the tall columns. Cross the freight ravine only after the deck settles. Leave room west of the lookout turn for the cliff wall.',
 steps=[('caleb','Reach the refuge','Get bearings before leaving cover.'),('hp.orders','Follow the transport','The wreck and its papers point deeper into the canyon.'),('hp.cart.push','Load the bridge plate','Move the freight cart onto its plate.'),('hp.brake.right','Release the crossing','The winch controls the visible bridge over the ravine.'),('hp.lift','Descend into the canyon','Pass the lookout by combat or the quiet upper approach.')],
 branches=[('hp.quiet','Quiet approach','An elevated rope route bypasses the lookout fight.'),('hp.rope','Climber loop','Retrieve rope along a side ledge.'),('hp.code.release','Freight cache','Use the high cargo route to reach the release above the cache.')],
 protect='No ground across the freight ravine; the two land masses stay separate. Preserve upper-route gaps and access to the bridge controls.',
 review='Trace the wagon road beside the high spur, then the cart siding, winch and west bend. The bridge must stay impassable until the deck settles. Keep the optional rope path and cargo steps separate.'),
dict(title='Hollow Pass · Lost Canyon',module='lost-canyon.js',main=['arrival','west','east','northRescue','northEvac','exit'],
 idea='Occupied holding yards connected by service roads. Entry choice leads to two rescue locations, then a controlled escape.',
 steps=[('ward','Choose an entry','Use papers, force the gate, or take the roof and side ladder.'),('lc.cage.south','Free the south cage','This group is near the entry and guard yard.'),('lc.alarm','Cut the alarm','Cut it before a rescue to prevent reinforcements, or reach it under pressure.'),('lc.cage.north','Free the north cage','Protect both prisoners around the east side of the bars. Keep cover east of their path at (1050, -3650). Return to the open cage if either falls.'),('lc.escape','Open the way out','The north road leads to the next crossing.')],
 branches=[('lc.side','Roof entry','Climb around the front checkpoint and lower a return ladder.'),('lc.cage.extra','Old cage','A separate rescue off the main holding road.'),('lc.rail.release','High freight brake','Climb above the stored cargo to open the lower cache route.'),('lc.water','Shelter support','Bring water to the refuge near the rescued group.')],
 protect='Preserve the gate, side entry, freight brake and cave approach. Ground the yards without flattening the roof or upper return route.',
 review='Finishing pass implemented: signed service roads avoid cage footprints and return before the escape gate. Fitted cage sides are solid, the escort clears the doorway, and forced-entry guards approach from the accessible ramp. Detailed signal winch, cut cable and lanterns show the alarm state. Three entries, ground routes, both climbs, escort damage/retry, old save and local co-op checked; human pacing remains unverified.'),
dict(title='Ruined Keep · Broken Walls',module='broken-walls.js',main=['arrival','arrow','west','east','exit'],
 idea='A real fortress: outer court, breach court and inner ward inside stepped curtain walls. The optional workshop and battlements have identifiable entrances.',
 steps=[('grant','Find Grant','Meet him in the outer court. Use the east stairs, push the ram or climb past the hearth to the west winch.'),('rk.arrow','Silence the arrow post','Use the east climb; the retaining wall stops a ground-level shortcut.'),('rk.gate','Open the side gate','Return to the court and release Grant.'),('rk.breach','Hold the breach','Escort the masons down the east pen ramp, over the gallery and around the broken wall to shelter. See masons-crossing.svg.'),('rk.key','Enter the prison','Take the guard key or climb the battlement to its wheel.'),('exit','Descend to the cells','The cell stair sits inside the inner ward.')],
 branches=[('rk.wheel','Battlement alternative','An upper loop rejoins at the dungeon gate.'),('rk.tools','Seized workshop','Enter through the workshop door and recover tools inside a real room.'),('rk.wall','Old wall and sealed chamber','Climb the bell route, follow the old wall and unbar the chamber from the far side.')],
 protect='Keep the western kitchen entrance and both flights clear. Cross the court between Grant and the eastern climb. Side walls must meet the quest gates. The workshop keeps one locked door. Pass under the battlement and choose the yard or the high healing walk. See locksmith-walk.svg. Preserve the bell climb and upper wheel as real elevation choices.',
 review='Broken Walls finishing pass verified: full-scale courts retain both prison routes and optional climbs. Bell moved beside the escape lane; six towers have collision, with the breach pair moved clear of the battlement stairs. Joined paving, six signs, visible mechanisms and exact latch timing guide the journey. Physical traversal, live prisoner damage/retry, local host/guest progression and a genuine previous-version save passed. Human pacing and new-player comprehension remain untested.'),
dict(title='Ruined Keep · The Dungeons',module='prison-dungeons.js',main=['entry','west','hidden','ringWest','ringEast','exit'],
 idea='A cell block, hidden holding room, lift shaft, upper refuge and lower service works. Floor layers matter more than the overhead silhouette.',
 steps=[('kd.roster','Find the missing group','Use the roster and service marks to identify the hidden holding room.'),('kd.free','Release the prisoners','Reach the holding room from the west cells.'),('kd.papers','Recover the evidence','Confiscated papers belong beside the prison operation.'),('kd.lift.winch','Raise the group','Walk the winch around the drum and use the lift to reach the upper refuge.'),('exit','Leave through the upper hall','Exit above the cell and service floors.')],
 branches=[('kd.press.brake','Lower works','The east stair and chain bucket meet at the press lane. Only the raised lift powers the brake.'),('kd.cache','Drain route','The side door leads to the drain. The dry store connects both sides of the wheel. Three broken spans lead to a shard.'),('kd.return','Return the keepsake','A personal objective sits off the principal rescue flow.')],
 protect='Keep the shaft open and all lower passages clear. Do not add a shared staircase that makes the prisoner lift pointless; the player can use narrow service routes.',
 review='West service entrance, holding-room lock and return gate, prisoner boarding, full release bulkhead and separate lower works now have matching guidance and visible mechanisms. Main and optional routes were physically traversed; local co-op and old-save checks pass. Pacing and enjoyment still need human playtesting.'),
dict(title='Frostfell · Snowbound Peaks',module='snowbound-peaks.js',main=['climb','liftHouse','sheltered','summit','cave'],
 idea='Follow the shelter cord to the tents or take the outer spur to Twin Embers. The basin path and four ice shelves meet at the old lift. Keep both approaches, the upper bridge and the cornice jumps distinct.',
 steps=[('ff.trail','Read the ascent','The foot trail leads to the tents. The orange flags continue west to the broken lift.'),('ff.part','Recover the heater coil','Find the loose coil beside Heath’s shelter at the frozen crossing.'),('ff.heater','Thaw the crossing winch','Fit the coil to the machinery beside the crossing.'),('ff.reflect.3','Secure the cornice','Climb to its high anchor and release the route.'),('ff.cave','Enter the ice caves','The cave is the visible end of the mountain ascent.')],
 branches=[('ff.lift','Return shortcut','Lower steps to shorten later travel.'),('ff.camp.release','Survey-rig climb','Use the high camp rig to expose the explorer cache.'),('ff.cache','Buried camp','A lower side destination linked back to the ascent.')],
 protect='Keep bridge and cornice gaps. Do not spread catch floors across the mountain face; full-height ice walls must match their collision.',
 review='Finishing pass: Signed shelter and supply routes; protect the cornice and camp climbs. The old lift house, shelter and cave should stay legible from changing elevations. Check that snow and ice texture contrast keeps landing edges visible.'),
dict(title='Frostfell · Deep Ice Caves',module='deep-ice-caves.js',main=['entry','laboratory','west','notes','descent','channels','exit'],
 idea='Connected natural chambers with a captured laboratory and a downstream waterworks. Rescue leads to a physical water crossing, then the officers.',
 steps=[('ic.pages','Find the researcher trail','A page leads from the crystal junction toward the hidden lab.'),('ic.free','Rescue Ellis','Reach him before transport and recover his sealed notes nearby.'),('ic.lock.1','Raise the float','Move through the waterworks to its changing water level.'),('ic.lock.2','Freeze from the float','The next control is reached from the new water position.'),('ic.lock.3','Open the far drain','Complete the crossing on the other side.'),('exit','Confront the officers','Rejoin at the northern chamber.')],
 branches=[('ic.hugo.rope','Broken-shelf rescue','Brace the frame and lower a rope for Hugo from the upper shelf.'),('ic.channel.plug','Spill channel','Reach the hanging plug through the lower route.')],
 protect='Do not fill the water basin, broken shelf or float path. Keep low channels separate from high crystal walkways.',
 review='Finishing pass: Signed laboratory/spring/exit routes; preserve separate water and ledge mechanics. Water level, reachable control positions and visible ice must explain the sequence. An overhead plan cannot replace checking the actual changing surfaces.'),
dict(title='Emberdeep · Iron Halls',module='iron-halls.js',main=['entry','floor','machine','exit'],
 idea='A working production line: receiving yard, worker shelter, assembly floor, cart machinery, casting channel and furnace.',
 steps=[('ih.workers','Open the worker shelter','Reach the occupied factory floor.'),('jack','Find Jack','He identifies the live machinery ahead.'),('ih.handles','Recover insulated handles','Use the stores or overhead approach to reach the tools.'),('ih.cart','Release the cart','Operate its brake beside the service track.'),('ih.plate','Read the casting controls','Understand the line before crossing the molten channel.'),('exit','Reach the furnace','The production route continues into the main chamber.')],
 branches=[('ih.blank','Seized work','Recover Flint’s blank from the side production area.'),('ih.mold','Casting mold','Time a visit to the cooled mold, off the main crossing.'),('ih.return','Return stairs','Open a useful shortcut after reaching the far machine floor.')],
 protect='Retain moving machinery clearances, presses and the lava crossing. Enclose the factory without laying a floor over the molten channel.',
 review='Finishing pass: Signed production circulation and clear scrap-track approaches. Stores, tools and tracks need to read as one industrial process. Keep route markings off puzzle gaps.'),
dict(title='Emberdeep · Great Furnace',module='great-furnace.js',main=['entry','main','transport','cooling','exit'],
 idea='A furnace chamber with a worker evacuation route and an overseeing command office. The office records lead the story toward Sunspire.',
 steps=[('pike','Pass the inspection','Investigate the fault for the quiet route or fight through.'),('gf.transport','Stop the transport chain','Work along the safe service route toward the workers.'),('gf.evac.call','Lead the workers out','Stop production and call the group toward the exit.'),('gf.pipes','Cool the crossing','The diagram and visible pipes explain the machinery.'),('gf.writings','Search the command office','Recover the seized Sunspire writings above the work floor.'),('exit','Enter the furnace chamber','Cross after cooling and reach the colossus.')],
 branches=[('gf.pressure','Upper pressure route','Climb the gantry to control pressure from above.'),('gf.pet.release','Heat-cage rescue','Shut the heat feed before opening Cinder’s cage.'),('gf.cache.release','Cooling box','A local machinery reward near the cooling system.')],
 protect='Keep the furnace void and cooling crossing open. Do not bury the worker passage or remove overhead route clearance.',
 review='Finishing pass: Signed worker/transport/office/cooling routes; preserve escort and heat defense. The office must look down onto production, not sit like an unrelated platform. Verify evacuation movement through the furnished route.'),
dict(title='Storm Coast · Shipwreck Shore',module='shipwreck-shore.js',main=['beach','wreck','lookout','cave'],
 idea='A salvage beach organized around Otto’s workbench and three distinct recovery trips. Repairing a real ship is the shared destination.',
 steps=[('otto','Find the stranded boat','The work beach connects all salvage branches.'),('sc.rudder','Recover the rudder','Enter the broken hull and climb to its deck.'),('sc.sail','Take the sailcloth','Reach the occupied lookout.'),('sc.drain','Drain the storage room','Approach the dry cave from outside before opening its latch.'),('sc.rope','Collect dry rope','Return recovered parts to the bench.'),('sc.board','Set sail','The repaired ship begins the playable voyage.')],
 branches=[('sc.memorial','Crew memorial','Captain Rose’s wreck leads to a quiet memorial on the same coast.'),('sc.hull.release','Lower hull','Release cargo to reveal a separate salvage route.'),('sc.ballista','Wreck ballista','Use the mounted weapon to open the bound chest.')],
 protect='Ground the beach but preserve surf, wreck interiors, rigging and cave entrance heights. Ship launch and voyage are not changed by this geography layer.',
 review='Finishing pass: Signed salvage forks and a clear return to the boat. Show the ship from the return approaches so returning parts has a visible purpose. Preserve the three retrieval challenges rather than making three open-ground pickups.'),
dict(title='Storm Coast · Thunder Cliffs',module='thunder-cliffs.js',main=['ascent','upper'],
 idea='A shore landing rises through cargo ledges and wind shelters toward the hydra. Tide caves and racing ledges branch away from the ascent.',
 steps=[('abe','Reach the landing','Take the eastern steps toward the middle ledge.'),('tc.shackle','Inspect the shackle','Evidence of captivity foreshadows the hydra encounter.'),('tc.approach','Open the upper barrier','Follow the high approach to the arena.'),('exit','Reach the hydra ledges','The main ascent works without repairing the cargo lift.')],
 branches=[('tc.lift','Cargo-lift shortcut','Fit the spare brake wheel below, then release the upper catch. Repair is optional.'),('tc.race.finish','Wind-running route','Dash’s flags lead around a separate exposed loop.'),('tc.tide.release','Tide grotto','Reach a low, tide-dependent door and its inland grotto.'),('tc.cave.help','Wreck-cave rescue','Connect lower bracing and upper controls without collapsing their heights.')],
 protect='Keep the ocean drops and tide doorway clear. Foundations may support a ledge, never obstruct a cave below it.',
 review='Finishing pass: Signed eastern ascent and optional lift; preserve tide and cliff routes. The lift and eastern steps share a destination, so the lift is an optional shortcut in the current quest logic. Keep that choice clear instead of implying a mandatory repair.'),
dict(title='Sunspire · Palace Courtyard',module='palace-courtyard.js',main=['entry','water','westGarden','eastGarden','westBalcony','eastBalcony','mirror'],
 idea='A monumental ascent through gardens to the library facade. Waterworks occupy a lower side court; balconies and mirrors converge on the palace door.',
 steps=[('grace','Reach the fountain court','The central axis frames the palace above.'),('pc.clamp','Restore the waterworks','Descend into the west service garden, remove the clamp and run the wheel.'),('pc.west.upper','Raise a balcony route','Use either west or east lock-and-balcony approach.'),('pc.mirror.note','Understand the light path','Follow the light across the terrace. The sun marks are optional.'),('pc.enter','Open the library door','Aim the mirrors; the facade’s side wings close off bypasses.')],
 branches=[('pc.east.upper','East balcony alternative','A second ascent returns to the same mirror terrace.'),('pc.garden.water','Greenhouse','Restore a small garden channel and recover seeds.'),('pc.memorial','Memorial roof','A separate roof route overlooks the main gardens.')],
 protect='The palace seal spans the full approach. Preserve balcony gates and route alternatives. Lower garden ground catches ordinary falls without removing the required ascent.',
 review='Finishing pass: Signed lower gardens versus upper balconies; preserve the beam and library seal. The entry now follows one clear axis. Verify sightlines to the distant facade and that the two balcony approaches feel meaningfully different.'),
dict(title='Sunspire · Sky Library',module='sky-library.js',main=['main'],
 idea='The south dial turns between the sun door and two moon balconies. Grade the four fixed flights and the keeper approach. Preserve the lower study, moving spans and independent reading hall entrances.',
 steps=[('hugh','Enter at the keeper desk','Speak with Hugh or use the lower maintenance approach.'),('sl.orders','Clear the reading hall patrol','The orders are optional. Keep the guards on the main route.'),('sl.release','Open the sanctum seal','The gate closes the full guardian approach.'),('exit','Meet the guardian','Proceed into the guardian hall; the sacred orb follows that encounter.')],
 branches=[('sl.records','Damaged-records wing','Rescue the records in a side room that returns directly to the reading nave.'),('sl.maintenance','Lower service entry','A distinct lower passage rejoins the nave.'),('sl.shelf.1','Folding-shelf gallery','Real movable shelves cross an open gallery; the far crank requires traversal.'),('sl.display.grip','Reflector room','Move the light fixture to reveal a hidden room.'),('dr.winch','Exterior nesting terraces','Follow exposed palace ledges for the dragon rescue.')],
 protect='Keep shelf gaps, lower maintenance clearance and exterior terraces. The guardian seal must meet its side walls. Door openings follow the actual records path.',
 review='Finishing pass: Signed reading/maintenance/terrace routes with floor-aware guidance. The records bookshelf was moved after a physical walk found it blocking the route. Use room walls and doorways to check future bookcase placement, then inspect the camera inside.'),
dict(title='Castle Duskmoor · Castle Gates',module='castle-gates.js',main=['landing','yard','supply','bridge','court'],
 idea='An occupied siege yard outside a fortified royal gate. Disguise materials and papers belong to the working camp; the moat is a genuine break in the ground.',
 steps=[('roland','Scout the repair yard','Learn how the guarded entry works.'),('cg.coat','Prepare a disguise','Gather matching coat, helmet and supply papers around the camp.'),('cg.catch.west','Release the bridge brake','Use the drain-side service route.'),('cg.bridge','Lower the drawbridge','Cross the moat into the gate court.'),('cross','Pass the inspection','Use the disguise and papers or fight Cross.'),('cg.release','Raise the inner gate','Enter the tower after resolving the checkpoint.')],
 branches=[('cg.personal','Confiscation room','Recover Roland’s armor in the side store.'),('cg.balcony.note','Supply balcony','A roof and tag trail lead above the camp.')],
 protect='Do not bridge the moat with new ground. Keep the inspection barrier and drain approach. Camp terrain ends before the drawbridge.',
 review='Finishing pass: Signed repair/supply/drain/gatehouse approaches; keep moat and disguise alternatives. The disguise encounter is the signature activity here. New architecture should make the guard lane clear without cluttering its approaches.'),
dict(title='Castle Duskmoor · Long Ascent',module='long-ascent.js',main=['spiral','lowerCatch','upperCatch'],
 idea='Two immense revolutions up a masonry tower, with side service rooms and exposed broken flights. The destination sits high above the entrance.',
 steps=[('la.notice','Read the stair notice','Begin at the foot of the continuous spiral.'),('la.lower','Release the lower catch','A landing interrupts the first revolution.'),('la.upper','Release the upper catch','Cross broken flights and reach the second high landing.'),('la.summit','Open the throne doors','Defeat the summit guards before confronting the King.')],
 branches=[('la.cells','Worker cells','A side landing leads to the locked group.'),('la.vault.brake','High service vault','Jump up the vault steps to the brake.'),('la.memorial.note','Old memorial','A high exterior detour rewards careful traversal.')],
 protect='Keep every deliberate stair gap and exposed detour. Supports must not fill the tower interior or erase lower floors. Inspect one elevation band at a time.',
 review='Finishing pass: Floor-specific spiral landing signs and guide points; keep every broken flight. Overhead overlap is intentional here, not a shortcut. The height profile and sliced map expose the two revolutions; normal-camera checks still decide whether the climb feels epic.'),
]

def clean(v):
    if isinstance(v, str):
        return v.replace('\ufffd', '’')
    return v

def box(o, layer):
    y = o.get('h', 0) if layer == 'floor' else o.get('y0', 0)
    h = (o.get('h', 0) if o.get('courtWall') else o.get('h', 0)-y) if layer != 'floor' else 0
    return [round(o.get(k, 0) or 0, 1) for k in ('x','z','w','d')] + [round(y or 0,1),round(h,1),str(o.get('geography',''))]

def geometry(r):
    floors=[box({**o,'h':0},'floor') for o in r['segments'] if not o.get('nofloor')]
    floors += [box(o,'floor') for o in r['plats'] if not o.get('nocol')]
    walls=[box(o,'wall') for o in r['walls'] if not o.get('nocol')]
    blocks=[box(o,'wall') for o in r['obstacles'] if not o.get('nocol') and o.get('w') and o.get('d')]
    # Identical overlapping route samples are not useful repeated SVG rectangles.
    def unique(rows):
        return list({tuple(v):v for v in rows}.values())
    return dict(floors=unique(floors),walls=unique(walls),blocks=unique(blocks))

def briar_paths(row):
    # Read literal walking lanes from their actual source, not an invented straight line.
    text=(ROOT/'public/3d/index.html').read_text(encoding='utf-8-sig')
    function='buildHomefieldsExploration' if row['area']==0 else 'buildBlackWoods'
    text=text.split('function '+function+'(){',1)[1]
    paths=json.loads(re.search(r'const paths=(\[.*?\]);',text).group(1))
    names=['westFarm','westReturn','eastPasture','eastReturn'] if row['area']==0 else ['campTrail','eastGround','grove','groveReturn','shelterLink']
    result={k:[p+[0] for p in ps] for k,ps in zip(names,paths)}
    if row['area']==0:
        result['granaryStairs']=[[960,345-i*20,i*5] for i in range(21)]
        result['watchEastStairs']=[[100-i*28,-1060,i*7] for i in range(21)]
        result['watchSouthStairs']=[[-800,-1290-i*28,140-i*7] for i in range(21)]
    if row['area']==0:
        plan=json.loads((OUT/'briar-district-plan.json').read_text(encoding='utf-8'))
        result={k:v for k,v in result.items() if k not in names}
        result.update({r['id']:[p+[0] for p in r['points']] for r in plan['roads']})
        result['bellRidgeUp']=[[2350,-1000-i*50,i*12] for i in range(15)]
        result['bellRidgeReturn']=[[2080-i*28,-1810,168-i*7] for i in range(25)]
        result['pickingDecks']=[[p['x'],p['z'],p['y']] for p in plan['jumps']]
    return result

def canyon_paths():
    text=(ROOT/'public/3d/lost-canyon.js').read_text(encoding='utf-8')
    paths={}
    for key,name in [('signalClimb','alarmJumps'),('freightClimb','freightJumps'),('northRescue','NORTH_ROUTE')]:
        points=json.loads(re.search(r'const '+name+r'=(\[\[.*?\]\]);',text).group(1))
        paths[key]=[p+[0] if len(p)==2 else p for p in points]
    return paths

def bellbridge_opening(m):
    # The elevated croft is fitted after base terrain capture. Its departure beam is
    # interactable once. The same level checkpoint returns below the croft after combat.
    if m['id']=='0-0':
        m['idea']='Free Thomas in the burning croft. Protect the neighbors on the descent, bring Mara roots and dressings, repair the mill and lead the wagons north.'
        m['paths']=[p for p in m['paths'] if p['id']!='croftRescue']
        m['paths'].insert(0,dict(id='croftRescue',main=True,points=[
            [-1235,800,136],[-1049,800,136],[-950,808,118],[-790,816,82],
            [-528,840,38],[-260,770,0],[-95,612,0],[0,350,0]]))
        m['points']=[p for p in m['points'] if p['id']!='croftBeam']
        m['points'].insert(0,dict(id='croftBeam',label='Lift the fallen beam',note='Start above the croft road. Interact beside Thomas before descending.',group='steps',x=-1049,z=826,y=136))
        for i,p in enumerate(q for q in m['points'] if q['group']=='steps'):
            p['number']=str(i+1)
            if p['id']=='thomas':
                p.update(label='Secure the beds',note='Clear the two raiders. Thomas waits here after the escape checkpoint.')
    if m['id']=='0-1':
        for p in m['points']:
            if p['id']=='woods.signal.crank':
                p['note']='Stop the signal from the ground or the upper cable so the Beastkeeper can leave safely.'
            if p['id']=='exit':
                p.update(label='The Bellbridge road',note='Beyond the north shelter, defeat the Brute and his handlers to open the city gate.')


def route_pass(data):
    # Authoring source for the links and the in-game route overlay.
    links=json.loads((OUT/'links.json').read_text(encoding='utf8'))
    roads={}
    for m in data['maps']:
        key=m['id']
        bellbridge_opening(m)
        if key=='0-0':
            for p in m['points']:
                if p['id']=='mara': p.update(x=-171,z=134)
            district=json.loads((OUT/'briar-district-plan.json').read_text(encoding='utf8'))
            ids={r['id'] for r in district['roads']}
            m['paths']=[p for p in m['paths'] if p['id'] not in ids]+[dict(id=r['id'],main=bool(r.get('main')),points=[q+[0] for q in r['points']]) for r in district['roads']]
            continue
        roads[key]=[[int(p['main']),p['points']] for p in m['paths'] if not p.get('link') and not any(c.isspace() for c in p['id'])]
        for name,intent,points in links[key]:
            m['paths'].append(dict(id=name,main=False,link=True,points=points))
            m['review']=name+'. '+intent+' '+m['review']
    data.update(version='2.410.0-crossroads',status='Route plans over the captured terrain. Alternate links are shown as branches. Gates, jumps and multiple storeys still require traversal.',date='2026-12-20')
    payload=json.dumps(dict(links=links,roads=roads),ensure_ascii=False,separators=(',',':'))
    (ROOT/'public/3d/world-plan.js').write_bytes(('// Generated by build-campaign-blueprints.py from route plans.\nwindow.BFWorldPlan='+payload+';\n').encode())

def main():
    before=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    after=json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
    (OUT/'excursions.js').write_text('window.BFExcursions='+json.dumps(EXCURSIONS,ensure_ascii=False)+';\n', encoding='utf-8')
    old={(r['zone'],r['area']):r for r in before}
    maps=[]
    for r,plan in zip(after,PLANS):
        z,a=r['zone'],r['area'];assert z*2+a==len(maps)
        district=next((m for m in json.loads((OUT/'restructure-plan.json').read_text(encoding='utf-8'))['maps'] if m['zone']==z and m['area']==a),None)
        if district and (z,a)!=(1,0):
            plan={**plan,'idea':district['intent'],'review':'District plan '+str(2357)+': '+district['title']+'. Captured geometry must be reviewed against the plan; authored intent does not prove traversal or fun.'}
        if (z,a)!=(0,1):assert r['bounds']==old[z,a]['bounds'], 'Map scale changed'
        if z==0:r['paths']={**r['paths'],**briar_paths(r)}
        if (z,a)==(1,1):r['paths']={**r['paths'],**canyon_paths()}
        lookup={str(o.get('key',o.get('id'))):o for o in r['objects']+r['npcs']}
        lookup['exit']=r['portal']
        points=[]
        for group in ('steps','branches'):
            for i,(key,label,note) in enumerate(plan[group]):
                o=lookup[key];assert o, key
                points.append(dict(id=key,label=label,note=note,group=group,number=str(i+1) if group=='steps' else chr(65+i),x=o['x'],z=o['z'],y=o.get('y',0)))
        rooms=[{k:clean(v) for k,v in o.items()} for o in r['rooms']]
        source=ROOT/'public/3d'/plan['module']
        paths=[]
        for key,ps in r['paths'].items():
            if ps:paths.append(dict(id=key,main=key in plan['main'],points=[[round(n,1) for n in p] for p in ps]))
        expedition=district and (district.get('climb') or district.get('search'))
        if expedition:
            route=([expedition['start']]+[q[:3] for q in expedition['steps']]) if expedition.get('steps') else expedition['path']
            paths.append(dict(id=expedition['name'],main=False,points=route))
            x,z,y=route[-1]
            points.append(dict(id=expedition['id'],label=expedition['name'],note=expedition['intent'],group='branches',number='R',x=x,z=z,y=y))
        assert all(k in r['paths'] for k in plan['main'])
        maps.append(dict(id=f'{z}-{a}',title=plan['title'],zone=z,area=a,bounds=r['bounds'],
            idea=plan['idea'],protect=plan['protect'],review=plan['review'],points=points,paths=paths,rooms=rooms,
            before=geometry(old[z,a]),after=geometry(r),hazards=r['geography']['hazards'],
            enemies=r['enemies'],source={'file':plan['module'],'sha256':hashlib.sha256(source.read_bytes().replace(b'\r\n',b'\n')).hexdigest()},
            heightMax=max([o.get('y',0) or 0 for o in rooms]+[0]),
            pathNote='Lines follow authored route centers, including slopes, jumps and initially locked passages. A line is not proof of an open walking route.'))
    data=dict(version='2.357.0-campaign-districts',date='2026-10-21',beforeCommit='9d143bd1',
              status='Initial-state geometry review with authored design intent. Not a human playtest or a complete quest walkthrough.',maps=maps)
    route_pass(data)
    (OUT/'layout-data.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False),encoding='utf-8')
    print(f'Built {len(maps)} maps; {(OUT/"layout-data.json").stat().st_size:,} bytes; bounds unchanged.')

# U-2421. Floor shapes are captured in-game. Preserve the older before/after
# comparison separately so that older campaigns remain reviewable.
ROOM_JOURNEYS = [
    "Follow Thomas down from the croft. The lanes split around the millpond and meet at the sluice.",
    "Climb above the signal camp to cut its cable, or silence the horn from below.",
    "Walk the broken rim to the freight bridge. Get the loaded cart onto the left plate before touching the winch.",
    "Use the records desk or force the front gate. The scaffold puts you above the cages and the escape route.",
    "Reach the arrow post, then cover the retreat through the courtyard. The jail key and gate wheel open the same stair.",
    "Search the cells for a service door. The hand winch brings a moving lift to the shaft.",
    "Fit the heater coil, follow the ridge, then jump between the cornice shelves to release the snow.",
    "Find Ellis and recover the notes. Pump the float up to the middle marks before jumping across the channel.",
    "Get the insulated handles to the cart and push the sled between press strokes.",
    "Reach the brake from the west walk. Get the workers clear before climbing to the upper gallery.",
    "Salvage the western wreck, eastern lookout and drained cave. The buoy by Otto leads to the Sunken Fleet.",
    "Climb the switchbacks or repair the lift. The high ledge leads to the Hydra.",
    "Drain a garden lock or release a balcony. Read the sun marks before turning the mirrors.",
    "Unlock the reading hall. The western galleries hide a separate route to the dragon.",
    "Gather the disguise and papers for Roland or fight the alarm waves. The drain brake lowers the return walk.",
    "Two flights cross the same ground at different heights. Use the angled view to separate the landings."
]


# U-2482. Keep the original narrative stops and elevations while changing the
# ground between them. Draw the same routes and protected mechanics on the map.
ROOM_TOPOLOGY = [
    'Leave the wooded croft between two low banks. The valley opens west toward the orchards and east toward the granary, then narrows again above the mill crossing.',
    'The trail pinches at the roots. An open crescent below the platforms makes space to flank the camp.',
    'Walk out on broken spurs and double back along the opposite rim to the bridge.',
    'A thin lip above the cells leads to staggered yards with sheltered recesses.',
    'The ramparts narrow to arrow positions and open into a stepped breach.',
    'Move between the paired cell wings on thin necks of stone. Keep the lift shaft open.',
    'Shelters sit in snow bowls. Exposed spurs face across the avalanche run.',
    'Two halves of the crystal seam frame the walk to the open sluice.',
    'Wide unloading bays taper to the cart rails, with a turning pocket by the press.',
    'Flank the long casting floor along a series of bays. Stay clear of the hot channels.',
    'Follow the hook of the strand. The foredeck narrows to the rudder while the hatch stays below.',
    'Land on narrow headlands, then turn inland through the sheltered grotto.',
    'Concentric terraces widen at the fountain and reach toward the lock gardens.',
    'The turning gallery opens to a fan of stacks. Cross the reading hall or descend to the service walk.',
    'Offset yards expand to a pair of battlements at the alarm court.',
    'The spiral alternates narrow stair landings and broad refuges above the memorial.'
]
SIDE_TOPOLOGY = [
    'A western hunt loops high above the east pools. A traverse leads from the snare to the wallow.',
    'Follow the raised bells or double back through the low weir. Cross at the dry canal.',
    'Visit the sick ward and witness stand on two returns from the registry spine.',
    'Long switchbacks surround the central spring. The outer shelf connects intake to reservoir.',
    'Cross between the pouring arm and anvil. The exposed return skirts the quenching tower.',
    'Descend along the west cemetery or climb the choir road. Return to the crossing of souls.',
    'The two arms meet at the coffer. The high eastern lens feeds the path to the prism lock.'
]


def crossing_routes(m):
    """Show the two elevations separately. Only the winch crosses the gap."""
    m['journey'] = (
        'Pass behind the quarry load. Climb the west ridge or double back from the low ravine '
        'to the first perch at 140. When the Marksman crosses, jump at the gold winch or walk '
        'the long east trail to 220. On the inner path skirt the jump stones and take the outside '
        'of the bend around cover. At the east fork, the lower trail descends beneath the perch. The gap stays open. The high exit opens after the fight.')
    m['ways'] = [
        [1,[0,780,0],[0,650,0],[-485,610,0],[-715,559,0],[-1060,400,0],
         [-1050,150,28],[-1180,-185,103],[-1050,-450,140],[-700,-450,140],[-486,-575,140]],
        [0,[-1050,150,28],[-1490,10,0],[-1410,-610,0],[-1190,-1170,23],[-810,-870,84],[-700,-450,140]],
        [0,[0,650,0],[550,590,0],[890,388,0],[996,30,0],[790,-345,0],
         [1180,-850,44],[1210,-1200,159],[1030,-1535,220],[680,-1550,220]],
        [0,[-1190,-1170,23],[-350,-1200,0],[120,-1380,0],[140,-1172,0],
         [190,-1090,0],[350,-1080,20],[530,-1100,25],[350,-1215,51],[288,-1390,106],
         [251,-1530,159],[280,-1680,204],[460,-1740,220],[680,-1550,220]],
        [0,[1180,-850,44],[1450,-950,38],[1450,-1800,0],[900,-1920,0],[680,-1670,0]],
        [1,[482,-1406,220],[680,-1550,220],[470,-1840,220],[0,-1900,220],[0,-2000,220]]
    ]


def keep_approaches(m):
    m['journey'] = ('Meet Grant in the outer court. Push the ram, cross the court to the arrow post or '
                    'climb through the kitchens to the winch and follow the inner walk down to the bell. '
                    'Protect the prisoners, then use the jail key or gate wheel.')
    for path in [
        [0,[-305,-430,0],[-529,-455,0],[-727,-525,3],[-727,-566,3],[-727,-852,333],[-727,-915,333],
         [-369,-912,333],[-378,-976,333],[-147,-1284,0],[-210,-1850,0]],
        [0,[-305,-430,0],[-300,-160,0],[-65,-165,0],[339,-170,20],[410,-220,23]],
        [0,[455,-2550,3],[712,-2470,33],[786,-2780,72],[1030,-3045,144],[1030,-3180,160],[650,-3650,200]],
        [0,[-305,-430,0],[-132,-523,0],[44,-565,0],[44,-717,0],[-91,-695,0],[-91,-912,0],[0,-1100,0]],
    ]:
        if path not in m['ways']:
            m['ways'].append(path)

def build_room_atlas(capture):
    """Refresh the standalone field atlas from a local capture. No server at review time."""
    pages = json.loads(Path(capture).read_text(encoding='utf-8'))
    assert len(pages) == 42
    campaign = [m for m in pages if m['kind'] == 'Campaign']
    assert len(campaign) == len(ROOM_JOURNEYS) == len(PLANS)
    for i, m in enumerate(campaign):
        assert m['i'] == i // 2, m['title']
        m['journey'] = ROOM_TOPOLOGY[i] + ' ' + ROOM_JOURNEYS[i]
        m['protected'] = PLANS[i]['protect']
        if i == 4:
            keep_approaches(m)
    for i, m in enumerate(p for p in pages if p['kind'] == 'Side'):
        m['journey'] = SIDE_TOPOLOGY[i]
    # Keep the approaches and counterplay visible before walking the physical builds.
    arenas = [
        ('Lead a rush across the orchard into a cart. Once the cart breaks, cut through it or turn the bull into a standing stone.',
         [[0,850,0],[-270,414,0],[-530,70,0],[-310,-292,0],[0,-850,0]], [[0,850,0],[486,388,0],[540,-364,0],[0,-850,0]]),
        None,  # The Last Crossing has a separate cable and two walking approaches.
        ('Weave between the tilted ranks of columns. Step out of a thrust into the west bay or break away through the eastern recess.',
         [[0,650,0],[-78,250,0],[80,-110,0],[0,-660,0]], [[0,500,0],[-478,329,0],[-735,195,0],[-471,92,0],[-456,-142,0],[0,-660,0]]),
        ('Split the officers at the fork. The inside ridge lets you reach the caster while the shield takes the long way around.',
         [[0,520,0],[0,100,0],[235,52,58],[408,-133,120],[472,-301,180]], [[0,520,0],[-600,520,0],[-356,285,40],[-600,0,100],[-600,-500,100],[0,-740,160]]),
        ('Bring a hammer strike down beside a cooling valve. Retreat onto the high service walk before the next sweep.',
         [[0,1040,0],[-350,100,0],[-545,-63,60],[-790,-250,120],[-920,-650,170],[-700,-850,220],[0,-1030,220]], [[0,1040,0],[350,100,0],[590,-80,60],[790,-250,120],[594,-574,171],[700,-850,220],[0,-1030,220]]),
        ('Draw the bite across a chain. Cross between the anchors on the reef, or take the high tide route over the sweep.',
         [[0,510,120],[610,430,120],[550,-250,120],[300,-392,120],[0,-520,120]], [[0,510,120],[-610,430,120],[-550,-250,120],[-300,-392,120],[0,-520,120]]),
        ('Brace a mirror in the nave. The short side ramps bring you from its shelter up to the gallery for an elevated counterattack.',
         [[0,830,0],[-470,260,0],[-675,234,70],[-920,216,140],[-940,-172,180],[-717,-510,200],[-530,-840,220],[0,-1000,220]], [[0,830,0],[470,260,0],[692,132,90],[905,0,180],[805,-510,186],[530,-840,220],[0,-1000,220]]),
        ('Use the offset gallery stairs to flank the throne. Pull a guard into the path of a falling blade, then return to the center for the last stand.',
         [[0,850,0],[-850,690,0],[-1084,495,130],[-1062,160,130],[-655,160,0],[0,0,0]], [[0,850,0],[850,690,0],[1084,495,130],[1062,-360,130],[655,-360,0],[0,0,0]])
    ]
    for m in (p for p in pages if p['kind'] == 'Boss'):
        if m['i'] == 1:
            crossing_routes(m)
            continue
        m['journey'], primary, flank = arenas[m['i']]
        m['ways'] = [[1, *primary], [0, *flank]]
    for kind, count in [('Campaign', 167), ('Side', 63), ('Trial', 142)]:
        assert sum(len(m['rooms']) for m in pages if m['kind'] == kind) == count
    assert all(m['floors'] for m in pages)
    template = (ROOT / 'scripts' / 'room-atlas-template.html').read_text(encoding='utf-8')
    payload = json.dumps(pages, separators=(',', ':'), ensure_ascii=False).replace('</', '<\\/')
    (OUT / 'field-atlas.html').write_text(template.replace('MAP_DATA', payload), encoding='utf-8')
    print(f"Built {len(pages)} field maps.")


# Cross the river on foot from the arrival court. All seven stations face north.
# No quest gate or vertical link. Preserve the river on both sides of the bridge.
SOUTH_COURT = [('Descent', -400), ('Dungeon', -200), ('Arena', 0),
               ('Gauntlet', 200), ('Sprint', 400), ('Crownfall', 610)]


def springfall_plan():
    """Plot both sides of the lift including the existing return run."""
    import subprocess
    code = """const f=require('./public/3d/springfall.js'),g={p:{},cam:{},walls:[],segments:[],obstacles:[]};
    const r=f.build(g,{frontier:{abbey:f.restore({water:true})}},{spawn(){return {}}});
    console.log(JSON.stringify([r.walks,r.streets,r.posts,r.lift]))"""
    walks, streets, posts, lift = json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    amber, mint = '#ffcf79', '#83f1d1'
    page = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 990 860" font-family="system-ui, sans-serif" fill="#f4f7fb">',
            '<rect width="990" height="860" fill="#102433"/>',
            '<text x="42" y="52" font-size="30" font-weight="bold">Springfall</text>',
            '<text x="42" y="84" font-size="17">Mill road to the hospice · North is up</text>']
    def line(points, color, dash=''):
        path = ' '.join(f'{x},{z}' for x,z in points)
        page.append(f'<polyline points="{path}" stroke="{color}" fill="none" stroke-width="13" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="{dash or "none"}"/>')
    for x, y, title in [(270, 244, '1    Mill road · Height 0'), (737, 661, '2    Roofs · Height 128')]:
        left = x-204
        lower = x==270
        page.append(f'<text x="{left}" y="144" font-size="20" fill="{amber}" font-weight="bold">{title}</text>')
        page.append(f'<g transform="translate({x} {y}) scale({.275 if lower else .245})">')
        for o in (streets+[a for a in walks if a['surface']=='stair'] if lower else walks)+[lift]+posts:
            if 'abbeyProp' in o and lower != (o['z'] > 0):
                continue
            c = '#e38f80' if 'abbeyProp' in o else '#bb985e' if o.get('surface') in ('stair','lift') else '#325c72'
            page.append(f'<rect x="{o["x"]-o["w"]/2}" y="{o["z"]-o["d"]/2}" width="{o["w"]}" height="{o["d"]}" fill="{c}" />')
        if lower:
            line([(-132,864),(-132,389),(-485,387),(-320,355),(350,355),(395,268),(210,194),(0,191),(0,83)],amber)
            line([(-438,375),(-438,84),(0,84)],mint,'24 19')
            notes = ['Turn the west sluice, then the east wheel.',
                     'Return across the inner path to the mill lift.',
                     'After the lift rises, the west road stays open.',
                     'Climb 128 over 300 units. Width stays 108.']
        else:
            line([(0,83),(0,-218),(366,-218),(366,-704),(0,-704),(0,-967)],amber)
            line([(0,-970),(0,-1315),(-148,-1500),(0,-1895)],mint,'24 19')
            notes = ['Talk to Linn. Keep both patients close.',
                     'Return along the roofs if they fall behind.',
                     'The gate opens once both are safe and clear.',
                     'After Orren, the carriage returns to Bellbridge.']
        page.append('</g>')
        for i, note in enumerate(notes):
            page.append(f'<text x="{left}" y="{733+i*27}" font-size="16">{note}</text>')
    (OUT/'springfall.svg').write_bytes(('\n'.join(page)+'</svg>\n').encode())


def drowned_plan():
    """The same two 116-wide approaches serve both directions after drainage."""
    import subprocess
    code = """const f=require('./public/3d/frontier.js'),g={p:{},cam:{},walls:[],segments:[],obstacles:[]};
    const r=f.build(g,{frontier:f.restore()},{spawn(){return {}}});
    console.log(JSON.stringify([r.walks,r.streets,r.posts]))"""
    walks, streets, posts = json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    amber, mint = '#ffcf79', '#83f1d1'
    page = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 990 860" font-family="system-ui, sans-serif" fill="#f4f7fb">',
            '<rect width="990" height="860" fill="#102433"/>',
            '<text x="42" y="52" font-size="30" font-weight="bold">The Drowned Kingdom</text>',
            '<text x="42" y="84" font-size="17">Two routes down to the market · North is up</text>']
    def line(points, color, dash=''):
        path = ' '.join(f'{x},{z}' for x,z in points)
        page.append(f'<polyline points="{path}" stroke="{color}" fill="none" stroke-width="13" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="{dash or "none"}"/>')
    for x, y, title in [(242, 373, '1    Roofs · Height 96'), (737, 655, '2    Streets · Height 0')]:
        left = x-204
        upper = x==242
        page.append(f'<text x="{left}" y="144" font-size="20" fill="{amber}" font-weight="bold">{title}</text>')
        page.append(f'<g transform="translate({x} {y}) scale(.235)">')
        for o in (walks if upper else streets+[a for a in walks if a['surface']=='stair'])+posts:
            if (upper and o['z'] < -540) or (not upper and o['z'] > 100):
                continue
            c = '#e38f80' if 'frontierProp' in o else '#bb985e' if o.get('surface')=='stair' else '#325c72'
            page.append(f'<rect x="{o["x"]-o["w"]/2}" y="{o["z"]-o["d"]/2}" width="{o["w"]}" height="{o["d"]}" fill="{c}" />')
        if upper:
            line([(0,866),(0,297),(264,245),(470,245),(470,-375),(42,-375)],amber)
            line([(0,297),(-514,297),(-514,-180)],mint,'24 19')
            notes = ['Enter at the south bell. Defeat the Warden.',
                     'The wheel on the east roof drains the market.',
                     'The west roof leads to Nessa. Rescue is optional.',
                     'Both stone runs descend 96 over 264 units.']
        else:
            line([(306,-375),(0,-375),(0,-700),(125,-700),(125,-1055),(0,-1150),(0,-1850)],amber)
            line([(-514,84),(-514,-408),(-145,-414),(0,-375)],mint,'24 19')
            line([(-125,-748),(-125,-1006)],'#ff9488','24 19')
            notes = ['Use either slope after the water drops.',
                     'The west vault can fall. Preserve the gap.',
                     'Keep the anchors and moving barges in the court.',
                     'After Voss, use the north ferry or the south bell.']
        page.append('</g>')
        for i, note in enumerate(notes):
            page.append(f'<text x="{left}" y="{733+i*27}" font-size="16">{note}</text>')
    (OUT/'drowned-kingdom.svg').write_bytes(('\n'.join(page)+'</svg>\n').encode())


def ascent_plan():
    """Separate the two tower circuits so a crossing in plan is never a shortcut."""
    import subprocess
    code = """const m=require('./public/3d/long-ascent.js'),n=require('./public/3d/last-hall.js');
    const g={p:{}};m.build({G:g,plat(){},spawn(){return {}}});n.install(g,{});
    console.log(JSON.stringify([m.path,m.gaps,g.ascent.routes,n.pillars]))"""
    path, gaps, routes, pillars = json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    amber, sky, mint, red = '#ffd179','#8ad6ff','#74e3c0','#ff998c'
    page=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 820" font-family="system-ui" fill="#eff5fa">',
          '<rect width="1050" height="820" fill="#101f30"/>',
          '<text x="43" y="55" font-weight="bold" font-size="30">Castle Duskmoor  /  The Long Ascent</text>']
    def note(x,y,c,s,size=16):
        page.append(f'<text x="{x}" y="{y}" fill="{c}" font-size="{size}">{s}</text>')
    def line(points,c,w):
        xy=' '.join(f'{x},{z}' for x,z,*_ in points)
        page.append(f'<polyline points="{xy}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')
    for i in [0,1]:
        x=255+505*i
        note(x-212,112,amber,['01    Lower circuit   /   0 to 1,000','02    Belfry   /   1,000 to 2,000'][i],21)
        page.append(f'<g transform="translate({x},287) scale(.109)">')
        for name in (['service','vault','cells','lowerCatch'],['memorial','upperCatch','liftUpper'])[i]:
            line(routes[name],sky if 'Catch' in name else '#67859a',106)
        line(path[i*120:i*120+121],mint,129)
        for j in gaps:
            if i*120<j<(i+1)*120:
                a,b,_=path[j]
                page.append(f'<circle cx="{a}" cy="{b}" r="64" fill="{red}"/>')
        for j in [0,30,60,90]:
            a,b,h=path[120*i+j]
            page.append(f'<circle cx="{a}" cy="{b}" r="83" fill="{amber}"/>')
            if j:
                tx=a+{30:-167,60:0,90:167}[j]
                ty=b+(335 if j==60 else 45)
                anchor={30:'end',60:'middle',90:'start'}[j]
                page.append(f'<text x="{tx}" y="{ty}" text-anchor="{anchor}" font-size="144">{h:,}</text>')
            else:
                page.append(f'<text y="{b+376}" text-anchor="middle" font-size="144">Start {h:,}  /  End {h+1000:,}</text>')
        line([(-312,-1100),(-312,-780)],red,42)
        page.append('</g>')
    note(43,464,mint,'Enter from the south. Climb east past Miles.')
    note(43,490,sky,'Lower catch to the northwest opens the bars.')
    note(43,516,sky,'West cells release the lift and the optional vault brake.')
    note(548,464,red,'Four jumps. Each has a recovery shelf below.')
    note(548,490,sky,'Upper catch to the northeast opens the second gate.')
    note(548,516,mint,'West memorial is optional. Clear the summit patrol.')
    note(43,565,amber,'03    Command hall   /   2,000',21)
    page.append('<g transform="translate(195,444) scale(.100)">')
    for side in [-1,1]:
        line([(0,1490),(side*285,1910),(side*285,2970),(0,3220),(0,3500)],mint,101)
    line([(0,1900),(0,2560)],red,100)
    line([(0,2240),(0,1850)],sky,46)
    for x,z in pillars:
        page.append(f'<circle cx="{x}" cy="{z}" r="48" fill="{amber}"/>')
    page.append('</g>')
    note(369,628,mint,'The throne doors open after both catches and the guard.')
    note(369,663,amber,'Shelter by a pillar when the King strikes the middle.')
    note(369,698,red,'The center breaks. Both side aisles lead to the latch.')
    note(369,733,sky,'Below, climb back toward the entrance before turning out.')
    note(369,768,mint,'Force the far latch, then enter the throne room.')
    (OUT/'long-ascent.svg').write_bytes(('\n'.join(page)+'</svg>\n').encode())

def gates_plan():
    """Draw the Castle Gates from the same roads and controls used in play."""
    import subprocess
    code = """const m=require('./public/3d/castle-gates.js'),n=require('./public/3d/command-road.js');
    const g={p:{}};m.build({G:g,plat(){},spawn(){return {}}});n.install(g,{});
    console.log(JSON.stringify([m.paths,g.castleGates.drainSteps,g.storyNpcs.concat(g.storyObjects),g.castleGates.column.roads]))"""
    ways, steps, objects, road = json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    amber, sky, mint, red = '#ffd179','#8ad6ff','#74e3c0','#ff998c'
    page=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 820" font-family="system-ui" fill="#eff5fa">',
          '<rect width="1050" height="820" fill="#101f30"/>',
          '<text x="43" y="55" font-weight="bold" font-size="30">Castle Duskmoor  /  The Castle Gates</text>']
    def note(x,y,c,s,size=16):
        page.append(f'<text x="{x}" y="{y}" fill="{c}" font-size="{size}">{s}</text>')
    def line(points,c,w):
        xy=' '.join(f'{x},{z}' for x,z,*_ in points)
        page.append(f'<polyline points="{xy}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')
    page.append('<g transform="translate(250,712) scale(.078)">')
    for r in road:
        page.append(f'<rect x="{r["x"]-r["w"]/2}" y="{r["z"]-r["d"]/2}" width="{r["w"]}" height="{r["d"]}" fill="#506981"/>')
    for name, points in ways.items():
        if name=='drain':
            points=points[:2]
        line(points, sky if name=='bridge' else '#4c6984' if name in ('roof','store','returnStore','buttress','catchReturn','rampart') else '#7eb5ab', 172)
    line(ways['drain'][1:],amber,23)
    for x,z,h in steps:
        page.append(f'<rect x="{x-53}" y="{z-53}" width="106" height="106" fill="{sky}"/>')
    for o in objects:
        c = red if o.get('key') in ('cg.signal','cg.break','cg.release') else amber
        page.append(f'<circle cx="{o["x"]}" cy="{o["z"]}" r="58" fill="{c}"/>')
    page.append('</g>')
    for y,t in [(109,'Tower'),(150,'Signal'),(288,'Inner gate'),(342,'Cross'),(429,'Drawbridge'),(491,'Bell post'),(569,'Supply yard'),(647,'Roland'),(759,'Landing')]:
        note(316,y,sky,t)
    note(495,120,amber,'01   From the shore',21)
    note(495,154,mint,'Climb the switchback to Roland in the repair yard.')
    note(495,182,mint,'Follow the west road past the wash to the bell post.')
    note(495,247,amber,'02   Below the bell',21)
    note(495,281,mint,'Descend the drain. Jump the gaps to the brake.')
    note(495,309,mint,'Only its release lowers the walkway back to the wheel.')
    note(495,374,amber,'03   Two ways past the gate',21)
    note(495,408,mint,'Take the helmet, coat and papers to Roland.')
    note(495,436,mint,'Optional notices give clues for Captain Cross.')
    note(495,464,red,'Or ring the challenge bell and fight three waves.')
    note(495,492,mint,'The court wheel opens after the final wave.')
    note(495,557,amber,'04   The causeway',21)
    note(495,591,mint,'Pass the barricades. A disguise skips the reserve.')
    note(495,619,mint,'Clear the signal guard, then cut the relay at the north end.')
    note(495,647,mint,'Follow the broken standard to the Long Ascent.')
    note(495,747,sky,'North is up. Side paths and the high roof are optional.')
    (OUT/'castle-gates.svg').write_bytes(('\n'.join(page)+'</svg>\n').encode())

def hall_plan():
    """Separate the upper wrist approach from the three ground controls."""
    import subprocess
    code = """const m=require('./public/3d/marble-guardian.js'),n=require('./public/3d/marble-climb.js');
    const g={p:{}};m.build({G:g,plat(){},spawn(){return {}}});n.install(g);
    console.log(JSON.stringify([g.marbleArena.nave.stone,m.stations,m.paths,g.storyObjects]))"""
    stones, mirrors, ways, objects = json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    amber, sky, mint, red = '#ffd179','#8ad6ff','#74e3c0','#ff998c'
    page=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 820" font-family="system-ui" fill="#eff5fa">',
          '<rect width="1050" height="820" fill="#101f30"/>',
          '<text x="43" y="55" font-weight="bold" font-size="30">The Marble Colossus  /  Guardian Hall</text>']
    def note(x,y,c,s,size=16):
        page.append(f'<text x="{x}" y="{y}" fill="{c}" font-size="{size}">{s}</text>')
    def line(points,c,w):
        xy=' '.join(f'{x},{z}' for x,z,*_ in points)
        page.append(f'<polyline points="{xy}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')
    note(43,109,amber,'01   Leaving the library',21)
    page.append('<g transform="translate(200 110) scale(.208)">')
    for p in stones:
        x,z,w,d = (p[k] for k in ('x','z','w','d'))
        fill=red if p['nave']=='break' else '#455578'
        page.append(f'<rect x="{x-w/2:g}" y="{z-d/2:g}" width="{w:g}" height="{d:g}" fill="{fill}"/>')
    line([(0,2500),(0,1510),(0,974)],amber,20)
    for sign in [-1,1]:
        line([(0,2500),(sign*260,2340),(sign*302,1790),(sign*260,1510),(0,1510)],sky,18)
    line([(0,1510),(-482,1510),(-482,760),(-416,530),(-329,368)],mint,21)
    for o in objects:
        if o['key'].startswith('mc.shade'):
            page.append(f'<circle fill="{sky}" cx="{o["x"]}" cy="{o["z"]}" r="36"/>')
    page.append('</g>')
    note(182,166,red,'Broken end · no crossing')
    note(158,210,mint,'Wrist · 192')
    note(228,310,amber,'Stairs down to plaza · 0')
    note(218,417,amber,'Crossing · 146')
    note(299,483,sky,'Awnings · 146')
    note(298,539,amber,'Street · 50 to 145')
    note(310,630,sky,'Entry · 102')
    note(43,707,sky,'Either roof can shelter the scholars for their escape.')
    note(43,738,amber,'The street rises in five sections below the roofs.')
    note(43,769,mint,'The west roof passes above the plaza to the hand.')
    note(539,109,amber,'02   From the plaza to the orb',21)
    page.append('<g transform="translate(769 476) scale(.159)">')
    for name,path in ways.items():
        line(path,'#4a5873',209)
        line(path,mint,20)
    line([(0,956),(0,586)],amber,20)
    for x in [-585,585]:
        line([(0,720),(x,600),(x,0)],sky,12)
    for p in mirrors:
        page.append(f'<circle cx="{p["x"]}" cy="{p["z"]}" r="67" fill="{amber}"/>')
    line([(-300,-1200),(300,-1200)],red,33)
    page.append('<circle r="156" fill="#9a8796"/></g>')
    note(791,193,mint,'Orb · 220')
    note(827,284,red,'Sealed gate')
    note(735,518,amber,'Guardian')
    note(798,574,amber,'South screen')
    note(539,707,amber,'Three screens shelter the floor. The hand is above.')
    note(539,738,mint,'Both outer galleries rise to the north landing.')
    note(539,769,red,'Defeat opens the gate. Consult the orb before leaving.')
    (OUT/'guardian-hall.svg').write_bytes(('\n'.join(page)+'</svg>\n').encode())

def gallery_plan():
    """Map the two heights separately. Dotted spans only exist when the dial faces them."""
    import subprocess
    code = """require('./public/3d/dragon-rescue.js');
    const lib=require('./public/3d/sky-library.js'),dial=require('./public/3d/turning-gallery.js');
    const g={library:{},storyState:{flags:{}},p:{},bounds:{},obstacles:[],storyObjects:[]};
    dial.install(g);
    console.log(JSON.stringify([lib.paths,g.library.dial.stones,dial.Z]))"""
    paths, stones, pivot = json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    gold, moon, jade, red = '#ffd07e','#8dcdf7','#7be4c1','#ff9c8b'
    page=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 815" font-family="system-ui" fill="#ecf1fa">',
          '<rect width="1100" height="815" fill="#101f30"/>',
          '<text x="45" y="57" font-size="30" font-weight="bold">Sky Library  /  Two crossings, one dial</text>']
    def note(x,y,c,s,size=16):
        page.append(f'<text x="{x}" y="{y}" fill="{c}" font-size="{size}">{s}</text>')
    def line(points,c,w,dash='none'):
        xy=' '.join(f'{x},{z}' for x,z,*_ in points)
        page.append(f'<polyline points="{xy}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-dasharray="{dash}"/>')
    note(45,120,gold,'01   The observatory',21)
    page.append('<g transform="translate(265 20) scale(.228)">')
    for p in stones:
        if p['dial'] in ['net','wing']:
            continue
        x,z,w,d=p['x'],p['z'],p['w'],p['d']
        fill='#34526a' if p['dial']=='study' else '#535473'
        page.append(f'<rect x="{x-w/2:g}" y="{z-d/2:g}" width="{w:g}" height="{d:g}" fill="{fill}"/>')
    for side in [-1,1]:
        line([(0,2206),(side*448,2150),(side*647,pivot)],moon,19)
        line([(side*647,pivot),(0,pivot)],moon,17,'32 30')
    line([(0,2531),(0,pivot)],gold,20)
    line([(0,pivot),(0,940)],gold,20,'32 30')
    line([(0,940),(0,553)],gold,20)
    page.append(f'<circle cx="0" cy="{pivot}" r="75" fill="#162d40" stroke="{gold}" stroke-width="13"/></g>')
    note(303,177,gold,'Sun door · 120')
    note(302,323,gold,'Dial · 216')
    note(305,569,moon,'Study below · 56')
    note(360,608,gold,'Arrival · 120')
    note(45,681,gold,'Turn north to reach the library.')
    note(45,711,moon,'Align east–west for the two moon balconies.')
    note(45,741,moon,'Return along the centre of the moving span.')
    note(45,771,'#b6c4d8','Dashes show alternate spans. The net is a catch only.',15)
    note(560,120,gold,'02   From the keeper to the guardian',21)
    page.append('<g transform="translate(794 606) scale(.082)">')
    for k,col in [('maintenance',jade),('records',moon),('main',gold),('shelves',moon),('display',moon),('archive',moon)]:
        line(paths[k],col,47)
    for z in [-1650,-5060]:
        line([(-340,z),(340,z)],red,74)
    page.append('</g>')
    for x,y,c,s in [(838,187,red,'Guardian seal · 400'),(570,284,moon,'Reflector'),(932,324,moon,'Shelf jumps'),(689,368,gold,'Patrol'),(838,473,red,'Keeper gate'),(553,498,jade,'Service latch · 70'),(903,449,moon,'Records · 320'),(831,543,gold,'Hugh · 200'),(832,644,gold,'From the sun door')]:
        note(x,y,c,s)
    note(560,708,jade,'Enter with Hugh’s help or take the lower passage.')
    note(560,738,gold,'Clear the patrol before releasing the final seal.')
    note(560,768,moon,'Preserve the shelf gaps and optional side rooms.')
    (OUT/'sky-gallery.svg').write_bytes(('\n'.join(page)+'</svg>\n').encode())


def courtyard_plan():
    """Keep lower drains distinct from patrols. Extend only on solid decking at the west return and seal."""
    import subprocess
    code = """const a=require('./public/3d/palace-courtyard.js'),G={p:{}},floors=[];
    a.build({G,plat(x,z,y,w,d){floors.push([x,z,y,w,d])},spawn(){const e={};G.enemies.push(e);return e}});
    console.log(JSON.stringify([floors,a.paths,G.walls,G.storyObjects,G.court.jumps]))"""
    floors, paths, walls, objects, jumps = json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    gold, green, sky, red = '#ffcf73', '#72deb0', '#8cceff', '#ff907d'
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1110 885" fill="#eff1e7" font-family="system-ui">',
           '<rect width="1110" height="885" fill="#0d2030"/>',
           '<text x="42" y="51" font-size="28" font-weight="bold">Sunspire  /  The gardens and the seal</text>',
           '<g transform="translate(388 768) scale(.14)">']
    for x,z,y,w,d in sorted(floors,key=lambda r:r[2]):
        svg.append(f'<rect x="{x-w/2:g}" y="{z-d/2:g}" width="{w:g}" height="{d:g}" fill="hsl(204,32%,{16+y//21}%)"/>')
    # These are independent routes on different storeys. The bridge overhead is not a garden shortcut.
    for keys,col,dash in [('roof catchReturn',sky,'24 28'),('westGarden eastGarden eastReturn',green,'none'),
                          ('westBalcony eastBalcony viaduct',sky,'none'),('entry water mirror',gold,'none')]:
        for key in keys.split():
            pts=' '.join(f'{x},{z}' for x,z,_ in paths[key])
            svg.append(f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-dasharray="{dash}" stroke-width="23" stroke-linejoin="round"/>')
    for x,z,_ in jumps:
        svg.append(f'<circle cx="{x}" cy="{z}" r="35" fill="{sky}"/>')
    for wall in walls:
        x,z,w,d=(wall[k] for k in ('x','z','w','d'))
        col=red if wall.get('courtTag') else '#0d2030'
        svg.append(f'<rect x="{x-w/2:g}" y="{z-d/2:g}" width="{w}" height="{d}" fill="{col}"/>')
    for o in objects:
        svg.append(f'<circle cx="{o["x"]}" cy="{o["z"]}" r="33" fill="#fff9d4"/>')
    svg.append('</g>')
    for x,z,k in [(0,520,1),(-1200,-1070,2),(-1390,-2370,3),(770,-2280,3),(-967,-3017,4),(-330,-3890,5),(0,-4240,6)]:
        u,v=388+x*.14,768+z*.14
        svg.append(f'<circle cx="{u:g}" cy="{v:g}" r="13" fill="#102233" stroke="{gold}" stroke-width="2"/><text x="{u:g}" y="{v+5:g}" text-anchor="middle" font-size="15">{k}</text>')
    for j,(col,head,a,b) in enumerate([
        (gold,'1   Arrival  ·  120 → 200','Enter from the south and find Grace','on the fountain court.'),
        (gold,'2   West waterworks  ·  80 → 100','Free the clamp and turn the wheel.','Return uphill to the garden fork.'),
        (green,'3   Choose one balcony','Drain either lock below or beat its','patrol for the upper release at 340.'),
        (sky,'4   West return  ·  280 → 340','Ease the garden and patrol joins.','Keep the roof jumps separate.'),
        (gold,'5   Mirror terrace  ·  420','Follow the light to the seal.','The inscription remains optional.'),
        (red,'6   Library threshold  ·  420 → 460','Meet the narrow landing smoothly.','Keep the door shut until solved.')]):
        y=119+j*112
        svg.extend(f'<text x="735" y="{y+dy}" font-size="{sz}" fill="{c}">{s}</text>' for dy,sz,c,s in [(0,19,col,head),(31,16,'#d0dce6',a),(54,16,'#d0dce6',b)])
    svg.append('<text x="735" y="801" font-size="14" fill="#a5bccc">Blue runs above green at crossings.</text><text x="735" y="826" font-size="14" fill="#a5bccc">Red bars mark gates. Dots mark controls.</text></svg>')
    (OUT/'courtyard.svg').write_bytes(('\n'.join(svg)+'\n').encode())


def hydra_plan():
    """Map the rescue and the two existing climbs. Never draw a crossing over the central gap."""
    import subprocess
    code = """const h=require('./public/3d/hydra.js'),G={p:{}},floors=[];
    h.build({G,plat(x,z,y,w,d){floors.push([x,z,y,w,d])},spawn(){const e={maxHp:1};G.enemies.push(e);return e}});
    console.log(JSON.stringify([floors,h.heads,h.covers]))"""
    floors, heads, cover = json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1130 850" font-family="system-ui" fill="#e9efe8">',
           '<rect width="1130" height="850" fill="#0e2130"/>',
           '<text x="40" y="56" font-size="31" font-weight="bold">Chained Sea Hydra</text>',
           '<text x="40" y="88" fill="#a7c9d7">Storm Coast   /   From the trident reef to the high pass</text>',
           '<g transform="translate(335 506) scale(.295)">']
    for x,z,y,w,d in floors:
        c = '#ae96c2' if w==75 else '#4d7882' if y==120 else '#689593'
        svg.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" fill="{c}"/>')
    for p in cover:
        svg.append(f'<rect x="{p["x"]-65}" y="{p["z"]-70}" width="130" height="140" fill="#243545" stroke="#adc6d5" stroke-width="6"/>')
    for p in heads:
        svg.append(f'<circle cx="{p["x"]}" cy="{p["z"]}" r="42" fill="#fce6ba" stroke="#743d25" stroke-width="14"/>')
    for sign in [-1,1]:
        route = [(0,-410),(547,-394),(613,-115),(846,-151),(845,-210),(365,-1030),(0,-1140)]
        # The stepped rear crescent had short airborne drops even without a jump.
        # Trace the descent inside its footprint, separate from the violet stones.
        back = [(0,790),(514,743),(511,643),(745,465),(612,-119)]
        lower = ' '.join(f'{sign*x},{z}' for x,z in back)
        svg.append(f'<polyline points="{lower}" fill="none" stroke="#ffca67" stroke-width="11" stroke-dasharray="29 16"/>')
        pts = ' '.join(f'{sign*x},{z}' for x,z in route)
        svg.append(f'<polyline points="{pts}" fill="none" stroke="#ffca67" stroke-linejoin="round" stroke-width="16"/>')
    svg += ['<path d="M0 510V-395" stroke="#87dfff" fill="none" stroke-width="16"/></g>',
            '<text x="335" y="112" text-anchor="middle">High pass · 340</text>',
            '<text x="335" y="687" text-anchor="middle">Start · 120</text>',
            '<text x="335" y="823" text-anchor="middle">High crescent · 240</text>']
    for y,title,lines in [
        (174,'Reach the three chains',['Blue follows the center walk. The low reef','connects all three restraints above the water.','Break the chains to free the Hydra.']),
        (383,'Keep the escape routes open',['The two blocks stop the water jet. The high','crescent clears the sweep. Violet marks the','separate jumping stones above each flank.']),
        (593,'Climb after the rescue',['Gold follows either outer slope to the pass.','Dashes trace the two rear descents. The','middle ends over water. The pass opens','when all three restraints break.'])]:
        svg.append(f'<text x="668" y="{y}" font-size="22" font-weight="bold" fill="#ffca67">{title}</text>')
        for i,line in enumerate(lines):
            svg.append(f'<text x="668" y="{y+42+i*30}" font-size="18">{line}</text>')
    (OUT / 'hydra-ledges.svg').write_bytes(('\n'.join(svg)+'\n</svg>\n').encode())


def thunder_plan():
    """Show both alternate arrivals on the same sheet. Only one is present per voyage."""
    from math import sin, pi
    source = (ROOT / 'public/3d/thunder-cliffs.js').read_text(encoding='utf-8')
    paths = {name: json.loads(points) for name, points in
             re.findall(r'^  (\w+):(\[\[.+?\]\])', source, re.M)}
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 790" font-family="system-ui" fill="#e9efe8">',
           '<rect width="1180" height="790" fill="#102333"/>',
           '<text x="40" y="54" font-size="30" font-weight="700">Thunder Cliffs</text>',
           '<text x="40" y="85" fill="#a7c9d7">Storm Coast   /   Ship to summit   /   Heights in game units</text>']
    def route(points, color, width, landing=False):
        x0, y0, s = (865, 116, .20) if landing else (326, 645, .11)
        coords = ' '.join(f'{x0+x*s:.1f},{y0+z*s:.1f}' for x,z,*_ in points)
        svg.append(f'<polyline points="{coords}" stroke="{color}" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="{width}"/>')
    for name in ['arch', 'cave', 'wind', 'return', 'tide', 'grotto', 'upper']:
        route(paths[name], '#49758d', 7)
    route(paths['ascent'][11:], '#73c8c3', 6)
    route(paths['ascent'][:12] + paths['squall'][1:] + paths['upper'][4:], '#ffc36e', 10)
    for side, color in [(-1, '#54c8fb'), (1, '#f47e67')]:
        approach = [[side*(228+76*i),441+144*sin(i*.54),40+(54*sin(pi*i/13) if side==1 else 0)] for i in range(13,-1,-1)]
        approach.extend([[side*218,405,40],[side*60,360,40],[0,180,40]])
        route(approach, color, 7)
        route(approach, color, 8, True)
    for x,y,text in [(380,125,'Upper barrier · 850'),(30,126,'Tide door · 300'),(465,161,'Wind · 950'),
                     (40,310,'Dash · 450'),(94,435,'Middle ledge · 340'),(38,564,'Optional lift · 40–340'),
                     (190,745,'Abe’s landing · 40'),(625,148,'Sea cave · 40'),(934,148,'Pier · 40–94–40')]:
        svg.append(f'<text x="{x}" y="{y}" font-size="16">{text}</text>')
    for i,text in enumerate([
            'Choose one arrival at the shelter',
            'Blue flags guide the sheltered cave. Red flags mark',
            'the exposed pier. Finish the last plank before turning',
            'toward Abe. Keep the rocks and patrols in place.',
            '', 'Eastern steps and the upper barrier',
            'Gold follows the dry climb past the middle ledge.',
            'From the lift, head east to rejoin the switchback.',
            'The upper jumping stones remain a separate route.',
            '', 'Keep optional routes open',
            'Preserve the shackle clue, race, tide door, wind climb',
            'and their catch ledges. Only the upper barrier opens',
            'the route to the Hydra.']):
        style = 'font-size="21" font-weight="700" fill="#ffcb83"' if i in (0,5,10) else 'font-size="17"'
        svg.append(f'<text x="632" y="{332+29*i}" {style}>{text}</text>')
    (OUT / 'thunder-landings.svg').write_bytes(('\n'.join(svg) + '\n</svg>\n').encode())


def south_plan():
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="-940 340 1880 1570">
<rect x="-940" y="340" width="1880" height="1570" fill="#112d3d"/>
<path fill="#4b4852" stroke="#c2a87b" stroke-width="6" d="M-920 350H920V890H150V1250H780V1860H-780V1250H-150V890H-920Z"/>
<g fill="#fff1cd" font-family="system-ui" text-anchor="middle" font-size="30">
<text y="430" font-size="48">Bellbridge • South crossing</text>
<text y="510">Arrival • market and campaign roads to the north</text>
<text x="-610" y="710">Class trials</text><text x="490" y="1060">Open water • no crossing</text>
<path fill="none" stroke="#f1bc69" stroke-width="24" d="M0 560V1480M-610 1480H610"/>
<text x="-420" y="1130">Level bridge • two ways</text><text y="1360" x="390">Challenge Court</text>
<text x="-638" y="1370">Arcade</text>"""
    for name, x in SOUTH_COURT:
        z = 1670 - abs(x) // 4
        svg += f'<path stroke="#f1bc69" stroke-width="8" d="M{x} 1480V{z}"/><text x="{x}" y="{z+58}">{name}</text>'
    (OUT / 'south-crossing.svg').write_text(svg + '</g></svg>\n', encoding='utf-8')


# The existing stage exits, branch choices, puzzles and catch ledges stay fixed.
# Build over captured starting geometry to catch crossings at the wrong height.
APPROACHES = [
    ('Mill road', 'villageMill', 'Turn past the commons toward the beds. Keep both halves of the supply loop.', [[-116, 681], [34, 550], [100, 446], [0, 350], [-66, 190]]),
    ('Patrol fork', 'camp', 'Leave Lewis along the outside of the grove, then choose camp or lookout.', [[0, 300], [-220, 275], [-580, 130], [-710, -125], [-575, -315], [-180, -665]]),
    ('Wind-cut bend', 'approach', 'Enter by a dry bend, with the windbreak on the right and the rope ascent beyond.', [[0, 300, 0], [81, 81, 0], [66, -190, 0], [-137, -301, 0], [-330, -470, 0]]),
    ('Mine switchback', 'arrival', 'Descend around the record yard to the prisoner gate. Keep the roof jump separate.', [[0, 330, 220], [276, 242, 220], [340, 61, 220], [302, -174, 220], [150, -347, 208], [0, -420, 192]]),
    ('Sapper flank', 'arrival', 'Sweep west to the ram or climb the east wall. Both meet at the breach.', [[0, 450, 0], [-265, 370, 0], [-362, 199, 0], [-250, 11, 0], [-357, -229, 0], [-305, -430, 0], [0, -640, 0]]),
    ('Cell descent', 'entry', 'Bend through the guard opening toward the roster, clear of the prison lift.', [[-180, 30, 300], [-90, -174, 284], [86, -365, 251], [42, -543, 212], [0, -670, 180], [240, -750, 180]]),
    ('East shoulder', 'climb', 'Round the east ridge, turn back across the slope to the trail marker.', [[0, 300, 0], [200, 243, 12], [310, 93, 28], [260, -160, 43], [184, -377, 60], [80, -560, 86]]),
    ('Split seam', 'entry', 'Wind between ice faces and descend to the papers. Preserve the water channels.', [[0, 300, 340], [195, 78, 320], [105, -220, 295], [-95, -444, 272], [-48, -620, 254], [180, -720, 240]]),
    ('Receiving loop', 'entry', 'Leave the loading dock around the western foundry wall and return to the floor split.', [[-180, -80, 100], [-525, -380, 100], [-854, -478, 100], [-956, -755, 100], [-802, -958, 100], [-478, -1010, 100], [-180, -1150, 100]]),
    ('Furnace apron', 'entry', 'Take the broad east approach or the western fault line, then converge before the lifts.', [[0, 300, 120], [322, 229, 120], [660, 20, 120], [886, -270, 120], [713, -434, 120], [402, -479, 120], [180, -940, 120]]),
    ('Wreck shoal', 'wreck', 'Follow the hook of the wreck back to the beach. Keep the dive basin open.', [[-100, -500, 30], [-450, -307, 41], [-790, -480, 50], [-1150, -507, 78], [-1370, -683, 103], [-1330, -980, 125]]),
    ('Headland', 'ascent', 'Step out to the sea-facing headland, then climb inland to the wind crossing.', [[910, -540, 151], [1260, -284, 178], [1600, -220, 196], [1840, -375, 207], [1950, -721, 218], [1740, -1050, 226]]),
    ('Water garden', 'entry', 'Take the garden approach past the columns to the water fork. Do not span the moat.', [[0, 560, 120], [-259, 285, 120], [-520, 123, 120], [-575, -92, 120], [-380, -320, 120], [0, -760, 160]]),
    ('Stacks', 'main', 'Round the east stacks at reading-room height. The maintenance descent stays independent.', [[0, 380, 120], [226, 125, 120], [290, -39, 120], [153, -245, 120], [-31, -359, 120], [0, -600, 120]]),
    ('Siege landing', 'landing', 'Climb the exposed right flank and turn across the front of the defenses.', [[0, 650, 0], [263, 365, 22], [567, 283, 36], [714, 65, 54], [410, -13, 71], [285, -217, 85], [-100, -148, 101], [-475, -295, 120]]),
    ('Service walk', 'vault', 'Reach the vault around the outer tower at 250. Stay below the higher spiral flights.', [[1460, -250, 250], [1540, -284, 250], [1640, -265, 250], [1777, -325, 250], [1830, -200, 250], [1797, -75, 250], [1860, 90, 250]]),
]


def approach_plan(capture):
    from html import escape
    rows = json.loads(Path(capture).read_text(encoding='utf-8'))
    assert len(rows) == len(APPROACHES) == 16
    page = ['<!doctype html><meta charset="utf-8"><title>Bladefall • Approach plans</title>',
            '<style>body{background:#101a23;color:#f8ead3;font:16px/1.5 system-ui;max-width:1250px;margin:auto}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(350px,1fr));gap:24px}article{background:#192735;padding:20px}svg{background:#0f1721;width:100%;height:310px}h2{color:#ffcd74}small{color:#b2cad8}</style>',
            '<h1>Approaches • Bellbridge campaign</h1><p>Gold shows the revised stretch. Blue shows existing routes. Dots mark the entrance and exit. Red marks quest objects. Heights are measured from ground level. Overlapping routes may be on different floors.</p><main>']
    for i, (r, p) in enumerate(zip(rows, APPROACHES)):
        name, key, note, path = p
        plan = PLANS[i]
        bounds = r['bounds']
        x, z = bounds['minX'], bounds['minZ']
        w, d = bounds['maxX']-x, bounds['maxZ']-z
        page.append(f'<article><small>{escape(r["name"])}</small><h2>{name}</h2>{note}<svg viewBox="{x} {z} {w} {d}">')
        def line(points, stroke, width):
            coords = ' '.join(f'{a[0]:.0f},{a[1]:.0f}' for a in points if isinstance(a,list) and len(a)>=2)
            page.append(f'<polyline points="{coords}" stroke="{stroke}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="{width}"/>')
        for a in r['segments']:
            page.append(f'<rect x="{a["x"]-a["w"]/2:.0f}" y="{a["z"]-a["d"]/2:.0f}" width="{a["w"]:.0f}" height="{a["d"]:.0f}" fill="#273b40"/>')
        for a in r['paths'].values():
            if a:
                line(a, '#5097b5', 42)
        line(path, '#ffcd74', 77)
        for o in [r['start'],r['portal'],*r['objects']]:
            if o:
                color = '#ed8a73' if 'key' in o else '#f7f1bd'
                page.append(f'<circle cx="{o["x"]:.0f}" cy="{o["z"]:.0f}" r="42" fill="{color}"/>')
        heights = ' → '.join(str(t[2] if len(t)>2 else 0) for t in path)
        page.append(f'</svg><p>{heights}</p>{escape(plan["idea"])}<p><small>Preserve • {escape(str(plan["protect"]))}</small></p></article>')
    page.append('<article><h2>Side adventure crossings</h2>Keep both ends of each terrace road at the existing room lips. Slope the intervening treads only where they overlap. Preserve gaps, quest perches, return branches and guardian doors. Place quest objects at the destination on each approach, above the actual deck.</article>')
    (OUT / 'approaches.html').write_text('\n'.join(page) + '</main>\n', encoding='utf-8')


# Distance north of the old shelter, center x, outside / channel half-width,
# then heights of the western towpath and eastern ridge. Generated into the game.
REACH = [[0,0,450,0,0,0],
         [340,-190,335,0,0,0],
         [710,-80,560,0,0,0],
         [1060,160,935,354,0,66],
         [1530,440,1110,465,0,157],
         [1790,578,1085,510,0,184],
         [2210,820,900,475,0,118],
         [2680,1140,738,339,0,0],
         [2860,1140,755,339,0,0],
         [3350,900,1000,514,0,72],
         [3790,468,1060,534,0,131],
         [4300,200,925,354,0,92],
         [4740,340,545,0,0,0],
         [5050,690,370,0,0,0],
         [5560,1230,305,0,0,0],
         [5910,1430,540,0,0,0],
         [6300,1420,335,0,0,0]]
def reach_plan():
    target=ROOT/'public/3d/lantern-bend-data.js'
    target.write_text('// Generated by build-campaign-blueprints.py --reach\n(function(root){const rows='+json.dumps(REACH,separators=(',',':'))+';root.BFLanternRows=rows;if(typeof module!=="undefined")module.exports=rows;})(globalThis);\n',encoding='utf8')
    def pt(x,t):return (round(246+x*.080,1),round(634-t*.080,1))
    def path(points):
        pts=[pt(x,t) for x,t in points]
        return 'M '+' L '.join('%s %s'%p for p in pts)
    def lane(sign,ratio):
        return [(x+sign*(gap+(w-gap)*ratio),t) for t,x,w,gap,low,high in REACH]
    land=path(lane(-1,1)+lane(1,1)[::-1])
    river=path(lane(-1,0)[2:13]+lane(1,0)[2:13][::-1])
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 790 718" width="1185" height="1077">','<rect width="100%" height="100%" fill="#0d2026"/>',
        '<g fill="#f7e6b8" font-family="Segoe UI,Arial,sans-serif"><text x="44" y="50" font-size="29" font-weight="bold">Lantern Bend</text><text x="46" y="75" fill="#99bab3" font-size="14">BRIAR TOWN   /   BLACK WOODS     •     ROUTE PLAN</text>',
        f'<path d="{land} Z" fill="#365342" stroke="#57785d" stroke-width="4" stroke-linejoin="round"/>',
        f'<path d="{river} Z" fill="#164354" stroke="#398999" stroke-width="3"/>']
    for sign,color in [(-1,'#8be7d5'),(1,'#ffd185')]:
        points=[(x if not gap else x+sign*(w+gap)*.5,t) for t,x,w,gap,low,high in REACH]
        svg.append(f'<path d="{path(points)}" stroke="{color}" stroke-width="5" stroke-linejoin="round" fill="none"/>')
    svg.append('<path d="M 293 412 H 381" stroke="#f8e5ba" stroke-width="6" stroke-dasharray="4 1"/>')
    for i,(x,t,label,detail) in enumerate([(1420,6070,'Bellbridge road','Last patrol  /  gate approach'),(340,4740,'Orchard crossing','Both paths meet here'),(1260,3790,'The high road','East  /  exposed ridge  +131'),(1140,2770,'The footbridge','Switch banks in either direction'),(-295,1650,'Ferry landing','West  /  cast off the last boat'),(1450,1790,'Lookout bluff','East  /  climb  +184'),(-80,710,'The fork','Two banks, one destination'),(0,0,'Shelter','South to Lewis and the horn')]):
        u,v=pt(x,t)
        left=i in [1,4,6]
        a='end' if left else 'start'; tx=157 if left else 499
        svg.append(f'<path d="M {u} {v} H {tx+(9 if left else -9)}" stroke="#96aa94" stroke-dasharray="2 3"/><circle cx="{u}" cy="{v}" r="6.5" stroke="#131e26" stroke-width="3" fill="#fff0c7"/><text x="{tx}" y="{v-5}" text-anchor="{a}" font-size="16" font-weight="bold">{label}</text><text x="{tx}" y="{v+15}" text-anchor="{a}" font-size="12" fill="#b2ceca">{detail}</text>')
    svg.append('<text x="45" y="688" fill="#98b5b0" font-size="12">NORTH ↑      •      Distances in game units. Paths show the intended route between the riverbanks.</text></g></svg>')
    (OUT/'lantern-bend.svg').write_text('\n'.join(svg)+'\n',encoding='utf8')

# The two farm roads share a hill at the western end. Measurements are
# [distance west of village centre, z, half width, top]. The only connection
# between the outer ridges is the stone span, with the millrace kept separate.
HILL = [
 [[2280,-3000,148,0],[2520,-3000,154,0],[2940,-3260,226,61],[3340,-3170,278,124],[3800,-2710,245,184],[4100,-2650,312,220],[4450,-2820,316,220],[4790,-2820,180,220]],
 [[560,-4220,74,160],[1320,-4220,108,160],[1600,-4270,136,160],[2070,-4620,214,214],[2670,-4850,265,285],[3200,-4590,208,298],[3610,-4490,240,236],[4050,-4700,280,220],[4450,-4700,324,220],[4790,-4700,180,220]]
]
def old_bridge_plan():
    data=dict(roads=HILL,span=[4450,-2820,-4700,172],guards=[[-4210,-2810],[-4450,-3550],[-4380,-4640]])
    (OUT/'old-stone-bridge.svg').write_text(bridge_map(data),encoding='utf8')
    (OUT.parent.parent/'3d'/'old-stone-data.js').write_text('// Generated by build-campaign-blueprints.py --old-bridge\n(function(root){const plan='+json.dumps(data,separators=(',',':'))+';root.BFOldStonePlan=plan;if(typeof module!=="undefined")module.exports=plan;})(globalThis);\n',encoding='utf8')

def bridge_map(data):
    def xy(x,z):
        return f'{768+.14*x:.1f},{525+.14*(z+2170):.1f}'
    out=['<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="972" viewBox="0 0 960 648"><rect width="960" height="648" fill="#0a2026"/><g font-family="Segoe UI, Arial" fill="#f6e5b8"><text x="49" y="52" font-weight="bold" font-size="28">Briar Town   /   Old Stone Bridge</text><text x="50" y="82" font-size="15" fill="#aec7be">HOMEFIELDS    •    FROM THE MILL TO THE WAGON GATE     ↑ NORTH</text>']
    def path(points,color,width):
        out.append(f'<polyline points="{" ".join(xy(*p) for p in points)}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"/>')
    for road in HILL:
        border=[xy(-x,z+w) for x,z,w,_ in road]+[xy(-x,z-w) for x,z,w,_ in road[::-1]]
        out.append(f'<polygon points="{" ".join(border)}" fill="#345845"/>')
    path([(-4450,-2820),(-4450,-4700)],'#746b56',47)
    path([(180,-2320),(30,-2670),(95,-3060),(196,-3420),(130,-3830),(-65,-4080),(-210,-4240)],'#87adb1',5)
    path([(180,-2320),(30,-2670),(-950,-2700),(-1530,-2700),(-1810,-2870)]+[(-x,z) for x,z,_,_ in HILL[0][:-1]]+[(-x,z) for x,z,_,_ in HILL[1][-2::-1]]+[(-377,-4220),(-210,-4240)],'#f4c673',6)
    for x,z in data['guards']:
        out.append(f'<circle cx="{768+.14*x:.1f}" cy="{525+.14*(z+2170):.1f}" r="9" stroke="#ffe1b6" stroke-width="2" fill="#ae4834"/>')
    for x,y,t in [(54,128,'Old Stone Bridge  +220'),(50,478,'West approach'),(192,449,'Climb through the wheat'),(313,112,'Orchard ridge  +298'),(615,165,'Wagon gate  +160'),(558,497,'Flooded Hamlet'),(789,329,'Yard  +80'),(704,552,'Mill crossing  +0'),(252,289,'Falls'),(247,315,'Deep gorge below the span')]:
        out.append(f'<text x="{x}" y="{y}" font-size="17" font-weight="bold">{t}</text>')
    return ''.join(out)+'<text x="50" y="605" font-size="16" fill="#ffdda3">Gold   /   Guard route in either direction      •      Red   /   Legion guards      •      Blue   /   Direct return</text></g></svg>\n'

def winding_cliffs_plan():
    """The x/z coordinates here are the survey, independent of the runtime."""
    road=[[0,300,0],[81,81,0],[66,-190,0],[-137,-301,0],[-330,-470,0],[-553,-510,0],[-606,-700,0],[-900,-690,0],[-1080,-528,0],[-1120,-205,0],[-1010,143,0],[-1130,456,0],[-1440,655,0],[-1890,716,0],[-2315,515,0],[-2550,198,0],[-2730,88,0],[-2930,-44,0],[-3080,-332,0],[-2960,-625,0],[-2570,-824,0],[-2180,-747,0],[-1830,-610,0],[-1610,-710,0],[-1550,-1020,0],[-1220,-1140,0],[-1000,-1450,0],[-740,-1570,0],[-440,-1500,0],[-300,-1770,0],[-670,-2070,0],[-390,-2395,0],[0,-2450,0]]
    cliffs=[[-1260,-850,128,213,390],[-1790,-423,150,161,300],[-2010,267,140,230,550],[-2330,-232,235,200,650],[-3170,176,186,242,400],[-1980,-1074,160,150,386]]
    skin=json.loads((OUT/'restructure-plan.json').read_text(encoding='utf8'))
    edge=next(m for m in skin['maps'] if m['id']=='1.0')['boundaries'][0]['points']
    out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1450 1160" font-family="system-ui" fill="#e8ddc2"><rect width="1450" height="1160" fill="#101e26"/>',
         '<text x="45" y="61" font-size="33">Hollow Canyon  /  Winding Cliffs</text><text x="45" y="95" fill="#99bcba" font-size="19">Caleb’s trail   •   North is up   •   Each square is 500 units</text>',
         '<g transform="translate(597 922) scale(.15)"><path stroke="#243741" stroke-width="6" d="' + ''.join(f'M{x} -5200v6400' for x in range(-3500,2300,500))+''.join(f'M-3500 {z}h5900' for z in range(-5000,1250,500))+'"/>']
    def route(points,color,width,more=''):
        xy=' '.join(f'{x},{z}' for x,z,*_ in points)
        out.append(f'<polyline points="{xy}" stroke="{color}" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="{width}" {more}/>')
    route(edge[7:]+edge[:7],'#624435',110)
    route([[-1450,-3070],[-1450,-5070],[1450,-5070],[1450,-3070]],'#624435',110)
    for x,z,w,d,h in cliffs+[[-1600,50,690,760,420]]:
        out.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" rx="48" fill="#ac7246"/>')
    route(road,'#98693e',242)
    route(road,'#ffe097',27)
    route([[-760,-686],[-760,-1120],[-1210,-1120]],'#9af1e4',61)
    route([[0,-330],[380,-320],[730,-540],[730,-920],[850,-1150],[1170,-1490],[880,-1710],[410,-1740],[100,-2010],[0,-2450]],'#9af1e4',57)
    route([[730,-920],[1270,-740],[1610,-925],[1530,-1300]],'#9af1e4',42)
    route([[900,-1670],[1230,-1770],[1530,-1930],[1730,-2210]],'#a594df',54,'stroke-dasharray="68 71"')
    route([[-1000,-1450],[-1610,-1360],[-1770,-1630],[-1620,-1710],[-1440,-2070],[-1280,-2140]],'#a594df',54,'stroke-dasharray="68 71"')
    route([[-1000,-1450],[-1500,-1750],[-1620,-2140],[-1340,-2660],[-550,-2440]],'#9af1e4',29)
    route([[0,-2450],[0,-3050]],'#eb785b',97,'stroke-dasharray="65 74"')
    route([[0,-3050],[-480,-3100],[-1000,-3320],[-1060,-3660],[-450,-3900],[-370,-4210],[0,-4600],[0,-4780]],'#f0c271',69)
    route([[150,-3200],[410,-3500],[920,-3540],[850,-3900],[610,-4280],[220,-4340],[0,-4500]],'#9af1e4',54)
    labels=[(0,300,'Refuge  ·  Caleb'),(-770,-686,'Timber spur  +88'),(-1940,700,'Western bend  ·  cloth and broken wheels'),(-2890,-19,'Sandstone arch  ·  scavengers'),(-1060,-1510,'Wreck  ·  read the transport orders'),(940,-1140,'Skip  +150  ·  rope and high ridge'),(-530,-2610,'Siding  ·  push the cart, then use the winch'),(0,-2840,'Ravine  ·  wait for the bridge to lower'),(-1000,-3320,'Lookout or high rope path  +180'),(40,-4600,'Lift down to Lost Canyon')]
    for i,(x,z,_) in enumerate(labels,1):
        out.append(f'<circle cx="{x}" cy="{z}" r="101" fill="#f5e3b9"/><text x="{x}" y="{z+40}" font-size="125" text-anchor="middle" fill="#0c2127">{i}</text>')
    out.append('</g><g transform="translate(965 182)" font-size="19"><text font-size="24" fill="#ffce81">THE PRISONER ROAD</text>')
    for i,(_,_,name) in enumerate(labels,1):
        out.append(f'<text y="{i*58}">{i:02}     {name}</text>')
    out.append('<text y="700" fill="#9af1e4">Blue · alternative approach or return</text><text y="740" fill="#a594df">Violet · protected shard climbs and gaps</text><text y="780" fill="#eb785b">Red · gated deck over open space</text></g></svg>')
    (OUT/'caleb-trail.svg').write_text(''.join(out),encoding='utf8')


# Broken Walls. Height is in game units, with the north side at negative Z.
# Compare the raised crossing with the existing Siege Gallery from world-plan.js.
MASONS = [[0,438,-1358],[3.7,438,-1654],[7.8,146,-1812],[10,65,-1972],[13.3,68,-2235],[17.6,55,-2588],[19,1,-2686],[21.8,-246,-2712],[24,-428,-2795],[26,-501,-2933],[28,-465,-3080],[30,-333,-3176]]

def breach_plan():
    out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 1210" font-family="system-ui" fill="#f5ecd7"><rect width="1440" height="1210" fill="#101f28"/>',
         '<text x="48" y="52" font-size="32">Ruined Keep  /  The masons’ crossing</text>',
         '<text x="48" y="87" fill="#a5c5c7" font-size="18">North is up   •   500 units per square   •   Routes and elevations</text>',
         '<g transform="translate(505 1040) scale(.181)">',
         '<path fill="none" stroke="#2d4248" stroke-width="5" d="'+''.join(f'M{x} -4900v5500' for x in range(-2500,2001,500))+''.join(f'M-2500 {z}h4500' for z in range(-4500,1000,500))+'"/>']
    def line(points,color='#8ad9d6',width=46,style=''):
        out.append('<polyline points="'+' '.join(f'{x},{z}' for x,z in points)+f'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="{color}" stroke-width="{width}" {style}/>')
    def block(x,z,w,d,c):
        out.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" fill="{c}"/>')
    for x,z,w,d in [(-530,-900,430,80),(530,-900,430,80),(-370,-2240,300,85),(370,-2240,300,85),(-870,-2290,70,550),(870,-2290,70,550),(-560,-3830,80,430),(560,-3830,80,430)]:
        block(x,z,w,d,'#6c7775')
    block(438,-1455,308,406,'#506671')
    block(0,-2030,418,338,'#506671')
    line([(-650,-2070),(-310,-2030),(310,-2030),(650,-2070)],'#85694a',116)
    line([(0,450),(-260,-440),(44,-560),(44,-830),(-80,-1075),(-93,-1410),(-210,-1850)])
    line([(-260,-440),(-727,-495),(-727,-915),(-378,-915),(-210,-1284),(-143,-1445)])
    line([(-260,-440),(410,-220),(805,-346),(850,-800),(730,-1030),(641,-758),(260,-675),(-93,-685),(-93,-995)])
    line([(30,-1460),(0,-2420),(0,-3000),(-320,-3650),(0,-3980),(0,-4630)])
    line([(0,-3000),(696,-2470),(786,-2780),(1030,-3045),(1120,-3180),(650,-3650),(0,-3980)])
    line([(650,-2470),(700,-1750),(1190,-1550),(1610,-2070),(1450,-2680),(1500,-3020),(1120,-3180)])
    line([(-210,-1850),(-650,-1800),(-1300,-1900),(-1850,-1850),(-1850,-1400),(-1550,-1400),(-1700,-1600)],'#b6a3e0',44,'stroke-dasharray="48 55"')
    line([(-1850,-1850),(-2180,-2300),(-2100,-2920),(-1750,-3240),(-1480,-3500),(-1050,-3400),(-650,-3080),(0,-3000)],'#b6a3e0')
    for z in (-930,-4100):block(0,z,440,31,'#ec826b')
    line([(x,z) for t,x,z in MASONS],'#ffd075',69)
    labels=[(0,450,'Entry from Shield Causeway'),(-260,-440,'Grant • gate, ram or east post +150'),(-727,-915,'Kitchen stair • winch +333'),(-210,-1850,'Bell • signal the three masons'),(438,-1358,'Holding pen +60 • ramp to court'),(35,-2030,'Siege Gallery +36 • two new ramps'),(-433,-2620,'West turn behind the broken wall'),(-333,-3176,'Shelter • turn for the lower jail key'),(650,-3650,'Alternative • high wheel +200'),(1460,-2910,'Felix’s workshop • protected latch'),(-1690,-1580,'Bell tower +320 • keep jump gaps'),(-1480,-3500,'Old wall • optional chamber'),(0,-4590,'Locked stairs to the cells')]
    for i,(x,z,_) in enumerate(labels,1):
        out.append(f'<circle cx="{x}" cy="{z}" r="86" fill="#f5e3b9"/><text x="{x}" y="{z+36}" font-size="105" text-anchor="middle" fill="#0c2127">{i}</text>')
    out.append('</g><g transform="translate(901 175)" font-size="19"><text fill="#ffd075" font-size="23">THREE WAYS THROUGH</text>')
    for i,(_,_,name) in enumerate(labels,1):
        out.append(f'<text y="{i*56}">{i:02}    {name}</text>')
    for i,(color,text) in enumerate([('#ffd075','Gold • 30 seconds in motion'),('#8ad9d6','Blue • player routes'),('#b6a3e0','Violet • optional climb and return'),('#ec826b','Red • two quest barriers')]):
        out.append(f'<text y="{810+43*i}" fill="{color}">{text}</text>')
    out.append('</g></svg>')
    (OUT/'masons-crossing.svg').write_text(''.join(out),encoding='utf8')


def east_walk_plan():
    out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 1110" font-family="system-ui" fill="#f6efd8"><rect width="1440" height="1110" fill="#10242c"/>',
         '<text x="43" y="53" font-size="32">Ruined Keep  /  The locksmith’s walk</text>',
         '<text x="44" y="92" font-size="18" fill="#a8c3c7">North is up   •   250 units per square   •   Open the side gate before crossing from the court</text>',
         '<g transform="translate(-45 1250) scale(.337)">',
         '<path fill="none" stroke="#344850" stroke-width="3" d="'+''.join(f'M{x} -3320v2820' for x in range(500,2501,250))+''.join(f'M400 {z}h2100' for z in range(-3250,-499,250))+'"/>']
    def line(path,color,w=21):
        out.append(f'<polyline points="{" ".join(str(x)+","+str(z) for x,z in path)}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
    line([(1840,-610),(1840,-1380),(2460,-1380),(2460,-2570),(1840,-2570),(1840,-3320),(1210,-3320)],'#647573',62)
    line([(1297,-2605),(1090,-2605),(1090,-3320),(1770,-3320),(1770,-2605),(1603,-2605)],'#647573',48)
    line([(450,-930),(1830,-930)],'#647573',50)
    line([(700,-1050),(1070,-1130),(1130,-1640),(890,-1970),(1024,-2520),(1024,-3180),(820,-3520)],'#996f54',159)
    line([(870,-2015),(870,-2565)],'#647573',70)
    line([(1510,-1575),(2270,-1575),(2270,-2375),(1510,-2375)],'#435d65',294)
    line([(440,-1700),(700,-1750),(1210,-1560),(1450,-1575),(1450,-2350),(1450,-2680),(1450,-2920),(1492,-2954)],'#85d8da')
    line([(1450,-1575),(2270,-1575),(2270,-2375),(1450,-2375)],'#ffc269')
    line([(1100,-2770),(1760,-2770)],'#f17865',29)
    line([(790,-665),(850,-800),(730,-1030)],'#dca885')
    marks=[(730,-1030,'Bow cord • enter from below'),(700,-1750,'Felix • return tools here'),(1060,-1620,'Under the high walk • ground level'),(1450,-1575,'Split • straight to yard or uphill'),(2270,-1975,'East walk • healing pad at +140'),(1450,-2375,'Return ramp • yard level'),(1356,-2700,'Latch • release on green'),(1500,-3020,'Tools • one locked entrance')]
    for i,(x,z,label) in enumerate(marks,1):
        out.append(f'<circle cx="{x}" cy="{z}" r="43" fill="#fff0bf"/><text x="{x}" y="{z+19}" font-size="56" fill="#14242d" text-anchor="middle">{i}</text>')
    out.append('</g><g transform="translate(857 175)" font-size="21"><text fill="#ffce85">THE EASTERN WALL</text>')
    for i,(_,_,label) in enumerate(marks,1):
        out.append(f'<text y="{i*68}">{i:02}    {label}</text>')
    for i,(color,label) in enumerate([('#85d8da','Yard and return to Felix'),('#ffc269','Eastern detour and descent'),('#dca885','Battlement above the passage'),('#f17865','Workshop barrier')]):
        out.append(f'<text y="{650+i*50}" fill="{color}">{label}</text>')
    out.append('</g></svg>')
    (OUT/'locksmith-walk.svg').write_text(''.join(out),encoding='utf8')


def lift_walk_plan():
    # World x and z, looking down the lift axis. Both decks share the drum footprint.
    OUT.mkdir(parents=True,exist_ok=True)
    out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1690 -4190 2460 2720" font-family="sans-serif" font-size="49" fill="#eee3be">',
         '<rect x="-1690" y="-4190" width="2460" height="2720" fill="#101c26"/>',
         '<text x="-1620" y="-4050" font-size="67">RUINED KEEP  /  Prison transfer</text>']
    def rect(x,z,w,d,c):
        out.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" fill="{c}"/>')
    def path(points,c):
        out.append(f'<polyline points="{" ".join(f"{x},{z}" for x,z in points)}" stroke="{c}" stroke-width="10" fill="none"/>')
    for x,z,w,d in [(-1080,-1940,1000,880),(0,-1900,1100,380),(0,-2230,270,330),(0,-2770,270,330),(0,-3440,940,1060)]:
        rect(x,z,w,d,'#253f4b')
    rect(0,-2500,310,310,'#51493c')
    for x,z,w,d in [(-842,-1785,65,130),(-1050,-1930,46,32),(0,-2500,65,65),(328,-3352,65,130),(-272,-3329,65,130)]:
        rect(x,z,w,d,'#a47151')
    for side in [-1,1]:
        rect(side*149,-3225,99,44,'#a47151')
        rect(side*293,-3616,150,48,'#a47151')
        path([(side*x,z) for x,z in [(0,-3470),(90,-3470),(149,-3529),(149,-3665),(204,-3720),(357,-3720)]],'#efc368')
    for i,x in enumerate([-108,-54,54,108]):
        y=(i-1.5)*44
        path([(-1230+i*78,-1873),(-727+i*65,-1882),(-255+i*65,-1882),(x,-2110),(x,-2580),(y,-2630),(y,-3470)],'#8ed6c0')
    for x,z,label in [(-1550,-3630,'03   Larder or chapel'),(-1550,-3500,'Turn inside the barricades.'),(-1550,-3150,'02   Clear both flanks.'),(-1550,-2870,'01   Circle the drum.'),(-1550,-2750,'Four places along the back.'),(-1450,-2150,'Holding room  /  west'),(-525,-1605,'Stay clear of the two beds.')]:
        out.append(f'<text x="{x}" y="{z}">{label}</text>')
    (OUT/'prison-transfer.svg').write_text(''.join(out)+'</svg>',encoding='utf8')


def waterworks_plan():
    OUT.mkdir(parents=True,exist_ok=True)
    a=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-550 -5310 4600 4100" font-family="sans-serif" font-size="64" fill="#f1e8cd">',
       '<path fill="#101c26" d="M-550 -5310H4050V-1210H-550Z"/>',
       '<text x="-390" y="-5110" font-size="90">RUINED KEEP  /  The waterworks</text>',
       '<rect x="1205" y="-5000" width="1370" height="1820" fill="#183b4b"/>',
       '<circle cx="3050" cy="-3050" r="154" fill="none" stroke="#985d43" stroke-width="38"/>']
    def trail(pts,color,w=42,dash=0):
        points=' '.join(f'{x},{z}' for x,z in pts)
        a.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-linejoin="round" stroke-width="{w}" stroke-dasharray="{dash}"/>')
    def label(x,z,text):
        a.append(f'<text x="{x}" y="{z}">{text}</text>')
    # Coordinates are in game units. The upper hall and the lift cross over
    # the low floor. The chain bucket changes deck at the end of its ride.
    trail([(0,-1650),(0,-2500),(0,-3280),(0,-4700)],'#554f45',168,68)
    trail([(780,-1550),(420,-1950),(530,-2550),(420,-3000)],'#b48f5a')
    trail([(415,-3020),(0,-3160)],'#efc368',22,32)
    trail([(420,-3000),(840,-3040),(840,-3820),(0,-3820),(0,-3200),(0,-2500)],'#86dac9')
    trail([(840,-3340),(1500,-3340)],'#86dac9')
    trail([(780,-1550),(1350,-2200),(1550,-2800),(1500,-3350),(1950,-3350),(1950,-3700)],'#83c0eb')
    trail([(1550,-2800),(3560,-2800),(3560,-3350),(1950,-3350)],'#efb456')
    trail([(1650,-3700),(1650,-4050),(1350,-4050),(1350,-4430)],'#83c0eb')
    trail([(2250,-4050),(2250,-4400)],'#83c0eb')
    trail([(1950,-4400),(1950,-4890),(2370,-4890),(2370,-4650)],'#83c0eb')
    trail([(2210,-4850),(2210,-4425)],'#756665',26)
    for x,z,x1 in [(1950,-3700,1650),(1650,-4050,2250),(2250,-4400,1950)]:
        trail([(x,z),(x1,z)],'#c0defb',39,30)
    for z in [-3120,-2990,-2860]:trail([(-225,z),(225,z)],'#de6a5c',19)
    for x,z,t in [(-400,-4840,'Upper release hall'),(145,-3920,'Below the hall · 0'),(-480,-3360,'Presses'),(430,-3210,'Bucket'),(919,-3420,'80'),(200,-2570,'Brake gate'),(230,-2330,'Lift above the shard'),(1130,-2960,'Heal'),(1430,-2530,'Upper walk · 90 → 218'),(2900,-3455,'Up from 80'),(3010,-3600,'Dry store'),(2700,-3160,'Wheel'),(2600,-4190,'Dotted blue = jumps'),(2510,-4660,'Inspection recess'),(980,-1600,'From the east cells · 180'),(-405,-1390,'Free the prisoners and raise the lift to power the brake.')]:
        label(x,z,t)
    (OUT/'waterworks.svg').write_text(''.join(a)+'</svg>',encoding='utf8')


def twin_embers_plan():
    """Mountain Foot to the bridge. Use the same x and z units as the playable routes."""
    basin, pier, rim, hops = [[-1700,-520,190],[-2100,-365,160],[-2420,-271,145],[-2400,160,123],[-2670,436,76],[-3040,527,82],[-3430,310,108],[-3470,10,132],[-3270,-260,165]], [[-3270,-260,165],[-3360,-472,165],[-3550,-500,165]], [[-3270,-260,165],[-3130,-810,202],[-3160,-1200,230],[-3250,-1640,245],[-3030,-2020,270],[-2680,-2090,276],[-2320,-1990,292],[-2040,-1920,300]], [[-2640,-265,159],[-2805,-315,173],[-2970,-250,187],[-3125,-317,175]]
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4450 -3350 5550 4820" font-family="sans-serif" font-size="70" fill="#ffefcf">',
         '<rect x="-4450" y="-3350" width="5550" height="4820" fill="#0c1c2b"/>',
         '<text x="-4250" y="-3100" font-size="127">FROSTFELL  /  Twin Embers</text>',
         '<text x="-4250" y="-2940">Blue · direct climb      Amber · western spur      White · jumps      Red · repair</text>']
    def stroke(line,c,w):
        pts=' '.join(f'{v[0]},{v[1]}' for v in line)
        svg.append(f'<polyline points="{pts}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
    def rect(x,z,w,d,c):
        svg.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" fill="{c}"/>')
    for x,z,w,d in [(-2670,-1300,350,1100),(-2160,-2320,670,400),(-170,-1100,460,730)]:
        rect(x,z,w,d,'#374759')
    for x,z,w,d in [(-3550,-620,572,438),(-2040,-1300,600,640),(0,-2020,720,660)]:
        rect(x,z,w,d,'#164863')
    stroke([(-1470,-2240),(-800,-750)],'#456a80',40)
    stroke([(0,350),(200,243),(310,93),(260,-160),(184,-377),(80,-560),(-330,-510),(-800,-750),(-840,-1070),(-1230,-1280),(-1120,-1520),(-660,-1830),(0,-2020)],'#9edded',111)
    stroke([(-800,-750),(-1320,-410),(-1700,-520),(-2040,-1030),(-2040,-1300),(-1750,-1680),(-2040,-1920),(-1470,-2240),(-850,-2190),(0,-2020)],'#81bcd5',103)
    stroke([(-2040,-1300),(-1650,-1130),(-1230,-1280)],'#81bcd5',88)
    for line in [basin,pier,rim]: stroke(line,'#edaa54',98)
    for x,z,y in hops:rect(x,z,96,104,'#f0fbff')
    for x in [-3661,-3439]:rect(x,-675,61,61,'#ffcb56')
    stroke([(0,-2120),(0,-2620)],'#f17462',48)
    for x,z,label in [(-760,-2700,'Cross to summit after repair'),(-1430,-2340,'Return steps · 380'),(-195,-1870,'Heath · 380'),(-4150,-2180,'Upper rim · 270'),(-4150,-916,'Twin Embers · 165'),(-2260,-1410,'Tents · 220'),(-1650,-796,'Trail sign · 130'),(-3100,-477,'Four jumps'),(-4060,825,'Basin walk · 76'),(-550,672,'North lift · 0'),(-4230,1120,'The direct climb stays open. The spur returns at the wind bend.'),(-4230,1270,'Keep the gap between shelves. The camp and stone timers are separate.')]:
        svg.append(f'<text x="{x}" y="{z}">{label}</text>')
    (OUT/'twin-embers.svg').write_text(''.join(svg)+'</svg>',encoding='utf8')


def icefall_plan():
    """Split the avalanche crossing from the camp. Keep the falls open between ledges."""
    east, west, steps = [[0,-2620,380],[560,-2920,440],[768,-2820,452],[960,-2750,470],[1390,-2900,493],[1120,-3440,540],[680,-3550,560],[600,-3830,589],[1170,-3970,616],[1500,-3830,630],[1820,-3810,642],[2140,-3910,651],[2280,-4250,666],[2080,-4620,678],[1640,-4760,687],[1190,-4560,699],[860,-4410,711],[510,-4490,724],[0,-4720,740]], [[560,-2920,440],[50,-3190,462],[-420,-3220,478],[-760,-3500,550],[-920,-3950,580],[-1390,-4090,627],[-1160,-4490,680],[-440,-4570,730],[0,-4720,740]], [[1220,-4180,644],[1250,-4338,673]]
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2120 -6270 5120 4450" font-family="sans-serif" font-size="66" fill="#fff5e1">',
         '<rect x="-2120" y="-6270" width="5120" height="4450" fill="#102033"/>',
         '<text x="-1930" y="-6000" font-size="128">FROSTFELL  /  The icefall</text>',
         '<text x="-1930" y="-5830">Gold · exposed climb     Teal · sheltered camp     White · jump     Red · slide</text>']
    def line(path, color):
        points=' '.join(f'{x},{z}' for x,z,_ in path)
        svg.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="119" stroke-linejoin="round" stroke-linecap="round"/>')
    def rect(x,z,w,d,c):
        svg.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" fill="{c}"/>')
    for x,z,w,d in [(1770,-4230,330,451),(850,-5110,420,700),(-1600,-4050,400,760),(-750,-2870,440,460)]:
        rect(x,z,w,d,'#314461')
    rect(1225,-3225,689,1180,'#753d48')
    line(east,'#edbb65')
    line(west,'#5acac2')
    line([(0,-2130,380),(0,-2620,380)],'#b67a58')
    for x,z in [(x,z) for x,z,_ in steps]+[(-1105,-3850),(-1250,-3780),(-1180,-3635),(-1060,-3515),(-935,-3440),(-805,-3460),(-600,-3530),(110,-4880),(245,-4990),(180,-5130),(65,-5190),(-50,-5115),(-185,-5200)]:
        rect(x,z,81,81,'#e9faff')
    for x,z,t in [(-520,-5480,'Cave below · 740'),(-1010,-5200,'Anchor · 965'),(-468,-4850,'Crown'),(1710,-4940,'Icefall · 687'),(1460,-4210,'Ice gap'),(-1980,-4630,'West rim · 680'),(-1230,-4120,'Camp · 580'),(-1760,-3360,'Rig and cloak · 810'),(1850,-3560,'Bowl · 540'),(832,-2480,'Shelter · 452'),(-825,-2160,'Repair bridge · 380')]:
        svg.append(f'<text x="{x}" y="{z}">{t}</text>')
    (OUT/'icefall.svg').write_text(''.join(svg)+'</svg>',encoding='utf8')



def ice_gallery_plan():
    """Walk either side of the spine. The pack shelf also reaches the laboratory."""
    direct = [[0,300,340],[195,78,320],[105,-220,295],[-95,-444,272],[-48,-620,254],[180,-720,240],[-120,-1040,240],[0,-1400,240],[-430,-1500,240],[-540,-1750,270],[-850,-1860,300],[-1350,-2250,300]]
    west = [[-120,-1040,240],[-510,-1110,257],[-727,-1000,285],[-815,-675,334],[-754,-324,373],[-946,-58,411],[-1410,111,462],[-1735,36,492],[-1920,-216,505],[-2110,-502,486],[-2070,-949,456],[-1790,-1240,412],[-1750,-1550,369],[-1915,-1770,333],[-1740,-2240,300],[-1350,-2250,300]]
    pack = [[-1350,-2250,300],[-1740,-2240,300],[-2230,-2430,245],[-2250,-2800,210]]
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3110 -4070 6430 5140" font-family="sans-serif" font-size="67" fill="#fffaed">',
         '<rect x="-3110" y="-4070" width="6430" height="5140" fill="#102238"/>',
         '<text x="-2900" y="-3290" font-size="134">Frostfell   /   Under the ice</text>',
         '<text x="-2900" y="860">Gold · junction     Teal · high shelf     Cream · pack     Slate · ice</text>']
    for x,z,w,d in [(-540,200,260,850),(530,40,280,800),(-420,-680,170,480),(610,-990,300,320),(-1430,-760,850,250),(-2320,-1710,340,750),(-540,-2220,240,480)]:
        svg.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" fill="#395577"/>')
    for path,color in [(west,'#4ac9b5'),(direct,'#f7b45d'),(pack,'#f6eee2')]:
        points=' '.join(f'{x},{z}' for x,z,_ in path)
        svg.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="142" stroke-linejoin="round" stroke-linecap="round"/>')
    # Keep the breakable seam on the patrol's way in, clear of the release catch.
    svg.append('<circle cx="-926" cy="-1920" r="143" fill="#bb4b53" fill-opacity=".78"/>')
    svg.append('<path d="M-2250,-2820 L-2020,-3040" fill="none" stroke="#b8ddef" stroke-width="17" stroke-dasharray="30 20"/>')
    svg.append('<circle cx="-1210" cy="-2210" r="32" fill="#e76738"/>')
    svg.append('<text x="-2060" y="-3045">Chute to pump</text>')
    svg.append('<text x="-990" y="-1640">Thin ice</text>')
    svg.append('<text x="-1520" y="-2070">Catch</text>')
    for x,z,t in [(-2860,-2980,'Sealed pack · 210'),(-1710,-2470,'Ellis · 300'),(-2850,-1300,'Back way'),(-1580,-1030,'Ice spine'),(-2820,47,'Sled · 492'),(-1460,357,'Rim · 462'),(55,-1020,'Page · 240'),(109,-1640,'Junction to Hugo'),(-45,551,'Mouth · 340'),(-22,-2220,'Down to pump')]:
        svg.append(f'<text x="{x}" y="{z}">{t}</text>')
    # The winch can be reached before Hugo. The inside rim stays on
    # the east bank of the break. Both roads meet at the waterfall fork.
    rescue={'hugo': [[0, -1400, 240], [530, -1480, 180], [1080, -1150, 152], [1490, -1530, 100], [1230, -2020, 100], [1450, -2410, 100]], 'rope': [[1672, -2450, 100], [1672, -2860, 100], [1510, -3060, 124], [1450, -3280, 140], [800, -3500, 140], [0, -3500, 180]], 'lookout': [[1490, -1530, 100], [1790, -1320, 140], [2060, -1040, 188], [2430, -1000, 241], [2620, -1290, 282], [2450, -1670, 310], [2310, -1960, 287], [2480, -2310, 270], [2510, -2680, 238], [2130, -2740, 215], [2115, -2950, 192], [1940, -3180, 170], [1450, -3280, 140]]}
    for x,z,w,d in [(1920,-2340,260,930),(1020,-2410,220,480),(2310,-3040,221,374)]:
        svg.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" fill="#395577"/>')
    for name,pts in rescue.items():
        road=' '.join(f'{x},{z}' for x,z,_ in pts)
        color='#f7b45d' if name=='lookout' else '#4ac9b5'
        svg.append(f'<polyline points="{road}" fill="none" stroke="{color}" stroke-width="120" stroke-linejoin="round" stroke-linecap="round"/>')
    svg.append('<path d="M1450,-2410 H1672" fill="none" stroke="#4ac9b5" stroke-width="110"/>')
    svg.append('<rect x="1350" y="-2830" width="190" height="275" fill="#102238" stroke="#ef725f" stroke-width="14"/>')
    # Escape for a player who drops into the pocket before the winch is ready.
    svg.append('<path d="M1450,-2680 L1505,-2755 L1590,-2755" stroke="#f4f9fa" fill="none" stroke-width="22" stroke-dasharray="26 14"/>')
    svg.append('<circle cx="2480" cy="-2310" r="58" fill="#ee7755"/>')
    for x,z,t in [(1820,-800,'High road · 310'),(2595,-2300,'Rope · 270'),(1230,-2935,'Hugo · 42'),(610,-2625,'Frame · 100'),(1130,-3480,'Fork · 140'),(-225,-3700,'Pump · 180'),(1650,-3750,'Waterfall →'),(950,-1770,'Low road')]:
        svg.append(f'<text x="{x}" y="{z}">{t}</text>')
    (OUT/'ice-gallery.svg').write_text(''.join(svg)+'</svg>',encoding='utf8')

if __name__ == '__main__':
    ice_gallery_plan()
    if sys.argv[1:2]==['--gallery']:
        sys.exit(0)
    icefall_plan()
    if sys.argv[1:2]==['--icefall']:
        sys.exit(0)
    twin_embers_plan()
    if sys.argv[1:2]==['--twin-embers']:
        sys.exit(0)
    waterworks_plan()
    if sys.argv[1:2]==['--waterworks']:
        sys.exit(0)
    lift_walk_plan()
    if sys.argv[1:2]==['--lift-walk']:
        sys.exit(0)
    east_walk_plan()
    if sys.argv[1:2]==['--east-walk']:
        sys.exit(0)
    if sys.argv[1:2]==['--breach']:
        breach_plan()
        sys.exit(0)
    if sys.argv[1:2]==['--caleb']:
        winding_cliffs_plan()
        sys.exit(0)
    if sys.argv[1:2]==['--old-bridge']:
        old_bridge_plan()
        sys.exit(0)
    if sys.argv[1:2]==['--reach']:
        reach_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--springfall']:
        springfall_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--drowned']:
        drowned_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--ascent']:
        ascent_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--gates']:
        gates_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--hall']:
        hall_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--gallery']:
        gallery_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--courtyard']:
        courtyard_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--hydra']:
        hydra_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--thunder']:
        thunder_plan()
        sys.exit(0)
    if sys.argv[1:2] == ['--approaches']:
        approach_plan(sys.argv[2])
        sys.exit(0)
    south_plan()
    springfall_plan()
    drowned_plan()
    ascent_plan()
    gates_plan()
    hall_plan()
    gallery_plan()
    courtyard_plan()
    hydra_plan()
    thunder_plan()
    if sys.argv[1:2] == ['--south']:
        sys.exit(0)
    if sys.argv[1:2] == ['--rooms']:
        build_room_atlas(sys.argv[2])
    else:
        main()
