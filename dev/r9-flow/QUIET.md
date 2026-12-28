# Where the worlds were flat, slow and quiet

Measured on main e4e64ab (cache 69) with `flow.mjs`, before anything on r9-flow changed. All numbers are metres from the start of a world (5200 long).
Quiet: more than 4 seconds with no ring, wind, creature, clean landing, long leap or 25 m drop. It lists where the quiet starts and ends, and how long it lasted.
Quick is the autopilot with boosts. Slow sees everything 0.35 s late, gets a third of its choices wrong and never boosts.
Flat: 300 m of the way that rises and falls less than 14 m. Stuck: set down there at walking speed, a slow player needs more than 6 s to be quick again.

r9-flow puts slopes, half-pipes, slots, wind and currents into many of these. See PLAN in play/js/lines.js for exactly where, and keep big encounters off those stretches or build them round them. The quiet stretches that are left are at the end.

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
