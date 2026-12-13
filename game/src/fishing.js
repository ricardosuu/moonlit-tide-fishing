// The fishing itself: charge a cast, read the nibbles, strike on the true
// bite, then land the fish by balancing tension against slack while it surges.
import { pickSpecies, rollWeight, fishValue, speciesById } from './species.js';
import { SPOTS, GEAR, gearStats, spotById, timeByIndex } from './world.js';

export const SCENE_W = 880;
export const SCENE_H = 720;
export const WATER_Y = 302;
export const ROD_TIP = { x: 248, y: 196 };
export const CASTS_PER_DAY = 14;

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class FishingGame {
  constructor(seed = 20261213) {
    this.rng = makeRng(seed);
    this.spot = SPOTS[0];
    this.timeIdx = 3; // start at night, under the moon the game is named for
    this.day = 1;
    this.castsLeft = CASTS_PER_DAY;
    this.coins = 40;
    this.catchCount = 0;
    this.dayValue = 0;      // unsold value of today's catch
    this.soldValue = 0;
    this.log = [];          // {name, kg, value, sold, speciesId}
    this.gear = { rod: 0, line: 0, lure: 0 };
    this.state = 'idle';    // idle charging casting waiting bite reeling caught message dayover
    this.power = 0;
    this.powerDir = 1;
    this.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx: 0, ty: WATER_Y, t: 0, dip: 0 };
    this.fish = null;
    this.waitTimer = 0;
    this.nibbleAt = [];
    this.biteWindow = 0;
    this.message = 'Hold SPACE or mouse to charge your cast';
    this.messageSub = 'Release to throw  ·  1/2/3 change spot  ·  T advances time';
    this.cardTimer = 0;
    this.lastCatch = null;
    this.particles = [];
    this.ripples = [];
    this.shadows = [];
    this.time = 0;
    this.events = [];
    this.shake = 0;
    for (let i = 0; i < 7; i++) this.shadows.push(this.newShadow(true));
  }

  get timeOfDay() { return timeByIndex(this.timeIdx); }
  get stats() { return gearStats(this.gear); }
  get totalDayWorth() { return this.dayValue + this.soldValue; }

  newShadow(anywhere = false) {
    const pool = ['minnow', 'perch', 'darter', 'trout', 'bass', 'snapper', 'eel', 'koi'];
    return {
      speciesId: pool[Math.floor(this.rng() * pool.length)],
      x: anywhere ? 260 + this.rng() * 580 : (this.rng() < 0.5 ? 240 : 880),
      y: WATER_Y + 46 + this.rng() * 300,
      dir: this.rng() < 0.5 ? -1 : 1,
      speed: 14 + this.rng() * 30,
      size: 26 + this.rng() * 42,
      phase: this.rng() * 6.28,
    };
  }

  splash(x, y, n = 16, color = '#cfeaf5') {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y, vx: (this.rng() - 0.5) * 190, vy: -60 - this.rng() * 170,
        life: 0.55 + this.rng() * 0.5, maxLife: 1, color, r: 1.6 + this.rng() * 2.6,
      });
    }
    this.ripples.push({ x, y: WATER_Y + 4, r: 6, alpha: 0.75 });
  }

  setSpot(id) {
    if (this.state !== 'idle' && this.state !== 'message') return;
    this.spot = spotById(id);
    this.message = this.spot.name;
    this.messageSub = this.spot.blurb;
    this.events.push('spot');
  }

  advanceTime() {
    if (this.state !== 'idle' && this.state !== 'message') return;
    this.timeIdx = (this.timeIdx + 1) % 4;
    this.message = `${this.timeOfDay.name} over ${this.spot.name}`;
    this.messageSub = 'Different hours wake different fish. Hold to cast.';
    this.events.push('spot');
  }

  press() {
    if (this.state === 'idle' || this.state === 'message') {
      if (this.castsLeft <= 0) { this.endDay(); return; }
      this.state = 'charging';
      this.power = 0;
      this.powerDir = 1;
    } else if (this.state === 'waiting') {
      // Struck at a nibble: the fish is gone, the cast is spent.
      this.state = 'message';
      this.cardTimer = 1.6;
      this.message = 'Too soon! You scared it off.';
      this.messageSub = 'Wait for the big splash and the ! — nibbles are lies.';
      this.splash(this.bobber.x, WATER_Y, 10);
      this.events.push('scare');
      this.afterCast();
    } else if (this.state === 'bite') {
      this.hookFish();
    } else if (this.state === 'caught') {
      this.state = 'idle';
      this.message = 'Hold SPACE or mouse to charge your cast';
      this.messageSub = `${this.castsLeft} casts left today`;
    } else if (this.state === 'dayover') {
      this.startNextDay();
    }
  }

  release() {
    if (this.state !== 'charging') return;
    const range = this.stats.castRange;
    const tx = 330 + this.power * range * 500;
    this.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx, ty: WATER_Y + 2, t: 0, dip: 0 };
    this.state = 'casting';
    this.castsLeft -= 1;
    this.events.push('cast');
  }

  landBobber() {
    this.state = 'waiting';
    const [lo, hi] = this.spot.biteWait;
    const wait = (lo + this.rng() * (hi - lo)) / this.stats.biteSpeed;
    this.waitTimer = wait;
    this.nibbleAt = [];
    const nibbles = Math.floor(this.rng() * 3);
    for (let i = 0; i < nibbles; i++) this.nibbleAt.push(0.35 + this.rng() * (wait - 0.8));
    this.splash(this.bobber.x, WATER_Y, 14);
    this.message = 'The bobber settles… watch it.';
    this.messageSub = 'Small dips are nibbles. Strike only on the splash + !';
    this.events.push('splash');
  }

  startBite() {
    this.state = 'bite';
    this.biteWindow = 0.9;
    this.bobber.dip = 16;
    this.splash(this.bobber.x, WATER_Y, 30, '#ffe9a8');
    this.message = 'BITE! Strike now!';
    this.messageSub = 'SPACE or click — quick!';
    this.events.push('bite');
  }

  hookFish() {
    const depth01 = Math.min(1, this.spot.depth * 0.55 + this.power * 0.55);
    const species = pickSpecies(this.rng, this.spot.id, this.timeOfDay.id, this.stats.luck, depth01);
    const kg = rollWeight(this.rng, species, depth01);
    this.fish = {
      species, kg, value: fishValue(species, kg),
      x: this.bobber.x, y: WATER_Y + 26,
      progress: 0.08, tension: 0.35, slack: 0,
      dir: this.rng() < 0.5 ? -1 : 1, offset: 0,
      surge: 0, surgeTimer: 1.4 + this.rng() * 1.6, telegraph: 0,
      phase: this.rng() * 6.28, flash: 0,
    };
    this.state = 'reeling';
    this.message = `Hooked! Something ${kg >= 3 ? 'heavy' : 'lively'} is on the line!`;
    this.messageSub = 'HOLD to reel · RELEASE when it surges · A/D or mouse to steer';
    this.splash(this.bobber.x, WATER_Y, 36);
    this.shake = 5;
    this.events.push('hook');
  }

  landFish() {
    const f = this.fish;
    this.catchCount += 1;
    this.dayValue += f.value;
    this.lastCatch = { name: f.species.name, kg: f.kg, value: f.value, speciesId: f.species.id };
    this.log.unshift({ ...this.lastCatch, sold: false });
    this.state = 'caught';
    this.cardTimer = 3.2;
    this.message = `Caught a ${f.species.name}!`;
    this.messageSub = `${f.kg.toFixed(1)} kg · worth ${f.value} coins · press to cast again`;
    this.splash(300, WATER_Y, 42, '#ffe9a8');
    this.events.push('caught');
    this.fish = null;
    this.afterCast();
  }

  loseFish(why) {
    this.state = 'message';
    this.cardTimer = 2.0;
    if (why === 'snap') {
      this.message = 'The line snapped!';
      this.messageSub = 'Release during a surge — or buy a stronger line.';
      this.events.push('snap');
    } else {
      this.message = 'It slipped the hook…';
      this.messageSub = 'Too much slack. Keep gentle pressure on.';
      this.events.push('escape');
    }
    this.splash(this.fish ? this.fish.x : this.bobber.x, WATER_Y, 24);
    this.fish = null;
    this.afterCast();
  }

  afterCast() {
    if (this.castsLeft <= 0 && this.state !== 'caught') this.pendingDayEnd = true;
  }

  endDay() {
    this.state = 'dayover';
    this.message = `Day ${this.day} is done`;
    this.messageSub = `Caught ${this.catchCount} fish · today was worth ${this.totalDayWorth} coins · press for tomorrow`;
    this.events.push('dayover');
  }

  startNextDay() {
    this.day += 1;
    this.castsLeft = CASTS_PER_DAY;
    this.soldValue = 0;
    this.dayValue = 0;
    this.log = this.log.filter((e) => !e.sold);
    this.timeIdx = 0;
    this.state = 'idle';
    this.pendingDayEnd = false;
    this.message = `Day ${this.day} — dawn on ${this.spot.name}`;
    this.messageSub = 'Hold SPACE or mouse to charge your cast';
  }

  sellCatch() {
    if (this.dayValue <= 0) return false;
    this.coins += this.dayValue;
    this.soldValue += this.dayValue;
    this.dayValue = 0;
    for (const e of this.log) e.sold = true;
    this.events.push('sell');
    return true;
  }

  buyGear(id) {
    const item = GEAR.find((g) => g.id === id);
    const level = this.gear[id];
    if (!item || level >= item.levels.length - 1) return false;
    const price = item.prices[level + 1];
    if (this.coins < price) return false;
    this.coins -= price;
    this.gear[id] += 1;
    this.events.push('buy');
    return true;
  }

  update(dt, input) {
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt * 14);
    for (const p of this.particles) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const r of this.ripples) { r.r += dt * 46; r.alpha -= dt * 0.55; }
    this.ripples = this.ripples.filter((r) => r.alpha > 0);
    for (const s of this.shadows) {
      s.x += s.dir * s.speed * dt;
      s.phase += dt * 3;
      if (s.x < 215 || s.x > 905) Object.assign(s, this.newShadow());
    }
    if (this.rng() < dt * 0.25) {
      this.ripples.push({ x: 280 + this.rng() * 560, y: WATER_Y + 6 + this.rng() * 60, r: 4, alpha: 0.35 });
    }

    if (this.state === 'charging') {
      this.power += this.powerDir * dt * 1.15;
      if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.state === 'casting') {
      const b = this.bobber;
      b.t += dt * 1.7;
      const t = Math.min(1, b.t);
      b.x = ROD_TIP.x + (b.tx - ROD_TIP.x) * t;
      b.y = ROD_TIP.y + (b.ty - ROD_TIP.y) * t - Math.sin(t * Math.PI) * 130;
      if (t >= 1) this.landBobber();
    } else if (this.state === 'waiting') {
      this.waitTimer -= dt;
      this.bobber.dip = Math.max(0, this.bobber.dip - dt * 26);
      for (let i = this.nibbleAt.length - 1; i >= 0; i--) {
        if (this.waitTimer <= this.nibbleAt[i]) {
          this.nibbleAt.splice(i, 1);
          this.bobber.dip = 7;
          this.ripples.push({ x: this.bobber.x, y: WATER_Y + 4, r: 5, alpha: 0.6 });
          this.events.push('nibble');
        }
      }
      if (this.waitTimer <= 0) this.startBite();
    } else if (this.state === 'bite') {
      this.biteWindow -= dt;
      this.bobber.dip = 16 + Math.sin(this.time * 30) * 3;
      if (this.biteWindow <= 0) {
        this.state = 'message';
        this.cardTimer = 1.8;
        this.message = 'It spat the hook and vanished.';
        this.messageSub = 'Strike the instant you see the !';
        this.events.push('escape');
        this.afterCast();
      }
    } else if (this.state === 'reeling' && this.fish) {
      this.updateReel(dt, input);
    } else if (this.state === 'caught' || this.state === 'message') {
      this.cardTimer -= dt;
      if (this.cardTimer <= 0) {
        if (this.pendingDayEnd || this.castsLeft <= 0) this.endDay();
        else {
          this.state = 'idle';
          this.message = 'Hold SPACE or mouse to charge your cast';
          this.messageSub = `${this.castsLeft} casts left today · B sells the catch`;
        }
      }
    }
  }

  updateReel(dt, input) {
    const f = this.fish;
    const stats = this.stats;
    f.phase += dt * 6;
    f.flash = Math.max(0, f.flash - dt * 3);

    // Surge cycle: calm, a visible telegraph (fish turns, line sings), then the run.
    if (f.surge > 0) {
      f.surge -= dt;
      if (f.surge <= 0) f.surgeTimer = (1.5 + this.rng() * 1.8) / f.species.stamina;
    } else if (f.telegraph > 0) {
      f.telegraph -= dt;
      if (f.telegraph <= 0) {
        f.surge = 0.85 + this.rng() * 0.5;
        f.dir = this.rng() < 0.5 ? -1 : 1;
        f.flash = 1;
        this.splash(f.x, WATER_Y, 20);
        this.events.push('surge');
      }
    } else {
      f.surgeTimer -= dt;
      if (f.surgeTimer <= 0) { f.telegraph = 0.55; this.events.push('telegraph'); }
    }
    const surging = f.surge > 0;

    // Steering: the fish drags the line sideways; counter with A/D or mouse.
    const pull = f.dir * (surging ? 0.85 : 0.3) * f.species.surge;
    f.offset += (pull + input.steer * 1.15) * dt;
    f.offset = Math.max(-1.25, Math.min(1.25, f.offset));
    const offCenter = Math.abs(f.offset);

    if (input.held) {
      f.progress += stats.reelRate * dt * (surging ? 0.35 : 1);
      f.tension += dt * (surging ? 1.12 : 0.5) * f.species.surge;
      f.slack = Math.max(0, f.slack - dt * 1.6);
    } else {
      f.progress -= dt * 0.022 * f.species.stamina;
      f.tension -= dt * (surging ? 0.55 : 0.85);
      f.slack += dt * (surging ? 0.12 : 0.34);
    }
    f.tension += dt * Math.max(0, offCenter - 0.62) * 0.55;
    f.tension = Math.max(0, f.tension);
    f.progress = Math.max(0.02, Math.min(1, f.progress));

    // Fish position: drawn toward the pier as progress grows, leaping near the end.
    const homeX = 318;
    const farX = this.bobber.x;
    f.x = farX + (homeX - farX) * f.progress + f.offset * 66;
    const leap = f.progress > 0.72 ? Math.abs(Math.sin(this.time * 4.4)) * 54 : 0;
    f.y = WATER_Y + 30 - f.progress * 22 - leap;
    if (leap > 46 && this.rng() < dt * 9) this.splash(f.x, WATER_Y, 8);

    if (f.tension >= stats.tensionLimit) this.loseFish('snap');
    else if (f.slack >= 1) this.loseFish('escape');
    else if (f.progress >= 1) this.landFish();
  }

  // A staged moment for screenshots and the attract screen: a real state of
  // this same game, reached by playing well for an evening.
  applyDemoScene(n) {
    const demoLog = [
      ['koi', 3.4], ['perch', 1.2], ['trout', 2.1], ['minnow', 0.4],
      ['bass', 2.8], ['perch', 0.9], ['darter', 0.7],
    ];
    this.log = demoLog.map(([id, kg]) => {
      const s = speciesById(id);
      return { name: s.name, kg, value: fishValue(s, kg), speciesId: id, sold: false };
    });
    this.catchCount = 7;
    this.dayValue = this.log.reduce((a, e) => a + e.value, 0);
    this.coins = 386;
    this.castsLeft = 7;
    this.gear = { rod: 1, line: 1, lure: 1 };
    if (n === 1) {
      // Cover: a Moon Koi on the line, mid-fight, log and day's worth beside it.
      this.spot = spotById('pier'); this.timeIdx = 3;
      this.bobber = { x: 640, y: WATER_Y + 2, tx: 640, ty: WATER_Y, t: 1, dip: 10 };
      const s = speciesById('koi');
      this.fish = { species: s, kg: 4.6, value: fishValue(s, 4.6), x: 548, y: WATER_Y - 20,
        progress: 0.62, tension: 0.68, slack: 0.08, dir: 1, offset: 0.34,
        surge: 0.6, surgeTimer: 2, telegraph: 0, phase: 1.2, flash: 0.7 };
      this.state = 'reeling';
      this.message = 'Hooked! A heavy Moon Koi!';
      this.messageSub = 'HOLD to reel · RELEASE on surge · A/D steer';
      this.splash(548, WATER_Y, 34, '#ffe9a8');
    } else if (n === 2) {
      this.spot = spotById('reeds'); this.timeIdx = 2;
      this.bobber = { x: 612, y: WATER_Y + 14, tx: 612, ty: WATER_Y, t: 1, dip: 16 };
      this.state = 'bite'; this.biteWindow = 0.8;
      this.message = 'BITE! Strike now!';
      this.messageSub = 'SPACE or click — quick! Nibbles were lies.';
      this.splash(612, WATER_Y, 34, '#ffe9a8');
    } else if (n === 3) {
      this.spot = spotById('pier'); this.timeIdx = 2;
      this.lastCatch = { name: 'Golden Tidefin', kg: 3.2, value: 384, speciesId: 'tidefin' };
      this.log.unshift({ ...this.lastCatch, sold: false });
      this.catchCount = 8;
      this.dayValue += 384;
      this.state = 'caught'; this.cardTimer = 99;
      this.message = 'Caught a Golden Tidefin!';
      this.messageSub = '3.2 kg · worth 384 coins · press to cast again';
      this.splash(330, WATER_Y, 40, '#ffe9a8');
    } else {
      this.spot = spotById('reef'); this.timeIdx = 3;
      this.bobber = { x: 700, y: WATER_Y + 2, tx: 700, ty: WATER_Y, t: 1, dip: 0 };
      this.state = 'waiting'; this.waitTimer = 99; this.nibbleAt = [];
      this.message = 'Lantern Reef at night.';
      this.messageSub = 'Deep water, heavy fish. Sell (B), then upgrade.';
      this.ripples.push({ x: 700, y: WATER_Y + 4, r: 26, alpha: 0.7 });
    }
  }
}
