// Drawing Moonlit Tide: sky, water, pier, angler, line and fish, all on one
// canvas with plain 2D paths — no images, so the game loads nothing.
import { SCENE_W, SCENE_H, WATER_Y, ROD_TIP } from './fishing.js';
import { speciesById } from './species.js';

function gradient(ctx, y0, y1, colors) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

function pseudo(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawSky(ctx, game) {
  const spot = game.spot;
  ctx.fillStyle = gradient(ctx, 0, WATER_Y, spot.sky);
  ctx.fillRect(0, 0, SCENE_W, WATER_Y);
  const night = game.timeOfDay.id === 'night' || game.timeOfDay.id === 'dusk';
  if (night) {
    ctx.fillStyle = 'rgba(255,250,230,0.9)';
    for (let i = 0; i < 110; i++) {
      const x = pseudo(i) * SCENE_W;
      const y = pseudo(i + 500) * (WATER_Y - 60);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(game.time * 1.4 + i));
      ctx.globalAlpha = tw * (game.timeOfDay.id === 'night' ? 0.95 : 0.45);
      ctx.fillRect(x, y, pseudo(i + 9) > 0.85 ? 2.4 : 1.4, 1.4);
    }
    ctx.globalAlpha = 1;
  }
  // Moon or sun, low and large so the mood reads at a glance.
  const mx = 688, my = 92;
  const glow = ctx.createRadialGradient(mx, my, 8, mx, my, 130);
  const warm = game.timeOfDay.id === 'dawn' || game.timeOfDay.id === 'dusk';
  glow.addColorStop(0, warm ? 'rgba(255,190,120,0.55)' : 'rgba(240,244,255,0.5)');
  glow.addColorStop(1, 'rgba(240,244,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - 140, my - 140, 280, 280);
  ctx.beginPath();
  ctx.arc(mx, my, 40, 0, Math.PI * 2);
  ctx.fillStyle = warm ? '#ffd9a0' : '#f4f1de';
  ctx.fill();
  if (night && !warm) {
    ctx.beginPath(); ctx.arc(mx - 14, my - 8, 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200,198,180,0.5)'; ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 12, my + 14, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Far hills in two layers.
  for (const [base, amp, color] of [[WATER_Y - 58, 66, 'rgba(24,36,66,0.55)'], [WATER_Y - 26, 42, 'rgba(16,28,52,0.8)']]) {
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y);
    for (let x = 0; x <= SCENE_W; x += 22) {
      ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.006 + amp)) * amp - pseudo(x) * 12);
    }
    ctx.lineTo(SCENE_W, WATER_Y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
}

export function drawWater(ctx, game) {
  ctx.fillStyle = gradient(ctx, WATER_Y, SCENE_H, game.spot.water);
  ctx.fillRect(0, WATER_Y, SCENE_W, SCENE_H - WATER_Y);
  // Moon path shimmering on the surface.
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 8.6;
    const w = 14 + i * 2.6 + Math.sin(game.time * 2 + i * 1.7) * 12;
    ctx.fillStyle = `rgba(255,244,200,${0.20 - i * 0.0035})`;
    ctx.fillRect(688 - w / 2 + Math.sin(i * 2.3 + game.time) * 9, y, w, 2.6);
  }
  // Wavelets.
  ctx.strokeStyle = 'rgba(190,230,245,0.35)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    ctx.beginPath();
    const y = WATER_Y + 14 + row * 30;
    for (let x = 205; x <= SCENE_W; x += 16) {
      const yy = y + Math.sin(x * 0.045 + game.time * 2.2 + row * 1.8) * 2.6;
      if (x === 205) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.globalAlpha = 0.5 - row * 0.05;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(220,245,255,0.75)';
  ctx.fillRect(0, WATER_Y - 1.5, SCENE_W, 3);
  // Underwater light shafts and floor plants.
  ctx.fillStyle = 'rgba(150,220,240,0.05)';
  for (let i = 0; i < 5; i++) {
    const x = 330 + i * 130 + Math.sin(game.time * 0.4 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 44, WATER_Y);
    ctx.lineTo(x + 96, SCENE_H); ctx.lineTo(x + 6, SCENE_H);
    ctx.closePath(); ctx.fill();
  }
  drawPlants(ctx, game);
}

function drawPlants(ctx, game) {
  const reeds = game.spot.id === 'reeds';
  ctx.lineCap = 'round';
  for (let i = 0; i < (reeds ? 26 : 13); i++) {
    const x = 250 + pseudo(i + 77) * 610;
    const h = 60 + pseudo(i + 31) * (reeds ? 190 : 120);
    const sway = Math.sin(game.time * 1.3 + i * 1.4) * 9;
    ctx.strokeStyle = i % 3 ? 'rgba(46,130,96,0.75)' : 'rgba(80,170,120,0.8)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x, SCENE_H);
    ctx.quadraticCurveTo(x + sway * 0.4, SCENE_H - h * 0.6, x + sway, SCENE_H - h);
    ctx.stroke();
    if (reeds && i % 4 === 0) {
      ctx.fillStyle = '#8a6a42';
      ctx.beginPath();
      ctx.ellipse(x + sway, SCENE_H - h - 12, 5, 17, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (game.spot.id === 'reef') {
    for (let i = 0; i < 9; i++) {
      const x = 300 + pseudo(i + 140) * 540;
      ctx.fillStyle = i % 2 ? 'rgba(232,106,94,0.8)' : 'rgba(242,160,90,0.8)';
      for (let b = 0; b < 4; b++) {
        ctx.beginPath();
        ctx.ellipse(x + (b - 1.5) * 13, SCENE_H - 12 - pseudo(i * 7 + b) * 26, 8, 20, (b - 1.5) * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export function drawFish(ctx, species, x, y, size, dir, phase, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(phase) * size * 0.10;
  const L = size, H = size * 0.42;
  if (species.shape === 'eel') {
    ctx.strokeStyle = species.body;
    ctx.lineWidth = H * 0.52;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-L * 0.62, wag);
    ctx.quadraticCurveTo(-L * 0.2, -H * 0.7 + wag * 0.4, L * 0.18, 0);
    ctx.quadraticCurveTo(L * 0.4, H * 0.3, L * 0.58, -H * 0.08);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-L * 0.64, wag, H * 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (species.shape === 'ray') {
    ctx.fillStyle = species.body;
    const flap = Math.sin(phase * 0.8) * H * 0.5;
    ctx.beginPath();
    ctx.moveTo(L * 0.55, 0);
    ctx.quadraticCurveTo(0, -H * 1.15 - flap, -L * 0.5, -H * 0.25);
    ctx.quadraticCurveTo(-L * 0.15, H * 0.4, L * 0.1, H * 0.45);
    ctx.quadraticCurveTo(L * 0.4, H * 0.3, L * 0.55, 0);
    ctx.fill();
    ctx.strokeStyle = species.fin; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-L * 0.45, 0);
    ctx.quadraticCurveTo(-L * 0.8, wag, -L * 1.05, wag * 1.6); ctx.stroke();
  } else if (species.shape === 'puffer') {
    ctx.fillStyle = species.body;
    ctx.beginPath(); ctx.arc(0, 0, H * 0.95, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = species.fin; ctx.lineWidth = 2.4;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * H * 0.9, Math.sin(a) * H * 0.9);
      ctx.lineTo(Math.cos(a) * H * 1.18, Math.sin(a) * H * 1.18);
      ctx.stroke();
    }
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.moveTo(-H * 0.9, 0); ctx.lineTo(-H * 1.5, -H * 0.45 + wag * 0.4);
    ctx.lineTo(-H * 1.5, H * 0.45 + wag * 0.4); ctx.closePath(); ctx.fill();
  } else {
    // Tail fin.
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.moveTo(-L * 0.38, 0);
    ctx.lineTo(-L * 0.66, -H * 0.72 + wag);
    ctx.lineTo(-L * 0.56, wag * 0.6);
    ctx.lineTo(-L * 0.66, H * 0.72 + wag);
    ctx.closePath(); ctx.fill();
    // Body: pointed oval, deeper for bass and perch.
    const deep = species.shape === 'bass' || species.shape === 'perch' ? 1.22 : 1;
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.moveTo(L * 0.58, 0);
    ctx.quadraticCurveTo(L * 0.25, -H * deep, -L * 0.18, -H * 0.82 * deep);
    ctx.quadraticCurveTo(-L * 0.46, -H * 0.3, -L * 0.42, 0);
    ctx.quadraticCurveTo(-L * 0.46, H * 0.3, -L * 0.18, H * 0.82 * deep);
    ctx.quadraticCurveTo(L * 0.25, H * deep, L * 0.58, 0);
    ctx.fill();
    // Belly light.
    ctx.fillStyle = species.belly;
    ctx.globalAlpha = alpha * 0.75;
    ctx.beginPath();
    ctx.moveTo(L * 0.5, H * 0.18);
    ctx.quadraticCurveTo(L * 0.1, H * 0.95 * deep, -L * 0.3, H * 0.35);
    ctx.quadraticCurveTo(L * 0.05, H * 0.42, L * 0.5, H * 0.18);
    ctx.fill();
    ctx.globalAlpha = alpha;
    // Dorsal and side fins.
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.moveTo(-L * 0.05, -H * 0.92 * deep);
    ctx.quadraticCurveTo(L * 0.12, -H * 1.28 * deep, L * 0.3, -H * 0.8 * deep);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(L * 0.08, H * 0.25);
    ctx.quadraticCurveTo(-L * 0.08, H * 0.85, L * 0.2, H * 0.62);
    ctx.closePath(); ctx.fill();
    // Species markings.
    if (species.shape === 'perch') {
      ctx.strokeStyle = 'rgba(90,50,20,0.55)'; ctx.lineWidth = L * 0.055;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(L * (0.22 - i * 0.17), -H * 0.85);
        ctx.quadraticCurveTo(L * (0.16 - i * 0.17), 0, L * (0.22 - i * 0.17), H * 0.85);
        ctx.stroke();
      }
    } else if (species.shape === 'trout' || species.id === 'tidefin') {
      ctx.fillStyle = 'rgba(40,60,80,0.5)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(L * (0.3 - pseudo(i + 3) * 0.65), (pseudo(i + 40) - 0.5) * H * 1.1, L * 0.028, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.shape === 'koi') {
      ctx.fillStyle = 'rgba(232,140,90,0.85)';
      for (const [px, py, r] of [[0.22, -0.3, 0.16], [-0.12, 0.25, 0.13], [0.02, -0.55, 0.1]]) {
        ctx.beginPath(); ctx.ellipse(L * px, H * py, L * r, H * r * 1.4, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (species.shape === 'catfish') {
      ctx.strokeStyle = species.belly; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(L * 0.52, H * 0.12 * s);
        ctx.quadraticCurveTo(L * 0.78, H * 0.5 * s, L * 0.95, H * 0.28 * s + wag * 0.3);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(L * (0.25 - pseudo(i + 8) * 0.6), H * (0.35 + pseudo(i + 60) * 0.4), 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Gill curve and eye.
    ctx.strokeStyle = 'rgba(20,30,45,0.35)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -H * 0.7);
    ctx.quadraticCurveTo(L * 0.18, 0, L * 0.3, H * 0.7);
    ctx.stroke();
  }
  ctx.fillStyle = '#14202e';
  ctx.beginPath(); ctx.arc(L * 0.42, -H * 0.22, Math.max(2.4, L * 0.035), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.435, -H * 0.27, Math.max(1, L * 0.013), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawPierAndAngler(ctx, game) {
  // Pier deck and posts.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, WATER_Y - 14, 238, 16);
  ctx.fillStyle = '#5d4630';
  for (let x = 2; x < 238; x += 30) ctx.fillRect(x, WATER_Y - 14, 26, 5);
  ctx.fillStyle = '#38281a';
  for (const x of [26, 108, 196]) ctx.fillRect(x, WATER_Y, 15, 150);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, WATER_Y + 2, 238, 8);
  // Lantern post with a warm pool of light.
  ctx.fillStyle = '#2c2015';
  ctx.fillRect(52, WATER_Y - 132, 7, 120);
  ctx.fillRect(52, WATER_Y - 132, 34, 6);
  const lg = ctx.createRadialGradient(88, WATER_Y - 108, 4, 88, WATER_Y - 108, 105);
  lg.addColorStop(0, 'rgba(255,196,96,0.55)');
  lg.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-20, WATER_Y - 220, 220, 220);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath(); ctx.arc(88, WATER_Y - 108, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c2015'; ctx.lineWidth = 3;
  ctx.strokeRect(76, WATER_Y - 122, 24, 28);
  // Bucket and crate: the day's catch lives here.
  ctx.fillStyle = '#7a4a2c';
  ctx.fillRect(16, WATER_Y - 48, 44, 34);
  ctx.strokeStyle = '#54331d'; ctx.lineWidth = 3; ctx.strokeRect(16, WATER_Y - 48, 44, 34);
  ctx.fillStyle = '#3f6b7d';
  ctx.beginPath();
  ctx.moveTo(196, WATER_Y - 14); ctx.lineTo(202, WATER_Y - 44);
  ctx.lineTo(230, WATER_Y - 44); ctx.lineTo(236, WATER_Y - 14);
  ctx.closePath(); ctx.fill();
  if (game.catchCount > 0) {
    drawFish(ctx, speciesById('perch'), 216, WATER_Y - 48, 34, 1, game.time * 5);
  }
  // The angler: hat, coat, boots, arms to the rod grip.
  const ax = 152, ay = WATER_Y - 14;
  const lean = game.state === 'reeling' && game.fish ? game.fish.offset * 7 : 0;
  ctx.strokeStyle = '#22303e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax - 12, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax + 16, ay); ctx.stroke();
  ctx.fillStyle = '#2e5d6b';
  ctx.beginPath();
  ctx.moveTo(ax - 17, ay - 48);
  ctx.quadraticCurveTo(ax - 20 + lean, ay - 108, ax + lean, ay - 112);
  ctx.quadraticCurveTo(ax + 20 + lean, ay - 108, ax + 17, ay - 48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(ax + 3 + lean, ay - 124, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c98f3d';
  ctx.beginPath(); ctx.ellipse(ax + 3 + lean, ay - 133, 24, 6, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 3 + lean, ay - 134, 13, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#2e5d6b'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(ax + 8 + lean, ay - 98); ctx.lineTo(ax + 42, ay - 78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 4 + lean, ay - 88); ctx.lineTo(ax + 30, ay - 66); ctx.stroke();
  // Rod, bent by charge power or by the fish.
  const bend = game.state === 'charging' ? game.power * 26
    : game.state === 'reeling' && game.fish ? 14 + game.fish.tension * 30 : 6;
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(ax + 26, ay - 62);
  ctx.quadraticCurveTo(205, ay - 104 + bend * 0.4, ROD_TIP.x, ROD_TIP.y + bend * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath(); ctx.arc(ax + 36, ay - 70, 7, 0, Math.PI * 2); ctx.fill();
  return { tipX: ROD_TIP.x, tipY: ROD_TIP.y + bend * 0.55 };
}

export function drawLineAndBobber(ctx, game, tip) {
  const inWater = ['waiting', 'bite', 'reeling'].includes(game.state);
  const casting = game.state === 'casting';
  if (!inWater && !casting) return;
  let tx, ty;
  if (game.state === 'reeling' && game.fish) {
    tx = game.fish.x - game.fish.dir * (38 + game.fish.kg * 7);
    ty = game.fish.y - 2;
  }
  else { tx = game.bobber.x; ty = game.bobber.y + game.bobber.dip + Math.sin(game.time * 2.6) * 2; }
  const tension = game.state === 'reeling' && game.fish ? game.fish.tension : 0;
  const sag = Math.max(4, 46 - tension * 42);
  ctx.strokeStyle = tension > 0.85 ? 'rgba(255,120,90,0.95)' : 'rgba(240,248,255,0.9)';
  ctx.lineWidth = tension > 0.85 ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + tx) / 2, Math.max(tip.tipY, ty) + sag, tx, ty);
  ctx.stroke();
  if (game.state !== 'reeling') {
    // Red-and-white bobber.
    ctx.fillStyle = '#e84a3c';
    ctx.beginPath(); ctx.arc(tx, ty - 3, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f5f2e8';
    ctx.beginPath(); ctx.arc(tx, ty - 3, 8, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#22303e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tx, ty - 16); ctx.lineTo(tx, ty + 5); ctx.stroke();
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath(); ctx.arc(tx, ty - 17, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  if (game.state === 'bite') {
    const pulse = 1 + Math.sin(game.time * 16) * 0.14;
    ctx.save();
    ctx.translate(tx, ty - 62);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd94a';
    ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a2e00';
    ctx.font = '900 36px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 2);
    ctx.restore();
  }
}

function meter(ctx, x, y, w, label, frac, color, dangerAt = 2) {
  ctx.fillStyle = 'rgba(8,18,32,0.78)';
  ctx.beginPath(); ctx.roundRect(x - 10, y - 24, w + 20, 52, 10); ctx.fill();
  ctx.fillStyle = '#eaf4fb';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(label, x, y - 6);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 14, 7); ctx.fill();
  const f = Math.max(0, Math.min(1, frac));
  ctx.fillStyle = f >= dangerAt ? '#ff5a45' : color;
  if (f > 0.01) { ctx.beginPath(); ctx.roundRect(x, y, w * f, 14, 7); ctx.fill(); }
}

export function drawMeters(ctx, game) {
  if (game.state === 'charging') {
    meter(ctx, 270, SCENE_H - 46, 420, `CAST POWER  ${Math.round(game.power * 100)}% — release to throw!`,
      game.power, '#ffd94a');
    // Sweet-spot marker: far casts reach deeper fish.
    ctx.fillStyle = '#7de8a8';
    ctx.fillRect(270 + 420 * 0.78, SCENE_H - 50, 4, 22);
  } else if (game.state === 'reeling' && game.fish) {
    const f = game.fish;
    const limit = game.stats.tensionLimit;
    meter(ctx, 250, SCENE_H - 92, 300, 'LINE TENSION — release in the red!',
      f.tension / limit, '#ffb03a', 0.82);
    meter(ctx, 590, SCENE_H - 92, 240, 'CATCH PROGRESS', f.progress, '#57d98d');
    if (f.slack > 0.25) {
      meter(ctx, 250, SCENE_H - 40, 300, 'SLACK — it will slip the hook!', f.slack, '#6ab8ff', 0.75);
    }
    if (f.telegraph > 0) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = '900 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('IT IS ABOUT TO SURGE…', SCENE_W / 2 + 60, 66);
    } else if (f.surge > 0) {
      ctx.fillStyle = '#ff7a5c';
      ctx.font = '900 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SURGE! RELEASE!', SCENE_W / 2 + 60, 66);
    }
    // Steering gauge: keep the marker near the middle.
    const gx = 590, gy = SCENE_H - 40, gw = 240;
    ctx.fillStyle = 'rgba(8,18,32,0.78)';
    ctx.beginPath(); ctx.roundRect(gx - 10, gy - 24, gw + 20, 52, 10); ctx.fill();
    ctx.fillStyle = '#eaf4fb'; ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('STEER  ◀ A / D ▶', gx, gy - 6);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.roundRect(gx, gy, gw, 14, 7); ctx.fill();
    ctx.fillStyle = '#57d98d';
    ctx.fillRect(gx + gw * 0.38, gy, gw * 0.24, 14);
    ctx.fillStyle = '#ffd94a';
    const mx = gx + gw / 2 + f.offset * gw * 0.42;
    ctx.beginPath(); ctx.arc(mx, gy + 7, 9, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawScene(ctx, game) {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  drawSky(ctx, game);
  drawWater(ctx, game);
  // Ambient fish under the surface.
  for (const s of game.shadows) {
    drawFish(ctx, speciesById(s.speciesId), s.x, s.y + Math.sin(s.phase) * 5,
      s.size, s.dir, s.phase * 2.2, 0.52);
  }
  // Ripples and splash particles.
  for (const r of game.ripples) {
    ctx.strokeStyle = `rgba(210,240,250,${Math.max(0, r.alpha)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const tip = drawPierAndAngler(ctx, game);
  drawLineAndBobber(ctx, game, tip);
  // The hooked fish, big and unmistakable, thrashing on the line.
  if (game.state === 'reeling' && game.fish) {
    const f = game.fish;
    const size = 74 + f.kg * 13;
    const tilt = Math.sin(f.phase * 1.6) * 0.22;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(tilt * -f.dir);
    ctx.translate(-f.x, -f.y);
    drawFish(ctx, f.species, f.x, f.y, size, -f.dir, f.phase * 2.4);
    ctx.restore();
    if (f.flash > 0) {
      ctx.strokeStyle = `rgba(255,217,74,${f.flash * 0.8})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(f.x, WATER_Y + 4, size * 0.62, 13, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (game.state === 'caught' && game.lastCatch) {
    const s = speciesById(game.lastCatch.speciesId);
    const bob = Math.sin(game.time * 3) * 7;
    drawFish(ctx, s, 430, WATER_Y - 92 + bob, 190, 1, game.time * 7);
    ctx.fillStyle = 'rgba(8,18,32,0.82)';
    ctx.beginPath(); ctx.roundRect(252, 58, 470, 86, 16); ctx.fill();
    ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffd94a';
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`★ ${game.lastCatch.name} ★`, 487, 98);
    ctx.fillStyle = '#eaf4fb';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.fillText(`${game.lastCatch.kg.toFixed(1)} kg  ·  ${game.lastCatch.value} coins`, 487, 130);
  }
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Time-of-day tint over everything.
  ctx.fillStyle = game.timeOfDay.tint;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  drawMeters(ctx, game);
  ctx.restore();
}
