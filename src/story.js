// The whole story as data. Positions are metres on the map: [x east, z south].
// Camera positions are [x, height, z]. check.mjs proves every place can be reached
// and that no camera shot is inside or behind a building.

export const GATE = [-52.14, -143.76]
export const CLASS = [-21, 28.3] // the entrance, in the inner corner of the L
export const PARKING = [-31, -80]
export const MUNCH = [43.2, -18.9]
export const GROUND = [40, -48]
// The hoop, and the direction from the hoop towards the shooter.
export const HOOP = { at: [94, 13], out: [-0.86, -0.51] }
export const COURT = [HOOP.at[0] + HOOP.out[0] * 8, HOOP.at[1] + HOOP.out[1] * 8]

export const PEOPLE = {
  Kabir: { at: [-31, -84], face: PARKING, shirt: 0xe0a526 },
  Meera: { at: [COURT[0] - 1.5, COURT[1] + 2.5], face: COURT, shirt: 0x7a3fa0 },
  Dev: { at: [43, -50], face: GROUND, shirt: 0xf2f2f2 },
  Anna: { at: [45.1, -16.6], face: MUNCH, shirt: 0x3c7a4e },
}

export const FOOD = {
  limit: 170,
  pickup: { at: MUNCH, name: 'Munch' },
  drops: [
    { at: [84.2, -104.5], name: 'Rani Chennamma Block' },
    { at: [68, 50], name: 'Shaheed Bhagat Singh Block' },
    { at: [-68, 112], name: 'Amar Hemu Kalani Block' },
  ],
}

export const VEHICLE_SPOTS = [
  { kind: 'scooter', at: [-34.5, -78], heading: -1.6 },
  { kind: 'bike', at: [-35, -74], heading: -1.6 },
  { kind: 'car', at: [-3, -60], heading: 0.2 },
]

const youAt = ([x, z], y = 1.4) => [x, y, z]

export const CUTS = {
  gate: {
    you: GATE, face: [0, 0], light: 'morning',
    shots: [
      { from: [-130, 75, -190], to: [-95, 50, -175], look: [0, 0, 0], say: ['', 'Monday. 8:52 AM.'] },
      { from: [-49.5, 2, -139], to: [-50.4, 1.8, -140.6], look: youAt(GATE), say: ['You', "First class is at nine. It's fine. It's totally fine."] },
      { from: [-56, 3.6, -151], to: [-55, 2.8, -149], look: [-24, 5, -4], say: ['Kabir, on the phone', "Machha, sir is already walking to class. RUN."] },
    ],
  },
  late: {
    you: CLASS, face: [-13.5, 32.7], light: 'morning',
    shots: [
      { from: [-16.2, 2.5, 30.8], to: [-16.8, 2.2, 30.5], look: youAt(CLASS), say: ['Professor', 'Nice of you to join us.'] },
      { from: [-19, 1.8, 26.4], to: [-19.3, 1.7, 26.8], look: youAt(CLASS, 1.5), say: ['You', 'Sorry sir. Traffic.'] },
      { from: [-16.8, 2.2, 30.5], to: [-16.2, 2.6, 30.8], look: youAt(CLASS), say: ['Professor', 'You live in the hostel.'] },
      { from: [-75, 45, -45], to: [-60, 32, -55], look: youAt(PARKING, 0), light: 'noon', say: ['', 'Four hours later. 12:55 PM.'] },
      { from: [-26, 2.4, -78], to: [-27, 2, -80], look: youAt(PEOPLE.Kabir.at), say: ['Kabir, on the phone', 'Come to bike parking. Food emergency.'] },
    ],
  },
  gaadi: {
    you: PARKING, face: PEOPLE.Kabir.at, light: 'noon',
    shots: [
      { from: [-26, 2.2, -79], to: [-26.6, 2, -80], look: [-31, 1.4, -82], say: ['Kabir', 'Three orders from Munch. One scooter. Zero patience.'] },
      { from: [-28.5, 1.8, -83.5], to: [-29, 1.7, -83], look: youAt(PARKING, 1.5), say: ['You', 'Since when do you run a delivery service?'] },
      { from: [-33.5, 1.8, -80.5], to: [-33, 1.7, -81], look: youAt(PEOPLE.Kabir.at, 1.5), say: ['Kabir', 'Since ten minutes ago.'] },
      { from: [-31, 1.4, -74.5], to: [-31.5, 1.2, -75.5], look: [-34.5, 0.7, -78], say: ['Kabir', "Take my gaadi. And don't spill the biryani."] },
    ],
  },
  fed: {
    you: FOOD.drops[2].at, face: PARKING, light: 'noon',
    shots: [
      { from: [-75, 2.4, 107], to: [-74, 2, 108], look: youAt(FOOD.drops[2].at), say: ['Kabir, on the phone', 'All three delivered? I had zero faith. Respect.'] },
      { from: [-72, 1.8, 108.5], to: [-71, 1.7, 109.3], look: youAt(FOOD.drops[2].at, 1.5), say: ['Kabir, on the phone', "Meera's at the basketball court. She says you can't shoot."] },
    ],
  },
  bet: {
    you: COURT, face: PEOPLE.Meera.at, light: 'noon',
    shots: [
      { from: [COURT[0] - 5, 2.6, COURT[1] - 3], to: [COURT[0] - 4, 2.2, COURT[1] - 2], look: youAt(HOOP.at, 2.6), say: ['Meera', 'Five shots. Get three in.'] },
      { from: [COURT[0] + 2, 1.8, COURT[1] - 1], to: [COURT[0] + 1.6, 1.7, COURT[1] - 0.6], look: youAt(PEOPLE.Meera.at, 1.5), say: ['Meera', 'Miss, and you carry my bag till Friday.'] },
    ],
  },
  won: {
    you: COURT, face: PEOPLE.Meera.at, light: 'noon',
    shots: [
      { from: [COURT[0] + 2, 1.8, COURT[1] - 1], to: [COURT[0] + 1.6, 1.7, COURT[1] - 0.6], look: youAt(PEOPLE.Meera.at, 1.5), say: ['Meera', 'Lucky. Dev needs one more batter at the ground. Go.'] },
    ],
  },
  toss: {
    you: GROUND, face: PEOPLE.Dev.at, light: 'evening',
    shots: [
      { from: [90, 30, -10], to: [75, 20, -20], look: [40, 0, -65], say: ['', '5:40 PM. Last over.'] },
      { from: [38, 1.9, -52], to: [38.6, 1.8, -51.6], look: youAt(PEOPLE.Dev.at, 1.5), say: ['Dev', 'Twelve runs. Six balls. The loser buys chai for everyone.'] },
      { from: [44, 1.8, -52.5], to: [43.5, 1.7, -52], look: youAt(GROUND, 1.5), say: ['You', 'How many is everyone?'] },
    ],
  },
  end: {
    you: GROUND, face: PEOPLE.Dev.at, light: 'evening',
    shots: [
      { from: [38, 1.9, -52], to: [38.6, 1.8, -51.6], look: youAt(PEOPLE.Dev.at, 1.5), say: ['Dev', 'Same time tomorrow?'] },
      { from: [44, 1.8, -52.5], to: [43.5, 1.7, -52], look: youAt(GROUND, 1.5), say: ['You', "Can't. I have a class at nine."] },
      { from: [60, 12, -30], to: [110, 60, 0], look: [40, 0, -65], say: ['Kabir, on the phone', "So you'll be late again."] },
    ],
  },
}

// Played in order. `from` is where you restart after failing or coming back later.
export const STEPS = [
  { cut: 'gate' },
  { go: CLASS, from: GATE, limit: 55, text: 'Get to Bose Block before nine' },
  { cut: 'late' },
  { go: PARKING, from: CLASS, text: 'Meet Kabir at bike parking' },
  { cut: 'gaadi' },
  { ride: 'scooter', from: PARKING, text: "Get on Kabir's scooter" },
  { food: true, from: PARKING },
  { cut: 'fed' },
  { go: COURT, from: FOOD.drops[2].at, text: 'Find Meera at the basketball court' },
  { cut: 'bet' },
  { game: 'hoops', from: COURT },
  { cut: 'won' },
  { go: GROUND, from: COURT, text: 'Join Dev at the sports ground' },
  { cut: 'toss' },
  { game: 'cricket', from: GROUND },
  { cut: 'end' },
]
