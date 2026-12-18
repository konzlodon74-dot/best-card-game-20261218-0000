// Lantern Duel: the rival's readable decision making.
// The AI returns one action at a time so the table can animate each step
// and the log can explain every choice in plain words.
(function () {
  'use strict';

  function bestPlay(foe) {
    var best = -1, bestScore = -1;
    foe.hand.forEach(function (card, i) {
      if (card.cost > foe.energy || foe.board.length >= 5) return;
      var score = card.atk * 2 + card.hp + card.cost;
      if (card.ability === 'guard') score += 3;
      if (card.ability === 'burn') score += 4;
      if (card.ability === 'mend' && foe.life <= 10) score += 5;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    return best;
  }

  function pickAttack(foe, player) {
    for (var i = 0; i < foe.board.length; i++) {
      var attacker = foe.board[i];
      if (!attacker.ready) continue;
      var guards = player.board.filter(function (c) { return c.ability === 'guard'; });
      var targets = guards.length ? guards : player.board;
      // Take a clean kill when one is offered.
      for (var j = 0; j < targets.length; j++) {
        if (attacker.atk >= targets[j].hp && targets[j].atk >= 3) {
          return { attacker: i, target: player.board.indexOf(targets[j]) };
        }
      }
      if (guards.length) {
        var weakest = guards.slice().sort(function (a, b) { return a.hp - b.hp; })[0];
        return { attacker: i, target: player.board.indexOf(weakest) };
      }
      // Otherwise race: hit the hero, unless a huge threat must be answered.
      var threat = player.board.filter(function (c) { return c.atk >= 6; })[0];
      if (threat && player.life > attacker.atk) {
        return { attacker: i, target: player.board.indexOf(threat) };
      }
      return { attacker: i, target: -1 };
    }
    return null;
  }

  // Returns {type:'play', hand:i} | {type:'attack', attacker:i, target:j|-1} | {type:'done'}
  function nextAction(state) {
    var play = bestPlay(state.foe);
    if (play >= 0) return { type: 'play', hand: play };
    var attack = pickAttack(state.foe, state.player);
    if (attack) return { type: 'attack', attacker: attack.attacker, target: attack.target };
    return { type: 'done' };
  }

  window.LD = window.LD || {};
  window.LD.ai = { nextAction: nextAction };
})();
