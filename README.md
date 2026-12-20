# Boxy Bois · Last Shift

Seven and his little brother Pip have a plan to open a repair shop. Then the Foreman orders every bot on the night shift sent to the furnace. You can still reach Pip over the radio. Follow his clues, free the crew and take out five interlocks.

## Play

Run `python3 serve.py` in this directory and visit http://localhost:3000/ in a browser with WebGL 2 and hardware acceleration. The game uses native modules, WebGL 2, DOM and Web Audio with local recordings and procedural music. No dependencies, artwork downloads, build step, accounts or network services are required. The included dist directory can be served by any static HTTP server. To refresh it after editing, run `python3 qa/export.py`.

Choose **Story run** to start on Standard. For a gentler first run, use **Campaign → Story → Launch**. The first encounter starts in Wedge. The rescue waits for your first move or attack. Hold the mouse button and aim through the guards. Drive into cyan cages to open them. Each sector requires both the mission and all remaining guards.

| Device | Move | Aim | Ability | Switch | Pause |
|---|---|---|---|---|---|
| Keyboard and mouse | WASD or arrows | Cursor | Click or Space | 1, 2, 3 or wheel | P or Esc |
| Touch | Left stick | Press the floor or use Wedge auto-aim | Hold right button | Tap a form | Pause button |
| Standard controller | Left stick | Right stick | A or right trigger | Bumpers | Start |

### Breaking armor

Watch for the colored plates and the shape label above a guard. The matching form lights up on the HUD. Ordinary attacks bounce off these defenses.

| Armor | Break it | Alternative |
|---|---|---|
| Cyan hoops | Boost into the target as Ball | Roll under the drone’s sweeping beam |
| Gold plates | Dash through the target as Wedge | Reflect a bolt into the plates |
| Violet anchors | Slam near the target as Slab | Stay grounded in the Crusher’s blast as Slab |

Each break readies the other two abilities. Hit that same enemy with a different shape within three seconds for a double-damage follow-up. You can select the next shape in midair and the swap will happen on landing. Bosses change armor when each side module breaks. Blackout omits armor for the disabled shape.

Hold to repeat abilities. Ball slips under high beams. Wedge deflects shots aimed at its prow and breaks shields on a dash. Slab resists damage and slams crowds. Each shape has a separate cooldown. At a boss, strike the two cyan modules and hit the core during recovery.

Films have captions, pause and skip controls. Space pauses playback and Enter skips while the canvas has focus. Unlock scenes for replay in **Workshop → Archive**. Find **Radio log** there, during a campaign pause, or before the final decision to reread transmissions. Key bindings, music volume and reduced motion are in **Controls → Settings**.

## Four acts

The campaign comprises 22 runs. Each run has five districts, four jobs per district and a guardian at each gate. Every sector requires a job and a fight, apart from guardian battles. A failed attempt costs the current run. Previous chapter victories are safe.

- **Act I · Last Shift**. Rescue Pip. Bring the crew back to the workshop.
- **Act II · The Drowned Line**. A bell in a package leads Seven to a submerged railway, a rival driver and a missing passenger.
- **Act III · The Memory Debt**. Follow the railway up to the mountain archive and recover the memories taken as payment.
- **Act IV · Above the Clouds**. Take the fight into orbit. Your final choice leads to one of four endings. Replay the last chapter for a different outcome.

Use **Campaign** to pick the next chapter or replay one you've cleared. Select **Run modes** for difficulty modifiers and other modes. A previous release save containing all six original films unlocks Act II.

The yard has four stations. Drive to one, tap its sign or use the controller D-pad. Choose **Crew board** for optional favors. Earn eight paint finishes. Find a gold blueprint during the third job in each district and finish the sector to unlock a star chart. In the **Planetarium**, follow the gold points to restore memories. Keys, sticks and tapping the floor work here. On a gamepad press Y in the yard to enter.

## Building a machine

Use scrap to fit one part per upgrade bay, reroll or repair. Boss bays provide a free part. From Act II, 144 additional modules combine 12 activation conditions with 12 different effects. Stack multiple effects on a common input to trigger them together. For instance, build around wall bounces in Ball or rapid form changes. Inspect the loadout from Pause.

Spend bolts to unlock 12 chassis in total. Zip fires a lance, Frost can freeze and shatter, and Chord rewards sequences of three forms. Workshop tools improve hull, pickup radius and attack damage on future runs. New runs reset scrap and parts.

## Replay

**Foundry League** pairs each of the 12 chassis with 18 fixed-seed rulesets. You can borrow a locked chassis. Each first win awards 80 extra bolts. Bronze, silver and gold rings appear on the corresponding chassis at 6, 12 and 18 wins. One League checkpoint is shared between events. Starting a new event asks before replacing the previous one.

**Daily** uses a shared UTC date seed, Standard Seven, one modifier and no workshop tools. You can continue an earlier Daily checkpoint. Start a new Daily for today's challenge. **Endless** rotates through all four regions, increasing strength every five districts. Scores are personal.

## Saves

Each mode has its own checkpoint. Difficulty and modifiers are separate for campaign and Endless. A retry keeps the previous run’s settings. The browser saves at encounter starts, story transitions and purchases. Quitting during a fight returns to its start. Chapters, unlocked scenes, workshop equipment, blueprints and medals persist in this browser profile on this site. Clearing site data removes them. If another tab changes your save, reload the stale tab when prompted. The preview and your own local server have separate storage. There is no cloud sync.

## Watch Last Shift

Open [the standalone introduction](./#last-shift) and choose **Watch Last Shift** to see the opening without starting or replacing a run. Pause or skip at any time. The opening returns to the title. The Workshop archive still uses your campaign unlocks.

All 51 films run in the game engine. Body motion, gestures, machinery, traffic and effects share the scene clock and have their own timing. The cinematic camera uses depth-based focus and bloom. Reduced motion uses held poses. Character dialogue is captioned and voiced. The log entries and objectives that introduce scenes remain text. 

## Sound

Pip, Seven and eight supporting roles have 657 distinct voiced lines. The game also includes 40 effects and ambience tracks. Speech and effects were generated with ElevenLabs and processed for playback in the game. ElevenLabs Music supplies 101 instrumental tracks. Each of the 20 districts, 26 bosses and 51 films has a dedicated score. The other four tracks cover the title, menus, victory and defeat. Web Audio loads tracks on demand, dips the mix under speech, and resumes film music at the current scene time. The procedural score remains available if a track fails to load. The static build never contacts ElevenLabs and contains no API key. Keep the voice modules with the game when copying it.

Use Controls → Settings to adjust voices, effects and music separately. Replay individual unlocked lines with the play buttons in the Radio log. Voice packs load on demand. Missing or undecodable speech falls back to electronic cues for supported characters.

## Verification

See REVIEW.md for results and scope. Run the .mjs checks with a recent Node version supporting native ES modules. Browser QA uses Python Playwright and Chromium separately from the game runtime. After exporting, run python3 qa/package.py to recreate the archive.


## Web release

The workflow in `.github/workflows/itch.yml` builds the static game and runs the simulation and animation smoke tests on pushes to main. It can also run manually from GitHub Actions. Store the Butler key as the Actions secret `BUTLER_API_KEY`. Set `ITCH_TARGET` to `owner/game:channel` for a single web channel, or use `ITCH_TARGETS` for multiple web destinations separated by spaces, commas or newlines. A bare project slug uses the html5 channel. Only the contents of dist go to Butler. Enable browser playback for the channel in the itch.io project settings.
