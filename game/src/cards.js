// Lantern Duel: card pool, factions and deck building.
(function () {
  'use strict';
  var FACTIONS = {
    ember: { name: 'Ember', icon: '\u25B2', color: '#e4572e', soft: '#fde3d7' },
    tide:  { name: 'Tide',  icon: '\u25CF', color: '#1d7fb8', soft: '#d9eefb' },
    leaf:  { name: 'Leaf',  icon: '\u25C6', color: '#2e8b57', soft: '#dcf2e3' },
    star:  { name: 'Star',  icon: '\u2605', color: '#8a5fc0', soft: '#eadffb' }
  };
  // name, faction, cost, attack, health, ability, rules text
  var POOL = [
    ['Cinder Imp', 'ember', 1, 2, 1, 'rush', 'Rush: can attack at once.'],
    ['Spark Hound', 'ember', 2, 3, 2, '', 'A loyal, very warm dog.'],
    ['Forge Knight', 'ember', 3, 3, 4, 'guard', 'Guard: foes must hit this first.'],
    ['Magma Golem', 'ember', 5, 6, 6, '', 'Slow, heavy, unstoppable.'],
    ['Flame Oracle', 'ember', 4, 4, 3, 'burn', 'On play: deal 2 to the foe.'],
    ['Puddle Sprite', 'tide', 1, 1, 2, 'draw', 'On play: draw a card.'],
    ['Reef Guard', 'tide', 2, 2, 4, 'guard', 'Guard: foes must hit this first.'],
    ['Wave Rider', 'tide', 3, 4, 3, 'rush', 'Rush: can attack at once.'],
    ['Deep Leviathan', 'tide', 6, 7, 7, '', 'It hums below the lanterns.'],
    ['Mist Healer', 'tide', 3, 2, 3, 'mend', 'On play: heal you for 3.'],
    ['Acorn Scout', 'leaf', 1, 2, 1, '', 'Small boots, big map.'],
    ['Thorn Archer', 'leaf', 2, 3, 2, 'burn', 'On play: deal 2 to the foe.'],
    ['Old Oakheart', 'leaf', 4, 3, 7, 'guard', 'Guard: foes must hit this first.'],
    ['Bloom Dryad', 'leaf', 3, 3, 3, 'mend', 'On play: heal you for 3.'],
    ['Star Squire', 'star', 2, 2, 3, 'draw', 'On play: draw a card.'],
    ['Comet Lancer', 'star', 4, 5, 3, 'rush', 'Rush: can attack at once.'],
    ['Moon Warden', 'star', 5, 4, 7, 'guard', 'Guard: foes must hit this first.'],
    ['Nova Dragon', 'star', 7, 8, 8, '', 'The last lantern, with wings.']
  ];
  var nextId = 1;
  function makeCard(row) {
    return {
      id: nextId++, name: row[0], faction: row[1], cost: row[2],
      atk: row[3], hp: row[4], maxHp: row[4], ability: row[5], text: row[6],
      ready: false, fresh: false
    };
  }
  function byName(name) {
    for (var i = 0; i < POOL.length; i++) if (POOL[i][0] === name) return makeCard(POOL[i]);
    throw new Error('unknown card ' + name);
  }
  // Small deterministic PRNG so shuffles are reproducible from a seed.
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function buildDeck(seed) {
    var deck = [];
    POOL.forEach(function (row) { deck.push(makeCard(row)); deck.push(makeCard(row)); });
    var rand = rng(seed);
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    return deck;
  }
  window.LD = window.LD || {};
  window.LD.cards = { FACTIONS: FACTIONS, POOL: POOL, makeCard: makeCard, byName: byName, buildDeck: buildDeck };
})();
