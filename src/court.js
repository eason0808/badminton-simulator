window.App = window.App || {};
(function(App){
'use strict';

const COURT = {
  width: 610,
  length: 1340,
  netY: 670,
  shortServiceFromNet: 198,
  longServiceFromBack: 76,
  singlesInset: 46,
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(name, attrs = {}) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function drawCourt(linesGroup) {
  while (linesGroup.firstChild) linesGroup.removeChild(linesGroup.firstChild);
  const W = COURT.width, L = COURT.length, NET = COURT.netY;
  const SS = COURT.shortServiceFromNet, LS = COURT.longServiceFromBack, SI = COURT.singlesInset;

  linesGroup.appendChild(el('rect', { x: 0, y: 0, width: W, height: L, class: 'line-doubles' }));
  linesGroup.appendChild(el('line', { x1: SI, y1: 0, x2: SI, y2: L, class: 'line-singles' }));
  linesGroup.appendChild(el('line', { x1: W - SI, y1: 0, x2: W - SI, y2: L, class: 'line-singles' }));
  linesGroup.appendChild(el('line', { x1: 0, y1: NET - SS, x2: W, y2: NET - SS, class: 'line-service' }));
  linesGroup.appendChild(el('line', { x1: 0, y1: NET + SS, x2: W, y2: NET + SS, class: 'line-service' }));
  linesGroup.appendChild(el('line', { x1: 0, y1: LS, x2: W, y2: LS, class: 'line-service' }));
  linesGroup.appendChild(el('line', { x1: 0, y1: L - LS, x2: W, y2: L - LS, class: 'line-service' }));
  linesGroup.appendChild(el('line', { x1: W / 2, y1: 0, x2: W / 2, y2: NET - SS, class: 'line-service' }));
  linesGroup.appendChild(el('line', { x1: W / 2, y1: NET + SS, x2: W / 2, y2: L, class: 'line-service' }));
  linesGroup.appendChild(el('line', { x1: 0, y1: NET, x2: W, y2: NET, class: 'line-net' }));
  linesGroup.appendChild(el('line', { x1: 0, y1: NET, x2: W, y2: NET, class: 'line-net-dash' }));

  const zone = (x, y, t) => {
    const n = el('text', { x, y, class: 'label-zone' });
    n.textContent = t;
    n.setAttribute('text-anchor', 'middle');
    return n;
  };
  linesGroup.appendChild(zone(W * 0.25, NET + SS + 60, '左'));
  linesGroup.appendChild(zone(W * 0.75, NET + SS + 60, '右'));
  linesGroup.appendChild(zone(W * 0.25, NET - SS - 30, '右'));
  linesGroup.appendChild(zone(W * 0.75, NET - SS - 30, '左'));
}

function clientToSvg(svg, clientX, clientY) {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = pt.matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

function clampToCourt(x, y) {
  const margin = 30;
  return {
    x: Math.max(-margin, Math.min(COURT.width + margin, x)),
    y: Math.max(-margin, Math.min(COURT.length + margin, y)),
  };
}

function inMyHalf(y) { return y >= COURT.netY; }
function inOppHalf(y) { return y <= COURT.netY; }
function inBounds(x, y) { return x >= 0 && x <= COURT.width && y >= 0 && y <= COURT.length; }

App.COURT = COURT;
App.drawCourt = drawCourt;
App.clientToSvg = clientToSvg;
App.clampToCourt = clampToCourt;
App.inMyHalf = inMyHalf;
App.inOppHalf = inOppHalf;
App.inBounds = inBounds;

})(window.App);
