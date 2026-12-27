# NHCE Campus Walk

One Monday at New Horizon College of Engineering, playable in your browser. Get to class before nine, borrow a gaadi, feed the hostel, win the over.

![The campus from above](docs/campus.png)

It works on laptops and phones. The campus layout comes from OpenStreetMap. This is an early version: positions and names are real map data, but building heights, colours and windows are guesses. **If you study here, you can help fix that.** See [CONTRIBUTING.md](CONTRIBUTING.md).

## Play

You need [Node.js](https://nodejs.org) 20.19 or newer.

```sh
git clone https://github.com/pranavshantagiri/nhce-campus.git
cd nhce-campus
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

- **A story** told in cutscenes, from 8:52 AM to the last over
- **Gaadis:** a scooter, a bike and a car
- **Mini games:** a food run against the clock, basketball and cricket
- **Free roam** with all of it

## What's next

[DESIGN.md](DESIGN.md) has the direction and the plan.

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the [ODbL](https://opendatacommons.org/licenses/odbl/). That covers `data/osm.json` and `public/world.json`. The code is under the [MIT licence](LICENSE). Inspired by [PES Around](https://github.com/sabique-islam/pesaround); no code or models are taken from it.

This is an unofficial student project. It is not affiliated with or endorsed by New Horizon College of Engineering. The characters are fictional.
