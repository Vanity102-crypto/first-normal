# Where the worlds were flat, slow and quiet

Measured on main e4e64ab (cache 69) with `flow.mjs`, before anything on r9-flow changed. All numbers are metres from the start of a world (5200 long).
Quiet: more than 4 seconds with no ring, wind, creature, clean landing, long leap or 25 m drop. It lists where the quiet starts and ends, and how long it lasted.
Quick is the autopilot with boosts. Slow sees everything 0.35 s late, gets a third of its choices wrong and never boosts.
Flat: 300 m of the way that rises and falls less than 14 m. Stuck: set down there at walking speed, a slow player needs more than 6 s to be quick again.

r9-flow puts slopes, half-pipes, slots, wind and currents into many of these. See PLAN in play/js/lines.js for exactly where, and keep big encounters off those stretches or build them round them. The quiet stretches that are left are at the end.

## A place for the sleeper in Lull (drawing 21, the long beak)
Kept free on r9-flow: **4100 to 4900**, all the way across. It was the longest flat stretch in the game (3800 to 4900), and you come up out of the ravine's ramp at about 3480, so the sleeper stands against the sky for 600 m before you reach it.

- **Where:** the shoulders come out of the grass at 4130, the neck climbs to the top of the head at 4600, then brow and beak run down to the tip, in the grass, at 4830. The middle of the neck lies on the path, `pathX(s)`, off 0. The last 300 m before the gate stay open.
- **How high:** the top of the head about 115 m over the grass. That is five times the tallest roller beside it, and still under Lull's clouds (142 m).
- **Up the neck:** 470 m long, eased in and out, never steeper than 0.38 (about 21 degrees). A stream of wind up its back does the climbing for a slow player.
- **Down the brow and beak:** 230 m, steepest about 0.75, held long enough to turn all that height into speed. The beak flattens in its last 40 m to 0.1 or less, so it throws you out low and fast over the grass and never into it.
- **Width:** 45 m of nearly level back to ride on, then round shoulders of about 45 m each side, so whoever slides off comes down on a slope and not down a wall. The side of the head with the closed eye should face the way you come from, so turn the head 30 to 40 degrees if you can: from the front the beak alone doesn't read as a face.
- **Make the back real ground, not a body you bump into.** One line in `PLAN.Lull.L` (play/js/lines.js) gives you exactly this slope, in what you see and in what you touch, and everything placed afterwards stands on it:
  `{ at: 4130, len: 700, F: 22, W: 44, D: 115, in: 470, out: 230 }`
  and one in `PLAN.Lull.S` for the wind up its back: `{ at: 4140, len: 460, r: 36, V: 135 }`.
  Lay its skin, hair and eye over that. Breathing can move the skin by a metre or so above it, not the ground.
- Nothing hard is put on a line like that (`linesClear`). Giants and herds can still wander in, so keep them out of 4100 to 4900 with your own filter if they get in its way.

## Amber
- flat (0% of the way): none
- quiet for a quick player: 1020-1736 (7.5 s), 2454-2998 (7.1 s)
- quiet for a slow player: 1910-2209 (5.6 s), 3896-4240 (5.7 s)
- slow player stuck from: 260 (7.2 s), 520 (10.2 s), 650 (8.9 s), 780 (6.5 s), 1170 (6.3 s), 1430 (8.1 s), 1560 (8.9 s), 2080 (20 s), 2340 (20 s), 2470 (17.4 s), 2600 (7.5 s), 2730 (12.8 s), 2860 (8.1 s), 2990 (7 s), 3250 (8.3 s), 3900 (6.6 s), 4290 (6.5 s)

## Lull
- flat (69% of the way): 0-1100, 1400-1700, 2050-3150, 3800-4900
- quiet for a quick player: 873-1697 (6.4 s), 3706-4875 (8.1 s)
- quiet for a slow player: 4375-4756 (4.6 s)
- slow player stuck from: 1820 (10.1 s), 1950 (7.1 s), 2080 (6.1 s), 3510 (11.5 s), 3640 (6.6 s)

## Tide
- flat (0% of the way): none
- quiet for a quick player: 80-398 (6.1 s), 649-1249 (8.3 s), 2088-2428 (5.3 s), 3604-3943 (5 s), 4247-4907 (7.9 s)
- quiet for a slow player: 174-404 (4.4 s)
- slow player stuck from: 390 (6.7 s), 1040 (8.6 s), 1170 (6.6 s), 1560 (7.8 s), 1950 (7 s), 2860 (6.5 s), 3250 (7.8 s), 4160 (13.5 s)

## Bloom
- flat (0% of the way): none
- quiet for a quick player: 60-294 (5 s), 1689-2158 (5.1 s), 3778-4559 (9.5 s)
- quiet for a slow player: 1370-1688 (5.1 s), 2008-2223 (4.4 s), 2667-2995 (6.4 s), 3525-3782 (4.6 s), 4694-4900 (4.2 s)
- slow player stuck from: 390 (7.5 s), 520 (6.8 s), 650 (7.2 s), 1300 (20 s), 1430 (20 s), 1950 (20 s), 2080 (20 s), 2210 (13.9 s), 2340 (15.5 s), 2470 (13 s), 2600 (8.4 s), 2730 (9.1 s), 2860 (7.6 s), 2990 (11.7 s), 3770 (8.9 s), 4290 (20 s)

## Crown
- flat (0% of the way): none
- quiet for a quick player: 142-394 (4.3 s), 1098-1480 (6.9 s), 1754-2356 (10.7 s), 2593-2986 (5.2 s), 3404-4318 (11.7 s), 4710-5084 (4.9 s)
- quiet for a slow player: 2277-2636 (5.1 s), 3261-3677 (8 s), 3714-4129 (4.8 s)
- slow player stuck from: 520 (6.7 s), 650 (8.4 s), 2080 (11.3 s), 2210 (10.7 s), 2860 (8.4 s)

## Cinder
- flat (0% of the way): none
- quiet for a quick player: 0-346 (6.8 s), 593-1042 (9.4 s), 1565-2235 (7.6 s), 2397-2870 (7.8 s), 2936-3173 (4.6 s), 3378-3818 (7.8 s), 4442-5116 (10.6 s)
- quiet for a slow player: 125-366 (5 s), 861-1193 (4.9 s), 3369-3591 (4.2 s)
- slow player stuck from: 780 (7.8 s)

## Shelf
- flat (19% of the way): 1200-1500, 2000-2300, 4150-4550
- quiet for a quick player: 46-213 (4 s), 2367-2920 (6.1 s), 3938-5092 (9.9 s)
- quiet for a slow player: 247-524 (5.8 s), 1537-1915 (5.7 s), 2160-2533 (7.9 s), 2568-2789 (4.3 s), 3792-4146 (6.7 s), 4237-4542 (4.2 s), 4842-5160 (6.3 s)
- slow player stuck from: 260 (7 s), 1950 (8.4 s), 2210 (8.7 s), 2860 (7.8 s), 3380 (7.4 s), 3640 (9.7 s), 3770 (8.3 s), 4290 (13 s)

## Hush
- flat (0% of the way): none
- quiet for a quick player: 514-1191 (8.5 s), 1691-2379 (6.8 s), 3477-4329 (11.5 s)
- quiet for a slow player: 1216-1447 (4.4 s), 1592-1927 (6.5 s), 3743-4221 (8.9 s), 4417-4907 (8.7 s)
- slow player stuck from: 910 (8.2 s), 1040 (8.2 s), 2340 (9 s), 4030 (7 s)

## Squall
- flat (0% of the way): none
- quiet for a quick player: 1387-1693 (5.2 s), 2036-2630 (8.2 s), 3004-3194 (4.6 s), 3194-3410 (4.2 s), 3505-3867 (5.8 s)
- quiet for a slow player: 2682-3011 (6.9 s)
- slow player stuck from: 1170 (6.5 s), 3250 (12 s), 3510 (7.7 s)

## Horizon
- flat (0% of the way): none
- quiet for a quick player: 469-801 (5.5 s), 952-1673 (7.5 s), 3103-3379 (4.2 s), 3405-3957 (7 s)
- quiet for a slow player: 1696-1986 (5.2 s), 2854-3092 (4.2 s), 4751-4968 (4.5 s)
- slow player stuck from: 780 (7.1 s), 2210 (7.7 s), 2470 (8.7 s), 2600 (10.6 s), 2730 (7 s), 4030 (8.4 s), 4290 (9.4 s)

# After: what is still quiet on r9-flow

The same measure with the new ground and wind in. Being carried by wind or a current no longer counts as quiet. These are the best places for encounters.

- **Amber:** quick 676-1289 (7.8 s), 3413-4075 (7.1 s), 4487-5160 (5.6 s); slow none
- **Lull:** quick 857-1758 (8.5 s), 3746-5122 (10.7 s); slow 783-1119 (7.2 s), 4597-5072 (5.1 s)
- **Tide:** quick 80-330 (5 s), 699-1396 (8.5 s), 1865-2495 (5.1 s), 2835-3639 (6.7 s), 4129-4395 (4.2 s); slow 174-404 (4.4 s), 4730-4992 (4.7 s)
- **Bloom:** quick 60-294 (5 s), 1907-2707 (7.5 s), 3016-3388 (4.2 s), 3570-4208 (5.4 s); slow 617-884 (4.6 s)
- **Cinder:** quick 0-346 (6.8 s), 497-1059 (9.5 s), 1400-1826 (6.7 s), 3453-3973 (5.7 s), 3973-4272 (6.2 s), 4643-4887 (4.6 s); slow 125-366 (5 s), 1981-2303 (6.1 s), 3935-4277 (6.3 s), 4705-5047 (4.2 s)
- **Hush:** quick 509-1172 (8.2 s), 1736-2283 (9.8 s), 2729-3739 (9.2 s), 4078-4769 (7.4 s); slow 1703-2018 (5.5 s), 2122-2442 (4.2 s), 4100-4559 (4.4 s)
- **Horizon:** quick 469-801 (5.5 s), 3285-3702 (9 s); slow 1349-1671 (6.5 s), 2648-3024 (4.9 s), 4072-4403 (4.7 s)
- **Crown:** quick 142-394 (4.3 s), 1077-1396 (6.1 s), 2147-3088 (10.8 s), 3991-4965 (10.2 s); slow 1526-1772 (4.6 s), 2673-2935 (4.4 s)
- **Shelf:** quick 566-1123 (5.8 s), 2371-3402 (9.4 s); slow none
- **Squall:** quick 870-1211 (6.1 s), 1420-1688 (4.9 s), 2051-3019 (10 s), 3362-3657 (5.7 s), 3657-4003 (5 s); slow none
