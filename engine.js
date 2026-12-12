// A question is self-contained, so review and retries never need the original RNG.
const MathEngine = (() => {
  const operators = ['+', '−', '×', '÷'];
  const ranges = [[2, 100], [2, 100], [2, 12], [2, 100]];
  const names = { '+': 'Addition', '−': 'Subtraction', '×': 'Multiplication', '÷': 'Division' };
  const clean = n => Number(n.toFixed(6)) || 0;
  const fmt = n => String(clean(n)).replace('-', '−');
  const signed = n => `${n < 0 ? '−' : '+'} ${fmt(Math.abs(n))}`;
  const percent = (hits, total) => Math.round(hits * 1000 / total) / 10;
  const positive = n => n > 0;

  function next(config = {}, rng = Math.random) {
    const mode = config.mode || 'sprint';
    const int = (low, high) => low + Math.floor(rng() * (high - low + 1));
    const pick = values => values[int(0, values.length - 1)];
    function shuffle(values) {
      for (let i = values.length - 1; i > 0; --i) {
        const j = int(0, i);
        [values[i], values[j]] = [values[j], values[i]];
      }
      return values;
    }

    // First draw from likely errors, then use near misses on the same numeric scale.
    // Finite pools keep generation bounded even with a constant test RNG.
    function question(prompt, result, explanation, category, step = 1, errors = [], allow = () => true) {
      const answer = clean(result);
      let choices = null;
      if (mode !== 'sprint') {
        const offsets = shuffle([-1, 1, -2, 2, -3, 3, -5, 5, -10, 10]);
        const candidates = [...shuffle(errors), ...offsets.map(n => answer + n * step)];
        const wrong = [...new Set(candidates.map(clean))].filter(x => x !== answer && allow(x));
        choices = shuffle([answer, ...wrong.slice(0, 3)]);
      }
      return { prompt, answer, choices, explanation, category };
    }

    function basic(op, a, b, category = names[op]) {
      const prompt = `${fmt(a)} ${op} ${b < 0 ? `(${fmt(b)})` : fmt(b)}`;
      if (op === '+' || op === '−') {
        const change = op === '+' ? b : -b;
        const answer = a + change;
        const round = Math.round(change / 10) * 10;
        const rest = change - round;
        const explanation = round && rest
          ? `${fmt(a)} ${signed(round)} = ${fmt(a + round)}. Then ${fmt(a + round)} ${signed(rest)} = ${fmt(answer)}.`
          : `Check by reversing it. ${fmt(answer)} ${signed(-change)} = ${fmt(a)}.`;
        return question(prompt, answer, explanation, category, pick([1, 10]));
      }
      if (op === '÷') {
        const answer = a / b;
        return question(prompt, answer, `Check with multiplication. ${fmt(b)} × ${fmt(answer)} = ${fmt(a)}.`, category, 1, [], positive);
      }
      const answer = a * b;
      const [large, small] = Math.abs(a) >= Math.abs(b) ? [a, b] : [b, a];
      const round = Math.round(large / 10) * 10;
      const rest = large - round;
      const explanation = round && rest
        ? `${fmt(large)} = ${fmt(round)} ${signed(rest)}. Multiply both parts by ${fmt(small)} to get ${fmt(round * small)} ${signed(rest * small)} = ${fmt(answer)}.`
        : `Check by dividing. ${fmt(answer)} ÷ ${fmt(small)} = ${fmt(large)}.`;
      return question(prompt, answer, explanation, category, pick([Math.abs(small), 10, 1]), [], positive);
    }

    function sprint() {
      const op = pick(config.ops || operators);
      const start = op === '+' || op === '−' ? 0 : 2;
      const bounds = config.ranges || ranges;
      const a = int(...bounds[start]);
      const b = int(...bounds[start + 1]);
      if (op === '−') return basic(op, a + b, b);
      if (op === '÷') return basic(op, a * b, a);
      return basic(op, a, b);
    }

    function whole() {
      const op = pick(operators);
      if (op === '×' || op === '÷') {
        const a = int(3, 15);
        const b = int(7, op === '×' ? 39 : 65);
        return op === '×' ? basic(op, a, b) : basic(op, a * b, a);
      }
      const a = int(27, 320) * (rng() < 0.15 ? -1 : 1);
      return basic(op, a, int(15, 179));
    }

    function decimal() {
      const op = pick(operators);
      const category = 'Decimals';
      if (op === '+' || op === '−') {
        const a = int(18, 429) * 10;
        const b = int(45, 1679);
        const result = op === '+' ? a + b : a - b;
        return question(`${fmt(a / 100)} ${op} ${fmt(b / 100)}`, result / 100,
          `In hundredths, ${a} ${op} ${b} = ${fmt(result)}. Divide by 100 to get ${fmt(result / 100)}.`,
          category, pick([0.01, 0.1, 1]));
      }
      const a = int(11, 89);
      const b = pick([2, 3, 4, 5, 6, 8, 12, 15, 25]);
      if (op === '÷') {
        return question(`${fmt(a * b / 100)} ÷ ${fmt(b / 10)}`, a / 10,
          `Multiply both numbers by 100. ${a * b} ÷ ${b * 10} = ${fmt(a / 10)}.`, category, pick([0.1, 0.2, 0.5]), [], positive);
      }
      return question(`${fmt(a / 10)} × ${fmt(b / 10)}`, a * b / 100,
        `${a} × ${b} = ${a * b}. Move the decimal two places left to get ${fmt(a * b / 100)}.`, category,
        pick([0.01, 0.1, b / 100]), [], positive);
    }

    function fraction() {
      const [n, d] = pick([[1, 2], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 8], [7, 8]]);
      const part = `${n}/${d}`;
      const k = int(3, 24);
      const op = pick(['×', '×', '÷', '+', '−']);
      if (op === '×') {
        return question(`${part} × ${k * d}`, k * n,
          `Divide ${k * d} by ${d} to get ${k}, then multiply by ${n} to get ${k * n}.`,
          'Fractions', pick([1, n]), [], positive);
      }
      if (op === '÷') {
        return question(`${k * n} ÷ (${part})`, k * d,
          `Multiply by the reciprocal. ${k * n} × ${d}/${n} = ${k * d}.`, 'Fractions', pick([1, d]), [], positive);
      }
      const other = d === 8 ? 4 : d * 2;
      const m = 2 * int(0, other / 2 - 1) + 1;
      const common = Math.max(d, other);
      const a = n * common / d, b = m * common / other;
      const result = op === '+' ? a + b : a - b;
      return question(`${part} ${op} ${m}/${other}`, result / common,
        `Use a common denominator. ${a}/${common} ${op} ${b}/${common} = ${fmt(result)}/${common} = ${fmt(result / common)}.`,
        'Fractions', 1 / common);
    }

    function percentage() {
      const p = pick([5, 10, 12.5, 15, 20, 25, 30, 35, 40, 60, 75]);
      const a = int(4, 65) * (p === 12.5 ? 8 : 10);
      const answer = p * a / 100;
      const explanation = p === 12.5 ? `12.5% is one eighth. ${a} ÷ 8 = ${answer}.`
        : `1% of ${a} is ${fmt(a / 100)}. Multiply by ${p} to get ${fmt(answer)}.`;
      return question(`${p}% of ${a}`, answer, explanation, 'Percentages', pick([1, 5, a / 100]), [], positive);
    }

    function estimate() {
      const type = int(0, 2);
      let prompt, exact, hint, dividend, divisor;
      if (type === 0) {
        const a = int(117, 897), b = int(17, 89);
        prompt = `${a} × ${b}`;
        exact = a * b;
        const round = Math.round(b / 10) * 10;
        hint = round === b ? `${a} × ${b / 10} = ${exact / 10}. Multiply by 10 to get ${exact}.`
          : `${a} × ${round} = ${a * round}. Adjust by ${signed(a * (b - round))} to get ${exact}.`;
      } else if (type === 1) {
        dividend = int(3141, 9876);
        divisor = int(13, 91);
        prompt = `${dividend} ÷ ${divisor}`;
        exact = dividend / divisor;
      } else {
        const p = int(13, 87), a = int(327, 3973);
        prompt = `${p}% of ${a}`;
        exact = p * a / 100;
        hint = `1% is ${fmt(a / 100)}. Multiply by ${p} to get ${fmt(exact)}.`;
      }
      // Space choices about 5–10% apart. Reject any tied alternative.
      const unit = 10 ** (Math.floor(Math.log10(exact)) - 1);
      const step = unit * (exact >= 50 * unit ? 5 : exact >= 20 * unit ? 2 : 1);
      const answer = Math.round(exact / step) * step;
      const explanation = type === 1
        ? `Multiply back. ${answer} × ${divisor} = ${answer * divisor}, the closest product to ${dividend}.`
        : `${hint} Nearest choice is ${answer}.`;
      const nearby = [-3, -2, -1, 1, 2, 3].map(n => answer + n * step);
      return question(prompt, answer, explanation, 'Estimation', step, nearby,
        n => n > 0 && Math.abs(n - exact) > Math.abs(answer - exact) + 1e-8);
    }

    function sequence() {
      const type = int(0, 5);
      const a = int(2, 19), b = int(2, 9), delta = int(1, 5);
      let values, explanation;
      const series = fn => Array.from({ length: 6 }, (_, i) => fn(i));
      switch (type) {
        case 0: {
          const d = rng() < 0.5 ? -b : b;
          values = series(i => a + i * d);
          explanation = `Each step is ${signed(d)}.`;
          break;
        }
        case 1:
          values = series(i => a + i * b + i * (i - 1) * delta / 2);
          explanation = `The gaps grow by ${delta} each time. The next gap is ${b + 4 * delta}.`;
          break;
        case 2: {
          const d = rng() < 0.5 && a !== delta ? -delta : delta;
          values = series(i => (a + d) * 2 ** i - d);
          explanation = `Double the previous term, then ${d > 0 ? 'add' : 'subtract'} ${delta}.`;
          break;
        }
        case 3: {
          const rise = b + delta;
          values = series(i => a + Math.floor(i / 2) * delta + (i % 2) * rise);
          explanation = `Alternate + ${rise} and − ${b}. Next is + ${rise}.`;
          break;
        }
        case 4:
          values = [a, a + b];
          while (values.length < 6) values.push(values.at(-1) + values.at(-2));
          explanation = `Add the last two terms. ${values[3]} + ${values[4]} = ${values[5]}.`;
          break;
        case 5: {
          const ratio = int(2, 3);
          values = series(i => a * ratio ** i);
          explanation = `Multiply each term by ${ratio}. ${values[4]} × ${ratio} = ${values[5]}.`;
          break;
        }
      }
      const answer = values.pop();
      const last = values[4];
      return question(`${values.map(fmt).join(', ')}, ?`, answer, explanation, 'Sequences',
        Math.max(1, Math.round(Math.abs(answer) / 20)),
        [2 * last - values[3], last + b, 2 * last, answer + delta, answer - delta], n => !values.includes(n));
    }

    function odds() {
      const type = int(0, 5);
      if (type === 0) {
        const sum = int(2, 12);
        const hits = 6 - Math.abs(7 - sum);
        const answer = percent(hits, 36);
        return question(`Two fair dice. Chance of a sum of ${sum} (% to 1 decimal)?`, answer,
          `${hits} of the 36 equally likely pairs give ${sum}. That’s about ${answer}%.`,
          'Probability', 2.8, [1, 2, 3, 4, 5, 6].map(n => percent(n, 36)));
      }
      if (type === 1) {
        const r = int(3, 12), total = r + int(3, 12);
        const answer = percent(r * (r - 1), total * (total - 1));
        return question(`${r} of ${total} cards are red. Draw 2 without replacement. Both red (% to 1 decimal)?`,
          answer, `After one red, ${r - 1} of ${total - 1} are red. ${r}/${total} × ${r - 1}/${total - 1} ≈ ${answer}%.`,
          'Probability', 2.5, [percent(r * r, total * total), percent(r, total), percent(r * (r - 1), total * total)]);
      }
      if (type === 2) {
        const n = int(3, 7), hits = int(1, n - 1);
        let ways = 1;
        for (let j = 1; j <= hits; j++) ways = ways * (n + 1 - j) / j;
        const total = 2 ** n;
        const answer = percent(ways, total);
        return question(`${n} fair coin flips. Chance of exactly ${hits} ${hits === 1 ? 'head' : 'heads'} (% to 1 decimal)?`,
          answer, `Choose ${hits} of ${n} positions for heads. ${ways} out of ${total} outcomes qualify, about ${answer}%.`,
          'Probability', 3.1, [1, n, ways - 1, ways + 1, ways + 2].map(x => percent(x, total)));
      }
      if (type === 3) {
        const win = int(2, 15) * 5, loss = int(2, 12) * 5, p = int(1, 9) * 10;
        const gain = win * p / 100, cost = loss * (100 - p) / 100, answer = gain - cost;
        return question(`${p}% chance to win ${win}, otherwise lose ${loss}. Expected net gain?`, answer,
          `${p}% × ${win} − ${100 - p}% × ${loss} = ${gain} − ${cost} = ${fmt(answer)}.`,
          'Expected value', 2.5, [gain, -cost, -answer, answer + 5, answer - 5]);
      }
      if (type === 4) {
        const factor = int(2, 12), cost = int(2, 32);
        const answer = 3.5 * factor - cost;
        return question(`Pay ${cost} to roll a fair die. It pays ${factor} × the roll. Expected net gain?`, answer,
          `The mean roll is 3.5. ${factor} × 3.5 − ${cost} = ${fmt(answer)}.`, 'Expected value',
          factor / 2, [3 * factor - cost, 4 * factor - cost, 3.5 * factor, answer + 1, answer - 1]);
      }
      const count = int(1, 5), payout = int(2, 15) * 6, fee = int(2, 35);
      const answer = payout * count / 6 - fee;
      return question(`Fair die pays ${payout} on a roll ≤ ${count}, else 0. Entry costs ${fee}. Expected net gain?`,
        answer, `${count} of 6 rolls pay out. ${count}/6 × ${payout} − ${fee} = ${fmt(answer)}.`,
        'Expected value', payout / 6, [payout * count / 6, payout / 6 - fee, -answer, answer + 2, answer - 2]);
    }

    switch (mode) {
      case 'sprint': return sprint();
      case 'optiver': return pick([whole, whole, whole, decimal, decimal, fraction, fraction])();
      case 'flow': return pick([whole, whole, decimal, decimal, percentage,
        () => basic('×', int(101, 349), pick([11, 15, 25, 50, 75, 125]))])();
      case 'estimate': return estimate();
      case 'sequence': return sequence();
      case 'odds': return odds();
      default: throw new RangeError(`Unknown mode '${mode}'`);
    }
  }

  return { next };
})();

if (typeof module !== 'undefined') module.exports = MathEngine;
