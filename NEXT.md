# What to do next, best first

## Needs a person, nothing else will do
- **Sound.** Nobody has listened to all 23 intros and the music with real ears. Play each one, fix what is harsh or too loud.
- **Smoothness on a slow computer.** On a gaming card (RX 6700 XT) Headworks runs at 113 frames a second, Stillfall 131 and Slightly Off 145, measured in the opening minute. Nobody has tried a cheap laptop or a real phone.
- **Five strangers.** Watch five people open the site with no help. Fix the first place each one gets stuck.

## The games, what each one needs most
Ratings out of 10 are the last builder's opinion. Play it before you trust them.
| Game | Fun | Look | What would help most |
|---|---|---|---|
| Over Here | 8 | 9 | Watch a person play it. Only bots have. Nights 5 to 7 are the ones to tune |
| Visiting Hours | 8 | 9 | Tune by hand. The bots say the last rooms are fair, a person might not |
| Stillfall | 9 | 9 | Ghosts of your best run. Eleven worlds, amplifiers, a sand worm, clouds, a chill mode and a cinematic mode are in |
| Kemetropolis | 7 | 8 | One more pass on the middle, and the Roblox version is its own project |
| Dept. of Buttons | 8 | 8 | More dilemmas that remember older ones |
| Blot | 8 | 9 | A goal for each jar, not only a score |
| Fractal | 8 | 7 | Trouble is seeded by chance. Make it the same for everybody on the daily |
| Flop Trot | 7 | 8 | Bedtime could have things in the way on purpose |
| Mind the Owls | 7 | 9 | More kinds of track |
| Headworks | 7 | 8 | Make the five heads feel more different from each other |
| Slightly Off | 8 | 9 | A real ending film, and a hand test of chapter four |
| Copy It Wrong | 8 | 8 | Let friends see a chain of copies side by side |
| Proper Conduct | 8 | 9 | Hand test of the 64 hands on a phone |
| Model Citizen | 7 | 7 | You now pick your next card, and doing it in the light pays until you get noticed. Next is real people. That needs the recordings turned on, which is Callum's call |
| Extinction Run | 7 | 7 | Danger is ten of your own drawing now, not percentages. The result pages still have a lot of words |
| Flyting | 7 | 7 | Judge rhymes better and say why a line failed |
| From Zero | 7 | 7 | More Biology and Words, and a way to add your own sheet |
| Old Blood | 7 | 8 | First siege should teach without the text on the side |
| Cartographer's Table | 7 | 7 | Peace could change how countries feel about each other for good |
| The Draw | 7 | 7 | It opens with five questions now, same five for everybody each day. Let people send their score |
| Novares | 7 | 7 | The reminder is a calendar file. Try it on a real iPhone and a real Android |

## The site
- Swap the hard coded `/fnw` path for one variable, so setup is not needed.
- The repo is getting big because of films. Move `*.mp4` to a release or a file host before it hits the 1 GB limit on GitHub Pages.
- Wide art is 1920 across. Redraw at 2560 for sharp screens.
- The check that runs after every publish is `fn/.github/workflows/check.yml`. If it goes red, look at the Actions tab.
- After `all4.sh`, posters and covers get saved again a little worse, because `art/` is webp. `git checkout` the pictures you did not change before you publish. Better fix, keep the png files somewhere.
- Say what a screen reader should say in each game, and test with the keyboard only.

## Getting people to it
- `python3 launch.py` writes a launch kit into `launch/`, with covers, text and zips for itch.io and others. Nothing has been posted yet. Callum has to make those accounts.
- A 20 second vertical clip of each game, starting with Slightly Off and Proper Conduct.

## Waiting on Callum
- Turn on Model Citizen recordings or not
- Buy firstnormal.com or not (then put it in `con/DOMAIN` and rebuild)
- Tip and print links for `fn/games/shop.js`
- Paradollia, Headgate, the crime novel and the shirt are only teased. Ask before showing more.
