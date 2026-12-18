// Screens and HUD for Garage Duel: title with fanned hero cards, the duel
// table (rival hand on top, played cards centre, your big hand below, slim
// side plates), tournament map + collection, and win/loss reward screens.
// Layout rects are exported so main.js clicks exactly what is drawn.
import { BENGKEL, CARDS, FAMILIES, cardById } from './cards.js';
import { H, W, drawCard, drawPart, drawWorkshop, fitText, roundRect } from './paint.js';
import { isMuted } from './audio.js';

export const CARD_W = 140;
export const CARD_H = 196;

export function handRects(duel, hover = -1) {
  const n = duel.player.hand.length;
  const gap = Math.min(148, 760 / Math.max(1, n));
  const startX = 640 - (gap * (n - 1) + CARD_W) / 2;
  return duel.player.hand.map((id, i) => ({
    id, index: i,
    x: startX + i * gap,
    y: 480 - CARD_H + 3 - (i === hover ? 34 : Math.abs(i - (n - 1) / 2) * 5),
    w: CARD_W, h: CARD_H,
    angle: (i - (n - 1) / 2) * 0.035,
  }));
}

export function buttonsFor(app) {
  const b = [];
  const add = (id, label, x, y, w, h, primary = false) => b.push({ id, label, x, y, w, h, primary });
  if (app.screen === 'title') {
    add('quick', 'DUEL CEPAT', 452, 356, 182, 44);
    add('collection', 'KOLEKSI 40 KARTU', 646, 356, 182, 44);
    add('tournament', '▶  TURNAMEN 5 BENGKEL', 452, 408, 376, 48, true);
  } else if (app.screen === 'duel') {
    add('endturn', app.duel.phase === 'player' ? 'AKHIRI GILIRAN ⏭' : 'RIVAL BERPIKIR…', 1046, 372, 218, 56, true);
    add('quit', 'MENU', 1046, 436, 104, 34);
    add('mute', isMuted() ? 'SUARA: MATI' : 'SUARA: NYALA', 1160, 436, 104, 34);
  } else if (app.screen === 'map') {
    BENGKEL.forEach((_, i) => add('bengkel' + i, '', 36 + i * 248, 96, 228, 156));
    add('back', '◀ MENU', 36, 428, 96, 40);
  } else if (app.screen === 'collection') {
    add('back', '◀ MENU', 36, 428, 130, 40);
  } else if (app.screen === 'end') {
    add('again', 'DUEL LAGI', 452, 404, 182, 50, true);
    add('map', 'PETA BENGKEL', 646, 404, 182, 50);
  }
  return b;
}

function plate(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(16,11,6,.82)';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,.55)'; ctx.lineWidth = 2; ctx.stroke();
  if (title) {
    ctx.fillStyle = '#e8b34b'; ctx.font = '900 13px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(title, x + 14, y + 22);
  }
}

function hpBar(ctx, x, y, w, hp, maxHp, colour) {
  ctx.fillStyle = 'rgba(0,0,0,.65)'; roundRect(ctx, x, y, w, 20, 9); ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, colour); g.addColorStop(1, frac < 0.3 ? '#e83a2e' : '#ffd34b');
  ctx.fillStyle = g;
  if (frac > 0) { roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 16, 7); ctx.fill(); }
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 3;
  ctx.fillText(`MESIN ${hp} / ${maxHp}`, x + w / 2, y + 16);
  ctx.shadowBlur = 0;
}

function bensinPips(ctx, x, y, bensin, label) {
  ctx.fillStyle = '#ffd34b'; ctx.font = '900 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 5);
  const slots = Math.max(bensin, 6);
  for (let i = 0; i < slots; i++) {
    const px = x + 74 + i * 21;
    ctx.fillStyle = i < bensin ? '#f5a623' : 'rgba(255,255,255,.14)';
    ctx.beginPath();
    ctx.moveTo(px, y - 11);
    ctx.bezierCurveTo(px + 8, y - 1, px + 8, y + 5, px + 4, y + 9);
    ctx.bezierCurveTo(px + 1, y + 12, px - 1, y + 12, px - 4, y + 9);
    ctx.bezierCurveTo(px - 8, y + 5, px - 8, y - 1, px, y - 11);
    ctx.fill();
  }
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 16px Georgia, serif';
  ctx.fillText(String(bensin), x + 74 + slots * 21 + 4, y + 6);
}

function drawButtons(ctx, app) {
  for (const btn of buttonsFor(app)) {
    if (!btn.label) continue;
    // Clean cover staging: only the primary duel button, no menu/mute clutter.
    if (app.coverBanner && btn.id !== 'endturn') continue;
    const hover = app.hoverButton === btn.id;
    const g = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
    if (btn.primary) { g.addColorStop(0, hover ? '#ffb52e' : '#f58a1a'); g.addColorStop(1, '#b95400'); }
    else { g.addColorStop(0, hover ? '#5a4630' : '#3d2c1c'); g.addColorStop(1, '#241708'); }
    ctx.fillStyle = 'rgba(0,0,0,.5)'; roundRect(ctx, btn.x + 3, btn.y + 5, btn.w, btn.h, 12); ctx.fill();
    ctx.fillStyle = g; roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.fill();
    ctx.strokeStyle = btn.primary ? '#ffe9a8' : 'rgba(232,179,75,.6)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = btn.primary ? '#2c1500' : '#f2e7d0';
    ctx.font = `900 ${btn.h > 48 ? 20 : 16}px Georgia, serif`; ctx.textAlign = 'center';
    fitText(ctx, btn.label, btn.w - 18);
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 7);
  }
}

export function drawTitleBanner(ctx, cx, y, scale = 1) {
  ctx.save(); ctx.translate(cx, y); ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.font = '900 74px Georgia, serif';
  ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillText('GARAGE DUEL', 4, 62);
  const g = ctx.createLinearGradient(0, 0, 0, 66);
  g.addColorStop(0, '#fff3c4'); g.addColorStop(0.45, '#f5a623'); g.addColorStop(0.75, '#e83a2e'); g.addColorStop(1, '#8a1d10');
  ctx.fillStyle = g; ctx.fillText('GARAGE DUEL', 0, 58);
  ctx.strokeStyle = '#2c1500'; ctx.lineWidth = 2; ctx.strokeText('GARAGE DUEL', 0, 58);
  ctx.fillStyle = '#f2e7d0'; ctx.font = 'italic 700 19px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 4;
  ctx.fillText('— Vintage Engine Cards · duel kartu suku cadang mobil tua —', 0, 88);
  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawTitle(ctx, app, t) {
  drawWorkshop(ctx, t);
  const hero = ['turbo', 'busi', 'radiator', 'karbu', 'mesinswap'];
  hero.forEach((id, i) => {
    const bob = Math.sin(t * 1.6 + i * 1.3) * 5;
    drawCard(ctx, 640 - 356 + i * 146, 128 + Math.abs(i - 2) * 16 + bob, 150, 210, cardById(id),
      { angle: (i - 2) * 0.09, glow: i === 2 ? '#f5a623' : null });
  });
  drawTitleBanner(ctx, 640, 6, 0.92);
  plate(ctx, 30, 120, 252, 210, 'PROGRES KAMU');
  const p = app.progress;
  ctx.fillStyle = '#f2e7d0'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'left';
  [
    `Bengkel terbuka: ${p.unlocked} / 5`,
    `Menang: ${p.wins}   Kalah: ${p.losses}`,
    `Skor terbaik: ${p.bestScore}`,
    p.champion ? '★ JUARA ISTANA MOTUBA ★' : 'Kalahkan 5 montir rival!',
    '',
    '40 kartu · 4 keluarga · 4 kombo',
    'Energi bensin, HP = mesin.',
  ].forEach((line, i) => ctx.fillText(line, 46, 162 + i * 26));
  plate(ctx, 998, 120, 252, 210, 'KOMBO KELUARGA');
  Object.values(FAMILIES).forEach((fam, i) => {
    ctx.fillStyle = fam.colour; ctx.font = '900 15px Georgia, serif';
    ctx.fillText('◆ ' + fam.label, 1014, 160 + i * 44);
    ctx.fillStyle = '#f2e7d0'; ctx.font = '600 14px Georgia, serif';
    ctx.fillText(fam.combo + ': ' + fam.comboText, 1014, 180 + i * 44);
  });
  ctx.fillStyle = 'rgba(242,231,208,.85)'; ctx.font = '600 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Klik kartu / tombol 1–8 untuk main · Enter = akhiri giliran · M = suara · 2 kartu sekeluarga = KOMBO', 640, 472);
  drawButtons(ctx, app);
}

function duelistPlate(ctx, x, y, name, sub, who, colour) {
  plate(ctx, x, y, 236, 104);
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 19px Georgia, serif'; ctx.textAlign = 'left';
  fitText(ctx, name.toUpperCase(), 208);
  ctx.fillText(name.toUpperCase(), x + 14, y + 26);
  ctx.fillStyle = 'rgba(242,231,208,.75)'; ctx.font = 'italic 600 13px Georgia, serif';
  fitText(ctx, sub, 208);
  ctx.fillText(sub, x + 14, y + 45);
  hpBar(ctx, x + 14, y + 52, 208, who.hp, who.maxHp, colour);
  if (who.armour > 0) {
    ctx.fillStyle = '#2e7fc7'; ctx.beginPath(); ctx.arc(x + 206, y + 24, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f4d98a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(who.armour), x + 206, y + 30);
  }
}

// Clean cover layout (shot=1 staging only, app.coverBanner): the normal duel
// table is too dense for a 1280x480 thumbnail — log plate, face-down rival
// hand, deck piles and the title all collided. This variant keeps the same
// duel state but stages it like the title screen: clear title on top, four
// hero played cards in the middle, one combo ribbon, a mini hand strip and
// slim side plates. No log, no face-down clutter, nothing clipped.
function coverPlate(ctx, x, y, name, sub, who, colour) {
  plate(ctx, x, y, 224, 122);
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 19px Georgia, serif'; ctx.textAlign = 'left';
  fitText(ctx, name.toUpperCase(), 196);
  ctx.fillText(name.toUpperCase(), x + 14, y + 26);
  ctx.fillStyle = 'rgba(242,231,208,.75)'; ctx.font = 'italic 600 13px Georgia, serif';
  fitText(ctx, sub, 196);
  ctx.fillText(sub, x + 14, y + 45);
  hpBar(ctx, x + 14, y + 52, 196, who.hp, who.maxHp, colour);
  bensinPips(ctx, x + 4, y + 102, who.bensin, 'BENSIN');
  if (who.armour > 0) {
    ctx.fillStyle = '#2e7fc7'; ctx.beginPath(); ctx.arc(x + 198, y + 24, 16, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f4d98a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(who.armour), x + 198, y + 30);
  }
}

function drawCoverDuel(ctx, app) {
  const duel = app.duel;
  drawTitleBanner(ctx, 640, 0, 0.72);
  // Slim side plates: rival top-left, you bottom-left, score/combos right.
  coverPlate(ctx, 16, 78, duel.bengkel.rival, duel.bengkel.name + ' · ' + duel.bengkel.town, duel.rival, '#e83a2e');
  plate(ctx, 16, 210, 224, 62, 'TURNAMEN 5 BENGKEL');
  ctx.fillStyle = '#f2e7d0'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('40 kartu · 4 keluarga · 4 kombo', 30, 256);
  coverPlate(ctx, 16, 282, 'KAMU', 'Montir penantang', duel.player, '#3fbf5a');
  plate(ctx, 1040, 78, 224, 104, 'SKOR & GILIRAN');
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 36px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(String(duel.score), 1056, 132);
  ctx.font = '700 16px Georgia, serif'; ctx.fillStyle = '#ffd34b';
  ctx.fillText(`Giliran ${duel.turn} · Kombo ${duel.combos} · +150`, 1056, 160);
  plate(ctx, 1040, 192, 224, 144, 'KOMBO KELUARGA');
  const shortCombo = ['+7 damage', 'def + heal', 'draw + bensin', '+12 armour'];
  Object.values(FAMILIES).forEach((fam, i) => {
    const armed = duel.player.playedThisTurn.some((c) => FAMILIES[c.family] === fam);
    ctx.fillStyle = armed ? '#ffe45e' : fam.colour;
    ctx.font = '900 15px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText((armed ? '★ ' : '◆ ') + fam.label, 1056, 228 + i * 27);
    ctx.fillStyle = '#f2e7d0'; ctx.font = '600 13px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(shortCombo[i], 1250, 228 + i * 27);
  });
  ctx.textAlign = 'left';
  // Four hero played cards: rival pair left, your combo pair right, VS badge.
  const rivalPlayed = duel.rival.playedThisTurn.slice(-2);
  const playerPlayed = duel.player.playedThisTurn.slice(-2);
  rivalPlayed.forEach((card, i) =>
    drawCard(ctx, 262 + i * 184, 78, 176, 246, card, { angle: -0.02 + i * 0.02 }));
  playerPlayed.forEach((card, i) =>
    drawCard(ctx, 658 + i * 184, 78, 176, 246, card,
      { angle: 0.02 - i * 0.02, glow: i === playerPlayed.length - 1 ? '#ffe45e' : null }));
  ctx.fillStyle = '#b95400'; ctx.beginPath(); ctx.arc(640, 196, 28, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 22px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('VS', 640, 204);
  // Damage hit-marker on the rival card corner, clear of names and HP bars.
  ctx.fillStyle = '#e83a2e'; ctx.beginPath(); ctx.arc(266, 82, 27, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff8ea'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 21px Georgia, serif';
  ctx.fillText('-20', 266, 90);
  // Combo ribbon under the hero cards — text on its own dark plate.
  ctx.fillStyle = 'rgba(20,10,2,.9)'; roundRect(ctx, 400, 334, 480, 42, 14); ctx.fill();
  ctx.strokeStyle = '#ff9d2e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ff9d2e'; ctx.font = '900 27px Georgia, serif';
  ctx.fillText('★ KOMBO PENGAPIAN! +7 ★', 640, 364);
  // Hand strip as one readable pill (mini cards would be unreadable clutter):
  // your five remaining cards by name, fully inside the frame.
  ctx.fillStyle = 'rgba(16,11,6,.85)'; roundRect(ctx, 320, 392, 640, 40, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f2e7d0'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
  const handNames = duel.player.hand.slice(0, 5).map((id) => cardById(id).name).join(' · ');
  fitText(ctx, 'TANGAN KAMU: ' + handNames, 616);
  ctx.fillText('TANGAN KAMU: ' + handNames, 640, 418);
}

function drawDuel(ctx, app, t) {
  drawWorkshop(ctx, t);
  const duel = app.duel;
  if (app.coverBanner) { drawCoverDuel(ctx, app); drawButtons(ctx, app); return; }
  ctx.save();
  if (app.shake > 0) ctx.translate((Math.random() - 0.5) * app.shake, (Math.random() - 0.5) * app.shake);
  const rn = duel.rival.hand.length;
  duel.rival.hand.forEach((_, i) => {
    drawCard(ctx, 640 - (rn * 62) / 2 + i * 62, -34 + Math.abs(i - (rn - 1) / 2) * 7, 92, 128, null,
      { faceDown: true, angle: (i - (rn - 1) / 2) * 0.07 });
  });
  const rivalPlayed = duel.rival.playedThisTurn.length ? duel.rival.playedThisTurn : app.lastRivalPlayed;
  const playerPlayed = duel.player.playedThisTurn.length ? duel.player.playedThisTurn : app.lastPlayerPlayed;
  rivalPlayed.slice(-2).forEach((card, i) =>
    drawCard(ctx, 408 + i * 66, 108 + i * 14, 128, 179, card, { angle: -0.06 + i * 0.1 }));
  playerPlayed.slice(-2).forEach((card, i) =>
    drawCard(ctx, 700 + i * 66, 108 + i * 14, 128, 179, card,
      { angle: 0.06 - i * 0.1, glow: app.comboGlow && i === playerPlayed.slice(-2).length - 1 ? '#ffe45e' : null }));
  ctx.fillStyle = 'rgba(255,248,234,.9)'; ctx.font = '900 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 4;
  if (rivalPlayed.length) ctx.fillText('KARTU RIVAL', 472, 100);
  if (playerPlayed.length) ctx.fillText('KARTU KAMU', 764, 100);
  ctx.shadowBlur = 0;
  drawCard(ctx, 292, 150, 74, 104, null, { faceDown: true, angle: -0.12 });
  ctx.fillStyle = '#f2e7d0'; ctx.font = '900 14px Georgia, serif';
  ctx.fillText('DEK ' + duel.rival.deck.length, 329, 276);
  drawCard(ctx, 914, 150, 74, 104, null, { faceDown: true, angle: 0.12 });
  ctx.fillText('DEK ' + duel.player.deck.length, 951, 276);
  duelistPlate(ctx, 16, 14, duel.bengkel.rival, duel.bengkel.name + ' · ' + duel.bengkel.town, duel.rival, '#e83a2e');
  bensinPips(ctx, 30, 140, duel.rival.bensin, 'BENSIN');
  plate(ctx, 16, 160, 236, 150, 'CATATAN BENGKEL');
  ctx.fillStyle = '#f2e7d0'; ctx.textAlign = 'left';
  duel.log.slice(0, 6).forEach((line, i) => {
    ctx.globalAlpha = 1 - i * 0.13;
    ctx.font = '600 13.5px Georgia, serif';
    fitText(ctx, line, 208);
    ctx.fillText(line, 30, 192 + i * 20);
  });
  ctx.globalAlpha = 1;
  duelistPlate(ctx, 16, 344, 'KAMU', 'Montir penantang', duel.player, '#3fbf5a');
  bensinPips(ctx, 30, 464, duel.player.bensin, 'BENSIN');
  plate(ctx, 1028, 14, 236, 150, 'SKOR & GILIRAN');
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 34px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(String(duel.score), 1046, 78);
  ctx.font = '700 16px Georgia, serif'; ctx.fillStyle = '#f2e7d0';
  ctx.fillText(`Giliran ${duel.turn} · Kombo ${duel.combos}`, 1046, 106);
  ctx.fillText(duel.phase === 'player' ? '▶ Giliran kamu!' : duel.phase === 'rival' ? 'Rival main…' : 'Duel selesai', 1046, 132);
  plate(ctx, 1028, 176, 236, 182, 'KOMBO KELUARGA');
  Object.values(FAMILIES).forEach((fam, i) => {
    const armed = duel.player.playedThisTurn.some((c) => FAMILIES[c.family] === fam);
    ctx.fillStyle = armed ? '#ffe45e' : fam.colour;
    ctx.font = '900 14.5px Georgia, serif';
    ctx.fillText((armed ? '★ ' : '◆ ') + fam.label, 1046, 210 + i * 40);
    ctx.fillStyle = '#f2e7d0'; ctx.font = '600 13px Georgia, serif';
    ctx.fillText(fam.comboText, 1046, 228 + i * 40);
  });
  for (const rect of handRects(duel, app.hoverCard)) {
    const card = cardById(rect.id);
    const affordable = card.cost <= duel.player.bensin && duel.phase === 'player';
    drawCard(ctx, rect.x, rect.y, rect.w, rect.h, card,
      { angle: rect.angle, dim: !affordable, glow: rect.index === app.hoverCard && affordable ? '#ffe45e' : null });
    ctx.fillStyle = 'rgba(12,8,4,.85)';
    ctx.beginPath(); ctx.arc(rect.x + rect.w - 14, rect.y + rect.h - 42, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = '900 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(rect.index + 1), rect.x + rect.w - 14, rect.y + rect.h - 37);
  }
  if (app.coverBanner) drawTitleBanner(ctx, 640, -8, 0.76);
  drawFx(ctx, app);
  ctx.restore();
  drawButtons(ctx, app);
}

function drawFx(ctx, app) {
  for (const fx of app.fx) {
    if (fx.type === 'float') {
      ctx.globalAlpha = Math.max(0, 1 - fx.age / fx.life);
      ctx.fillStyle = fx.colour; ctx.font = `900 ${fx.size}px Georgia, serif`; ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3;
      ctx.fillText(fx.text, fx.x, fx.y - fx.age * 46);
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    } else if (fx.type === 'spark') {
      ctx.globalAlpha = Math.max(0, 1 - fx.age / fx.life);
      ctx.strokeStyle = fx.colour; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(fx.x + fx.vx * fx.age, fx.y + fx.vy * fx.age + 130 * fx.age * fx.age);
      ctx.stroke();
    } else if (fx.type === 'banner') {
      const scale = Math.min(1, fx.age * 5);
      ctx.globalAlpha = Math.max(0, Math.min(1, (fx.life - fx.age) * 2));
      ctx.save(); ctx.translate(640, 238); ctx.scale(scale, scale); ctx.rotate(-0.03);
      ctx.fillStyle = 'rgba(20,10,2,.8)'; roundRect(ctx, -285, -38, 570, 76, 16); ctx.fill();
      ctx.strokeStyle = fx.colour; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = fx.colour; ctx.font = '900 40px Georgia, serif'; ctx.textAlign = 'center';
      fitText(ctx, fx.text, 540);
      ctx.fillText(fx.text, 0, 4);
      ctx.fillStyle = '#f2e7d0'; ctx.font = '700 18px Georgia, serif';
      ctx.fillText(fx.sub || '', 0, 30);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

function drawMap(ctx, app, t) {
  drawWorkshop(ctx, t);
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 40px Georgia, serif'; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 5;
  ctx.fillText('PETA TURNAMEN — 5 BENGKEL', 640, 58);
  ctx.shadowBlur = 0;
  ctx.font = 'italic 700 17px Georgia, serif'; ctx.fillStyle = '#f2e7d0';
  ctx.fillText('Kalahkan montir rival di tiap bengkel untuk membuka bengkel berikutnya. Klik bengkel untuk duel!', 640, 84);
  BENGKEL.forEach((bengkel, i) => {
    const x = 36 + i * 248;
    const unlocked = i < app.progress.unlocked;
    const hover = app.hoverButton === 'bengkel' + i && unlocked;
    plate(ctx, x, 96, 228, 156);
    if (hover) { ctx.strokeStyle = '#ffe45e'; ctx.lineWidth = 4; roundRect(ctx, x, 96, 228, 156, 12); ctx.stroke(); }
    ctx.fillStyle = FAMILIES[bengkel.fav].colour;
    ctx.beginPath(); ctx.arc(x + 114, 132, 27, 0, 7); ctx.fill();
    drawPart(ctx, ['wrench', 'spark', 'turbo', 'radiator', 'engine'][i], x + 114, 132, 0.56);
    ctx.fillStyle = '#fff8ea'; ctx.font = '900 18px Georgia, serif'; ctx.textAlign = 'center';
    fitText(ctx, bengkel.name.toUpperCase(), 212);
    ctx.fillText(bengkel.name.toUpperCase(), x + 114, 182);
    ctx.font = '700 15px Georgia, serif'; ctx.fillStyle = '#f2e7d0';
    ctx.fillText(`${bengkel.rival} · ${bengkel.town}`, x + 114, 203);
    ctx.fillText(`Mesin ${bengkel.hp} HP · ${FAMILIES[bengkel.fav].label}`, x + 114, 224);
    ctx.font = '900 16px Georgia, serif';
    ctx.fillStyle = unlocked ? '#3fbf5a' : '#8b95a1';
    ctx.fillText(unlocked ? '▶ DUEL SEKARANG' : 'TERKUNCI', x + 114, 245);
    if (i < 4) {
      ctx.strokeStyle = 'rgba(255,211,75,.8)'; ctx.lineWidth = 4; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.moveTo(x + 228, 185); ctx.lineTo(x + 248, 185); ctx.stroke(); ctx.setLineDash([]);
    }
  });
  plate(ctx, 36, 262, 1208, 206, 'KOLEKSI KARTU — 40 SUKU CADANG · 4 KELUARGA');
  CARDS.forEach((card, i) => {
    const x = 148 + (i % 20) * 54;
    const y = 292 + Math.floor(i / 20) * 88;
    const fam = FAMILIES[card.family];
    ctx.fillStyle = '#1c1710'; roundRect(ctx, x, y, 52, 84, 7); ctx.fill();
    ctx.strokeStyle = fam.colour; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = fam.colour; ctx.fillRect(x + 3, y + 3, 46, 13);
    drawPart(ctx, card.art, x + 26, y + 42, 0.42);
    ctx.fillStyle = '#f5a623'; ctx.beginPath(); ctx.arc(x + 11, y + 11, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#2c1500'; ctx.font = '900 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(card.cost), x + 11, y + 15);
    ctx.fillStyle = '#ff6b5e'; ctx.font = '900 16px Georgia, serif'; ctx.textAlign = 'left';
    if (card.atk) ctx.fillText(String(card.atk), x + 5, y + 78);
    ctx.fillStyle = '#6db9f2'; ctx.textAlign = 'right';
    if (card.def) ctx.fillText(String(card.def), x + 47, y + 78);
  });
  drawButtons(ctx, app);
}

function drawCollection(ctx, app, t) {
  drawWorkshop(ctx, t);
  ctx.fillStyle = '#fff8ea'; ctx.font = '900 36px Georgia, serif'; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 5;
  ctx.fillText('KOLEKSI — 40 KARTU SUKU CADANG', 640, 50);
  ctx.shadowBlur = 0;
  CARDS.forEach((card, i) => {
    const x = 196 + (i % 10) * 90;
    const y = 66 + Math.floor(i / 10) * 88;
    const fam = FAMILIES[card.family];
    ctx.fillStyle = '#1c1710'; roundRect(ctx, x, y, 82, 82, 8); ctx.fill();
    ctx.strokeStyle = fam.colour; ctx.lineWidth = 3; ctx.stroke();
    drawPart(ctx, card.art, x + 41, y + 34, 0.55);
    ctx.fillStyle = '#f5a623'; ctx.beginPath(); ctx.arc(x + 13, y + 13, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#2c1500'; ctx.font = '900 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(card.cost), x + 13, y + 18);
    ctx.fillStyle = '#f2e7d0'; ctx.font = '700 10.5px Georgia, serif';
    fitText(ctx, card.name, 78);
    ctx.fillText(card.name, x + 41, y + 74);
  });
  drawButtons(ctx, app);
}

function drawEnd(ctx, app, t) {
  drawWorkshop(ctx, t);
  const duel = app.duel;
  const won = duel.winner === 'player';
  const hero = won ? ['turbo', 'busi', 'mesinswap'] : ['akisoak', 'radiator', 'kunci'];
  hero.forEach((id, i) =>
    drawCard(ctx, 640 - 228 + i * 156, 150 + Math.abs(i - 1) * 12, 140, 196, cardById(id),
      { angle: (i - 1) * 0.08, glow: won ? '#ffd34b' : null, dim: !won }));
  ctx.textAlign = 'center';
  ctx.font = '900 76px Georgia, serif';
  ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillText(won ? 'MENANG!' : 'MESIN JEBOL!', 644, 92);
  const g = ctx.createLinearGradient(0, 20, 0, 96);
  if (won) { g.addColorStop(0, '#fff3c4'); g.addColorStop(0.55, '#f5a623'); g.addColorStop(1, '#b95400'); }
  else { g.addColorStop(0, '#ffb3a8'); g.addColorStop(0.55, '#e83a2e'); g.addColorStop(1, '#701228'); }
  ctx.fillStyle = g; ctx.fillText(won ? 'MENANG!' : 'MESIN JEBOL!', 640, 88);
  ctx.fillStyle = '#f2e7d0'; ctx.font = 'italic 700 19px Georgia, serif';
  ctx.fillText(won
    ? `${duel.bengkel.rival} menyerah. ${duel.bengkel.name} takluk!`
    : `${duel.bengkel.rival} menang. Mesinmu berasap di ${duel.bengkel.name}.`, 640, 122);
  plate(ctx, 30, 120, 252, 250, 'HASIL DUEL');
  ctx.fillStyle = '#f2e7d0'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'left';
  [
    `Skor akhir: ${duel.score}`,
    `Giliran: ${duel.turn}`,
    `Kombo keluarga: ${duel.combos}`,
    `Mesin tersisa: ${duel.player.hp} HP`,
    `Menang total: ${app.progress.wins}`,
    `Skor terbaik: ${app.progress.bestScore}`,
    won && duel.bengkelIndex < 4 ? 'Bengkel baru terbuka!' : won ? '★ KAMU JUARA MOTUBA ★' : 'Coba lagi, montir!',
  ].forEach((line, i) => ctx.fillText(line, 46, 162 + i * 30));
  plate(ctx, 998, 120, 252, 300, won ? 'LAYAR KALAH' : 'LAYAR MENANG');
  ctx.textAlign = 'center';
  ctx.font = '900 34px Georgia, serif';
  ctx.fillStyle = won ? '#e83a2e' : '#f5a623';
  ctx.fillText(won ? 'MESIN' : 'MENANG!', 1124, 188);
  ctx.fillText(won ? 'JEBOL!' : '★ ★ ★', 1124, 226);
  drawCard(ctx, 1072, 240, 104, 146, cardById(won ? 'akisoak' : 'turbo'), { dim: won });
  drawFx(ctx, app);
  drawButtons(ctx, app);
}

export function drawScreen(ctx, app, t) {
  ctx.clearRect(0, 0, W, H);
  if (app.screen === 'title') drawTitle(ctx, app, t);
  else if (app.screen === 'duel') drawDuel(ctx, app, t);
  else if (app.screen === 'map') drawMap(ctx, app, t);
  else if (app.screen === 'collection') drawCollection(ctx, app, t);
  else if (app.screen === 'end') drawEnd(ctx, app, t);
}
