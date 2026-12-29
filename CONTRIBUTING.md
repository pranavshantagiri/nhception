# Help build it

You don't need to code.

**[Start here: pick a task](https://github.com/pranavshantagiri/nhception/issues/37).** Comment "I'll take this" with your name, branch and year on the one you want, and start. Please don't post your USN or phone number, because this repo is public. If a task goes quiet for a week, anyone can pick it up.

## Without code

[Open an issue](https://github.com/pranavshantagiri/nhception/issues/new) with any of these:

- **Something's wrong.** "Hemu Kalani Block has 6 floors", "the gate is further left".
- **Photos** of a block's outside, with its name. Take them yourself, from places you're allowed to be, without people's faces or number plates.
- **A mini game or scene idea** that fits one college day.

You can also fix the map at [openstreetmap.org](https://www.openstreetmap.org/way/672512845). Please don't copy from Google Maps, as its licence doesn't allow it.

## With code

1. Fork the repo and make a branch.
2. Make one change at a time.
3. Run `npm run check` and `npm run build`, and play the part you changed.
4. Open a pull request saying what changed, with a screenshot if it's visible.

Everyone is welcome, and you don't need to be added to the repo. Each pull request has to pass the automatic check, fit [DESIGN.md](DESIGN.md) and be safe to run. Pranav approves what goes in.

Good first changes:

| Change | Where |
|---|---|
| Block names, floor counts and wall style | `KNOWN` in `bake.mjs`, then `npm run bake` |
| Funnier lines | `CUTS` in `src/story.js` |
| Rooms, furniture and where their doors are | `ROOMS` in `src/rooms.js` |
| How walls look | `faces` in `src/world.js` |
| Questions, and Reddy Anna's lines | `QUESTIONS` in `src/modes.js`, `SHOUTS` in `src/crowd.js` |
| Vehicle handling | `VEHICLES` in `src/drive.js` |

For something big, such as a new mini game, open an issue first so nobody wastes work. Read [DESIGN.md](DESIGN.md) for what fits.

## Please don't

- Put real students or teachers in the game, or make fun of any real person, community or place.
- Add the college logo, or models and music you don't have the rights to.
