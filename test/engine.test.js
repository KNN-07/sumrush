const test = require('node:test');
const assert = require('node:assert/strict');
const { next } = require('../engine.js');

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function operand(text) {
  const [n, d = 1] = text.replace('−', '-').replace(/[()%]/g, '').split('/').map(Number);
  return n / d;
}

function evaluate(prompt) {
  const [left, op, right] = prompt.split(' ');
  const a = operand(left), b = operand(right);
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return a / b;
    case 'of': return a * b / 100;
    default: assert.fail(prompt);
  }
}

test('Sprint uses the specified pairs and reverses them for subtraction and division', () => {
  const ranges = [[17, 17], [23, 23], [7, 7], [39, 39]];
  for (const [op, prompt, answer] of [
    ['+', '17 + 23', 40], ['−', '40 − 23', 17],
    ['×', '7 × 39', 273], ['÷', '273 ÷ 7', 39],
  ]) {
    const q = next({ mode: 'sprint', ops: [op], ranges });
    assert.equal(q.prompt, prompt);
    assert.equal(q.answer, answer);
    assert.equal(q.choices, null);
  }
  assert.equal(next({}, () => 0).prompt, '2 + 2');
  assert.equal(next({}, () => 0.999999).prompt, '1200 ÷ 12');
});

const modes = ['sprint', 'optiver', 'flow', 'estimate', 'sequence', 'odds'];
for (const mode of modes) {
  test(`${mode} returns valid, reproducible problems with randomized answer positions`, () => {
    const rng = seeded(42);
    assert.deepEqual(next({ mode }, rng), next({ mode }, seeded(42)));
    const slots = new Set();
    for (let i = 0; i < 1500; ++i) {
      const q = next({ mode }, i === 0 ? () => 0 : i === 1 ? () => 0.999999 : rng);
      assert.ok(q.category && q.explanation && q.prompt);
      assert.doesNotMatch(q.explanation, /NaN|undefined|Infinity/);
      assert.ok(Number.isFinite(q.answer));
      if (mode === 'sprint') {
        assert.equal(q.choices, null);
        assert.ok(Number.isInteger(q.answer) && q.answer > 0);
        continue;
      }
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.every(Number.isFinite));
      assert.ok(q.choices.includes(q.answer));
      slots.add(q.choices.indexOf(q.answer));
    }
    assert.equal(slots.size, mode === 'sprint' ? 0 : 4);
  });
}

test('All arithmetic answers match the rendered expression and cover the intended topics', () => {
  const rng = seeded(123);
  for (const mode of ['sprint', 'optiver', 'flow']) {
    const topics = new Set();
    for (let i = 0; i < 5000; ++i) {
      const q = next({ mode }, rng);
      assert.doesNotMatch(q.prompt, /[=?]/);
      assert.ok(Math.abs(evaluate(q.prompt) - q.answer) < 1e-9, q.prompt);
      topics.add(q.category);
    }
    for (const topic of ['Addition', 'Subtraction', 'Multiplication', 'Division']) assert.ok(topics.has(topic));
    if (mode !== 'sprint') assert.ok(topics.has('Decimals'));
    if (mode === 'optiver') assert.ok(topics.has('Fractions'));
    if (mode === 'flow') assert.ok(topics.has('Percentages'));
  }
});

test('Estimation always has one strictly closest answer, including at rounding boundaries', () => {
  const rng = seeded(44);
  for (let i = 0; i < 10000; ++i) {
    const q = next({ mode: 'estimate' }, rng);
    const target = evaluate(q.prompt);
    for (const other of q.choices) {
      if (other !== q.answer) assert.ok(Math.abs(other - target) > Math.abs(q.answer - target) + 1e-9, q.prompt);
    }
  }
});

test('Sequences follow a consistent rule through the missing term', () => {
  const rng = seeded(99);
  for (let i = 0; i < 2500; ++i) {
    const q = next({ mode: 'sequence' }, rng);
    assert.match(q.prompt, /, \?$/);
    const values = [...q.prompt.slice(0, -3).split(', ').map(operand), q.answer];
    assert.equal(values.length, 6);
    const gaps = values.slice(1).map((n, j) => n - values[j]);
    const linearGaps = gaps.every((g, j) => g === gaps[0] + j * (gaps[1] - gaps[0]));
    const geometricGaps = [2, 3].some(r => gaps.every((g, j) => g === gaps[0] * r ** j));
    const alternating = gaps.every((g, j) => g === gaps[j % 2]);
    const fibonacci = values.slice(2).every((n, j) => n === values[j] + values[j + 1]);
    assert.ok(linearGaps || geometricGaps || alternating || fibonacci, q.prompt);
  }
});

test('Odds answers agree with enumerated outcomes or expected net payoffs', () => {
  const rng = seeded(2026);
  const sides = [1, 2, 3, 4, 5, 6];
  const pct = (hits, total) => Math.round(1000 * hits / total) / 10;
  for (let i = 0; i < 2000; ++i) {
    const { prompt, answer, category, choices } = next({ mode: 'odds' }, rng);
    assert.ok(prompt.length <= 80);
    assert.match(prompt, /\?$/);
    const [a, b, c, fee] = prompt.match(/\d+/g).map(Number);
    let expected;
    if (prompt.includes('Two fair dice')) {
      const sums = sides.flatMap(x => sides.map(y => x + y));
      expected = pct(sums.filter(sum => sum === a).length, sums.length);
    } else if (prompt.includes('cards')) {
      expected = pct(a * (a - 1), b * (b - 1));
    } else if (prompt.includes('coin')) {
      const flips = Array.from({ length: 2 ** a }, (_, n) => n.toString(2));
      expected = pct(flips.filter(s => s.replace(/0/g, '').length === b).length, flips.length);
    } else if (prompt.includes('chance to win')) {
      expected = (a * b - (100 - a) * c) / 100;
    } else if (prompt.startsWith('Pay')) {
      expected = sides.reduce((sum, n) => sum + b * n - a, 0) / 6;
    } else if (prompt.startsWith('Fair die pays')) {
      expected = sides.reduce((sum, n) => sum + (n <= b ? a : c) - fee, 0) / 6;
    } else assert.fail(prompt);
    if (category === 'Probability') assert.ok(choices.every(x => x >= 0 && x <= 100));
    assert.equal(answer, expected, prompt);
  }
});
