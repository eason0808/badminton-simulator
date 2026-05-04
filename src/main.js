(function(App){
'use strict';

const state = {
  mode: 'scenario',
  players: JSON.parse(JSON.stringify(App.DEFAULT_POSITIONS)),
  handedness: { opp1: 'right', opp2: 'right', me1: 'right', me2: 'right' },
  stance:     { opp1: 'ready', opp2: 'ready', me1: 'ready', me2: 'ready' },
  scenarioIndex: 0,
  scenarioPlayed: false,
  scenarioConfirmed: false,
  isAnimating: false,
  score: { correct: 0, total: 0 },
  showHints: false,
};

const svg = document.getElementById('court');
const linesGroup = document.getElementById('court-lines');
const ghostLayer = document.getElementById('ghost-layer');
const ballLayer = document.getElementById('ball-layer');
const playerLayer = document.getElementById('player-layer');

const $ = (id) => document.getElementById(id);
const scenarioPanel = $('scenario-panel');
const freeplayPanel = $('freeplay-panel');
const titleEl = $('scenario-title');
const descEl = $('scenario-desc');
const feedbackEl = $('feedback');
const scoreCorrectEl = $('score-correct');
const scoreTotalEl = $('score-total');

const btnPlay = $('btn-play-shot');
const btnCheck = $('btn-check');
const btnNext = $('btn-next');
const btnReset = $('btn-reset');
const btnFreeReset = $('btn-freeplay-reset');

const shotSelect = $('shot-select');
const hitterSelect = $('hitter-select');
const segSide = $('seg-side');
const toggleHint = $('toggle-hint');

App.drawCourt(linesGroup);
const playerCtl = App.createPlayers(playerLayer, state, {
  canDrag: (id) => {
    if (state.isAnimating) return false;
    // 自由對打: 全部可拖; 情境演練: 只允許我方
    if (state.mode === 'freeplay') return true;
    return id.startsWith('me');
  },
});

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchMode(btn.dataset.mode));
});

function switchMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode-btn').forEach((b) => {
    const active = b.dataset.mode === mode;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  scenarioPanel.classList.toggle('hidden', mode !== 'scenario');
  freeplayPanel.classList.toggle('hidden', mode !== 'freeplay');
  App.clearBallLayer(ballLayer);
  App.clearGhosts(ghostLayer);
  feedbackEl.className = 'feedback';
  feedbackEl.innerHTML = '';
  if (mode === 'scenario') loadScenario(state.scenarioIndex);
  else setupForFreeplay();
}

function loadScenario(idx) {
  state.scenarioIndex = ((idx % App.SCENARIOS.length) + App.SCENARIOS.length) % App.SCENARIOS.length;
  const sc = App.SCENARIOS[state.scenarioIndex];
  state.scenarioPlayed = false;
  state.scenarioConfirmed = false;

  for (const id of Object.keys(sc.initial)) {
    state.players[id].x = sc.initial[id].x;
    state.players[id].y = sc.initial[id].y;
  }
  playerCtl.render();

  App.clearBallLayer(ballLayer);
  App.clearGhosts(ghostLayer);
  feedbackEl.className = 'feedback';
  feedbackEl.innerHTML = '';

  titleEl.textContent = `${state.scenarioIndex + 1}. ${sc.title}`;
  descEl.textContent = sc.desc;

  btnPlay.disabled = false;
  btnCheck.disabled = true;
  btnNext.disabled = false;
}

btnPlay.addEventListener('click', async () => {
  if (state.mode !== 'scenario') return;
  if (state.isAnimating) return;
  const sc = App.SCENARIOS[state.scenarioIndex];
  state.isAnimating = true;
  btnPlay.disabled = true;
  feedbackEl.className = 'feedback';
  feedbackEl.innerHTML = `對手正在出招: <b>${App.SHOT_TYPES[sc.shot].label}</b>…`;
  const fromPos = state.players[sc.fromKey];
  await App.animateShot(ballLayer, fromPos, sc.landing, sc.shot);
  state.isAnimating = false;
  state.scenarioPlayed = true;
  btnCheck.disabled = false;
  feedbackEl.innerHTML = '請拖曳 A、B 兩位球員到正確的接球/防守站位, 然後按「確認站位」。';
});

btnCheck.addEventListener('click', () => {
  if (!state.scenarioPlayed || state.scenarioConfirmed) return;
  const sc = App.SCENARIOS[state.scenarioIndex];
  const result = App.scorePositioning(state, sc);
  const fb = App.buildFeedback(result, sc);
  feedbackEl.className = `feedback ${fb.tone}`;
  feedbackEl.innerHTML = fb.html;
  App.showGhosts(ghostLayer, sc.ideal);
  state.scenarioConfirmed = true;
  state.score.total += 1;
  if (result.ok) state.score.correct += 1;
  scoreCorrectEl.textContent = state.score.correct;
  scoreTotalEl.textContent = state.score.total;
  btnCheck.disabled = true;
});

btnNext.addEventListener('click', () => loadScenario(state.scenarioIndex + 1));
btnReset.addEventListener('click', () => loadScenario(state.scenarioIndex));

const freeplay = App.setupFreeplay(svg, ballLayer, state, {
  getHitter: () => hitterSelect.value,
  getShot: () => shotSelect.value,
  getSide: () => segSide.querySelector('button.active').dataset.side,
  flashHint: (msg) => {
    feedbackEl.className = 'feedback bad';
    feedbackEl.innerHTML = msg;
    setTimeout(() => {
      if (state.mode === 'freeplay') {
        feedbackEl.className = 'feedback';
        feedbackEl.innerHTML = '';
      }
    }, 1500);
  },
}, {
  onShotEnd: () => {},
});

svg.addEventListener('click', freeplay.onCourtClick);

segSide.querySelectorAll('button').forEach((b) => {
  b.addEventListener('click', () => {
    segSide.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    const side = b.dataset.side;
    Array.from(hitterSelect.options).forEach((opt) => {
      const isOpp = opt.value.startsWith('opp');
      opt.hidden = (side === 'opp' && !isOpp) || (side === 'me' && isOpp);
    });
    const validOption = Array.from(hitterSelect.options).find((o) => !o.hidden);
    if (validOption) hitterSelect.value = validOption.value;
  });
});

toggleHint.addEventListener('change', () => {
  state.showHints = toggleHint.checked;
  if (!state.showHints) App.clearGhosts(ghostLayer);
});

btnFreeReset.addEventListener('click', () => setupForFreeplay());

// === 球員設定 (持拍手 + 站姿) ===
function bindPlayerSettings() {
  document.querySelectorAll('.player-row').forEach((row) => {
    const id = row.dataset.id;
    row.querySelectorAll('[data-hand]').forEach((b) => {
      b.addEventListener('click', () => {
        const hand = b.dataset.hand;
        state.handedness[id] = hand;
        playerCtl.setHandedness(id, hand);
        row.querySelectorAll('[data-hand]').forEach((x) =>
          x.classList.toggle('active', x === b)
        );
      });
    });
    row.querySelectorAll('[data-stance]').forEach((b) => {
      b.addEventListener('click', () => {
        const stance = b.dataset.stance;
        state.stance[id] = stance;
        playerCtl.setStance(id, stance);
        row.querySelectorAll('[data-stance]').forEach((x) =>
          x.classList.toggle('active', x === b)
        );
      });
    });
  });
}
bindPlayerSettings();

function setupForFreeplay() {
  for (const id of Object.keys(App.DEFAULT_POSITIONS)) {
    state.players[id].x = App.DEFAULT_POSITIONS[id].x;
    state.players[id].y = App.DEFAULT_POSITIONS[id].y;
  }
  playerCtl.render();
  App.clearBallLayer(ballLayer);
  App.clearGhosts(ghostLayer);
  feedbackEl.className = 'feedback';
  feedbackEl.innerHTML = '點擊球場上對方半場任意位置即可由「出招方」打出該球種。';
  segSide.querySelectorAll('button').forEach((b) =>
    b.classList.toggle('active', b.dataset.side === 'opp')
  );
  Array.from(hitterSelect.options).forEach((opt) => {
    opt.hidden = !opt.value.startsWith('opp');
  });
  hitterSelect.value = 'opp1';
}

loadScenario(0);

})(window.App);
