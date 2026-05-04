window.App = window.App || {};
(function(App){
'use strict';

const SVG_NS = 'http://www.w3.org/2000/svg';

const DEFAULT_POSITIONS = {
  opp1: { x: App.COURT.width * 0.25, y: 220 },
  opp2: { x: App.COURT.width * 0.75, y: 220 },
  me1:  { x: App.COURT.width * 0.25, y: App.COURT.length - 220 },
  me2:  { x: App.COURT.width * 0.75, y: App.COURT.length - 220 },
};

// 站姿預設 (左腳, 右腳座標) — 以身體中央為原點, +y = 朝後方
const STANCES = {
  ready:  { L: { cx: -9,  cy: 34 }, R: { cx: 9,   cy: 34 } },   // 平行準備
  split:  { L: { cx: -15, cy: 36 }, R: { cx: 15,  cy: 36 } },   // 防守分腿
  lunge:  { L: { cx: -7,  cy: 26 }, R: { cx: 13,  cy: 40 } },   // 弓步: 左腳前 (網前接小球)
};

const BODY_PATH = 'M -8,-12 L -22,2 L -22,26 Q -22,30 -18,30 L 18,30 Q 22,30 22,26 L 22,2 L 8,-12 Z';

function el(name, attrs) {
  const node = document.createElementNS(SVG_NS, name);
  if (attrs) for (const k in attrs) node.setAttribute(k, String(attrs[k]));
  return node;
}

function createPlayers(layer, state, opts = {}) {
  while (layer.firstChild) layer.removeChild(layer.firstChild);
  const elements = {};
  const ids = ['opp1', 'opp2', 'me1', 'me2'];

  for (const id of ids) {
    const isMe = id.startsWith('me');
    const g = el('g', { class: `player ${isMe ? 'me' : 'opp'} draggable`, 'data-id': id });

    // 內層 figure: 對手旋轉 180° 讓頭朝網
    const figure = el('g', { class: 'figure', transform: isMe ? '' : 'rotate(180)' });

    // 點擊命中區 (透明, 涵蓋整個人形)
    const hit = el('circle', { class: 'hit-area', cx: 0, cy: 2, r: 44 });
    figure.appendChild(hit);

    // 球拍 (預設右手)
    const racquet = el('g', { class: 'racquet' });
    racquet.appendChild(el('line', { class: 'racquet-shaft', x1: 18, y1: -2, x2: 33, y2: 14 }));
    racquet.appendChild(el('ellipse', { class: 'racquet-head', cx: 37, cy: 18, rx: 6, ry: 9 }));
    figure.appendChild(racquet);

    // 雙腳 (預設 ready 站姿)
    const feetGroup = el('g', { class: 'feet' });
    const footL = el('ellipse', { class: 'foot foot-left', cx: -9, cy: 34, rx: 4, ry: 6 });
    const footR = el('ellipse', { class: 'foot foot-right', cx: 9, cy: 34, rx: 4, ry: 6 });
    feetGroup.appendChild(footL);
    feetGroup.appendChild(footR);
    figure.appendChild(feetGroup);

    // 身體
    const body = el('path', { class: 'player-body', d: BODY_PATH });
    figure.appendChild(body);

    // 頭
    const head = el('circle', { class: 'player-head', cx: 0, cy: -26, r: 13 });
    figure.appendChild(head);

    // 標籤 — 對手要再反轉 180° 讓字正向
    const t = el('text', {
      class: 'player-label',
      x: 0, y: 10,
      transform: isMe ? '' : 'rotate(180)',
    });
    t.textContent = isMe ? (id === 'me1' ? 'A' : 'B') : (id === 'opp1' ? '1' : '2');
    figure.appendChild(t);

    g.appendChild(figure);
    layer.appendChild(g);
    elements[id] = { group: g, figure, racquet, footL, footR, body, head, text: t };
  }

  const render = () => {
    for (const id of ids) {
      const p = state.players[id];
      elements[id].group.setAttribute('transform', `translate(${p.x}, ${p.y})`);
    }
  };
  render();

  // 套用持拍手 (right / left)
  const applyHandedness = (id, hand) => {
    // 球拍預設畫在右側; left-handed 用 scale(-1,1) 鏡像
    elements[id].racquet.setAttribute('transform', hand === 'left' ? 'scale(-1, 1)' : '');
  };

  // 套用站姿 (ready / split / lunge)
  const applyStance = (id, stance) => {
    const s = STANCES[stance] || STANCES.ready;
    elements[id].footL.setAttribute('cx', s.L.cx);
    elements[id].footL.setAttribute('cy', s.L.cy);
    elements[id].footR.setAttribute('cx', s.R.cx);
    elements[id].footR.setAttribute('cy', s.R.cy);
  };

  // 初始化套用 state 內的設定
  for (const id of ids) {
    applyHandedness(id, (state.handedness && state.handedness[id]) || 'right');
    applyStance(id, (state.stance && state.stance[id]) || 'ready');
  }

  const svg = layer.ownerSVGElement;
  const dragState = { id: null, pointerId: null, dx: 0, dy: 0 };

  for (const id of ids) {
    const g = elements[id].group;
    const isMe = id.startsWith('me');

    g.addEventListener('pointerdown', (e) => {
      if (opts.canDrag && !opts.canDrag(id)) return;
      e.preventDefault();
      try { g.setPointerCapture(e.pointerId); } catch {}
      dragState.id = id;
      dragState.pointerId = e.pointerId;
      const svgP = App.clientToSvg(svg, e.clientX, e.clientY);
      const p = state.players[id];
      dragState.dx = svgP.x - p.x;
      dragState.dy = svgP.y - p.y;
      g.style.cursor = 'grabbing';
    });

    g.addEventListener('pointermove', (e) => {
      if (dragState.id !== id) return;
      const svgP = App.clientToSvg(svg, e.clientX, e.clientY);
      const next = App.clampToCourt(svgP.x - dragState.dx, svgP.y - dragState.dy);
      // 不允許跨越網: 我方限下半場, 對手限上半場
      if (isMe) {
        const minY = App.COURT.netY + 5;
        if (next.y < minY) next.y = minY;
      } else {
        const maxY = App.COURT.netY - 5;
        if (next.y > maxY) next.y = maxY;
      }
      state.players[id].x = next.x;
      state.players[id].y = next.y;
      render();
      if (opts.onMove) opts.onMove(id);
    });

    const release = (e) => {
      if (dragState.id !== id) return;
      try { g.releasePointerCapture(e.pointerId); } catch {}
      dragState.id = null;
      dragState.pointerId = null;
      g.style.cursor = '';
      if (opts.onMoveEnd) opts.onMoveEnd(id);
    };

    g.addEventListener('pointerup', release);
    g.addEventListener('pointercancel', release);
  }

  return {
    render,
    setHandedness: applyHandedness,
    setStance: applyStance,
    get(id) { return elements[id]; },
    setPositions(positions) {
      for (const id of ids) {
        if (positions[id]) {
          state.players[id].x = positions[id].x;
          state.players[id].y = positions[id].y;
        }
      }
      render();
    },
  };
}

function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

App.DEFAULT_POSITIONS = DEFAULT_POSITIONS;
App.STANCES = STANCES;
App.createPlayers = createPlayers;
App.distance = distance;

})(window.App);
