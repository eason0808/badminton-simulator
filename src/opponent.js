window.App = window.App || {};
(function(App){
'use strict';

function setupFreeplay(svg, ballLayer, state, ui, callbacks) {
  function onCourtClick(e) {
    if (state.mode !== 'freeplay') return;
    if (state.isAnimating) return;

    const target = e.target;
    if (target.closest('.player')) return;

    const p = App.clientToSvg(svg, e.clientX, e.clientY);
    if (!App.inBounds(p.x, p.y)) return;

    const hitter = ui.getHitter();
    const shot = ui.getShot();
    const side = ui.getSide();
    const hitterPos = state.players[hitter];

    if (side === 'opp' && hitter.startsWith('me')) return;
    if (side === 'me' && hitter.startsWith('opp')) return;

    let target_ok;
    if (side === 'opp') target_ok = App.inMyHalf(p.y);
    else target_ok = App.inOppHalf(p.y);
    if (!target_ok) {
      ui.flashHint('落點需在對方半場');
      return;
    }

    state.isAnimating = true;
    App.animateShot(ballLayer, hitterPos, p, shot).then(() => {
      state.isAnimating = false;
      if (callbacks.onShotEnd) callbacks.onShotEnd({ hitter, shot, side, landing: p });
    });
  }

  return { onCourtClick };
}

App.setupFreeplay = setupFreeplay;

})(window.App);
