// Boot, input and the duel loop for Garage Duel. Canvas is a fixed 1280x480
// stage scaled to fit the window; mouse and keyboard (1-8, Enter, M, Esc)
// drive title, tournament map, collection, duel and end screens.
import { FAMILIES } from './cards.js';
import { endTurn, loadProgress, newDuel, playCard, recordResult } from './state.js';
import { rivalChoice } from './ai.js';
import { buttonsFor, drawScreen, handRects } from './render.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const app = {
  screen: 'title',
  progress: loadProgress(),
  duel: null,
  fx: [],
  hoverCard: -1,
  hoverButton: null,
  shake: 0,
  coverBanner: false,
  comboGlow: false,
  lastPlayerPlayed: [],
  lastRivalPlayed: [],
  rivalTimer: 0,
  recorded: false,
};

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(app, shot, Number(params.get('seed') || 7));

function startDuel(bengkelIndex) {
  app.duel = newDuel((Math.random() * 1e9) | 0, bengkelIndex);
  app.screen = 'duel';
  app.fx = [];
  app.coverBanner = false;
  app.comboGlow = false;
  app.lastPlayerPlayed = [];
  app.lastRivalPlayed = [];
  app.recorded = false;
  sfx.draw();
  announce(`Duel melawan ${app.duel.bengkel.rival} di ${app.duel.bengkel.name}. Giliran kamu.`);
}

function announce(text) { if (status) status.textContent = text; }

function burst(x, y, colour, n = 22) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    app.fx.push({ type: 'spark', x, y, colour, vx: Math.cos(a) * (90 + Math.random() * 240), vy: Math.sin(a) * 170 - 70, age: 0, life: 0.7 });
  }
}

function floatText(text, x, y, colour, size = 34) {
  app.fx.push({ type: 'float', text, x, y, colour, size, age: 0, life: 1.5 });
}

// Turn rule events into sparks, floating numbers, banners and sounds.
function present(events, side) {
  for (const ev of events) {
    if (ev.type === 'play') sfx.play();
    else if (ev.type === 'damage') {
      const onRival = ev.side === 'rival';
      floatText('-' + ev.amount, 332, onRival ? 150 : 410, '#ff5147', ev.amount >= 10 ? 50 : 36);
      burst(332, onRival ? 120 : 396, '#ff9d2e');
      app.shake = Math.max(app.shake, ev.amount >= 10 ? 9 : 5);
      sfx.hit(ev.amount >= 10);
      if (ev.combo) sfx.zap();
    } else if (ev.type === 'armour') {
      floatText('+' + ev.amount + ' ARMOUR', 332, ev.side === 'player' ? 392 : 128, '#6db9f2', 24);
      sfx.armour();
    } else if (ev.type === 'heal') {
      floatText('+' + ev.amount + ' MESIN', 332, ev.side === 'player' ? 392 : 128, '#7be382', 26);
      sfx.heal();
    } else if (ev.type === 'combo') {
      const fam = FAMILIES[ev.family];
      app.fx.push({ type: 'banner', text: 'KOMBO ' + fam.label + '!', sub: fam.combo + ' · ' + fam.comboText, colour: fam.colour, age: 0, life: 1.7 });
      app.comboGlow = side === 'player';
      burst(760, 190, fam.colour, 34);
      sfx.combo();
    }
  }
}

function afterAction() {
  const duel = app.duel;
  if (duel.phase === 'over' && !app.recorded) {
    app.recorded = true;
    recordResult(app.progress, duel);
    setTimeout(() => {
      app.screen = 'end';
      if (duel.winner === 'player') { sfx.win(); burst(640, 150, '#ffd34b', 44); } else sfx.lose();
      announce(duel.winner === 'player' ? 'Kamu menang!' : 'Mesinmu jebol. Kamu kalah.');
    }, 1100);
  }
}

function playerPlay(index) {
  const duel = app.duel;
  if (!duel || duel.phase !== 'player') return;
  const events = playCard(duel, 'player', index);
  if (!events) { sfx.denied(); return; }
  app.lastPlayerPlayed = [...duel.player.playedThisTurn];
  present(events, 'player');
  afterAction();
}

function playerEndTurn() {
  const duel = app.duel;
  if (!duel || duel.phase !== 'player') return;
  app.lastPlayerPlayed = [...duel.player.playedThisTurn];
  app.comboGlow = false;
  endTurn(duel, 'player');
  app.rivalTimer = 0.75;
  sfx.click();
}

function rivalStep() {
  const duel = app.duel;
  const index = rivalChoice(duel);
  if (index < 0) {
    app.lastRivalPlayed = [...duel.rival.playedThisTurn];
    endTurn(duel, 'rival');
    sfx.draw();
    return;
  }
  const events = playCard(duel, 'rival', index);
  app.lastRivalPlayed = [...duel.rival.playedThisTurn];
  if (events) present(events, 'rival');
  app.rivalTimer = 0.85;
  afterAction();
}

function activate(id) {
  sfx.click();
  if (id === 'tournament' || id === 'map') app.screen = 'map';
  else if (id === 'collection') app.screen = 'collection';
  else if (id === 'quick') startDuel(Math.min(app.progress.unlocked - 1, 4));
  else if (id === 'back' || id === 'quit') app.screen = 'title';
  else if (id === 'again') startDuel(app.duel.bengkelIndex);
  else if (id === 'endturn') playerEndTurn();
  else if (id === 'mute') toggleMute();
  else if (id.startsWith('bengkel')) {
    const i = Number(id.slice(7));
    if (i < app.progress.unlocked) startDuel(i);
    else sfx.denied();
  }
}

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / 1280, rect.height / 480);
  const ox = (rect.width - 1280 * scale) / 2;
  const oy = (rect.height - 480 * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toStage(event);
  app.hoverButton = null;
  app.hoverCard = -1;
  for (const btn of buttonsFor(app))
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) app.hoverButton = btn.id;
  if (app.screen === 'duel' && app.duel)
    for (const rect of handRects(app.duel))
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) app.hoverCard = rect.index;
  canvas.style.cursor = app.hoverButton || app.hoverCard >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toStage(event);
  if (app.screen === 'duel' && app.duel && app.duel.phase === 'player') {
    const rects = handRects(app.duel, app.hoverCard);
    for (let i = rects.length - 1; i >= 0; i--) {
      const r = rects[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { playerPlay(r.index); return; }
    }
  }
  for (const btn of buttonsFor(app))
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) { activate(btn.id); return; }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (key === 'escape') { app.screen = 'title'; return; }
  if (app.screen === 'duel') {
    if (key >= '1' && key <= '8') playerPlay(Number(key) - 1);
    else if (key === 'enter' || key === ' ') { event.preventDefault(); playerEndTurn(); }
  } else if (key === 'enter') {
    activate(app.screen === 'title' ? 'tournament' : app.screen === 'end' ? 'again' : 'back');
  }
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!shot) {
    app.fx = app.fx.filter((fx) => (fx.age += dt) < fx.life);
    app.shake = Math.max(0, app.shake - dt * 26);
    if (app.screen === 'duel' && app.duel && app.duel.phase === 'rival') {
      app.rivalTimer -= dt;
      if (app.rivalTimer <= 0) rivalStep();
    }
  }
  const scale = Math.min(canvas.width / 1280, canvas.height / 480);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#17100a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - 1280 * scale) / 2, (canvas.height - 480 * scale) / 2);
  drawScreen(ctx, app, shot ? 2.4 : t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
