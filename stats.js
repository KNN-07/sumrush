'use strict';

// Session summaries are stored newest first. Each finished round has equal weight.
function completedRounds(history, key) {
  return history.filter(r => r.complete && !r.retry && (!key || r.key === key));
}

function summarizeScores(rows) {
  const count = rows.length;
  const score = count ? rows.reduce((sum, r) => sum + r.correct, 0) / count : null;
  return { score, count };
}

function scoreAverages(history, days, attempts, key = null, now = Date.now()) {
  const rounds = completedRounds(history, key);
  const start = new Date(now);
  start.setDate(start.getDate() - days + 1);
  start.setHours(0, 0, 0, 0);

  return {
    days: summarizeScores(rounds.filter(r => r.date >= start && r.date <= now)),
    attempts: summarizeScores(rounds.slice(0, attempts))
  };
}

function scoreTrend(history, key = null) {
  const rounds = completedRounds(history, key);
  const points = [];
  // Group from the newest round, then display the oldest group on the left.
  for (let start = 0; start < Math.min(70, rounds.length); start += 10) {
    const group = rounds.slice(start, start + 10);
    const { score, count } = summarizeScores(group);
    points.push({ first: start + 1, last: start + count, score, partial: count < 10,
      scores: group.map(r => r.correct) });
  }
  return { points: points.reverse(), total: rounds.length };
}

if (typeof module !== 'undefined') module.exports = { scoreAverages, scoreTrend };
