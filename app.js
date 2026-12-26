import { parse, trace, solve } from './engine.js';
import { levels } from './levels.js';
import { mount, paint, miniature } from './art.js';

const $ = (id) => document.getElementById(id);
const dialog = document.querySelector('dialog');
const chapters = ['折光初境', '分光回廊', '星门穿梭', '群星交汇'];
const storageKey = 'light-maze:v1';
const safeRead = () => {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
};
const save = safeRead();
let level = Number.isInteger(save.level) && levels[save.level] ? save.level : 0;
const best = levels.map((_, i) =>
  Number.isSafeInteger(save.best?.[i]) && save.best[i] > 0 ? save.best[i] : 0,
);
let audio = save.audio !== false;
let context, board, mask, history, won, nextDelay;
const par = levels.map(() => 0);
function store() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ level, best, audio, history }));
  } catch {}
}
function ping(freq = 580, duration = 0.13) {
  if (!audio || !window.AudioContext) return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const osc = context.createOscillator(),
      gain = context.createGain(),
      now = context.currentTime;
    osc.frequency.value = freq;
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + duration);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(context.destination);
    osc.start();
    osc.stop(now + duration);
  } catch {}
}
function showAudio() {
  $('audio').setAttribute('aria-label', audio ? '关闭音效' : '开启音效');
  $('audio').innerHTML = '<svg><use href="#' + (audio ? 'soundOn' : 'soundOff') + '"/></svg>';
}
$('audio').onclick = () => {
  audio = !audio;
  showAudio();
  store();
  ping();
};

function open(title, markup) {
  clearTimeout(nextDelay);
  $('title').textContent = title;
  $('content').innerHTML = markup;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
$('dismiss').onclick = () => dialog.close();
dialog.onclick = (event) => {
  const rect = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom)
  )
    dialog.close();
};
function instruct() {
  if (won) return '所有宝石已点亮';
  if (level === 0 && !history.length && !best[0]) return '点击金圈里的镜子，点亮紫色宝石';
  if (level === 9) return '绿色分光器让光束向左右两侧分开';
  if (level === 18) return '光束穿过粉色星门后保持原方向';
  if (level === 27) return '利用分光器和星门，点亮所有宝石';
  if (!history.length && level < 3) return '点击镜子旋转 90°，引导光束点亮宝石';
  const record = best[level] ? '  ·  个人最佳 ' + best[level] + ' 步' : '';
  return '最少 ' + par[level] + ' 步通关' + record;
}
function highlight(index) {
  document.getElementById('button' + index)?.classList.add('point');
}
function refresh() {
  clearTimeout(nextDelay);
  document.querySelector('.point')?.classList.remove('point');
  const state = trace(board, mask);
  won = state.won;
  paint(board, mask, state);
  $('steps').textContent = history.length;
  $('count').textContent = state.lit.size + ' / ' + board.gems.length;
  $('undo').disabled = !history.length;
  $('restart').disabled = !history.length;
  $('tip').textContent = instruct();
  if (won) {
    best[level] = Math.min(best[level] || Infinity, history.length);
    $('guide').innerHTML = '<svg><use href="#jewel"/></svg>结算';
    nextDelay = setTimeout(finish, 560);
  } else {
    $('guide').innerHTML = '<svg><use href="#hint"/></svg>提示';
    if (!level && !history.length && !best[0]) highlight(solve(board)[0]);
  }
  store();
}
function turn(i) {
  if (won || dialog.open) return;
  history.push(i);
  mask ^= board.bits[i];
  refresh();
  if (won) ping(900, 0.65);
  else ping();
}
function load(index, moves = []) {
  dialog.close();
  level = index;
  board = parse(levels[level]);
  par[level] = solve(board).length;
  history = Array.isArray(moves) && moves.every((i) => Number.isInteger(i) && board.bits[i]) ? moves : [];
  mask = history.reduce((mask, i) => mask ^ board.bits[i], 0);
  $('num').textContent = String(level + 1).padStart(2, '0');
  $('chapter').textContent = chapters[Math.floor(level / 9)];
  mount(board, $('board'), turn);
  refresh();
}
function finish() {
  const completed = best.filter(Boolean).length;
  const next = level === levels.length - 1 ? best.indexOf(0) : level + 1;
  open(
    '第 ' + (level + 1) + ' 关 · ' + chapters[Math.floor(level / 9)],
    `
    <div class="win">
      ${miniature('*')}
      <strong>${history.length === par[level] ? '完美折光' : '宝石已点亮'}</strong>
      <p>用了 ${history.length} 步　·　最少 ${par[level]} 步　·　最佳 ${best[level]} 步</p>
      <p>${completed === levels.length ? '恭喜，36 座迷阵全部解开！' : '已通关 ' + completed + ' / ' + levels.length}</p>
      <footer><button id="again">再玩一次</button>
      <button class="primary" id="next">${next === -1 ? '返回选关' : next > level ? '下一关' : '继续挑战'}</button></footer>
    </div>`,
  );
  $('again').onclick = () => load(level);
  $('next').onclick = () => (next < 0 ? choose() : load(next));
}
$('undo').onclick = () => {
  if (!history.length) return;
  mask ^= board.bits[history.pop()];
  ping(325);
  refresh();
};
$('restart').onclick = () => {
  ping(380);
  load(level);
};
$('guide').onclick = () => {
  if (won) return finish();
  const moves = solve(board, mask);
  const { active } = trace(board, mask);
  highlight(moves.find((i) => active.has(i)) ?? moves[0]);
  $('tip').textContent = '旋转金色圈内的镜子，还需 ' + moves.length + ' 步';
  ping(740);
};
function choose() {
  open(
    '选择关卡',
    chapters
      .map((name, ch) => {
        const start = ch * 9;
        const progress = best.slice(start, start + 9).filter(Boolean).length;
        const options = levels
          .slice(start, start + 9)
          .map((_, k) => {
            const i = start + k;
            return `<button data-index="${i}" class="${i === level ? 'current ' : ''}${best[i] ? 'done' : ''}"
        aria-label="第 ${i + 1} 关${best[i] ? '，最佳 ' + best[i] + ' 步' : ''}">${String(i + 1).padStart(2, '0')}${best[i] ? '<small>✓</small>' : ''}</button>`;
          })
          .join('');
        return `<h3>${name}<span>${progress} / 9</span></h3><div class="levels">${options}</div>`;
      })
      .join('') + '<button class="primary" id="continue">继续当前关卡</button>',
  );
  $('continue').onclick = () => dialog.close();
  document.querySelectorAll('[data-index]').forEach(
    (el) =>
      (el.onclick = () => {
        const i = Number(el.dataset.index);
        if (i === level) dialog.close();
        else load(i);
      }),
  );
}
$('select').onclick = choose;
$('how').onclick = () => {
  const rules = [
    ['source', '光源持续发出金色光束。'],
    ['mirror', '点击蓝色镜面旋转 90°，改变光路。每次旋转算一步。'],
    ['*', '同时点亮所有紫色宝石即可通关。宝石会吸收光束。'],
    ['#', '墙壁会挡住光束。'],
    ['+', '分光器把光束分为两束，分别向左、向右转弯。'],
    ['@', '光束从另一扇星门沿原方向射出。'],
  ];
  open(
    '玩法说明',
    rules.map(([key, desc]) => '<div class="rule">' + miniature(key) + desc + '</div>').join('') +
      '<button class="primary" id="go">知道了</button>',
  );
  $('go').onclick = () => dialog.close();
};

for (let i = 0; i < 145; i++) {
  const star = document.createElement('i');
  const size = i % 19 === 0 ? 3 : Math.random() * 1.5 + 1;
  if (size === 3) star.className = 'big';
  star.style.cssText = `left:${Math.random() * 99}%;top:${Math.random() * 99}%;width:${size}px;height:${size}px;opacity:${0.16 + Math.random() * 0.62}`;
  $('sky').append(star);
}
showAudio();
load(level, save.history);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
