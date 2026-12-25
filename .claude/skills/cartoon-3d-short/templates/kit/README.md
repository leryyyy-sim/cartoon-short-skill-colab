# THE KIT (batch 1, part A) - build once, reuse in every video (KIT_PLAN.md)

Status 2026-11-10: built, NOT YET APPROVED. Review images: `review/kit_batch1/` (on the session branch).
New videos copy these pieces instead of rebuilding them; anything new gets built once and added here.

| folder | piece | options (the ONLY allowed swaps) |
|---|---|---|
| `cast/` | recurring cast (MAIN, SECOND, traced FEMALE) + `uniforms.ts` + `variations.ts` (sheet) | `castLook(who, age, hair)`: who = female/main/second; age = adult/teen/kid/older (grey hair); hair = brown/blonde/black/auburn/grey. Uniforms: `TROOPER`, `CITY_POLICE`, `STORE_WORKER`, `CASUAL` via `uniformed(who, age, UNIFORM, hair)`. Card scale per age: `AGE_SCALE`. Never new hair shapes or faces. |
| `sedan/` | one rounded sedan (harvested: Shop with a Cop cruisers, Selfie Mugshot body) with a passenger-side REAR DOOR THAT OPENS (`car.setDoor(0..1)`), rubber seals, interior, sill | `makeCar(env, { kind: "city" \| "state" \| "sedan", paint })`: city = black-and-white POLICE, state = blue STATE POLICE, sedan = regular car in any paint colour. `DOOR` = hinge / handle / seat points for actions. |
| `station/` | police station FRONT (brick + stone trim, windows, columned/recessed entry, POLICE sign, steps, rails, lanterns, sidewalk, curb, road, grass, lumpy trees, flagpole) with a front door that OPENS inward onto a lit lobby | `makeStation(env)`; `st.setDoor(0..1)`; `st.doorway / outside / inside` points. Also `makeTree(seed, height)`. |
| `test/` | Remotion test scene + the "back seat, hand on head" action (`src/choreo.ts`) and its automatic check | scenes: police, regular, station_closed, station_open, clip |
| `sets/elevator/` | ELEVATOR kit (Elevator Fall 2026-11-15): modern car, shaft cut-away + 6 cables + rails + counterweight, machine room + SPEED GOVERNOR, safety brakes, 1945 Art Deco car (gate, dial, lever, crumple), 1945 Manhattan + water towers, Empire State Building, B-25, fire/smoke sprites, free-fall float move | see `sets/elevator/README.md` (one line per piece) |
| `sets/brakes/` | DO NOT USE, NOT A REFERENCE (user 2026-11-16 16:28: Brakes rejected). BRAKES kit (Brakes 2026-11-16): pedal box + vacuum booster (cutaway diaphragm) + master cylinder/reservoir + glowing brake lines + ABS valve block, wheel corner (vented rotor, red caliper section, pads, tone ring + sensor, alloy wheel + tyre, heat glow), cartoon shoe on a pedal, fluid-section, X-ray car | see `sets/brakes/README.md` (one line per piece) |
| `sets/brakes/v2/` | DO NOT USE, NOT A REFERENCE (user 2026-11-16 16:28: Brakes V2 rejected - glare, flicker, doubled tyre, unclear). BRAKES V2 kit (2026-11-16): real car parts in metres with CC0 photo PBR (tex2/): footwell + pedal box, engine bay + black booster + aluminium master cylinder (quarter cutaways with `capify` section caps), vented rotor + painted floating caliper + heat/sparks, ABS modulator with copper solenoids; `sanitize.ts` post pass (stops NaN black frames) | see `sets/brakes/v2/README.md` |
| `sets/bank_real/` | REALISTIC BANK kit (The Bank Job 2026-11-15, REALISTIC WORLD photo textures): grand bank lobby (marble, walnut, brass teller windows, clock, columns, revolving door, alarm panel + beacons), steel vault + empty deposit room, the time WATCH (tries-left screen + battery), REWIND overlay, 3D close-up arms + cuffs + wire cutters, card props (duffel, cuffs, rope tangle, teller name tag + glasses chain, salute), street + stone bank front + real sky + trees, pastel convertible with her arm on the sill, card ROLL move for dives/tackles | see `sets/bank_real/README.md` |

## Usage (5 lines)
```ts
const car = makeCar(env, { kind: "city" }); car.g.position.set(x, 0, z); root.add(car.g); car.setDoor(doorK(t));
const st = makeStation(env); root.add(st.g); st.setDoor(1);
const woman = new AliveActor(root, dress(castLook("female", "adult", "blonde"), CASUAL), lights, 3);
const cop = new AliveActor(root, uniformed("second", "adult", TROOPER), lights, 11);
const w = woman(t), c = cop(t, headTop(w, 0.95));   // choreo.ts poses in the car's frame -> add car position
```

## Commands (from `kit/test/`)
- automatic "nothing passes through the car" check: `node scripts/check.mjs` (PASS / FAIL with frame numbers)
- stills: `SCENE=police node scripts/stills.mjs out/police_ 0 1` (PROPS='{"door":0.8,"cam":{...}}' for any view)
- test clip: `SCENE=clip node scripts/render.mjs out/clip.mp4 0.5`
- cast sheet (repo root): `node .claude/skills/cartoon-3d-short/templates/kit/cast/variations.mjs out.png`

## Set: DIAMOND HOAX - 1872 BANK OFFICE, MESA (day + night), TIFFANY COUNTER, LONDON GEM SHOP, MULE, GEMS (2026-11-17) - `sets/diamond_hoax/`
- `sets.ts` makeBank (night office: dark wood wainscot + damask, carved desk with green leather + banker's lamp, gas chandelier,
  brass sconces, HOLLOW iron safe with gold coin stacks + banknotes inside (`safeDoor` swings), back door, gas-lit street both sides,
  brick BANK facade with an open glowing door); makeMesa (red earth, two-tier buttes, sage, creek, anthill, dug holes; `groundY`).
- `sets2.ts` makeMule (rounded mule, `walk(phase)`), makeTiffany (glass counter, sign, teal boxes), makeLondon (shelves of gem jars,
  foggy gas-lit window, GEMS - LONDON sign, counter + scale). `gems.ts` makeGem (icy diamonds / rubies / emeralds / sapphires that
  glow + `twinkle`), makeSack (leather drawstring pouch, `SACK_MOUTH`), makeLantern, coinStack. `paint.ts` = Wishing Well painted
  textures + sky with `uBlue` = golden-hour blue day sky (`uNight` 0/1).
- Cast (toon.ts): `mode: "kneel"` (knees planted, shins flat on the ground out to the sides: reads as kneeling on a card),
  hats `bowler` + `western` (hatOnHair), `suspenders`, `openVest` (+ `watchChain` = three-piece vest), `slide` (grandpa's
  glasses slide down his nose). Outfits: outfits.ts (prospectors, banker, mining expert, jeweller, London dealer).
- `occlusion_check.sh` (+ the `occlusion()` helper in videos/Diamond_Hoax/src/Scene.tsx): renders each character alone + in the
  scene inside one frame, logs % head / body visible + frame-edge touch every 0.5 s (CLAUDE.md NOTHING CUTS INTO A CHARACTER).
- Stills: `sets/diamond_hoax/stills/`.

## Set: TWO PLATES (2026-11-15) - `sets/two_plates/`
Grandpa's kitchen built INSIDE a real house with a see-through window, opening front doors (`openFront`) for any suburb
house, place settings, dinner dishes (round + LONG dinner table), kid's bike, dusk street lamps, plain baseball cap; README + stills in the folder.

## KIDS: traced GIRL + BOY (2026-11-15, Soldier's Meal)
`GIRL_LOOK` / `BOY_LOOK` (cast/cast_defs.ts, hairStyle "girl" / "boy", hair_girl.ts / hair_boy.ts) are TRACED from
`references/user_refs/kids_and_expressions_ref_2026-11-11.png` with `templates/cast/trace_kids.py` (same method as
FEMALE). Every kid uses these (hair colour may change), never the old "bob"/"long" or a grown-up hair on a kid.
Use: `dress(GIRL_LOOK, {...})`, card scale `AGE_SCALE.kid`. Back views come from the same traced shape.
Check still: `props/soldiers_meal/stills/cast_compare_vs_sheets.png`.

## Set: PARACHUTE (2026-11-15) - `sets/parachute/`
REALISTIC WORLD sky (photo clouds + angled photo ground in the dome), torn main, ram-air reserve, rig with glass X-ray +
real parts + glows, front harness with pullable handles, folded canopy fabric, rigging loft, wrist altimeter, post
chain; cast: wide goggles, MAIN back view fixed, painted-cast test flag. One line per piece in `sets/parachute/README.md`.
## Set: SEATBELT (2026-11-15) - `sets/seatbelt/` - first REALISTIC WORLD kit
Realistic CC-BY cars (Tesla Model 3 red sedan, BMW M3 E30 silver; GLBs in library/vehicles/realistic_ccby, credit
required) baked by `car3.ts bakeCar()` with logo/plate removal, repaint, door hiding for cutaways and a real
sheet-metal crumple (`teslaCrumple`, `bmwCrumple`); the seatbelt RETRACTOR cutaway (`retractor.ts`) with glowing parts;
photo-style + CC0 photo texture helpers (`tex.ts`). HDRI background = real trees/sky (videos/Seatbelt/assets).
README + stills in the folder.

## Set: BANK VAULT (2026-11-16) - `sets/bank_vault/`
One evolving room: bedroom (hinged mattress + cash stash) that sinks into a concrete basement, steel lockbox + padlock,
hand truck, floor bolts, vault wall + layered steel door with a STAIRCASE CUTAWAY (chips / copper heat rings), glass
relocker + spring bolts, brass time lock, wall clock, round vault door; 3D drill / hacksaw / cutting torch. Cast: domino
`mask`, pajama `stripes`, `beanie` hat on hair. README + stills in the folder.

## Set: CARNIVAL MIDWAY AT DUSK (2026-11-17) - `sets/carnival_midway/`
Modern county fair at dusk, all bulbs on: four game booths (oval-rim basketball, lead-weighted milk bottles, soft-balloon darts,
tilted tub toss), bulb strings, Ferris wheel, carousel, popcorn cart, giant teddy, plush prizes, ball/dart physics helpers,
fair cast outfits (player, game worker with cap + lanyard). How to use + stills: sets/carnival_midway/README.md.

## Set: STORYBOOK TOWN + WISHING WELL + SECRET TOY ROOM (2026-11-17) - `sets/storybook_town/`
Night storybook square (crooked half-timbered houses, toy shop with bay window + TOYS sign, bakery, iron lamps with warm
pools, bulb strings), the hero stone well (shingle roof, crank, rope, dry shaft, glowing gap, tunnel), the toymaker's
glowing room (toys, self-writing ledger, brass listening horn). Toys: bike, doll, teddy, train, parcels. Outfits: BOY
flannel + pyjamas, TOYMAKER apron. How to use + stills: sets/storybook_town/README.md.

## Set: LIGHTHOUSE (2026-11-16) - `sets/lighthouse/`
Night desert (painted, Elevator Fall look): dune ridge + ripples, restyled lighthouse + hand-built lantern room, Fresnel
lens, keeper's desk, handwritten logbook with page riffle, wall clock, star-word sky (VACANCY). NEW GRANDPA (sheet
2026-11-16): `elder("grandpa", KEEPER)` - traced wavy hair (`hair_grandpa.ts`, `templates/cast/trace_elder.py`), grey
brows, black mitten hands (`mittens`), fisherman sweater (`fisherman`), new expression `strain`. UPDATED 18:26 (user): full wavy TOP + SHORT tight sides above the ears (ears show, front + back), BUSHY grey brows (`bushyBrow`), small round wire-rimmed glasses, outline wrinkles (crow's feet, under-eye creases, smile lines), no mustache. Check: cast/grandpa_closeup_2026-11-16.png + grandpa_check_2026-11-16.png.

## Set: TELEPORT HEIST (2026-11-18) - `sets/teleport_heist/`
Modern vault + swirling PORTAL + exploding cash tower / fluttering bills / duffel, cannonball-opener choreography, living room with a
live TV (news studio + mugshot rendered into it), two-tier jail cell block (copies behind the bars), garage workshop with failed
inventions (toaster-robot, jet-pack, umbrella-copter), the teleporter gadget + mitten thumb press, night rooftop, police press room,
calendar, copy scan, bag pile. Cast: cardigan on any body + in runs, `focus` face. One line per piece in `sets/teleport_heist/README.md`.

## Set: SHRINK RAY (2026-11-18) - `sets/shrink_ray/`
Golden-hour bank street (stone CITY TRUST bank + brick shops), the ARMORED TRUCK (full + toy scale, rear doors, cash), the SHRINK RAY (3D + 2D in
hand), retro toaster + sugar cube, the shrink/grow ORB (portal look), dusk kitchen, dusk brick apartment with the kitchen WALL BLAST, cops.
One line per piece in `sets/shrink_ray/README.md`.

## Set: DYE PACK (2026-11-18) - `sets/dye_pack/`
Bank security explainer pieces: exploding dye-pack $20 stack (battery, radio + antenna + LED, dye packet) with glow-when-named per part,
GPS tracker stack, cash drawer + magnetic plate, wood-and-brass doorframe with a see-through jamb + hidden transmitter, signal rings,
green banker's lamp, navy duffel (hot glow), INSIDE-THE-BAG macro world, police dashboard map, VOLUMETRIC red smoke sprites
(car-carried emitters), dye droplet jets, windows going red from the inside (glass dye shader), 3D mitten hand. `sets/dye_pack/README.md`.

## Set: CASINO DISCOUNT (2026-11-18) - `sets/casino_discount/`
Warm high-limit casino salon (chandeliers, damask, marble), kidney blackjack table, real clay chips + chip mountains, readable cards, stool,
rule sheet + gold pen, brass chip scale, sealed agreement, REAL golden dollar coin (public-domain photo), three-casino night boardwalk,
casino cast outfits, the felt-level swoop camera. One line per piece in `sets/casino_discount/README.md`.
- sets/disney_frogman (2026-11-19): night steamboat restaurant on a lake (string lights, reflections, open back-deck gate),
  manager's office with open safe + real cash, empty lakeside parking lot, underwater finale; cast toon.ts `diveHood` +
  coloured `mittens` (gloves colour) for divers/frogmen. See sets/disney_frogman/README.md.

CHRISTMAS ROBBER (2026-11-19): cast options `coat` (open winter coat over the top: collar, buttons, flap pockets, hood on the back),
`scruff` (short scruffy grey-white beard + moustache along the jaw; use with Grandpa's `wavy` hair = the robber's approved v3 look,
videos/Christmas_Robber/refs/ROBBER_LOOK.md). `hairStyle: "cloud"` + `beard` = the REJECTED Santa-like look (do not use for him).

## Set: VERNAL BANK - 1916 POST OFFICE, MAIN STREET, BRICK FRONT THAT LAYS ITSELF, TWO STEAM TRAINS, WAGON (2026-12-25) - `sets/vernal_bank/`
`paint.ts` + `world.ts` (call `loadTexV(T)` after `loadTex()`): `makePost` (post office with a real open window + door), `Crates` (instanced
parcels), `makeScale` (`set(kg, glow)`), `makeBankV` (`set(k, signK)`: bricks fly from opened crates into the front), `makeTown`, `makeValley`,
`makeTrain` (`tick(dist, t, speed)`), `makeWagon`, `makeCoins`. Full use: videos/Vernal_Bank/src/Scene.tsx.
