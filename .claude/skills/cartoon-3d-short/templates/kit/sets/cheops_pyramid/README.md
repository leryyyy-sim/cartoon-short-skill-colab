# Set: CHEOPS PYRAMID (2026-12-28)
Look here first: `still_hero.jpg`, `still_cairo.jpg`. Full build: `videos/Cheops_Pyramid/`.
- `Scene.tsx` `EXPLORER`: the LITTLE TRAVELLER hero (turquoise explorer hat, mustard knitted scarf, big brown eyes, freckles),
  `hold()` = both hands under a 3D prop that stays on the hands in every pose, breath + sand dust.
- `world.ts` `makeMini`: mini pyramid; the sandy block crust flies off as grains and leaves smooth white limestone.
- `world.ts` `makeGreat`: the Great Pyramid; `set(reveal, strip, shine)` = casing appears / is stripped from the top / gleams.
- `makeTown` (medieval Cairo grows out of the sand), `makeFlyers` (casing blocks fly to the town), `palm`, dunes (far sand never tiles).
- Card shadows: give the card material `map` + `alphaTest` (see `animate`), or the whole card casts a rectangle.
- `part2.ts` (`still_town.jpg`): dusk part. Haulers with a sledge, pyramid workers' town rising from the sand (bakery, brewery vat, healer),
  beehive tombs with lamps, `buildLevel` + `great.uB` (pyramid grows block by block), seven little wonders that crumble to dust.
- `Scene.tsx` `tau()`: time warp that fits a finished animation to a recorded voice without cutting either.
