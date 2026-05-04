window.App = window.App || {};
(function(App){
'use strict';

const SHOT_TYPES = {
  smash:  { label: '殺球',       duration: 420, arc: 'flat',  color: '#ff5b6e' },
  drop:   { label: '切球/吊球',  duration: 720, arc: 'curve', color: '#f5a524' },
  clear:  { label: '高遠球',     duration: 900, arc: 'high',  color: '#4ea1ff' },
  drive:  { label: '平抽/腰帶',  duration: 480, arc: 'flat',  color: '#ec6cf3' },
  net:    { label: '網前小球',   duration: 600, arc: 'curve', color: '#9eff7e' },
  push:   { label: '推球',       duration: 540, arc: 'flat',  color: '#ffe082' },
  kill:   { label: '撲球',       duration: 380, arc: 'flat',  color: '#ff8a65' },
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function midPoint(from, to, arc) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  if (arc === 'flat') return { x: mx, y: my };
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const offset = arc === 'high' ? 90 : 50;
  return { x: mx + nx * offset, y: my + ny * offset };
}

function bezier(t, from, ctrl, to) {
  const u = 1 - t;
  return {
    x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x,
    y: u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y,
  };
}

function animateShot(ballLayer, from, to, shotKey) {
  const def = SHOT_TYPES[shotKey] || SHOT_TYPES.clear;
  const ctrl = midPoint(from, to, def.arc);

  const trail = document.createElementNS(SVG_NS, 'path');
  trail.setAttribute('class', 'shot-trail');
  trail.setAttribute('stroke', def.color);
  trail.setAttribute('opacity', '0.7');
  trail.setAttribute('d', `M ${from.x} ${from.y} Q ${ctrl.x} ${ctrl.y} ${to.x} ${to.y}`);
  ballLayer.appendChild(trail);

  const ball = document.createElementNS(SVG_NS, 'circle');
  ball.setAttribute('class', 'ball');
  ball.setAttribute('r', 9);
  ball.setAttribute('cx', from.x);
  ball.setAttribute('cy', from.y);
  ballLayer.appendChild(ball);

  const landing = document.createElementNS(SVG_NS, 'circle');
  landing.setAttribute('class', 'landing-marker');
  landing.setAttribute('r', 22);
  landing.setAttribute('cx', to.x);
  landing.setAttribute('cy', to.y);
  landing.setAttribute('opacity', '0');
  ballLayer.appendChild(landing);

  return new Promise((resolve) => {
    const start = performance.now();
    const dur = def.duration;
    function frame(now) {
      const t = Math.min(1, (now - start) / dur);
      const p = bezier(t, from, ctrl, to);
      ball.setAttribute('cx', p.x);
      ball.setAttribute('cy', p.y);
      landing.setAttribute('opacity', String(t * 0.9));
      if (t < 1) requestAnimationFrame(frame);
      else {
        setTimeout(() => {
          ball.remove();
          trail.style.transition = 'opacity 0.5s';
          trail.style.opacity = '0';
          landing.style.transition = 'opacity 0.6s';
          landing.style.opacity = '0';
          setTimeout(() => { trail.remove(); landing.remove(); }, 600);
        }, 700);
        resolve();
      }
    }
    requestAnimationFrame(frame);
  });
}

function clearBallLayer(ballLayer) {
  while (ballLayer.firstChild) ballLayer.removeChild(ballLayer.firstChild);
}

App.SHOT_TYPES = SHOT_TYPES;
App.animateShot = animateShot;
App.clearBallLayer = clearBallLayer;

})(window.App);
