# Bladefall UX checks

Use Node 22.15 or later with the Playwright dependency in `harness`. From the harness directory, run `npm ci` on a new checkout. The runner uses local Chrome and falls back to Playwright Chromium if installed. Browser profiles are temporary, muted and served from this checkout on a temporary loopback port. Reports stay under the ignored `harness/out/ux/` directory, outside the site.

| Command from harness | What runs |
|---|---|
| `npm run ux` | Input and menu checks, fresh Mage, merchant, F8, dialogue, mouse look, healing icon, first-visit text overlap, four scene entries, three classes and focused regression suites |
| `npm run ux:full` | Adds all campaign areas, side adventures, class trials, class combat fixtures, corridor inspections and an assisted campaign attempt |
| `npm run ux:motion` | Moving cameras at room, entrance and landmark positions in campaign maps, trials, the hub, arenas, side adventures and expeditions |
| `npm run ux:motion -- --only=hub,mage-trial,castle-boss` | Rerun selected moving camera checks |
| `npm run ux:watch` | Run once, then repeat quick checks after changes to local game JS, HTML, CSS or JSON. Stop with Ctrl+C. Changes during a run queue one follow-up. |
| `npm run ux -- --only=fresh,journal,shop` | Repeat selected groups |
| `npm run ux -- --only=rooms --scene=reaper-trial` | Repeat one scene, using its ID from results.json |
| `npm run ux -- --review "/path/to/export.json"` | Build a local timeline and movement plot from a flag. No game launch or code execution from the file. |

The runner prints a new report path on each run and returns a nonzero exit code on failed checks. Open `index.html` for the queue, screenshots and route plots. `results.json` retains the measurements. The journal check writes a synthetic flag and its offline review under `sample/`. If an area fails during a graphics reset, keep its screenshot and rerun the isolated scene before treating it as a gameplay defect.

## Reviewing moving cameras

Open the new `harness/out/movement/<timestamp>/index.html` after a run. Select a five-frame strip to inspect the suspect area. Match its name and camera to the position and pixel bounds in `results.json`. The gallery also contains the starting view of each scene. For repeatable output locations pass `--out=<directory>` after `--`.

The sweep uses a fresh assisted save. Each stop samples a lateral move and a small pan, then measures five fine steps inside that path with the simulation held still. The detector looks for brightness reversals after tracking nearby edges. Four repeatedly reversing pixels or a peak of 0.05% generate an inspection strip. Sharp edges and foreground silhouettes can still trigger a review. The process exits with an error for missing or failed scenes, unresolved geometry conflicts, camera failures, low contrast and GL errors. Use the quick UX run as well for animation over time. Randomized floors use sample seeds and the underwater and Crownfall modes use their own cameras.

## Using the playtest journal

Press **F8** to flag a moment without pausing. **Shift + F8** opens the journal, or use **Settings → Help & tutorial → Playtest journal**. If F8 already performs a remapped action, that binding wins. Reassign it to use the shortcut. During solo gameplay review opens the pause menu. Multiplayer follows the normal pause rules.

The timeline starts up to 15 seconds before the flag. It includes camera and character positions, frame intervals, nearby enemies, equipment, bound gameplay actions and the current objective when available. Solo world images exclude DOM overlays. Turn on earlier images for periodic shots. Notes can be saved, exported with the flag or deleted. Nothing is sent automatically. The latest 20 flags live in this browser’s IndexedDB independently of character saves. If persistence is unavailable, export the last in-memory flag before leaving the page. Review any notes and images before sharing.

## Reading the evidence

- The fresh journey uses normal browser controls. It selects Mage, advances the story, skips practice and the tour, then visits settings, gear and the bag. Its short walk uses colors in the visible minimap. Game state measures movement and loading. The route stops at a prompt or when it loses the marker.
- Shop, conversation, class and scene checks use assisted setup. The shop checks actual spending and equipping. The combat fixtures measure a basic attack, contact and dodge for each class against a placed enemy, plus finite grip transforms when available. Response times include browser frame latency.
- Scene checks sample overhead, shoulder and first person at entry. Projection is a framing check. A monitor for reversing brightness changes identifies surfaces worth inspecting. Moving water, lighting and effects can trigger it. Check the evidence before diagnosing depth fighting or clipping.
- The Mage driver uses simulation ticks, quest targets, authored jumps, skill choices and checkpoint retries. Its route plots measure repeated positions and time spent stopped. The driver follows the challenge bell at Castle Gates. All eight saved region clears are required for a completion. A stopped run preserves progress and identifies a location to investigate. Player judgment is still needed for difficulty, signposting, animation quality and fun.
- The offline viewer shows observed samples and screenshots. It cannot reconstruct the whole game state, recreate a deterministic save, or judge multiplayer, audio or every optional quest.

## Comparing campaign runs

Run from the harness directory with local Chrome. These commands create disposable profiles on localhost. All game audio stays muted.

```
npm run ux:classes -- --workers=2 --out=out/study
npm run ux:classes -- --only=warrior,mage --resume=out/study --out=out/retry
npm run ux:report -- out/study out/retry --out=out/review
npm run ux:party
```

The class runner starts each of the 17 classes from the Waystation with a fresh character and a repeatable random seed. It skips character creation, isolates saves, drives simulated controller input, spends earned points and uses the field smith. The driver reads navigation targets, uses authored routes and may toggle auto-attack during close combat. It holds the presentation loop while stepping gameplay at 60 Hz. Use the regular UX and motion suites for rendering or browser timing.

A blocked run returns a nonzero exit code and writes a partial route and the last earned checkpoint. Use the same seed and a new output directory for continuations. The report shows the last supplied route per class and saves earlier attempts in the JSON history. A checkpoint reload can repeat earlier rooms. Scripted route success cannot establish human difficulty or time to learn a puzzle.

The party check connects two isolated browsers over a real local RTCDataChannel. It replaces PeerJS signaling, advances some scenes directly and sets up a controlled boss opening. It tests the game protocol and immediate reconnect. External matchmaking, relays and network impairment require separate testing.
