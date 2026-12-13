// Places and hours: three spots to fish, four times of day that change
// who is awake under the surface, and the little shop on the pier.
export const SPOTS = [
  { id: 'pier', name: 'Moonlit Pier', key: '1', depth: 0.45, biteWait: [2.2, 5.0],
    sky: ['#1b2a52', '#3a4a7d', '#7d86b8'], water: ['#1d4e6b', '#0d2f47', '#071e30'],
    blurb: 'Lanterns, planks, and the Moon Koi after dark.' },
  { id: 'reeds', name: 'Reed Shallows', key: '2', depth: 0.25, biteWait: [1.6, 4.0],
    sky: ['#274b5e', '#4d7d84', '#a8c8b0'], water: ['#2a6b5e', '#17493f', '#0a2e28'],
    blurb: 'Warm shallows. Fast bites, feisty small fish.' },
  { id: 'reef', name: 'Lantern Reef', key: '3', depth: 0.9, biteWait: [3.0, 6.5],
    sky: ['#241a4a', '#4a3568', '#8a5a7d'], water: ['#274a7d', '#142f57', '#081a33'],
    blurb: 'Deep water off the reef. Slow, heavy, valuable.' },
];

export const TIMES = [
  { id: 'dawn', name: 'Dawn', icon: '◐', tint: 'rgba(255,180,120,0.16)' },
  { id: 'day', name: 'Day', icon: '●', tint: 'rgba(160,210,255,0.10)' },
  { id: 'dusk', name: 'Dusk', icon: '◑', tint: 'rgba(255,120,90,0.18)' },
  { id: 'night', name: 'Night', icon: '☾', tint: 'rgba(10,16,48,0.22)' },
];

export const GEAR = [
  { id: 'rod', name: 'Rod', levels: ['Bamboo Rod', 'Willow Rod', 'Carbon Rod', 'Moonwood Rod'],
    prices: [0, 90, 240, 520], blurb: 'Reels faster, casts farther.' },
  { id: 'line', name: 'Line', levels: ['Twine Line', 'Braided Line', 'Silk Line', 'Starline'],
    prices: [0, 70, 190, 420], blurb: 'Holds more tension.' },
  { id: 'lure', name: 'Lure', levels: ['Worm', 'Glow Grub', 'Firefly Lure', 'Moon Moth'],
    prices: [0, 80, 210, 460], blurb: 'Sooner bites, rarer fish.' },
];

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}

export function timeByIndex(i) {
  return TIMES[((i % TIMES.length) + TIMES.length) % TIMES.length];
}

// Derived numbers the fishing logic reads, from the gear the player owns.
export function gearStats(owned) {
  return {
    reelRate: 0.16 + owned.rod * 0.045,        // catch progress per second held
    castRange: 0.72 + owned.rod * 0.11,        // how far a full cast reaches
    tensionLimit: 1.0 + owned.line * 0.22,     // snap threshold
    biteSpeed: 1 + owned.lure * 0.28,          // shorter waits
    luck: owned.lure * 0.35,                   // rare-fish pull
  };
}
