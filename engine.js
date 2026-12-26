// Clockwise from right. A mirror's bit toggles its original orientation.
const dirs = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
export function parse(rows) {
  const size = rows.length;
  const cells = rows.join('');
  if (!rows.every((r) => r.length === size) || /[^.#<>^v*@+\/\\]/.test(cells))
    throw Error('Invalid tiles');
  const find = (chars) => Array.from(cells, (c, i) => (chars.includes(c) ? i : -1)).filter((i) => i >= 0);
  const sources = find('>v<^'),
    mirrors = find('/\\'),
    gems = find('*'),
    gates = find('@');
  const source = sources[0];
  if (sources.length !== 1 || !gems.length || ![0, 2].includes(gates.length) || mirrors.length > 14)
    throw Error('Invalid board');
  const bits = Array.from(cells, (_, i) => (mirrors.includes(i) ? 1 << mirrors.indexOf(i) : 0));
  return { size, cells, mirrors, gems, gates, source, bits, dir: '>v<^'.indexOf(cells[source]) };
}

export function trace(board, mask) {
  const { size, cells, gates, source, bits, dir } = board;
  const rays = [[source, dir]];
  const visited = new Set(),
    lit = new Set(),
    paths = [],
    active = new Set();
  while (rays.length) {
    let [pos, d] = rays.pop();
    let x = pos % size,
      y = Math.floor(pos / size);
    const path = [[x, y]];
    paths.push(path);
    while (!visited.has(pos * 4 + d)) {
      visited.add(pos * 4 + d);
      const [dx, dy] = dirs[d];
      x += dx;
      y += dy;
      const out = x < 0 || y < 0 || x >= size || y >= size;
      pos = y * size + x;
      const c = cells[pos];
      if (out || c === '#' || pos === source) {
        const inset = out ? 0.53 : 0.4;
        path.push([x - dx * inset, y - dy * inset]);
        break;
      }
      if (c === '.') continue;
      active.add(pos);
      path.push([x, y]);
      if (c === '*') {
        lit.add(pos);
        break;
      }
      if (c === '+') {
        rays.push([pos, (d + 1) % 4], [pos, (d + 3) % 4]);
        break;
      }
      if (c === '@') {
        const other = gates[1 - gates.indexOf(pos)];
        active.add(other);
        rays.push([other, d]);
        break;
      }
      d ^= (c === '/') !== Boolean(mask & bits[pos]) ? 3 : 1;
    }
  }
  return { lit, paths, active, won: lit.size === board.gems.length };
}

const solutions = new WeakMap();
export function solve(board, mask = 0) {
  if (!solutions.has(board)) {
    const wins = [];
    for (let i = 0; i < 2 ** board.mirrors.length; i++) if (trace(board, i).won) wins.push(i);
    solutions.set(board, wins);
  }
  let best = null;
  for (const win of solutions.get(board)) {
    const moves = board.mirrors.filter((i) => (mask ^ win) & board.bits[i]);
    if (!best || moves.length < best.length) best = moves;
  }
  return best;
}
