// Wiring: keyboard and mouse in, panel and canvas out, one animation loop.
import { FishingGame } from './fishing.js';
import { drawScene } from './render.js';
import { TideAudio } from './audio.js';
import { GEAR } from './world.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const game = new FishingGame();
const audio = new TideAudio();
const input = { held: false, steer: 0, mouseSteer: 0 };
const keys = new Set();

// ?shot=1..4 stages a moment of the game for screenshots.
const shot = Number(new URLSearchParams(location.search).get('shot'));
if (shot >= 1 && shot <= 4) game.applyDemoScene(shot);

const el = (id) => document.getElementById(id);
const logEl = el('log');
const shopEl = el('shop');

function renderPanel() {
  el('st-count').textContent = game.catchCount;
  el('st-worth').textContent = game.totalDayWorth;
  el('st-coins').textContent = game.coins;
  el('st-casts').textContent = game.castsLeft;
  el('clock-label').textContent = `${game.timeOfDay.icon} ${game.timeOfDay.name} · Day ${game.day} · ${game.spot.name}`;
  el('msg-title').textContent = game.message;
  el('msg-sub').textContent = game.messageSub;
  document.querySelectorAll('.spot').forEach((b) => {
    b.classList.toggle('active', b.dataset.spot === game.spot.id);
  });
  const unsold = game.log.filter((e) => !e.sold).length;
  el('log-total').textContent = game.log.length
    ? `${game.catchCount} fish · ${game.totalDayWorth} coins today` : '';
  if (!game.log.length) {
    logEl.innerHTML = '<li class="empty">No fish yet — the tide is waiting.</li>';
  } else {
    logEl.innerHTML = game.log.slice(0, 4).map((e) =>
      `<li class="${e.sold ? 'sold' : ''}"><span>${e.name} <span class="kg">${e.kg.toFixed(1)} kg</span></span>` +
      `<span class="val">${e.value} coins${e.sold ? ' · sold' : ''}</span></li>`).join('');
  }
  const sell = el('sell');
  sell.disabled = game.dayValue <= 0;
  sell.textContent = game.dayValue > 0
    ? `Sell ${unsold} fish for ${game.dayValue} coins (B)` : "Sell today's catch (B)";
  shopEl.innerHTML = GEAR.map((item) => {
    const level = game.gear[item.id];
    const maxed = level >= item.levels.length - 1;
    const price = maxed ? null : item.prices[level + 1];
    const afford = !maxed && game.coins >= price;
    return `<button class="gear" data-gear="${item.id}" ${maxed || !afford ? 'disabled' : ''}>` +
      `<span><b>${item.name}:</b> ${item.levels[level]}<small>${maxed ? 'Best there is.' : `Next: ${item.levels[level + 1]} — ${item.blurb}`}</small></span>` +
      `<span class="price">${maxed ? 'MAX' : `${price} coins`}</span></button>`;
  }).join('');
  shopEl.querySelectorAll('.gear').forEach((b) => {
    b.addEventListener('click', () => { audio.ensure(); game.buyGear(b.dataset.gear); });
  });
}

function press() {
  audio.ensure();
  if (!input.held) game.press();
  input.held = true;
}

function release() {
  if (input.held) game.release();
  input.held = false;
}

canvas.addEventListener('mousedown', press);
window.addEventListener('mouseup', release);
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  input.mouseSteer = Math.max(-1, Math.min(1, (x - 0.55) * 2.4));
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
  else if (k === '1') game.setSpot('pier');
  else if (k === '2') game.setSpot('reeds');
  else if (k === '3') game.setSpot('reef');
  else if (k === 't') game.advanceTime();
  else if (k === 'b') { audio.ensure(); game.sellCatch(); }
  else if (k === 'm') { audio.muted = !audio.muted; }
  else if (k === 'r' && game.state === 'dayover') game.startNextDay();
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  keys.delete(k);
  if (k === ' ' || k === 'enter') release();
});

document.querySelectorAll('.spot').forEach((b) => {
  b.addEventListener('click', () => { audio.ensure(); game.setSpot(b.dataset.spot); });
});
el('btn-time').addEventListener('click', () => { audio.ensure(); game.advanceTime(); });
el('sell').addEventListener('click', () => { audio.ensure(); game.sellCatch(); });

let last = performance.now();
let panelTick = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const keySteer = (keys.has('d') || keys.has('arrowright') ? 1 : 0)
    - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  input.steer = keySteer !== 0 ? keySteer : input.mouseSteer;
  // In a staged screenshot scene the moment holds still for the camera.
  if (!shot) game.update(dt, input);
  else { game.time += dt; }
  for (const event of game.events.splice(0)) audio.play(event);
  drawScene(ctx, game);
  panelTick += dt;
  if (panelTick > 0.12) { panelTick = 0; renderPanel(); }
  requestAnimationFrame(frame);
}
renderPanel();
requestAnimationFrame(frame);
