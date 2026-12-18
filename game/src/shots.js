// Deterministic screenshot staging behind ?shot=1..4&seed=N. Each scene builds
// a real duel through the real rules, then freezes the most readable moment:
// 1 = clean cover duel mid-combo: clear GARAGE DUEL title, four big played
// cards, slim side plates, one combo ribbon (see drawCoverDuel in render.js),
// 2 = title screen with fanned hero cards, 3 = tournament map + collection,
// 4 = victory screen with stats (and the loss screen shown beside it).
import { cardById } from './cards.js';
import { endTurn, newDuel, playCard } from './state.js';

function forceHand(duelist, ids) {
  duelist.hand = [...ids];
}

function sparkBurst(app, x, y, colour, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    app.fx.push({
      type: 'spark', x, y, colour,
      vx: Math.cos(a) * (120 + (i % 5) * 55),
      vy: Math.sin(a) * (120 + (i % 4) * 45) - 60,
      age: 0.16 + (i % 4) * 0.05, life: 0.85,
    });
  }
}

export function stageShot(app, shot, seed) {
  app.progress = { unlocked: 3, wins: 7, losses: 2, bestScore: 1840, champion: false };
  if (shot === '2') { app.screen = 'title'; return; }
  if (shot === '3') { app.screen = 'map'; return; }
  if (shot === '4') {
    const duel = newDuel(seed, 2);
    duel.turn = 7; duel.score = 1735; duel.combos = 3;
    duel.player.hp = 19; duel.rival.hp = 0; duel.winner = 'player'; duel.phase = 'over';
    app.duel = duel;
    app.screen = 'end';
    sparkBurst(app, 640, 150, '#ffd34b', 34);
    app.fx.push({ type: 'float', text: '+500 SKOR MENANG', x: 640, y: 392, colour: '#ffd34b', size: 30, age: 0.1, life: 2.4 });
    return;
  }
  // Shot 1, the cover: turn 4 against Ci Meimei, Pengapian combo just fired.
  const duel = newDuel(seed, 2);
  duel.turn = 4;
  duel.score = 920;
  duel.combos = 2;
  duel.player.hp = 27; duel.player.armour = 6; duel.player.bensin = 2;
  duel.rival.hp = 33; duel.rival.armour = 0; duel.rival.bensin = 3;
  // Rival already played two cards this round; yours answer with the combo.
  forceHand(duel.rival, ['turbo', 'karbu', 'banslick', 'header']);
  duel.rival.playedThisTurn = [cardById('turbo'), cardById('banslick')];
  forceHand(duel.player, ['busi', 'busiirid', 'radiator', 'turbo', 'kunci', 'oli', 'karbu']);
  duel.player.bensin = 6;
  playCard(duel, 'player', 0); // Busi Racing, 5 damage
  playCard(duel, 'player', 0); // Busi Iridium, 8 + combo 7 (short card text, reads clean)
  duel.player.bensin = 2;
  duel.rival.hp = 13;
  duel.log = [
    'KOMBO Ledakan Pengapian! +7',
    'Kamu main Busi Iridium',
    'Kamu main Busi Racing',
    'Ci Meimei main Ban Slick',
    'Ci Meimei main Turbo Jadul',
    'Ci Meimei: "Turbo jadul, nyali baru. Gas!"',
  ];
  app.duel = duel;
  app.screen = 'duel';
  // Clean cover staging: render.js drawCoverDuel stages this state with a
  // clear title, four big played cards and slim plates. FX stay minimal —
  // one damage number in open space, sparks only around the combo card,
  // nothing over HP bars, card names or the title.
  app.coverBanner = true;
  app.comboGlow = true;
  app.hoverCard = -1;
  // No floating FX on the cover: the -20 hit-marker and combo ribbon are
  // drawn by drawCoverDuel in fixed open space, so nothing covers text.
}

export { endTurn };
