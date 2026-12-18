// Rival mechanic AI: scores every affordable card (damage is king when the
// player is low, armour/heal when the rival is low, family pairs for combos)
// and plays greedily, with a skill dial per bengkel that blurs the choice.
import { cardById } from './cards.js';

function scoreCard(state, card) {
  const me = state.rival;
  const foe = state.player;
  let score = card.atk * 3 + card.def * 1.6 + card.heal * 2 + card.draw * 4 + card.fuel * 3 - card.cost;
  if (card.atk >= foe.hp + foe.armour) score += 100;              // lethal: take it
  if (me.hp < me.maxHp * 0.4) score += (card.def + card.heal) * 2.2; // turtle when hurt
  if (foe.hp < foe.maxHp * 0.35) score += card.atk * 1.8;         // press the advantage
  const pair = me.playedThisTurn.some((c) => c.family === card.family);
  if (pair) score += 16;                                          // finish the combo, always tempting
  else if (me.hand.some((id) => id !== card.id && cardById(id).family === card.family)) score += 5;
  return score;
}

// Index of the next card the rival plays, or -1 to end the turn.
export function rivalChoice(state) {
  const me = state.rival;
  const skill = state.bengkel.skill;
  let best = -1;
  let bestScore = 0;
  me.hand.forEach((id, index) => {
    const card = cardById(id);
    if (card.cost > me.bensin) return;
    const blurred = scoreCard(state, card) * (1 - skill) + scoreCard(state, card) * skill
      + (1 - skill) * state.rng() * 18;
    if (blurred > bestScore) { bestScore = blurred; best = index; }
  });
  return best;
}
