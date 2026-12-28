const test = require('node:test');
const assert = require('node:assert/strict');
const { retainedHistory, scoreAverages, scoreTrend } = require('../stats.js');

const now = new Date(2026, 2, 10, 14).getTime();
const round = (correct, date = now) => ({ correct, date, complete: true, key: 'sprint' });

test('history retains more than 120 scores but only the latest 10 reviews', () => {
  const history = Array.from({ length: 500 }, (_, i) => ({ ...round(i), items: [i] }));
  const kept = retainedHistory(history);
  assert.equal(kept.length, 500);
  assert.deepEqual(kept.filter(r => r.items), history.slice(0, 10));
  assert.deepEqual(scoreAverages(kept, 7, 500).attempts, { score: 249.5, count: 500 });
});

test('history fits exactly 2 MB of UTF-16 JSON and evicts the oldest sessions first', () => {
  const newest = { ...round(3), items: ['×'] };
  const older = round(2);
  const history = [newest, older];
  newest.items.push('😀');
  newest.items[0] += 'a'.repeat(1024 * 1024 - JSON.stringify(history).length);
  assert.deepEqual(retainedHistory([...history, round(1)]), history);
  newest.items[0] += 'a';
  assert.deepEqual(retainedHistory([...history, round(1)]), [newest]);
});

test('an oversized review keeps the score and leaves the original answers intact', () => {
  const newest = { ...round(2), items: ['a'.repeat(1024 * 1024)] };
  const kept = retainedHistory([newest, round(1)]);
  assert.deepEqual(JSON.parse(JSON.stringify(kept)), [round(2), round(1)]);
  assert.equal(newest.items.length, 1);
});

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

test('trend groups from the newest round and puts the partial group on the left', () => {
  const history = Array.from({ length: 27 }, (_, i) => round(i + 1));
  const { points, total } = scoreTrend(history);
  assert.equal(total, 27);
  assert.deepEqual(points.map(({ first, last, score, partial }) => [first, last, score, partial]), [
    [21, 27, 24, true], [11, 20, 15.5, false], [1, 10, 5.5, false]
  ]);
  assert.deepEqual(points[0].scores, [21, 22, 23, 24, 25, 26, 27]);
  assert.equal(points[2].score, scoreAverages(history, 7, 10).attempts.score);
  assert.equal(history[0].correct, 1);
});

test('trend excludes retries, early finishes and other setups before taking the latest 70', () => {
  const history = [
    { ...round(90), complete: false }, { ...round(91), retry: true }, { ...round(92), key: 'other' },
    ...Array.from({ length: 85 }, (_, i) => round(i + 1))
  ];
  const { points, total } = scoreTrend(history, 'sprint');
  assert.equal(total, 85);
  assert.equal(points.length, 7);
  assert.ok(points.every(p => !p.partial && p.scores.length === 10));
  assert.deepEqual(points.flatMap(p => p.scores).sort((a, b) => a - b), Array.from({ length: 70 }, (_, i) => i + 1));
});

test('trend distinguishes no matches, one score of zero, and one full group', () => {
  assert.deepEqual(scoreTrend([round(1)], 'other'), { total: 0, points: [] });
  assert.deepEqual(scoreTrend([round(0)]).points, [
    { first: 1, last: 1, score: 0, partial: true, scores: [0] }
  ]);
  const { points } = scoreTrend(Array(10).fill(round(8)));
  assert.equal(points.length, 1);
  assert.equal(points[0].partial, false);
  assert.equal(points[0].score, 8);
});
