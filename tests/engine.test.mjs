import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parse, trace, solve } from '../engine.js';
import { levels } from '../levels.js';

test('mirrors change directions and toggle back', () => {
  const b = parse(['.*.', '>/.', '...']);
  assert.equal(trace(b, 0).won, true);
  assert.equal(trace(b, 1).won, false);
  assert.deepEqual(solve(b, 1), [4]);
  assert.deepEqual(solve(b, 0), []);
});
test('walls stop rays while splitters turn both ways', () => {
  assert.equal(trace(parse(['.*.', '>+.', '.*.']), 0).lit.size, 2);
  assert.equal(trace(parse(['>#*', '...', '...']), 0).lit.size, 0);
});
test('portals preserve direction of incoming light', () => {
  assert.equal(trace(parse(['>@.', '...', '@.*']), 0).won, true);
});
test('revisiting a splitter in a loop always terminates', () => {
  const b = parse(['.v...', '*+.\\.', '.....', '.\\./.', '.....']);
  const result = trace(b, 0);
  assert.equal(result.won, true);
  assert.equal(result.paths.length, 5);
});
test('36 distinct levels are solvable and not initially won', () => {
  assert.equal(levels.length, 36);
  assert.equal(new Set(levels.map((l) => l.join(''))).size, 36);
  for (const rows of levels) {
    const b = parse(rows);
    assert.equal(trace(b, 0).won, false);
    const moves = solve(b);
    assert.ok(moves.length);
    const final = moves.reduce((s, i) => s ^ b.bits[i], 0);
    assert.ok(trace(b, final).won);
    for (const i of moves) assert.equal(trace(b, final ^ b.bits[i]).won, false);
  }
});
test('hints reduce the exact remaining cost even from scrambled boards', () => {
  for (const rows of levels) {
    const b = parse(rows);
    let s = (1 << b.mirrors.length) - 1;
    for (let n = solve(b, s).length; n > 0; n--) {
      const moves = solve(b, s);
      assert.equal(moves.length, n);
      s ^= b.bits[moves[0]];
    }
    assert.equal(trace(b, s).won, true);
  }
});
