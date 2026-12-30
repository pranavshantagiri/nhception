# NHCEption

One Monday at New Horizon College of Engineering, playable in your browser. Get to class before nine, borrow a gaadi, feed the hostel, win the over.

**[Play it now](https://pranavshantagiri.github.io/nhception/)** on a laptop or phone. Every change to `main` goes live there a minute or two later.

![The campus from above](docs/campus.png)

It works on laptops and phones. Block outlines come from OpenStreetMap, and everything else is modelled by eye after photos and campus tour videos: the ground levels, the main gate, the red gateway, the paths, every block's front, the court, the sunken sports ground, and Munch.

**Still guesses:** the north gate, exact heights and distances (they were judged by eye), how tall Swami Vivekananda Block and the two Rani blocks are, the backs of the south blocks, the roofs, where Shivaji Block's front portal stands, and which door leads to the classroom and hostel room. If you study here, you can help fix that. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Run it on your computer

Only needed if you want to change it. You need [Node.js](https://nodejs.org) 20.19 or newer.

```sh
git clone https://github.com/pranavshantagiri/nhception.git
cd nhception
npm install
npm run dev
```

Open the address it prints. To play on a phone on the same Wi-Fi, use the "Network" address.

| | Keyboard | Phone |
|---|---|---|
| Move or steer | WASD or arrows | Left thumb |
| Look | Drag | Right thumb |
| Run | Shift | Push the stick all the way |
| Jump, brake, shoot, swing | Space | Round button |
| Ride, get off, start a game | E | Use |

## What's in it

- **Three special modes:** Rahul Basavaraj mode, Kanye mode and Reddy Anna mode. Rahul and Kanye are fan parodies; neither has made, approved or joined this
- **A campus with people on it:** students, and four gangs in white shirts and gold chains who don't like how you walk
- **A story** told in cutscenes, from 8:52 AM to the last over
- **Gaadis:** a scooter, a bike and a car
- **Mini games:** a food run against the clock, basketball and cricket
- **Rooms you can walk into:** the library, auditorium, computer lab, classroom, indoor court, mess and a hostel room
- **Free roam** with all of it

## What's next

**Want to help? [Pick a task](https://github.com/pranavshantagiri/nhception/issues/37).** Many need no code.

- [STORY.md](STORY.md): the whole week, from Monday to fest night, and a bonus night mode
- [DESIGN.md](DESIGN.md): the direction and the plan

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the [ODbL](https://opendatacommons.org/licenses/odbl/). That covers `data/osm.json` and `public/world.json`. The code is under the [MIT licence](LICENSE). Two photos by Adarshjnavale on Wikimedia Commons ([one](https://commons.wikimedia.org/wiki/File:NHCE_Campus.jpg), [two](https://commons.wikimedia.org/wiki/File:NHCE_Campus_pic_2.jpg), CC BY-SA 4.0) pictures on the college website and three campus tour videos on YouTube were looked at to model the buildings. None are included here.

Inspired by [PES Around](https://github.com/sabique-islam/pesaround); no code or models are taken from it.

This is an unofficial student project. It is not affiliated with or endorsed by New Horizon College of Engineering. The characters are made up, apart from the two parodies named above.
