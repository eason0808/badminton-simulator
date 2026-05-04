window.App = window.App || {};
(function(App){
'use strict';

const W = App.COURT.width;
const NET = App.COURT.netY;
const L = App.COURT.length;

const myFront  = (xRatio = 0.5) => ({ x: W * xRatio, y: NET + 180 });
const myMid    = (xRatio = 0.5) => ({ x: W * xRatio, y: NET + 330 });
const myBack   = (xRatio = 0.5) => ({ x: W * xRatio, y: NET + 480 });
const oppMid   = (xRatio = 0.5) => ({ x: W * xRatio, y: NET - 320 });
const oppBack  = (xRatio = 0.5) => ({ x: W * xRatio, y: 200 });

const initialAttackByOpp = {
  opp1: oppBack(0.3),
  opp2: { x: W * 0.5, y: NET - 200 },
  me1:  myMid(0.3),
  me2:  myMid(0.7),
};

const initialDefByOpp = {
  opp1: { x: W * 0.3, y: NET - 200 },
  opp2: { x: W * 0.7, y: NET - 200 },
  me1:  myMid(0.3),
  me2:  myMid(0.7),
};

const initialFrontAttackByOpp = {
  opp1: { x: W * 0.5, y: NET - 130 },
  opp2: oppBack(0.5),
  me1:  myMid(0.3),
  me2:  myMid(0.7),
};

const SCENARIOS = [
  {
    id: 'smash-straight',
    title: '對手後場直線殺球',
    desc: '對手 1 在左後場直線殺到你方左半中場。',
    shot: 'smash',
    initial: initialAttackByOpp,
    fromKey: 'opp1',
    landing: { x: W * 0.28, y: NET + 280 },
    ideal: [ myMid(0.25), myMid(0.75) ],
    formation: '平行防守',
    explain: '對手殺球時雙方應採平行站位 (兩人並排), 各守一半場區, 重心壓低、拍面在身前準備接殺。',
  },
  {
    id: 'smash-cross',
    title: '對手後場斜線殺球',
    desc: '對手 1 從左後場斜殺到你方右半中場。',
    shot: 'smash',
    initial: initialAttackByOpp,
    fromKey: 'opp1',
    landing: { x: W * 0.72, y: NET + 280 },
    ideal: [ myMid(0.25), myMid(0.75) ],
    formation: '平行防守',
    explain: '不論直線斜線, 接殺一律平行站位; 斜線殺球比直線慢, 站位重心可略前。',
  },
  {
    id: 'drop-straight',
    title: '對手後場切球到你前場',
    desc: '對手 2 從右後場切到你方右前場。',
    shot: 'drop',
    initial: { ...initialAttackByOpp, opp2: oppBack(0.7) },
    fromKey: 'opp2',
    landing: { x: W * 0.72, y: NET + 110 },
    ideal: [ myFront(0.7), myBack(0.4) ],
    formation: '前後攻擊',
    explain: '對手切球落於你前場, 應由近側球員上前撲/搓, 隊友迅速退到後場補位形成前後攻擊站位。',
  },
  {
    id: 'clear-straight',
    title: '對手後場高遠到你後場',
    desc: '對手 1 起一拍高遠到你方左後場。',
    shot: 'clear',
    initial: initialDefByOpp,
    fromKey: 'opp1',
    landing: { x: W * 0.25, y: NET + 470 },
    ideal: [ { x: W * 0.30, y: NET + 470 }, { x: W * 0.6, y: NET + 200 } ],
    formation: '前後攻擊',
    explain: '對手起高給你, 你方轉攻擊: 接球者退到後場準備殺/吊, 隊友立即前移形成前後站位。',
  },
  {
    id: 'drive-mid',
    title: '對手平抽到你左中',
    desc: '對手 2 平抽腰帶到你方左半中場。',
    shot: 'drive',
    initial: initialDefByOpp,
    fromKey: 'opp2',
    landing: { x: W * 0.28, y: NET + 240 },
    ideal: [ myMid(0.25), myMid(0.75) ],
    formation: '平行中場',
    explain: '平抽球速快, 雙方平行中場守住, 拍面舉高在身前隨時反抽。',
  },
  {
    id: 'net-shot',
    title: '對手網前搓小球',
    desc: '對手前場搓一個極短的網前球到你方左前。',
    shot: 'net',
    initial: initialFrontAttackByOpp,
    fromKey: 'opp1',
    landing: { x: W * 0.25, y: NET + 70 },
    ideal: [ myFront(0.25), myBack(0.55) ],
    formation: '前後攻擊',
    explain: '前場小球由近側球員上前撲或回搓, 隊友退到後場補位; 切忌兩人都壓網。',
  },
  {
    id: 'push-back',
    title: '對手前場推後場',
    desc: '對手前場壓網突然推到你方右後。',
    shot: 'push',
    initial: initialFrontAttackByOpp,
    fromKey: 'opp1',
    landing: { x: W * 0.72, y: NET + 440 },
    ideal: [ { x: W * 0.7, y: NET + 470 }, { x: W * 0.4, y: NET + 200 } ],
    formation: '前後攻擊',
    explain: '對手推後場想打亂你站位, 後場接球者主動退接準備殺/切, 隊友前移補網, 維持前後攻擊。',
  },
  {
    id: 'kill-net',
    title: '對手撲球下壓',
    desc: '對手在你方網前撲球, 球速極快下壓到中場。',
    shot: 'kill',
    initial: { ...initialFrontAttackByOpp, opp1: { x: W * 0.5, y: NET - 90 } },
    fromKey: 'opp1',
    landing: { x: W * 0.5, y: NET + 200 },
    ideal: [ myMid(0.25), myMid(0.75) ],
    formation: '平行近身防守',
    explain: '對手撲球, 你方反應時間極短: 立刻平行近身, 拍面舉高在臉前格擋, 重心穩。',
  },
  {
    id: 'smash-body',
    title: '對手追身殺球',
    desc: '對手後場直接殺向你方中央追身位置。',
    shot: 'smash',
    initial: initialAttackByOpp,
    fromKey: 'opp1',
    landing: { x: W * 0.5, y: NET + 240 },
    ideal: [ myMid(0.3), myMid(0.7) ],
    formation: '平行防守',
    explain: '追身殺球的關鍵是平行站位 + 拍面護住身體中線; 兩人平均距離不要重疊也不要太開。',
  },
  {
    id: 'drop-cross',
    title: '對手後場斜切',
    desc: '對手 1 從左後場斜切到你方右前。',
    shot: 'drop',
    initial: initialAttackByOpp,
    fromKey: 'opp1',
    landing: { x: W * 0.72, y: NET + 110 },
    ideal: [ myFront(0.7), myBack(0.35) ],
    formation: '前後攻擊',
    explain: '斜切讓你左右拉扯; 右側球員上前接搓, 左側球員退後場守, 不要兩人都跑去同邊。',
  },
];

App.SCENARIOS = SCENARIOS;

})(window.App);
