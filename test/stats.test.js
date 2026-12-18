const test = require('node:test');
const assert = require('node:assert/strict');
const { scoreAverages } = require('../stats.js');

const now = new Date(2026, 2, 10, 14).getTime();
const round = (correct, date = now) => ({ correct, date, complete: true, key: 'sprint' });

test('days include today and start at local midnight, with equal weight per round', () => {
  const start = new Date(2026, 2, 8).getTime();
  const history = [round(10), round(5), round(0, start), round(25, start - 1)];
  const averages = scoreAverages(history, 3, 10, null, now);
  assert.deepEqual(averages.days, { score: 5, count: 3 });
  assert.deepEqual(averages.attempts, { score: 10, count: 4 });
  assert.deepEqual(scoreAverages(history, 1, 1, null, now), {
    days: { score: 7.5, count: 2 },
    attempts: { score: 10, count: 1 }
  });
});

test('both windows skip early finishes and retries before limiting attempts', () => {
  const history = [
    { ...round(1), complete: false },
    { ...round(2), retry: true },
    { ...round(30), key: 'other' },
    round(8), round(12), round(16)
  ];
  assert.deepEqual(scoreAverages(history, 7, 2, 'sprint', now), {
    days: { score: 12, count: 3 },
    attempts: { score: 10, count: 2 }
  });
  assert.deepEqual(scoreAverages(history, 7, 2, null, now), {
    days: { score: 16.5, count: 4 },
    attempts: { score: 19, count: 2 }
  });
});

test('empty windows are distinct from a zero score and short histories use actual counts', () => {
  const empty = { score: null, count: 0 };
  assert.deepEqual(scoreAverages([], 7, 10, null, now), { days: empty, attempts: empty });
  assert.deepEqual(scoreAverages([round(0, 0)], 7, 10, null, now), {
    days: empty,
    attempts: { score: 0, count: 1 }
  });
});
