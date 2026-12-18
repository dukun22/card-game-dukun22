// Duel state and rules for Garage Duel: bensin energy, engine-condition HP,
// armour that soaks damage, family combos when two same-family cards land in
// one turn, tournament progress persisted in localStorage.
import { BENGKEL, buildDeck, cardById } from './cards.js';

export const PLAYER_HP = 44;
export const HAND_SIZE = 5;
export const COMBO_SCORE = 150;
export const WIN_SCORE = 500;

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shuffle = (rng, arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

function duelist(rng, fav, hp, fuelPerTurn) {
  return {
    hp, maxHp: hp, armour: 0, bensin: fuelPerTurn, fuelPerTurn,
    deck: shuffle(rng, buildDeck(rng, fav)), hand: [], playedThisTurn: [],
  };
}

export function newDuel(seed, bengkelIndex) {
  const rng = mulberry(seed);
  const bengkel = BENGKEL[bengkelIndex];
  const state = {
    rng, bengkelIndex, bengkel, turn: 1, phase: 'player', // player | rival | over
    player: duelist(rng, 'pengapian', PLAYER_HP, 4),
    rival: duelist(rng, bengkel.fav, bengkel.hp, bengkel.fuel),
    log: [`${bengkel.rival}: "${bengkel.quote}"`],
    score: 0, combos: 0, winner: null, fx: [], banner: null,
  };
  drawCards(state, state.player, HAND_SIZE);
  drawCards(state, state.rival, HAND_SIZE);
  return state;
}

export function drawCards(state, who, n) {
  for (let i = 0; i < n && who.hand.length < 8; i++) {
    if (!who.deck.length) who.deck = shuffle(state.rng, buildDeck(state.rng, 'bodi'));
    who.hand.push(who.deck.pop());
  }
}

// Apply damage through armour; returns HP actually lost.
function hit(who, amount) {
  const soaked = Math.min(who.armour, amount);
  who.armour -= soaked;
  const through = amount - soaked;
  who.hp = Math.max(0, who.hp - through);
  return through;
}

// Play hand[index] for `side` ('player' | 'rival'). Returns an event list the
// renderer turns into sparks, floating numbers and sounds.
export function playCard(state, side, index) {
  const me = state[side];
  const foe = side === 'player' ? state.rival : state.player;
  const card = cardById(me.hand[index]);
  if (!card || card.cost > me.bensin || state.phase === 'over') return null;
  me.hand.splice(index, 1);
  me.bensin -= card.cost;
  me.playedThisTurn.push(card);
  const events = [{ type: 'play', side, card }];
  if (card.atk) {
    const through = hit(foe, card.atk);
    events.push({ type: 'damage', side: side === 'player' ? 'rival' : 'player', amount: card.atk, through });
  }
  if (card.def) { me.armour += card.def; events.push({ type: 'armour', side, amount: card.def }); }
  if (card.heal) { me.hp = Math.min(me.maxHp, me.hp + card.heal); events.push({ type: 'heal', side, amount: card.heal }); }
  if (card.fuel) { me.bensin += card.fuel; events.push({ type: 'fuel', side, amount: card.fuel }); }
  if (card.draw) { drawCards(state, me, card.draw); events.push({ type: 'draw', side, amount: card.draw }); }
  if (side === 'player') state.score += card.atk * 10 + card.def * 4 + card.heal * 6;

  // Family combo: the second same-family card this turn fires the combo.
  const sameFamily = me.playedThisTurn.filter((c) => c.family === card.family).length;
  if (sameFamily === 2) {
    events.push({ type: 'combo', side, family: card.family });
    if (side === 'player') { state.combos++; state.score += COMBO_SCORE; }
    if (card.family === 'pengapian') {
      const through = hit(foe, 7);
      events.push({ type: 'damage', side: side === 'player' ? 'rival' : 'player', amount: 7, through, combo: true });
    } else if (card.family === 'pendinginan') {
      me.armour += 9; me.hp = Math.min(me.maxHp, me.hp + 4);
      events.push({ type: 'armour', side, amount: 9, combo: true }, { type: 'heal', side, amount: 4, combo: true });
    } else if (card.family === 'ngebut') {
      drawCards(state, me, 2); me.bensin += 2;
      events.push({ type: 'draw', side, amount: 2, combo: true }, { type: 'fuel', side, amount: 2, combo: true });
    } else {
      me.armour += 12;
      events.push({ type: 'armour', side, amount: 12, combo: true });
    }
  }
  state.log.unshift(`${side === 'player' ? 'Kamu' : state.bengkel.rival} main ${card.name}`);
  checkEnd(state);
  return events;
}

export function endTurn(state, side) {
  const me = state[side];
  me.playedThisTurn = [];
  me.bensin = me.fuelPerTurn;
  drawCards(state, me, Math.max(0, HAND_SIZE - me.hand.length) + 1);
  if (side === 'player') { state.phase = 'rival'; }
  else { state.phase = 'player'; state.turn++; }
}

function checkEnd(state) {
  if (state.rival.hp <= 0) { state.winner = 'player'; state.phase = 'over'; state.score += WIN_SCORE + state.player.hp * 15; }
  else if (state.player.hp <= 0) { state.winner = 'rival'; state.phase = 'over'; }
}

// ---- persisted progress -------------------------------------------------
const SAVE_KEY = 'garage-duel-progress-v1';
export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { unlocked: 1, wins: 0, losses: 0, bestScore: 0, champion: false, ...JSON.parse(raw) };
  } catch { /* storage unavailable: play without saving */ }
  return { unlocked: 1, wins: 0, losses: 0, bestScore: 0, champion: false };
}
export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}
export function recordResult(progress, state) {
  if (state.winner === 'player') {
    progress.wins++;
    progress.bestScore = Math.max(progress.bestScore, state.score);
    progress.unlocked = Math.max(progress.unlocked, Math.min(BENGKEL.length, state.bengkelIndex + 2));
    if (state.bengkelIndex === BENGKEL.length - 1) progress.champion = true;
  } else progress.losses++;
  saveProgress(progress);
}
