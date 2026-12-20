# Boxy Bois · Four-act campaign verification

## Two blind review rounds

Six independent AI reviewers examined the first build. Six new reviewers examined the revised build with no conversation history or first-round findings. Both rounds used source inspection plus selected Node or browser reproductions. This is separate from human playtesting.

### First round

- Fixed overlapping hazard hits, unavailable boss orders in Blackout and projectile impacts choosing a boss module based on the player's position.
- Rebuilt district and guardian IDs on save load. Matched repairs to the next launch's hull cap and clarified Cold Start.
- Blocked Enter from activating hidden menus. Restored the Yard exit and controller detection beyond slot zero.
- Enemies in the opening rescue wait for movement or attack. The opening hint explains the cyan cages immediately. Updated touch help, hid keyboard-only hints on touch and separated landscape HUD panels.
- Added encountered dialogue to the pause screen, Archive and ending decision. The log groups lines by district.

### Second round

- Made the Harbor Master's inner safe zone reachable in each form and used the same radius for its marker and damage. Added chapter 20 reinforcements. Cleared lingering hostile shots while allowing friendly shots to expire.
- Fixed Coil combo milestones during chained hits, healing from Wild Draft plating and clean-room credit after damage that was immediately repaired.
- Fixed League navigation to the Crew board. Separated mode settings, retained retry rules and focused a free reward instead of the skip action.
- Restricted nearest-enemy assistance to the touch Wedge ability. Ball follows movement, and a controller's right stick keeps priority. Keyboard and gamepad users can now expand the controls guide. The tutorial distinguishes bolts from high beams.
- Added stale-save detection using a snapshot check before writing and a browser storage listener. A stale tab requests a reload instead of overwriting progress. This is local protection, not cross-device synchronization or a transactional lock.

### Regression coverage

Run node qa/regressions.mjs for overlap damage, boss targeting, form orders, safe zones, projectiles, reinforcements, combo rewards, hull damage, plating, repairs, checkpoint reconstruction and stale writes.

Run python3 qa/input.py with the preview on port 3000 for keyboard and gamepad navigation, launch gating, radio history, touch HUD layout, difficulty drafts, free rewards and stale-save behavior. HUD bounds were checked at 568×320, 640×360, 844×390, 390×844 and 360×640. Hardware gamepads and physical phones have not been tested.

## Shape balance

`node qa/shapes.mjs` uses the same opening-room route, aim and movement strategy across six seeds. Each fixed form cleared zero rooms. A pilot that read the armor labels cleared six. The test also checks module transitions for 26 bosses, alternate counters and buffered form switches.

Story cleared all 22 chapters in 10h 31m of combat. The updated Standard pilot cleared 18 of 22 independent chapter attempts. Clears took 28m 15s to 32m 00s. All 12 Blackout schedules completed in the hull-refill timing harness.

## Duration before the armor update

An automated player using Seven followed mission markers, attacked the closest enemy, changed shapes, repaired and chose parts after each clear. It ran the actual fixed-step combat simulation at 60 ticks per second. Chapter seeds were 14 to 35. Workshop tools were assigned one more rank per chapter up to five. Tests model successful combat time separately from films, menus, reading, retries and real-world frame rate.

| Check | Result |
|---|---|
| Story difficulty | All 22 chapters cleared. 10h 33m of combat. Individual runs took 27m 27s to 30m 23s. |
| Standard difficulty | 16 of 22 individual attempts cleared. Successful runs took 28m 06s to 32m 11s. |
| Foundry League | All 216 event schedules completed with hull refills enabled. 106h 26m total. Individual events took 26m 24s to 33m 35s. |

Story and Standard used normal damage. These tests started each chapter separately and assumed the indicated tool progression. Each chapter contains 25 encounters. One campaign path adds 11m 58s of films if watched fully. The closing chapter has four choices, each with a different epilogue.

The League timing harness restores hull each tick so a loss cannot mask the remaining encounters. It simulates the actual attacks, objectives, equipment, enemies and bosses. These 216 combinations reuse the same world and enemies across chassis and rules. This measures available combat time. It cannot establish human difficulty, interest or retention. The CSV in the archive contains individual timings rounded to seconds.

## Reproduce locally

- node qa/saga.mjs 0 runs Story. Use 1 for Standard.
- node qa/pacing.mjs runs League pacing with the test player's health restored. Optional starting index and stride allow splitting the runs.
- node qa/league.mjs exercises progress, scene IDs, all endings, old save migration, district and boss coverage and all 216 event schedules. It substitutes clears after one tick.
- node qa/progression.mjs checks save slots, Daily defaults, rewards, purchases and two Endless loops with simulated clears.
- node qa/cards.mjs and node qa/modules.mjs check the 60 base parts, 144 event modules, activation paths and 12 chassis.
- node qa/boss.mjs checks all 26 guardians in three damage states including finite drawing parameters.
- node tests.mjs and node qa/campaign.mjs cover legacy physics and Act One.
- python3 qa/story.py exercises the rescue, pause, upgrades, route navigation, save reload, archive, Daily, Endless, defeat and touch controls with the local server running.
- python3 qa/expansion.py covers the yard, Act II, reload, the final decision before and after reload, an epilogue, League, the crew board and tracing a constellation. Both browser checks inject shortcuts into their own page to reach late content. The shipped game contains no test controls.
- python3 qa/audio.py checks 104 offline audio renders, including all 51 story scenes. No nonfinite samples or clipping appeared. The mute and pause cases were silent.
- The local OpenGame static packaging check passed with 178 files. The size advisory reports 51 MB uncompressed. Music and voice packs load on demand. No publication or platform approval is implied.

## Cinematic staging

- `node qa/motion.mjs` sampled 9,624 poses at 12 samples per second across the 51 films. It checked finite transforms, instance counts, repeatable sampling and concurrent movement during the conveyor chase.
- `python3 qa/films.py` checked 470 WebGL frames across the same films in landscape and reduced-motion portrait, plus standalone playback, pause and return to the title without changing local storage. Selected shots were inspected separately, including the final switch panel framing.
- `python3 qa/expansion.py` exercised scene entry, skip, play, checkpoint reload, ending choice and return to menus. 

## Audio pass

- `python3 qa/audio.py` decodes 657 distinct lines and 40 effects in Chromium. It checks for silent clips and overlong cinematic dialogue and runs 104 offline mix cases including each film.
- `python3 qa/playback.py` tests opening dialogue, mid-line pause, resume, speaker handoff, skip and volume persistence against the local preview. `python3 qa/input.py` exercises replay in the Radio log.
- All 101 music files were decoded and the 51 scene durations checked. The introduction was spot-checked by ear. Automated coverage does not assess pronunciation, emotional delivery or every cut between lines.

## Remaining work before commercial release

Chromium ran in software WebGL. The browser smoke tests and frame samples establish rendering and navigation, with no sustained frame-rate guarantee. Human playtesting, real device performance, physical gamepads, listening tests, other browser engines and long-duration memory profiling are still needed. Dialogue uses ElevenLabs-generated voices. Verify the account’s commercial rights for the generated audio before releasing. Steam integration and cloud saves are not included.
