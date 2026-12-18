// Lantern Duel: DOM rendering for the table, hands and overlays.
(function () {
  'use strict';
  var F = window.LD.cards.FACTIONS;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function cardEl(card, opts) {
    opts = opts || {};
    var f = F[card.faction];
    var node = el('button', 'card faction-' + card.faction);
    node.type = 'button';
    node.style.setProperty('--fc', f.color);
    node.style.setProperty('--fs', f.soft);
    if (opts.selected) node.classList.add('selected');
    if (opts.ready) node.classList.add('ready');
    if (opts.fresh) node.classList.add('fresh');
    if (opts.disabled) node.classList.add('disabled');
    if (opts.targetable) node.classList.add('targetable');
    if (card.hp < card.maxHp) node.classList.add('hurt');
    node.setAttribute('aria-label', card.name + ', cost ' + card.cost +
      ', attack ' + card.atk + ', health ' + card.hp + '. ' + card.text);

    var top = el('div', 'card-top');
    top.appendChild(el('span', 'cost', String(card.cost)));
    top.appendChild(el('span', 'suit', f.icon));
    top.appendChild(el('span', 'faction-name', f.name));
    node.appendChild(top);
    node.appendChild(el('div', 'card-art', f.icon));
    node.appendChild(el('div', 'card-name', card.name));
    node.appendChild(el('div', 'card-text', card.text));
    var stats = el('div', 'card-stats');
    stats.appendChild(el('span', 'atk', '\u2694 ' + card.atk));
    stats.appendChild(el('span', 'hp', '\u2764 ' + card.hp));
    node.appendChild(stats);
    if (opts.keyHint) node.appendChild(el('span', 'key-hint', opts.keyHint));
    if (opts.onClick) node.addEventListener('click', opts.onClick);
    return node;
  }

  function cardBack() {
    var node = el('div', 'card-back');
    node.appendChild(el('span', 'back-lantern', '\u2726'));
    return node;
  }

  function heroBar(who, side, state, handlers) {
    var bar = el('div', 'hero-bar ' + side);
    var name = el('div', 'hero-name', who.name);
    var life = el('div', 'hero-life' + (who.life <= 6 ? ' low' : ''), '\u2764 ' + who.life);
    var energy = el('div', 'hero-energy', '\u26A1 ' + who.energy + '/' + who.maxEnergy);
    var deck = el('div', 'hero-deck', 'Deck ' + who.deck.length + ' \u00B7 Hand ' + who.hand.length);
    bar.appendChild(name); bar.appendChild(life); bar.appendChild(energy); bar.appendChild(deck);
    if (side === 'foe' && handlers && handlers.onHero) {
      bar.classList.add('hero-target');
      if (state.selectedAttacker >= 0) bar.classList.add('targetable');
      bar.title = 'Attack the rival hero';
      bar.addEventListener('click', handlers.onHero);
    }
    return bar;
  }

  function render(state, handlers) {
    var root = document.getElementById('app');
    root.innerHTML = '';

    if (state.phase === 'title') { root.appendChild(titleScreen(handlers)); return; }

    var table = el('div', 'table');
    table.appendChild(heroBar(state.foe, 'foe', state, handlers));

    var foeHand = el('div', 'hand foe-hand');
    state.foe.hand.forEach(function () { foeHand.appendChild(cardBack()); });
    table.appendChild(foeHand);

    var foeBoard = el('div', 'board foe-board');
    if (!state.foe.board.length) foeBoard.appendChild(el('div', 'board-empty', 'Rival table is empty'));
    state.foe.board.forEach(function (card, i) {
      foeBoard.appendChild(cardEl(card, {
        targetable: state.selectedAttacker >= 0,
        onClick: function () { handlers.onFoeCard(i); }
      }));
    });
    table.appendChild(foeBoard);

    var middle = el('div', 'middle');
    middle.appendChild(el('div', 'turn-badge', state.turnLabel));
    middle.appendChild(el('div', 'log', state.log));
    var endBtn = el('button', 'end-turn', 'End Turn (Space)');
    endBtn.type = 'button';
    endBtn.disabled = !state.playerTurn || state.busy;
    endBtn.addEventListener('click', handlers.onEndTurn);
    middle.appendChild(endBtn);
    table.appendChild(middle);

    var myBoard = el('div', 'board my-board');
    if (!state.player.board.length) myBoard.appendChild(el('div', 'board-empty', 'Your table is empty: play a card below'));
    state.player.board.forEach(function (card, i) {
      myBoard.appendChild(cardEl(card, {
        ready: card.ready && state.playerTurn,
        selected: state.selectedAttacker === i,
        fresh: card.fresh,
        onClick: function () { handlers.onMyCard(i); }
      }));
    });
    table.appendChild(myBoard);

    var myHand = el('div', 'hand my-hand');
    state.player.hand.forEach(function (card, i) {
      myHand.appendChild(cardEl(card, {
        selected: state.selectedHand === i,
        disabled: card.cost > state.player.energy || !state.playerTurn,
        keyHint: String(i + 1),
        onClick: function () { handlers.onHand(i); }
      }));
    });
    table.appendChild(myHand);
    table.appendChild(heroBar(state.player, 'player', state, handlers));
    table.appendChild(el('div', 'help',
      'Click a hand card (or press 1-7, then Enter) to play it. Click a glowing fighter, ' +
      'then a rival card or the rival hero bar, to attack. Space ends your turn.'));
    root.appendChild(table);

    if (state.phase === 'win' || state.phase === 'lose') {
      root.appendChild(endScreen(state, handlers));
    }
  }

  function titleScreen(handlers) {
    var wrap = el('div', 'overlay title-screen');
    wrap.appendChild(el('div', 'title-lanterns', '\u25B2 \u25CF \u25C6 \u2605'));
    wrap.appendChild(el('h1', 'game-title', 'LANTERN DUEL'));
    wrap.appendChild(el('p', 'game-sub', 'Emberfall Cards'));
    wrap.appendChild(el('p', 'rules',
      'Both heroes start at 20 life. Each turn your energy grows: spend it to play ' +
      'Ember, Tide, Leaf and Star fighters, then attack the rival or their cards. ' +
      'Guard cards must be attacked first. Bring the rival to 0 life to win!'));
    var start = el('button', 'big-button', 'Start Duel');
    start.type = 'button';
    start.addEventListener('click', handlers.onStart);
    wrap.appendChild(start);
    wrap.appendChild(el('p', 'keys-note', 'Mouse or keys: 1-7 select, Enter play, Space end turn'));
    return wrap;
  }

  function endScreen(state, handlers) {
    var win = state.phase === 'win';
    var wrap = el('div', 'overlay end-screen ' + (win ? 'win' : 'lose'));
    wrap.appendChild(el('div', 'end-icon', win ? '\u2605' : '\u25CF'));
    wrap.appendChild(el('h1', 'end-title', win ? 'VICTORY!' : 'DEFEATED'));
    wrap.appendChild(el('p', 'end-sub', win
      ? 'The rival lantern goes dark. You win with ' + state.player.life + ' life left.'
      : 'Your lantern flickers out. The rival wins this duel.'));
    var again = el('button', 'big-button', 'Play Again');
    again.type = 'button';
    again.addEventListener('click', handlers.onStart);
    wrap.appendChild(again);
    return wrap;
  }

  window.LD = window.LD || {};
  window.LD.render = { render: render };
})();
