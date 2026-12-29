# The story

**You have 71% attendance. You need 75% to sit your exams. It's Monday.**

One college week, one short day at a time. Each day is about five to ten minutes: a few scenes, a trip across campus and one mini game. Each day you make it to class, attendance goes up a point.

| Day | Title | You play | Attendance | Status |
|---|---|---|---|---|
| Monday | [Late](#monday-late) | Run, food run, basketball, cricket | 71% → 72% | **Built** (attendance isn't shown yet) |
| Monday night | [After Dark](#after-dark) | Sneak home past one question | – | Open: [#28](https://github.com/pranavshantagiri/nhception/issues/28) |
| Tuesday | [Carpool](#tuesday-carpool) | Drive three friends to class | 72% → 73% | Open: [#24](https://github.com/pranavshantagiri/nhception/issues/24) |
| Wednesday | [Paper chase](#wednesday-paper-chase) | Catch notes in the wind | 73% → 74% | Open: [#25](https://github.com/pranavshantagiri/nhception/issues/25) |
| Thursday | [Handle with care](#thursday-handle-with-care) | Carry a giant speaker | 74%, no change | Open: [#26](https://github.com/pranavshantagiri/nhception/issues/26) |
| Friday | [Fest night](#friday-fest-night) | Dance-off | 74% → 75% | Open: [#27](https://github.com/pranavshantagiri/nhception/issues/27) |

Giving the game more than one day is its own task: [#23](https://github.com/pranavshantagiri/nhception/issues/23). Lines and numbers for days that aren't built are a first draft. Improve them.

## Who's in it

All made up, and none based on a real student or teacher.

| Who | What they're like | What they want | Looks |
|---|---|---|---|
| **You** | Always late, always sure it's fine | 75% | Blue shirt, red bag |
| **Kabir** | Starts a new business every day | To be paid back, eventually | Yellow shirt |
| **Meera** | Better than you at everything, and fair about it | Someone who takes things seriously | Purple shirt |
| **Dev** | Captain of cricket, asleep before ten | One more batter | White shirt |
| **Anna** | Runs the counter at Munch, knows everything | Exact change | Green shirt |
| **The Professor** | A voice at the door. Never raises it | You, on time, once | Never seen |

## Jokes that run all week

- You say "it's fine" just before it isn't.
- The Professor always gets the last line.
- Kabir's business is different every day: delivery, driving school, notes, event hire, dance classes.
- Everyone you owe chai to is keeping count. By Friday it's eleven.

---

## Monday: Late

**Built.** The exact script is in `src/story.js`.

1. **8:52 AM, the gate.** "First class is at nine. It's fine. It's totally fine." Kabir calls: the Professor is already walking to class.
   **Play:** reach the Bose Block entrance in 55 seconds.
2. **At the door.** "Nice of you to join us." "Sorry sir. Traffic." "You live in the hostel."
3. **12:55 PM, bike parking.** Kabir has three orders from Munch and one scooter.
   **Play:** collect from Munch and deliver to Rani Chennamma, Shaheed Bhagat Singh and Hemu Kalani Blocks in 2:50. Crashes spill biryani.
4. **Afternoon, the court.** Meera bets you can't shoot.
   **Play:** three out of five.
5. **5:40 PM, the ground.** Dev needs twelve off six. The loser buys chai for everyone.
   **Play:** win the over.
6. **Sunset.** "Same time tomorrow?" "Can't. I have a class at nine." "So you'll be late again."

---

## After Dark

**A first version is playable** as Rahul Basavaraj mode, from the front screen. Overview: [#28](https://github.com/pranavshantagiri/nhception/issues/28).

> **A fan parody of a real person.** Inspired by [Bro, Just One Question](https://bro-just-one-question.pages.dev/) by @varunverse.exe, a fan tribute to [@rahul_.basavaraj](https://www.instagram.com/rahul_.basavaraj/) and his public speaking challenge. Neither of them made or approved this. No photos, no voice, no real quotes, nothing about his life, and nothing copied from the other game. Someone should still ask them both ([#29](https://github.com/pranavshantagiri/nhception/issues/29)). If either says no, his name comes out.

**The idea:** a horror film where the monster is polite and wants you to work on your confidence.

1. **9:40 PM, the ground.** The lights go off.
   You: "ID card. Phone. Keys." *(pause)* "ID card?"
   Kabir, on the phone: "Hostel shuts at ten. No ID, no entry. Also, there's a guy with a mic walking around."
   You: "What does he want?"
   Kabir: "Just one question."
2. **Play: find your ID card.** It's at Munch, the temple lawn or the library, different each time. Anna's shutter is down, with a note: *"Boy with red bag: you left something. Not saying what."*
3. **He notices you.** Far away, a small red light comes on.
   The Interviewer: "Excuse me! Bro! Just one question!"
4. **Play: get to Shaheed Bhagat Singh Block by ten.**
5. **The door.** You make it. The guard checks your ID.
   Guard: "This photo is you?"
   You: "It was a bad day."
6. **Behind you, through the glass.** The Interviewer waves. "No problem, bro. Tomorrow."

**Rules, to start with**

| Thing | How it works |
|---|---|
| Time | Two and a half minutes on the clock, ending at 10:00 |
| He sees you | Within 40 m, or 60 m with your torch on |
| He hears you | Running within 25 m |
| Losing him | Stay out of sight behind a building or tree for five seconds |
| Pretend phone call | He waits politely for eight seconds. Works once |
| Gaadis | Locked. Kabir has the keys |
| Caught | One question, three answers, ten seconds |
| Confident answer | He smiles and lets you go, and leaves you alone for 25 seconds |
| Honest answer | He gives you a tip. You lose 15 seconds |
| Terrible answer | "Again, with confidence." You lose 30 seconds |

There's no losing by being caught, only by the clock. **The secret:** answer three questions well and he walks you to the door himself. The best ending is for people who stop running.

**Still to build:** the opening and ending scenes, Anna's shutter with the note, a lit-up campus at night, and more questions ([#32](https://github.com/pranavshantagiri/nhception/issues/32)).

---

## The other modes

These sit outside the week, on the front screen. Each is one joke with one rule.

**Kanye mode.** It's presentation day. Give five slides at five spots, standing still for four seconds each, before Kanye takes your mic. After each slide he stops to make a speech, which is your head start. Gaadis allowed. He's a real person too, so the same rules apply: a friendly parody of one habit, interrupting people. Nothing about his life, health or views, and no music or lyrics.

**Reddy Anna mode.** Reddy Anna is a made-up film-style don: white shirt, gold chain, five goons who are always there, and no reason for anything. Four gangs hunt you. Last a minute and he respects you, slightly. In free roam the gangs just stroll about, until you walk too close.

> "You are standing in my sunlight."

The joke is film dons, never a real person, community or place. He's always the silly one. Being caught means one "DISHOOM!" and getting up again: no blood, no weapons.

---

## Tuesday: Carpool

**8:35 AM, bike parking.** Dev is on the phone, clearly in bed.

- Dev: "Just say 'present' when he calls my name."
- You: "In whose voice?"
- Dev: "Mine. Do it a bit deeper."
- You: "No. I'm coming to get you."

Kabir now runs a driving school. By phone, he lends you his car. "First lesson is free. The dent is not."

**Play: three pickups, one car, 8:59.** Dev at Swami Vivekananda Block, Meera at the library, Kabir at Munch, then Bose Block.

- Each person has a mood. Crashes and sudden braking spoil it. After three, they get out and walk.
- Dev falls asleep on every long straight. Honk to wake him.
- Dev is slow to come out, so the order you choose matters.

**8:59, the door.** All four of you, out of breath.

- Professor: "Four of you. On time. Is something wrong?"
- Dev: "Present, sir."
- Professor: "I haven't started."

---

## Wednesday: Paper chase

**4:10 PM, the lawn.** Internals are tomorrow. Meera has the only good notes on campus.

- Meera: "Forty pages. Handwritten. Colour coded. Don't bend them."
- You: "It's fine."
- *The wind picks up.*

**Play: catch ten pages before the rain, in two minutes.** They blow across the lawn and the sports ground. Jump for the high ones. The dust shows which way the next gust goes. Running all the time leaves you no stamina for the jump.

- Each page you catch shows one silly line from her notes: *"If he asks, say 'it depends'."*

**The steps, in the rain.** She counts them.

- Meera: "Page seven is missing."
- Kabir, walking past: "Notes! Fresh notes! Page seven, ten rupees!"

**Next morning, the exam hall.**

- Professor: "Question one is from page seven."

---

## Thursday: Handle with care

**1:30 PM, the gate.** It's the day before fest. Kabir has hired out a speaker taller than you.

- You: "Where's the truck?"
- Kabir: *(looks at the scooter)*
- You: "No."
- Kabir: "It's already on."

**Play: gate to sports ground in three minutes.** The speaker leans when you turn or brake hard. You can see it and hear it creak. Two drops are allowed; the third is the end. There's a short way past the parked bikes and a long, smooth way round.

**The ground.** The stage crew plugs it in. Silence. Then one enormous squeak across the whole campus.

- Professor, from far away: "Who was that?"

You missed class for this. Attendance stays at 74%, with one day left.

---

## Friday: Fest night

**8:57 AM, the door.** You're early. Nobody knows what to do.

- Professor: "Seventy-five. Exactly."
- You: "So it's fine?"
- Professor: "It's fine." *(pause)* "Don't get used to it."

**7:30 PM, the ground.** Lights, stage, crowd. Kabir has signed you up for something.

- You: "What kind of competition?"
- Meera: *(already on stage)* "The kind you lose."

**Play: the dance-off.** A rhythm game with four moves and three rounds, each a bit faster. The crowd grows as you do well. If you lose, Meera pulls you back up for the last song, so everyone sees the ending.

**10:00 PM, the empty ground.** The five of you sit on the pitch with chai. You paid. Eleven cups.

- Dev: "Class tomorrow?"
- You: "It's Saturday."
- *A phone buzzes.*
- Professor, by message: "Extra class. 9 AM."

*The camera rises over the campus. Title.*

---

## Writing for it

- Short lines, under about 80 characters. People read them on a phone.
- Every scene is there to start a trip or a game, or to pay one off. Under 30 seconds.
- The joke is on the situation, never on who somebody is.
- No real students or teachers. A real public person only with their permission.
- Use real places. If a place isn't on the map yet, there's a task for that.
