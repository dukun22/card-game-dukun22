// All the paint: the lamplit vintage workshop (pegboard, car silhouette, plank
// workbench, hanging-lamp glow, vignette) and the big metal-framed spare-part
// cards, every part illustrated in canvas shapes — no images, no emoji.
// Card rules text wraps clear of the corner stat badges (clean-cover pass).
import { FAMILIES } from './cards.js';

export const W = 1280;
export const H = 480;

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bolt(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, 7); ctx.fill();
}

// The workshop every screen stands in. `t` animates lamp sway and dust.
export function drawWorkshop(ctx, t = 0) {
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#2b2118'); wall.addColorStop(0.55, '#3d2c1c'); wall.addColorStop(1, '#241708');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
  // brick courses
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 2;
  for (let y = 26; y < 300; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,214,150,.05)';
  for (let row = 0; row < 10; row++)
    for (let x = (row % 2) * 60; x < W; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, row * 30); ctx.lineTo(x, row * 30 + 30); ctx.stroke();
    }
  drawPegboard(ctx, 28, 52);
  drawWindow(ctx, 1052, 40);
  drawCarSilhouette(ctx, 858, 196, 1.15);
  drawShelf(ctx, 0, 2);
  // workbench: plank tabletop in shallow perspective
  const bench = ctx.createLinearGradient(0, 292, 0, H);
  bench.addColorStop(0, '#7a5228'); bench.addColorStop(0.4, '#66421f'); bench.addColorStop(1, '#3f270e');
  ctx.fillStyle = bench;
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(W, 300); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,110,.16)'; ctx.fillRect(0, 300, W, 5);
  for (let i = 0; i < 7; i++) {
    const y = 318 + i * 26 + i * i * 1.6;
    ctx.strokeStyle = 'rgba(20,10,2,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,140,.10)'; ctx.lineWidth = 1;
    for (let g = 0; g < 5; g++) {
      const gy = y + 5 + ((i * 37 + g * 53) % 16);
      ctx.beginPath(); ctx.moveTo((g * 271 + i * 97) % W, gy);
      ctx.bezierCurveTo(300, gy + 3, 800, gy - 3, W, gy + 2); ctx.stroke();
    }
  }
  for (const x of [70, 1210]) { // bench legs / vice blocks
    ctx.fillStyle = '#2c1a08'; ctx.fillRect(x - 26, 430, 52, 50);
  }
  // scattered bolts and a wrench on the bench
  bolt(ctx, 196, 452, 11, '#9aa3ad'); bolt(ctx, 232, 466, 8, '#7d868f'); bolt(ctx, 1096, 458, 10, '#9aa3ad');
  drawWrenchShape(ctx, 1128, 438, 0.5, 1.1, '#8b95a1');
  drawLamp(ctx, t);
  // vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.62)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  // drifting dust in the lamplight
  ctx.fillStyle = 'rgba(255,220,160,.5)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + t * 9) % W;
    const y = 60 + ((i * 97 + Math.sin(t * 0.7 + i) * 14) % 330);
    ctx.globalAlpha = 0.12 + (i % 4) * 0.05;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPegboard(ctx, x, y) {
  ctx.fillStyle = '#4a3319'; roundRect(ctx, x, y, 238, 196, 8); ctx.fill();
  ctx.strokeStyle = '#2c1c0a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  for (let px = x + 16; px < x + 230; px += 22)
    for (let py = y + 16; py < y + 190; py += 22) { ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 7); ctx.fill(); }
  drawWrenchShape(ctx, x + 48, y + 58, 0.25, 1.5, '#aeb7c2');
  drawWrenchShape(ctx, x + 108, y + 52, -0.2, 1.25, '#98a2ad');
  // hammer
  ctx.save(); ctx.translate(x + 172, y + 60); ctx.rotate(0.35);
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-5, -6, 10, 74);
  ctx.fillStyle = '#b9c2cc'; roundRect(ctx, -26, -24, 52, 20, 5); ctx.fill(); ctx.restore();
  // screwdrivers
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#c73e2e', '#e8a13a', '#2e7fc7'][i];
    roundRect(ctx, x + 40 + i * 34, y + 128, 13, 34, 6); ctx.fill();
    ctx.fillStyle = '#c7ced6'; ctx.fillRect(x + 44 + i * 34, y + 162, 5, 30);
  }
  // hanging tyre
  ctx.strokeStyle = '#15181c'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(x + 188, y + 150, 30, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#6d7681'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x + 188, y + 150, 19, 0, 7); ctx.stroke();
}

function drawWindow(ctx, x, y) {
  ctx.fillStyle = '#101c33'; roundRect(ctx, x, y, 190, 150, 6); ctx.fill();
  ctx.fillStyle = '#f4ead0'; ctx.beginPath(); ctx.arc(x + 142, y + 38, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#101c33'; ctx.beginPath(); ctx.arc(x + 152, y + 32, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#dfe9ff';
  for (let i = 0; i < 22; i++) { ctx.globalAlpha = 0.35 + (i % 3) * 0.25; ctx.fillRect(x + 12 + (i * 47) % 165, y + 12 + (i * 31) % 120, 2.4, 2.4); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#4a3319'; ctx.lineWidth = 9; roundRect(ctx, x, y, 190, 150, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 95, y); ctx.lineTo(x + 95, y + 150); ctx.moveTo(x, y + 75); ctx.lineTo(x + 190, y + 75); ctx.stroke();
}

function drawShelf(ctx, x, y) {
  ctx.fillStyle = '#54391b'; ctx.fillRect(x, y + 58, 272, 12);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, y + 70, 272, 6);
  const cans = ['#c73e2e', '#2e7fc7', '#e8a13a', '#3f9e4d', '#8a4fc7'];
  cans.forEach((colour, i) => {
    const cx = x + 14 + i * 52;
    ctx.fillStyle = colour; roundRect(ctx, cx, y + 8, 36, 50, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(cx + 4, y + 26, 28, 16);
    ctx.fillStyle = '#222'; ctx.font = 'bold 9px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(['OLI', 'CAT', 'GEMUK', 'AIR', 'SOLAR'][i], cx + 18, y + 38);
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(cx + 5, y + 10, 6, 46);
  });
}

// Boxy 1980s sedan profile, parked in the shadows behind the bench.
function drawCarSilhouette(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(12,14,18,.88)';
  ctx.beginPath();
  ctx.moveTo(0, 78); ctx.lineTo(6, 52); ctx.lineTo(58, 46); ctx.lineTo(88, 16); ctx.lineTo(196, 12);
  ctx.lineTo(232, 44); ctx.lineTo(300, 50); ctx.lineTo(308, 78); ctx.lineTo(268, 82);
  ctx.arc(238, 82, 30, 0, Math.PI, true); ctx.lineTo(96, 82);
  ctx.arc(66, 82, 30, 0, Math.PI, true); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(140,180,220,.20)';
  ctx.beginPath(); ctx.moveTo(96, 22); ctx.lineTo(142, 20); ctx.lineTo(142, 42); ctx.lineTo(76, 44); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(152, 20); ctx.lineTo(190, 20); ctx.lineTo(218, 42); ctx.lineTo(152, 42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8d98a'; ctx.fillRect(2, 56, 12, 9);
  ctx.fillStyle = '#0a0a0c';
  for (const wx of [66, 238]) { ctx.beginPath(); ctx.arc(wx, 82, 27, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#7d868f';
  for (const wx of [66, 238]) { ctx.beginPath(); ctx.arc(wx, 82, 13, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,190,110,.35)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(6, 52); ctx.lineTo(58, 46); ctx.lineTo(88, 16); ctx.lineTo(196, 12); ctx.lineTo(232, 44); ctx.stroke();
  ctx.restore();
}

function drawLamp(ctx, t) {
  const sway = Math.sin(t * 0.9) * 7;
  const lx = W / 2 + sway;
  ctx.strokeStyle = '#17110a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(lx, 52); ctx.stroke();
  const glow = ctx.createRadialGradient(lx, 92, 8, lx, 210, 560);
  glow.addColorStop(0, 'rgba(255,205,120,.42)'); glow.addColorStop(0.45, 'rgba(255,180,90,.15)'); glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.moveTo(lx - 34, 84); ctx.lineTo(lx + 34, 84); ctx.lineTo(lx + 470, 480); ctx.lineTo(lx - 470, 480); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1f4d3a';
  ctx.beginPath(); ctx.moveTo(lx - 46, 86); ctx.lineTo(lx + 46, 86); ctx.lineTo(lx + 18, 48); ctx.lineTo(lx - 18, 48); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,160,.5)'; ctx.lineWidth = 2; ctx.stroke();
  const bulb = ctx.createRadialGradient(lx, 92, 2, lx, 92, 34);
  bulb.addColorStop(0, 'rgba(255,246,214,1)'); bulb.addColorStop(0.35, 'rgba(255,214,140,.9)'); bulb.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = bulb; ctx.beginPath(); ctx.arc(lx, 92, 34, 0, 7); ctx.fill();
}

export function drawWrenchShape(ctx, x, y, angle, s, colour) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(0, -26, 15, 0.7, 5.6); ctx.lineTo(6, -14); ctx.lineTo(-6, -14); ctx.closePath(); ctx.fill();
  roundRect(ctx, -6, -16, 12, 56, 6); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 42, 11, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(0, 42, 5.5, 0, 7); ctx.fill();
  ctx.restore();
}

// ---- card faces ----------------------------------------------------------

export function drawCard(ctx, x, y, w, h, card, opts = {}) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.angle) ctx.rotate(opts.angle);
  ctx.translate(-w / 2, -h / 2);
  // drop shadow on the bench
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  roundRect(ctx, 5, 9, w, h, 14); ctx.fill();
  if (opts.faceDown) { drawCardBack(ctx, w, h); ctx.restore(); return; }
  const fam = FAMILIES[card.family];
  // metal frame
  const frame = ctx.createLinearGradient(0, 0, w, h);
  frame.addColorStop(0, '#d7dde5'); frame.addColorStop(0.35, '#8b95a1'); frame.addColorStop(0.6, '#c3ccd6'); frame.addColorStop(1, '#6d7681');
  ctx.fillStyle = frame; roundRect(ctx, 0, 0, w, h, 14); ctx.fill();
  ctx.fillStyle = '#1c1710'; roundRect(ctx, 5, 5, w - 10, h - 10, 11); ctx.fill();
  // family band + name
  const bandH = h * 0.21;
  const band = ctx.createLinearGradient(0, 5, 0, 5 + bandH);
  band.addColorStop(0, fam.colour); band.addColorStop(1, fam.dark);
  ctx.fillStyle = band; roundRect(ctx, 5, 5, w - 10, bandH, 11); ctx.fill();
  ctx.fillRect(5, 5 + bandH - 11, w - 10, 11);
  ctx.fillStyle = '#fff8ea'; ctx.textAlign = 'center';
  ctx.font = `900 ${Math.min(19, w * 0.118)}px Georgia, serif`;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 2;
  fitText(ctx, card.name.toUpperCase(), w - 52);
  ctx.fillText(card.name.toUpperCase(), w / 2 + w * 0.1, 5 + bandH * 0.72);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  // art window with radial glow
  const ax = 11, ay = 12 + bandH, aw = w - 22, ah = h * 0.38;
  const glow = ctx.createRadialGradient(w / 2, ay + ah / 2, 6, w / 2, ay + ah / 2, aw * 0.72);
  glow.addColorStop(0, fam.colour + 'cc'); glow.addColorStop(0.55, fam.dark); glow.addColorStop(1, '#120d08');
  ctx.fillStyle = glow; roundRect(ctx, ax, ay, aw, ah, 9); ctx.fill();
  ctx.save(); roundRect(ctx, ax, ay, aw, ah, 9); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 7;
  for (let i = -3; i < 6; i++) { ctx.beginPath(); ctx.moveTo(ax + i * 34, ay + ah); ctx.lineTo(ax + i * 34 + 52, ay); ctx.stroke(); }
  drawPart(ctx, card.art, w / 2, ay + ah / 2 + 2, Math.min(aw, ah) / 92);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,240,210,.5)'; ctx.lineWidth = 2; roundRect(ctx, ax, ay, aw, ah, 9); ctx.stroke();
  // family label
  ctx.fillStyle = fam.colour; ctx.font = `900 ${Math.max(11, h * 0.066)}px Georgia, serif`;
  ctx.fillText('◆ ' + fam.label + ' ◆', w / 2, ay + ah + h * 0.09);
  // rules text — wrapped narrow enough that the ATK/DEF badges (r=22 at the
  // bottom corners) never cover the first/last characters of a line
  ctx.fillStyle = '#f2e7d0'; ctx.font = `600 ${Math.max(11, h * 0.066)}px Georgia, serif`;
  wrapText(ctx, card.text, w / 2, ay + ah + h * 0.175, w - 96, h * 0.076, 3);
  // cost gem: bensin drop, top-left, overlapping the frame
  drawCostGem(ctx, 17, 17, card.cost);
  // attack / defence badges, huge
  if (card.atk) drawStatBadge(ctx, 24, h - 24, card.atk, '#e83a2e', 'ATK');
  if (card.def) drawStatBadge(ctx, w - 24, h - 24, card.def, '#2e7fc7', 'DEF');
  if (!card.atk && card.heal) drawStatBadge(ctx, 24, h - 24, card.heal, '#3f9e4d', 'HEAL');
  if (opts.dim) { ctx.fillStyle = 'rgba(8,6,4,.55)'; roundRect(ctx, 0, 0, w, h, 14); ctx.fill(); }
  if (opts.glow) {
    ctx.strokeStyle = opts.glow; ctx.lineWidth = 4;
    ctx.shadowColor = opts.glow; ctx.shadowBlur = 18;
    roundRect(ctx, 2, 2, w - 4, h - 4, 13); ctx.stroke();
    ctx.shadowBlur = 0;
  }
  for (const [bx, by] of [[13, h - 13], [w - 13, 13]]) bolt(ctx, bx, by, 5.5, '#aeb7c2');
  ctx.restore();
}

function drawCardBack(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#5e1f16'); g.addColorStop(0.5, '#8a2f1d'); g.addColorStop(1, '#471509');
  ctx.fillStyle = g; roundRect(ctx, 0, 0, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 3; roundRect(ctx, 8, 8, w - 16, h - 16, 10); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,179,75,.35)'; ctx.lineWidth = 1.6; roundRect(ctx, 14, 14, w - 28, h - 28, 8); ctx.stroke();
  drawWrenchShape(ctx, w / 2, h / 2 - 14, 0.6, Math.min(w, h) / 120, '#e8b34b');
  ctx.fillStyle = '#f4d98a'; ctx.textAlign = 'center';
  ctx.font = `900 ${Math.max(11, w * 0.105)}px Georgia, serif`;
  ctx.fillText('GARAGE', w / 2, h - 34);
  ctx.fillText('DUEL', w / 2, h - 16);
}

function drawCostGem(ctx, x, y, cost) {
  const g = ctx.createRadialGradient(x - 5, y - 6, 3, x, y, 21);
  g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.55, '#f5a623'); g.addColorStop(1, '#b96a00');
  ctx.fillStyle = g;
  ctx.beginPath(); // fuel drop
  ctx.moveTo(x, y - 21);
  ctx.bezierCurveTo(x + 15, y - 2, x + 16, y + 8, x + 10, y + 15);
  ctx.bezierCurveTo(x + 4, y + 21, x - 4, y + 21, x - 10, y + 15);
  ctx.bezierCurveTo(x - 16, y + 8, x - 15, y - 2, x, y - 21);
  ctx.fill();
  ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#fff8ea'; ctx.textAlign = 'center';
  ctx.font = '900 21px Georgia, serif';
  ctx.shadowColor = 'rgba(90,50,0,.8)'; ctx.shadowBlur = 2; ctx.shadowOffsetY = 1;
  ctx.fillText(String(cost), x, y + 12);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
}

function drawStatBadge(ctx, x, y, value, colour, label) {
  const g = ctx.createRadialGradient(x - 6, y - 8, 4, x, y, 24);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, colour); g.addColorStop(1, shade(colour));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.fill();
  ctx.strokeStyle = '#f4d98a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = '900 25px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 2;
  ctx.fillText(String(value), x, y + 6);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.font = '900 9.5px Georgia, serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x, y + 17);
}

function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.floor(v * 0.45));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export function fitText(ctx, text, maxWidth) {
  let size = parseFloat(ctx.font.match(/([\d.]+)px/)[1]);
  while (ctx.measureText(text).width > maxWidth && size > 7.5) {
    size -= 1;
    ctx.font = ctx.font.replace(/[\d.]+px/, size + 'px');
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if (ctx.measureText(line + ' ' + word).width > maxWidth && line) { lines.push(line); line = word; }
    else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
}

// ---- the parts themselves: bold silhouettes with rim light ----------------
export function drawPart(ctx, art, cx, cy, s) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const steel = '#c7ced6', darkSteel = '#6d7681', brass = '#e8b34b';
  const body = (colour) => { ctx.fillStyle = colour; };
  switch (art) {
    case 'spark': case 'spark2': {
      body('#f2f4f6'); roundRect(ctx, -11, -44, 22, 34, 6); ctx.fill();
      ctx.fillStyle = art === 'spark2' ? '#38c8e8' : '#e83a2e'; ctx.fillRect(-11, -34, 22, 9);
      body(darkSteel); ctx.fillRect(-8, -10, 16, 22);
      ctx.strokeStyle = '#39404a'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-8, -6 + i * 5); ctx.lineTo(8, -3 + i * 5); ctx.stroke(); }
      body(steel); ctx.fillRect(-3, 12, 6, 14);
      ctx.strokeStyle = '#ffe45e'; ctx.lineWidth = 4.5;
      ctx.shadowColor = '#ffb52e'; ctx.shadowBlur = 13;
      ctx.beginPath(); ctx.moveTo(2, 26); ctx.lineTo(-9, 38); ctx.lineTo(1, 38); ctx.lineTo(-6, 50); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, 20); ctx.lineTo(24, 32); ctx.lineTo(15, 33); ctx.stroke();
      break;
    }
    case 'battery': case 'batterydead': {
      body(art === 'battery' ? '#23262b' : '#3a332a'); roundRect(ctx, -42, -24, 84, 62, 7); ctx.fill();
      ctx.fillStyle = art === 'battery' ? '#e83a2e' : '#6d5a3a'; ctx.fillRect(-42, -24, 84, 17);
      body(steel); ctx.fillRect(-34, -36, 15, 13); ctx.fillRect(19, -36, 15, 13);
      ctx.fillStyle = '#fff'; ctx.font = '900 17px Georgia'; ctx.textAlign = 'center';
      ctx.fillText(art === 'battery' ? '70Ah' : 'SOAK', 0, 16);
      ctx.font = '900 15px Georgia'; ctx.fillStyle = '#ff6b5e'; ctx.fillText('+', -26, -40);
      ctx.fillStyle = '#9fd8ff'; ctx.fillText('−', 27, -40);
      if (art === 'batterydead') { ctx.strokeStyle = '#a8e356'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-30, 38); ctx.lineTo(-24, 50); ctx.moveTo(28, 38); ctx.lineTo(34, 50); ctx.stroke(); }
      break;
    }
    case 'coil': case 'cdi': {
      body('#23262b'); roundRect(ctx, -20, -42, 40, 78, 12); ctx.fill();
      ctx.fillStyle = '#e8a13a'; ctx.fillRect(-20, -12, 40, 13);
      body(brass); ctx.beginPath(); ctx.arc(0, -46, 8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffe45e'; ctx.lineWidth = 4; ctx.shadowColor = '#ffb52e'; ctx.shadowBlur = 11;
      ctx.beginPath(); ctx.moveTo(0, -54); ctx.lineTo(-12, -38); ctx.lineTo(-1, -38); ctx.lineTo(-9, -24); ctx.stroke();
      ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.font = '900 13px Georgia'; ctx.textAlign = 'center';
      ctx.fillText(art === 'cdi' ? 'CDI' : '30kV', 0, 24);
      break;
    }
    case 'points': case 'distributor': case 'starter': {
      body(darkSteel); ctx.beginPath(); ctx.arc(0, 4, 36, 0, 7); ctx.fill();
      body('#23262b'); ctx.beginPath(); ctx.arc(0, 4, 27, 0, 7); ctx.fill();
      ctx.strokeStyle = brass; ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6;
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(Math.cos(a) * 34, 4 + Math.sin(a) * 34); ctx.stroke();
        body('#e83a2e'); ctx.beginPath(); ctx.arc(Math.cos(a) * 36, 4 + Math.sin(a) * 36, 6, 0, 7); ctx.fill(); }
      body(steel); ctx.beginPath(); ctx.arc(0, 4, 9, 0, 7); ctx.fill();
      break;
    }
    case 'cable': case 'hose': {
      ctx.strokeStyle = art === 'cable' ? '#e83a2e' : '#2e7fc7'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(-44, 30); ctx.bezierCurveTo(-40, -38, 40, -38, 44, 26); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-44, 24); ctx.bezierCurveTo(-40, -42, 40, -42, 44, 20); ctx.stroke();
      body(steel); roundRect(ctx, -53, 26, 18, 20, 4); ctx.fill(); roundRect(ctx, 35, 22, 18, 20, 4); ctx.fill();
      break;
    }
    case 'radiator': case 'radiator2': {
      body(art === 'radiator' ? '#8a5a2b' : steel); roundRect(ctx, -46, -36, 92, 72, 6); ctx.fill();
      ctx.fillStyle = 'rgba(10,16,22,.85)';
      for (let i = 0; i < 7; i++) ctx.fillRect(-40 + i * 12, -29, 6, 58);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-42, -22 + i * 11); ctx.lineTo(42, -22 + i * 11); ctx.stroke(); }
      body('#23262b'); roundRect(ctx, -13, -48, 26, 13, 4); ctx.fill();
      ctx.fillStyle = '#38c8e8'; ctx.font = '900 15px Georgia'; ctx.textAlign = 'center'; ctx.fillText('❄', 0, 44);
      break;
    }
    case 'fan': case 'fan2': {
      ctx.strokeStyle = darkSteel; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.stroke();
      body('#38c8e8');
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26, -20, 38, -4); ctx.quadraticCurveTo(20, 8, 0, 6); ctx.fill(); ctx.restore(); }
      body(steel); ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
      break;
    }
    case 'coolant': case 'oil': case 'fuelcan': case 'paint': {
      const colour = { coolant: '#3fbf5a', oil: '#e8a13a', fuelcan: '#c73e2e', paint: '#ff4d6d' }[art];
      body(colour); roundRect(ctx, -26, -30, 52, 72, 9); ctx.fill();
      body('#23262b'); ctx.fillRect(8, -44, 16, 16);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; roundRect(ctx, -19, -8, 38, 34, 4); ctx.fill();
      ctx.fillStyle = '#222'; ctx.font = '900 13px Georgia'; ctx.textAlign = 'center';
      ctx.fillText({ coolant: 'COOL', oil: 'OLI', fuelcan: '98', paint: 'CAT' }[art], 0, 14);
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-20, -26, 8, 64);
      break;
    }
    case 'thermostat': case 'cap': case 'filter': {
      body(brass); ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill();
      body('#8a5a2b'); ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fill();
      ctx.strokeStyle = steel; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 15, 0.4, 5.4); ctx.stroke();
      body(steel); ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill();
      break;
    }
    case 'pump': case 'turbo': case 'blower': {
      body(steel); ctx.beginPath(); ctx.arc(-8, 2, 34, 0, 7); ctx.fill();
      body(darkSteel); ctx.beginPath(); ctx.arc(-8, 2, 24, 0, 7); ctx.fill();
      body('#39404a');
      for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate(-8, 2); ctx.rotate(i * Math.PI * 2 / 7);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(17, -11, 22, 2); ctx.quadraticCurveTo(11, 7, 0, 4); ctx.fill(); ctx.restore(); }
      body(brass); ctx.beginPath(); ctx.arc(-8, 2, 7, 0, 7); ctx.fill();
      body(steel); roundRect(ctx, 16, -34, 30, 24, 7); ctx.fill();
      if (art !== 'pump') { ctx.fillStyle = '#ff9d2e'; ctx.shadowColor = '#ff7a1a'; ctx.shadowBlur = 15;
        ctx.beginPath(); ctx.arc(31, -22, 8, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
      break;
    }
    case 'ice': {
      body('rgba(170,225,255,.92)');
      ctx.beginPath(); ctx.moveTo(-36, 26); ctx.lineTo(-24, -30); ctx.lineTo(6, -42); ctx.lineTo(36, -8); ctx.lineTo(28, 30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-24, -30); ctx.lineTo(2, 6); ctx.lineTo(36, -8); ctx.moveTo(2, 6); ctx.lineTo(6, -42); ctx.stroke();
      break;
    }
    case 'carb': {
      body('#b9c2cc'); roundRect(ctx, -38, -6, 76, 42, 8); ctx.fill();
      body('#8b95a1'); ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(-18, -38); ctx.lineTo(18, -38); ctx.lineTo(30, -6); ctx.closePath(); ctx.fill();
      body('#15181c'); ctx.beginPath(); ctx.ellipse(0, -38, 19, 7, 0, 0, 7); ctx.fill();
      body(brass); ctx.beginPath(); ctx.arc(-22, 14, 9, 0, 7); ctx.fill(); ctx.arc(22, 14, 9, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e83a2e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(38, 8); ctx.lineTo(50, -16); ctx.stroke();
      break;
    }
    case 'tyre': case 'wheel': case 'brake': {
      body('#15181c'); ctx.beginPath(); ctx.arc(0, 0, 43, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2c3138'; ctx.lineWidth = 6;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.lineTo(Math.cos(a + 0.3) * 43, Math.sin(a + 0.3) * 43); ctx.stroke(); }
      body(art === 'brake' ? '#9aa3ad' : brass); ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill();
      body('#23262b');
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - 1.57;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 14, Math.sin(a) * 14, 5.5, 0, 7); ctx.fill(); }
      if (art === 'brake') { body('#e83a2e'); roundRect(ctx, 12, -20, 17, 34, 6); ctx.fill(); }
      break;
    }
    case 'exhaust': {
      ctx.strokeStyle = steel; ctx.lineWidth = 13;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-42, -26 + i * 20);
        ctx.bezierCurveTo(-6, -30 + i * 20, 4, 18, 34, 22); ctx.stroke(); }
      body('#39404a'); roundRect(ctx, 26, 10, 26, 25, 6); ctx.fill();
      body('#0c0e11'); ctx.beginPath(); ctx.ellipse(50, 22, 5, 10, 0, 0, 7); ctx.fill();
      break;
    }
    case 'nitro': {
      body('#2e9fd8'); roundRect(ctx, -19, -34, 38, 76, 16); ctx.fill();
      body(steel); ctx.fillRect(-7, -48, 14, 15);
      ctx.fillStyle = '#fff'; ctx.font = '900 16px Georgia'; ctx.textAlign = 'center';
      ctx.save(); ctx.rotate(-Math.PI / 2); ctx.fillText('NITRO', 0, 6); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-13, -28, 7, 64);
      break;
    }
    case 'gear': {
      body(brass);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5;
        ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.lineTo(Math.cos(a + 0.31) * 34, Math.sin(a + 0.31) * 34); }
      ctx.closePath(); ctx.fill();
      body('#8a5a2b'); ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
      body('#15181c'); ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
      break;
    }
    case 'wrench': drawWrenchShape(ctx, 0, -6, 0.55, 1.25, steel); break;
    case 'bumper': case 'cage': {
      ctx.strokeStyle = steel; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(-48, 18); ctx.quadraticCurveTo(0, -34, 48, 18); ctx.stroke();
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-34, 34); ctx.quadraticCurveTo(0, -8, 34, 34); ctx.stroke();
      body('#e83a2e'); ctx.fillRect(-50, 8, 13, 17); ctx.fillRect(37, 8, 13, 17);
      break;
    }
    case 'jack': {
      body('#c73e2e');
      ctx.beginPath(); ctx.moveTo(-48, 34); ctx.lineTo(30, 34); ctx.lineTo(48, 12); ctx.lineTo(-16, 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = steel; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(20, 16); ctx.lineTo(46, -30); ctx.stroke();
      body('#15181c'); ctx.beginPath(); ctx.arc(-32, 40, 10, 0, 7); ctx.fill(); ctx.arc(26, 40, 10, 0, 7); ctx.fill();
      body(steel); ctx.fillRect(-24, 2, 30, 11);
      break;
    }
    case 'weld': {
      ctx.strokeStyle = '#39404a'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(-42, -36); ctx.lineTo(6, 8); ctx.stroke();
      body(brass); roundRect(ctx, -50, -48, 24, 15, 5); ctx.fill();
      ctx.strokeStyle = '#ffe45e'; ctx.lineWidth = 4; ctx.shadowColor = '#ffb52e'; ctx.shadowBlur = 14;
      for (let i = 0; i < 7; i++) { const a = -0.4 + i * 0.42;
        ctx.beginPath(); ctx.moveTo(10, 12); ctx.lineTo(10 + Math.cos(a) * 34, 12 + Math.sin(a) * 34); ctx.stroke(); }
      ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(10, 12, 8, 0, 7); ctx.fill();
      break;
    }
    case 'spring': {
      ctx.strokeStyle = '#e83a2e'; ctx.lineWidth = 10;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const y = -42 + i * 2.1;
        const x = Math.sin(i * 0.85) * 26;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      body(darkSteel); ctx.fillRect(-32, -50, 64, 9); ctx.fillRect(-32, 42, 64, 9);
      break;
    }
    case 'engine': {
      body('#39404a'); roundRect(ctx, -40, -14, 80, 52, 7); ctx.fill();
      body('#e83a2e'); roundRect(ctx, -34, -38, 68, 26, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 17px Georgia'; ctx.textAlign = 'center'; ctx.fillText('V8', 0, -19);
      ctx.strokeStyle = steel; ctx.lineWidth = 7;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-38, 2 + i * 13); ctx.lineTo(-52, 8 + i * 13); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(38, 2 + i * 13); ctx.lineTo(52, 8 + i * 13); ctx.stroke(); }
      body(brass); ctx.beginPath(); ctx.arc(0, 14, 10, 0, 7); ctx.fill();
      break;
    }
    default: drawWrenchShape(ctx, 0, -6, 0.4, 1.2, steel);
  }
  ctx.restore();
}
