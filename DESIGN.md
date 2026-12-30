# Direction

**One college week, told one short day at a time, that you can ride through.**

Every story feature has to belong to one of those days. If it can't be a scene, a trip or a game in [the story](STORY.md), it doesn't go in. Special modes sit beside the week: one joke, one rule, five minutes at most, on the same campus. That's how the game stays small enough to finish.

## The four parts

| Part | Job | Now |
|---|---|---|
| Movement | Getting around feels good by itself | Walk, run with stamina, jump |
| Gaadi | Makes the campus small and the stakes high | Scooter, bike, car. Crashes spill the food |
| Cutscenes | Give each trip a reason, and a joke | Eight scenes. Tap to move on, or skip |
| Mini games | The thing people replay and argue about | Food run, basketball, cricket |

## The modes

| Mode | The one rule | Now |
|---|---|---|
| Monday | Get through the day | Built |
| Free roam | None. Reddy Anna's gangs stroll about | Built |
| Rahul Basavaraj mode | Find your ID and get home by ten | First version |
| Kanye mode | Five slides before he takes the mic | First version |
| Reddy Anna mode | Don't get caught | First version |

A new mode is one function in `src/modes.js` and one card. Ideas worth building next: **Proxy** (answer for three friends in three classes without the professor noticing), **Lift** (the lift is broken, and so are the stairs), and **Fest night** for real.

## The story

You have 71% attendance and need 75% by Friday. Monday is built. The whole week, with scenes, characters and rules, is in [STORY.md](STORY.md).

The characters are made up. Never base one on a real student or teacher. A real public person may appear only as a friendly parody of something they're known for: labelled as a parody on the front screen, with no photo, voice, real quote or anything about their private life. If they ask, they come out the same day.

## Plan

**1. Make it look like our college.** The main blocks, temple, sign, lawns and wall are in. Next: the real gate, the hostels' fronts and heights, and the exact spot of Munch. This comes first: recognition is why anyone will share it.

**2. Make it feel alive.** Sound (engine, crowd, bat on ball), ring road traffic (students are in), and a better character model.

**3. Make people compete.** A daily food run route, and a score to share with friends.

**4. The rest of the week.** Tuesday to Friday, and the scenes for After Dark.

**5. A campus you can meet on.** A notice board with fests, clubs and deadlines, then other players walking about, then playing together. The board needs no server. Live players need one, so that comes last.

Each part is split into tasks: [start here](https://github.com/pranavshantagiri/nhception/issues/37).

**Not planned:** open chat (someone would have to moderate it), walk-in interiors for every floor (a few key rooms are in), or other colleges, until the first three are done.

## Rules

- It must run well on an ordinary phone.
- Say what's a guess. The README lists what hasn't been checked against the real campus.
- Every story place must be reachable, and every camera must have a clear view. `npm run check` proves both.

## Where things are

| File | What it does |
|---|---|
| `src/story.js` | The whole story: places, people, camera shots, lines, order. No code needed to change it |
| `src/games.js` | Basketball and cricket |
| `src/modes.js` | Rahul, Kanye and Reddy Anna modes, and the questions |
| `src/crowd.js` | Students, and Reddy Anna's gangs and lines |
| `src/nav.js` | How bots find their way round buildings |
| `src/rooms.js` | The insides of buildings |
| `src/drive.js` | How vehicles handle |
| `src/collide.js` | Walls |
| `src/layout.js` | The lie of the land: ground heights, paths, trees, walls, benches. Start here to move something outdoors |
| `src/land.js` | Draws the ground, steps and holding walls |
| `src/campus.js` | Draws what stands about outdoors: gates, court, buses, plants |
| `src/bose.js`, `src/shivaji.js`, `src/blocks.js` | The buildings |
| `src/world.js`, `src/models.js` | Puts the scene together; people and vehicles |
| `src/main.js` | Ties it together |
| `bake.mjs` | Turns `data/osm.json` into `public/world.json` |
