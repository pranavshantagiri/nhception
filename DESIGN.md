# Direction

**One college day, told as a story you can ride through.**

Every feature has to belong to that day. If it can't be a scene, a trip or a game between 8:52 AM and sunset, it doesn't go in. That's how the game stays small enough to finish.

## The four parts

| Part | Job | Now |
|---|---|---|
| Movement | Getting around feels good by itself | Walk, run with stamina, jump |
| Gaadi | Makes the campus small and the stakes high | Scooter, bike, car. Crashes spill the food |
| Cutscenes | Give each trip a reason, and a joke | Eight scenes. Tap to move on, or skip |
| Mini games | The thing people replay and argue about | Food run, basketball, cricket |

## The day

1. **8:52 AM, late.** Run from the gate to Subhash Chandra Bose Block.
2. **12:55 PM, gaadi.** Kabir has three food orders and a scooter. Collect from Munch and deliver around campus.
3. **Afternoon, the bet.** Meera says you can't shoot. Three out of five.
4. **5:40 PM, last over.** Dev needs twelve off six.

Kabir, Meera, Dev and Anna are made up. Never base a character on a real student or teacher.

## Plan

**1. Make it look like our college.** The main blocks, temple, sign, lawns and wall are in. Next: the real gate, the hostels' fronts and heights, and the exact spot of Munch. This comes first: recognition is why anyone will share it.

**2. Make it feel alive.** Sound (engine, crowd, bat on ball), students walking about, ring road traffic, and a better character model.

**3. Make people compete.** A daily food run route, and a score to share with friends.

**4. Tuesday.** A second day with new games, picked from ideas people send in. Fest day is the obvious one.

**Not planned:** multiplayer, walk-in interiors for every floor, or other colleges, until the first three are done.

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
