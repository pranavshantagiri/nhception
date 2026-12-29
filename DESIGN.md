# Direction

**One college week, told one short day at a time, that you can ride through.**

Every feature has to belong to one of those days. If it can't be a scene, a trip or a game in [the story](STORY.md), it doesn't go in. That's how the game stays small enough to finish.

## The four parts

| Part | Job | Now |
|---|---|---|
| Movement | Getting around feels good by itself | Walk, run with stamina, jump |
| Gaadi | Makes the campus small and the stakes high | Scooter, bike, car. Crashes spill the food |
| Cutscenes | Give each trip a reason, and a joke | Eight scenes. Tap to move on, or skip |
| Mini games | The thing people replay and argue about | Food run, basketball, cricket |

## The story

You have 71% attendance and need 75% by Friday. Monday is built. The whole week, with scenes, characters and rules, is in [STORY.md](STORY.md).

The characters are made up. Never base one on a real student or teacher. A real public person may appear only if they've agreed, which is how the After Dark mode works.

## Plan

**1. Make it look like our college.** The main blocks, temple, sign, lawns and wall are in. Next: the real gate, the hostels' fronts and heights, and the exact spot of Munch. This comes first: recognition is why anyone will share it.

**2. Make it feel alive.** Sound (engine, crowd, bat on ball), students walking about, ring road traffic, and a better character model.

**3. Make people compete.** A daily food run route, and a score to share with friends.

**4. The rest of the week.** Tuesday to Friday, and the After Dark night mode.

Each part is split into tasks: [start here](https://github.com/pranavshantagiri/nhception/issues/37).

**Not planned:** multiplayer, walk-in interiors for every floor (a few key rooms are in), or other colleges, until the first three are done.

## Rules

- It must run well on an ordinary phone.
- Say what's a guess. The README lists what hasn't been checked against the real campus.
- Every story place must be reachable, and every camera must have a clear view. `npm run check` proves both.

## Where things are

| File | What it does |
|---|---|
| `src/story.js` | The whole story: places, people, camera shots, lines, order. No code needed to change it |
| `src/games.js` | Basketball and cricket |
| `src/drive.js` | How vehicles handle |
| `src/collide.js` | Walls |
| `src/world.js`, `src/models.js` | What everything looks like |
| `src/main.js` | Ties it together |
| `bake.mjs` | Turns `data/osm.json` into `public/world.json` |
