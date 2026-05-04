window.App = window.App || {};
(function(App){
'use strict';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TOLERANCE = 80;

function bestAssignment(players, ideals) {
  const a = App.distance(players[0], ideals[0]) + App.distance(players[1], ideals[1]);
  const b = App.distance(players[0], ideals[1]) + App.distance(players[1], ideals[0]);
  if (a <= b) {
    return {
      pairs: [
        { player: 0, ideal: 0, d: App.distance(players[0], ideals[0]) },
        { player: 1, ideal: 1, d: App.distance(players[1], ideals[1]) },
      ],
      total: a,
    };
  }
  return {
    pairs: [
      { player: 0, ideal: 1, d: App.distance(players[0], ideals[1]) },
      { player: 1, ideal: 0, d: App.distance(players[1], ideals[0]) },
    ],
    total: b,
  };
}

function scorePositioning(state, scenario) {
  const players = [state.players.me1, state.players.me2];
  const result = bestAssignment(players, scenario.ideal);
  const ok = result.pairs.every(p => p.d <= TOLERANCE);
  const maxD = Math.max(...result.pairs.map(p => p.d));
  return { ok, maxDeviation: maxD, pairs: result.pairs };
}

function showGhosts(layer, idealPositions) {
  clearGhosts(layer);
  for (const p of idealPositions) {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('class', 'ghost-marker');
    c.setAttribute('cx', p.x);
    c.setAttribute('cy', p.y);
    c.setAttribute('r', 36);
    layer.appendChild(c);
  }
}

function clearGhosts(layer) {
  while (layer.firstChild) layer.removeChild(layer.firstChild);
}

function buildFeedback(scoring, scenario) {
  if (scoring.ok) {
    return {
      tone: 'good',
      html: `✅ <b>站位正確</b> (${scenario.formation})<br>${scenario.explain}`,
    };
  }
  return {
    tone: 'bad',
    html: `❌ 站位偏差 <b>${Math.round(scoring.maxDeviation)} cm</b> (建議: ${scenario.formation})<br>${scenario.explain}`,
  };
}

App.TOLERANCE = TOLERANCE;
App.scorePositioning = scorePositioning;
App.showGhosts = showGhosts;
App.clearGhosts = clearGhosts;
App.buildFeedback = buildFeedback;

})(window.App);
