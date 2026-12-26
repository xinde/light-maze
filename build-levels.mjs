import { parse, solve, trace } from './engine.js';
import { writeFileSync } from 'node:fs';
let seed = 64519;
const rand = (n) => Math.floor(n * ((seed = (seed * 16807) % 2147483647) / 2147483647));
const dirs = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
function generate(n, m, splits, gates, turns, fake) {
  const a = Array(n * n).fill('.');
  let d = rand(4),
    off = rand(n - 2) + 1;
  let p = [off * n, off, n * off + n - 1, n * (n - 1) + off][d];
  a[p] = '>v<^'[d];
  const put = (c, i) => {
    if (i === undefined) i = rand(n * n);
    if (a[i] !== '.') return false;
    a[i] = c;
    return true;
  };
  const walk = (p, d) => {
    let [dx, dy] = dirs[d];
    let x = p % n,
      y = Math.floor(p / n),
      valid = [];
    for (; true; ) {
      x += dx;
      y += dy;
      if (x < 0 || y < 0 || x >= n || y >= n) break;
      if (!'. '.includes(a[y * n + x])) break;
      if (a[y * n + x] === '.') valid.push(y * n + x);
    }
    if (!valid.length) return -1;
    const t = valid[rand(valid.length)];
    while (p !== t) {
      p += dy * n + dx;
      a[p] = ' ';
    }
    return t;
  };
  let active = [[p, d]],
    pieces = [];
  const sp = rand(Math.max(1, m - 1));
  while (m || splits || gates) {
    const id = rand(active.length);
    let [p, d] = active.splice(id, 1)[0];
    p = walk(p, d);
    if (p === -1) return;
    if (splits && (m <= sp || !rand(4))) {
      splits--;
      a[p] = '+';
      active.push([p, (d + 3) % 4], [p, (d + 1) % 4]);
    } else if (gates && (!m || !rand(4))) {
      gates--;
      a[p] = '@';
      const j = rand(n * n);
      if (
        !put('@', j) ||
        Math.abs((p % n) - (j % n)) + Math.abs(Math.floor(p / n) - Math.floor(j / n)) < 3
      )
        return;
      active.push([j, d]);
    } else {
      if (!m) return;
      m--;
      a[p] = rand(2) ? '/' : '\\';
      pieces.push(p);
      active.push([p, d ^ (a[p] === '/' ? 3 : 1)]);
    }
  }
  for (let [p, d] of active) {
    p = walk(p, d);
    if (p === -1) return;
    a[p] = '*';
  }
  for (let i = 0; i < turns; i++) {
    const p = pieces.splice(rand(pieces.length), 1)[0];
    a[p] = a[p] === '/' ? '\\' : '/';
  }
  for (let i = 0; i < fake; i++) put(rand(2) ? '/' : '\\');
  for (let i = 0; i < n - 1; i++) put('#');
  const rows = a
    .join('')
    .replaceAll(' ', '.')
    .match(new RegExp('.{' + n + '}', 'g'));
  const b = parse(rows),
    s = solve(b);
  if (s.length !== turns || !trace(b, 0).active.size) return;
  return rows;
}
let levels = [
  ['.....', '././.', '..#..', '>/..#', '...*.'],
  ['.....', '..\\.*', '.#...', '>.\\..', '...#.'],
  ['.....', '.\\./.', '..#..', '.^./*', '.....'],
];
for (let i = 3; i < 36; i++) {
  const ch = Math.floor(i / 9),
    k = i % 9;
  const n = ch === 0 ? (k < 5 ? 5 : 6) : ch === 3 ? 7 : k < 2 ? 5 : k < 6 ? 6 : 7;
  const m = ch === 0 ? k + 1 : ch === 3 ? 5 + k : 2 + k;
  const cnt = Math.min(9, Math.floor(m * 0.8) + 1);
  const splits = ch === 1 || ch === 3 ? (k > 5 ? 2 : 1) : 0;
  const gates = +(ch > 1);
  const turns = Math.min(cnt, Math.ceil(cnt * 0.76));
  let rows;
  for (let j = 0; j < 5e5 && !rows; j++) rows = generate(n, cnt, splits, gates, turns, Math.floor(k / 3));
  if (!rows) throw Error(i);
  levels.push(rows);
}
for (let [i, l] of levels.entries()) console.log(i + 1, solve(parse(l))?.length, l.join(' '));
writeFileSync(
  'levels.js',
  'export const levels = [\n' + levels.map((l) => '  ' + JSON.stringify(l)).join(',\n') + '\n]\n',
);
