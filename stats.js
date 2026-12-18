'use strict';

// Session summaries are stored newest first. Each finished round has equal weight.
function scoreAverages(history, days, attempts, key = null, now = Date.now()) {
  const rounds = history.filter(r => r.complete && !r.retry && (!key || r.key === key));
  const start = new Date(now);
  start.setDate(start.getDate() - days + 1);
  start.setHours(0, 0, 0, 0);

  function summarize(rows) {
    const count = rows.length;
    const score = count ? rows.reduce((sum, r) => sum + r.correct, 0) / count : null;
    return { score, count };
  }

  return {
    days: summarize(rounds.filter(r => r.date >= start && r.date <= now)),
    attempts: summarize(rounds.slice(0, attempts))
  };
}

if (typeof module !== 'undefined') module.exports = { scoreAverages };
