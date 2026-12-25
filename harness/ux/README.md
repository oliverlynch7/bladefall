# Bladefall UX checks

Use Node 22.15 or later with the Playwright dependency in `harness`. From the harness directory, run `npm ci` on a new checkout. The runner uses local Chrome and falls back to Playwright Chromium if installed. Browser profiles are temporary, muted and served from this checkout on a temporary loopback port. Reports stay under the ignored `harness/out/ux/` directory, outside the site.

| Command from harness | What runs |
|---|---|
| `npm run ux` | Input and menu checks, fresh Mage, merchant, F8, dialogue, mouse look, healing icon, first-visit text overlap, four scene entries, three classes and focused regression suites |
| `npm run ux:full` | Adds all campaign areas, side adventures, class trials, class combat fixtures, corridor inspections and an assisted campaign attempt |
| `npm run ux:watch` | Run once, then repeat quick checks after changes to local game JS, HTML, CSS or JSON. Stop with Ctrl+C. Changes during a run queue one follow-up. |
| `npm run ux -- --only=fresh,journal,shop` | Repeat selected groups |
| `npm run ux -- --only=rooms --scene=reaper-trial` | Repeat one scene, using its ID from results.json |
| `npm run ux -- --review "/path/to/export.json"` | Build a local timeline and movement plot from a flag. No game launch or code execution from the file. |

The runner prints a new report path on each run and returns a nonzero exit code on failed checks. Open `index.html` for the queue, screenshots and route plots. `results.json` retains the measurements. The journal check writes a synthetic flag and its offline review under `sample/`. If an area fails during a graphics reset, keep its screenshot and rerun the isolated scene before treating it as a gameplay defect.

## Using the playtest journal

Press **F8** to flag a moment without pausing. **Shift + F8** opens the journal, or use **Settings → Help & tutorial → Playtest journal**. If F8 already performs a remapped action, that binding wins. Reassign it to use the shortcut. During solo gameplay review opens the pause menu. Multiplayer follows the normal pause rules.

The timeline starts up to 15 seconds before the flag. It includes camera and character positions, frame intervals, nearby enemies, equipment, bound gameplay actions and the current objective when available. Solo world images exclude DOM overlays. Turn on earlier images for periodic shots. Notes can be saved, exported with the flag or deleted. Nothing is sent automatically. The latest 20 flags live in this browser’s IndexedDB independently of character saves. If persistence is unavailable, export the last in-memory flag before leaving the page. Review any notes and images before sharing.

## Reading the evidence

- The fresh journey uses normal browser controls. It selects Mage, advances the story, skips practice and the tour, then visits settings, gear and the bag. Its short walk uses colors in the visible minimap. Game state measures movement and loading. The route stops at a prompt or when it loses the marker.
- Shop, conversation, class and scene checks use assisted setup. The shop checks actual spending and equipping. The combat fixtures measure a basic attack, contact and dodge for each class against a placed enemy, plus finite grip transforms when available. Response times include browser frame latency.
- Scene checks sample overhead, shoulder and first person at entry. Projection is a framing check. A monitor for reversing brightness changes identifies surfaces worth inspecting. Moving water, lighting and effects can trigger it. Check the evidence before diagnosing depth fighting or clipping.
- The Mage driver uses simulation ticks, quest targets, authored jumps, skill choices and checkpoint retries. Its route plots measure repeated positions and time spent stopped. The driver follows the challenge bell at Castle Gates. All eight saved region clears are required for a completion. A stopped run preserves progress and identifies a location to investigate. Player judgment is still needed for difficulty, signposting, animation quality and fun.
- The offline viewer shows observed samples and screenshots. It cannot reconstruct the whole game state, recreate a deterministic save, or judge multiplayer, audio or every optional quest.
