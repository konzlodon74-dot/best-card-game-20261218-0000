// Lantern Duel: game state, turn flow and input.
(function () {
  'use strict';
  var C = window.LD.cards;
  var state = null;
  var seedCounter = 20261218;

  function hero(name, seed) {
    return {
      name: name, life: 20, energy: 0, maxEnergy: 2,
      deck: C.buildDeck(seed), hand: [], board: []
    };
  }
  function draw(who, n) {
    for (var i = 0; i < n; i++) {
      if (who.deck.length && who.hand.length < 7) who.hand.push(who.deck.pop());
      else if (!who.deck.length) who.life -= 1; // fatigue
    }
  }
  function newGame() {
    seedCounter += 7919;
    state = {
      phase: 'play', playerTurn: true, busy: false, round: 1,
      player: hero('You', seedCounter), foe: hero('Rival', seedCounter + 104729),
      selectedHand: -1, selectedAttacker: -1,
      log: 'Your move: you have 3 energy. Play a card, then End Turn.',
      turnLabel: 'Round 1: your turn'
    };
    draw(state.player, 4); draw(state.foe, 4);
    beginTurn(state.player, true);
    render();
  }
  function beginTurn(who, first) {
    who.maxEnergy = Math.min(9, who.maxEnergy + 1);
    who.energy = who.maxEnergy;
    who.board.forEach(function (c) { c.ready = true; c.fresh = false; });
    if (!first) draw(who, 1);
  }
  function render() { window.LD.render.render(state, handlers); }
  function say(msg) { state.log = msg; }

  function checkEnd() {
    if (state.foe.life <= 0) { state.phase = 'win'; state.busy = false; return true; }
    if (state.player.life <= 0) { state.phase = 'lose'; state.busy = false; return true; }
    return false;
  }
  function sweep() {
    [state.player, state.foe].forEach(function (who) {
      who.board = who.board.filter(function (c) { return c.hp > 0; });
    });
    state.selectedAttacker = -1;
  }
  function playCard(who, other, handIndex) {
    var card = who.hand[handIndex];
    if (!card || card.cost > who.energy || who.board.length >= 5) return false;
    who.hand.splice(handIndex, 1);
    who.energy -= card.cost;
    card.ready = card.ability === 'rush';
    card.fresh = true;
    who.board.push(card);
    say(who.name + ' played ' + card.name + ' (' + card.atk + '/' + card.hp + ').');
    if (card.ability === 'burn') { other.life -= 2; say(card.name + ' burns ' + other.name + ' for 2!'); }
    if (card.ability === 'mend') { who.life = Math.min(24, who.life + 3); say(card.name + ' mends ' + who.name + ' for 3.'); }
    if (card.ability === 'draw') { draw(who, 1); say(card.name + ' draws a card.'); }
    return true;
  }
  function attack(who, other, attackerIndex, targetIndex) {
    var attacker = who.board[attackerIndex];
    if (!attacker || !attacker.ready) return false;
    attacker.ready = false;
    if (targetIndex < 0) {
      other.life -= attacker.atk;
      say(attacker.name + ' hits ' + other.name + ' for ' + attacker.atk + '!');
    } else {
      var target = other.board[targetIndex];
      target.hp -= attacker.atk;
      attacker.hp -= target.atk;
      say(attacker.name + ' trades with ' + target.name + ' (' + attacker.atk + ' vs ' + target.atk + ').');
    }
    sweep();
    return true;
  }

  var handlers = {
    onStart: function () { newGame(); },
    onHand: function (i) {
      if (!state.playerTurn || state.busy || state.phase !== 'play') return;
      if (state.selectedHand === i) { playSelected(); return; }
      state.selectedHand = i; state.selectedAttacker = -1;
      var card = state.player.hand[i];
      say(card.name + ': cost ' + card.cost + '. Click again or press Enter to play.');
      render();
    },
    onMyCard: function (i) {
      if (!state.playerTurn || state.busy || state.phase !== 'play') return;
      var card = state.player.board[i];
      if (!card.ready) { say(card.name + ' cannot attack yet.'); render(); return; }
      state.selectedAttacker = state.selectedAttacker === i ? -1 : i;
      state.selectedHand = -1;
      if (state.selectedAttacker >= 0) say(card.name + ' ready: click a rival card or the rival hero bar.');
      render();
    },
    onFoeCard: function (i) {
      if (state.selectedAttacker < 0 || !state.playerTurn || state.busy) return;
      var guards = state.foe.board.some(function (c) { return c.ability === 'guard'; });
      if (guards && state.foe.board[i].ability !== 'guard') {
        say('A Guard card blocks the way: attack it first!'); render(); return;
      }
      attack(state.player, state.foe, state.selectedAttacker, i);
      checkEnd(); render();
    },
    onHero: function () {
      if (state.selectedAttacker < 0 || !state.playerTurn || state.busy) return;
      if (state.foe.board.some(function (c) { return c.ability === 'guard'; })) {
        say('A Guard card blocks the way: attack it first!'); render(); return;
      }
      attack(state.player, state.foe, state.selectedAttacker, -1);
      checkEnd(); render();
    },
    onEndTurn: function () {
      if (!state.playerTurn || state.busy || state.phase !== 'play') return;
      state.playerTurn = false; state.busy = true;
      state.selectedHand = -1; state.selectedAttacker = -1;
      state.turnLabel = 'Round ' + state.round + ': rival turn';
      beginTurn(state.foe, false);
      say('Rival draws and thinks...');
      render();
      setTimeout(aiStep, 700);
    }
  };
  function playSelected() {
    var i = state.selectedHand;
    if (i < 0) return;
    var card = state.player.hand[i];
    if (card.cost > state.player.energy) { say('Not enough energy for ' + card.name + '.'); render(); return; }
    if (state.player.board.length >= 5) { say('Your table is full (5 fighters).'); render(); return; }
    state.selectedHand = -1;
    playCard(state.player, state.foe, i);
    checkEnd(); render();
  }
  function aiStep() {
    if (state.phase !== 'play') { render(); return; }
    var action = window.LD.ai.nextAction(state);
    if (action.type === 'play') playCard(state.foe, state.player, action.hand);
    else if (action.type === 'attack') attack(state.foe, state.player, action.attacker, action.target);
    else {
      state.round += 1;
      state.playerTurn = true; state.busy = false;
      state.turnLabel = 'Round ' + state.round + ': your turn';
      beginTurn(state.player, false);
      say('Your turn: energy refilled, card drawn.');
      checkEnd(); render();
      return;
    }
    if (checkEnd()) { render(); return; }
    render();
    setTimeout(aiStep, 750);
  }

  document.addEventListener('keydown', function (e) {
    if (!state) return;
    if (state.phase === 'title' || state.phase === 'win' || state.phase === 'lose') {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); newGame(); }
      return;
    }
    if (!state.playerTurn || state.busy) return;
    if (e.key >= '1' && e.key <= '7') {
      var i = Number(e.key) - 1;
      if (i < state.player.hand.length) handlers.onHand(i);
    } else if (e.key === 'Enter') playSelected();
    else if (e.key === ' ') { e.preventDefault(); handlers.onEndTurn(); }
    else if (e.key === 'Escape') { state.selectedHand = -1; state.selectedAttacker = -1; render(); }
  });

  // Deterministic screenshot states: ?shot=title|play|win|lose
  function shotState(kind) {
    seedCounter = 424242;
    state = {
      phase: 'play', playerTurn: true, busy: false, round: 4,
      player: hero('You', 111), foe: hero('Rival', 222),
      selectedHand: -1, selectedAttacker: -1,
      log: 'Comet Lancer is ready: click a rival card or the rival hero bar.',
      turnLabel: 'Round 4: your turn'
    };
    var p = state.player, f = state.foe;
    p.life = 16; f.life = 13; p.maxEnergy = 6; p.energy = 4; f.maxEnergy = 6; f.energy = 1;
    p.hand = [C.byName('Nova Dragon'), C.byName('Thorn Archer'), C.byName('Mist Healer'), C.byName('Cinder Imp')];
    f.hand = [C.byName('Spark Hound'), C.byName('Star Squire'), C.byName('Wave Rider')];
    p.board = [C.byName('Forge Knight'), C.byName('Comet Lancer'), C.byName('Puddle Sprite')];
    f.board = [C.byName('Reef Guard'), C.byName('Flame Oracle')];
    p.board[0].hp = 3; p.board[1].ready = true; p.board[2].ready = true;
    f.board[1].hp = 2;
    state.selectedAttacker = 1;
    if (kind === 'win') { state.phase = 'win'; f.life = 0; p.life = 9; }
    if (kind === 'lose') { state.phase = 'lose'; p.life = 0; f.life = 7; }
    if (kind === 'title') state.phase = 'title';
    render();
  }

  var shot = new URLSearchParams(window.location.search).get('shot');
  if (shot) shotState(shot);
  else {
    state = {
      phase: 'title', playerTurn: true, busy: false, round: 1,
      player: hero('You', 1), foe: hero('Rival', 2),
      selectedHand: -1, selectedAttacker: -1, log: '', turnLabel: ''
    };
    render();
  }
})();
