'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const safe = raw => String(raw).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const clock = seconds => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
const fmt = n => String(n).replace('-', '−');
const rate = (n, total) => total ? Math.round(100 * n / total) + '%' : '—';
const modes = {
  sprint: { name: 'Sprint', caption: 'Zetamac style', example: '38 + 47',
    about: 'Solve as many as you can. Type the correct answer to move on instantly. You can fix a typo before moving on.' },
  optiver: { name: '80 in 8', caption: 'Optiver style', seconds: 480, count: 80, example: '3/4 × 64',
    about: 'Work through 80 arithmetic questions in 8 minutes. Watch for fractions, decimals and negative numbers. That gives you 6 seconds per question.' },
  flow: { name: '75 in 10', caption: 'Flow Traders style', seconds: 600, count: 75, example: '12.5% of 240',
    about: 'Solve 75 problems in 10 minutes. Practice percentages, large products and decimal arithmetic at an average pace of 8 seconds per question.' },
  sequence: { name: 'Sequences', caption: 'Find the pattern', example: '3, 6, 12, 24, 48, ?',
    about: 'Choose the next number. Check the differences and ratios, then try alternating operations or adding the previous two numbers.' },
  estimate: { name: 'Estimation', caption: 'Closest answer', example: '493 × 61',
    about: 'Pick the closest value. Round one number first, then adjust for the part you added or removed.' },
  odds: { name: 'Probability', caption: 'Odds & EV', example: 'Win 12 with a 25% chance, otherwise lose 4. Expected net gain?',
    about: 'Calculate probabilities and expected values. For expected net gain, weight each payoff by its probability and subtract any entry cost.' }
};
const ops = ['+', '−', '×', '÷'];
const opNames = ['Addition', 'Subtraction', 'Multiplication', 'Division'];
const lengths = [30, 60, 120, 300, 600];
const defaults = { mode: 'sprint', ops, seconds: 120, ranges: [[2,100],[2,100],[2,12],[2,100]], sound: true, motion: true, autoPause: true, plain: false,
  averageDays: 7, averageAttempts: 10, currentSetupOnly: false };
let inMemory = false;
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem('sumrush.1.' + key)) ?? fallback; }
  catch { inMemory = true; return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('sumrush.1.' + key, JSON.stringify(value)); }
  catch { inMemory = true; toast('Browser storage unavailable. Progress stays in this tab.'); }
}
let config = { ...defaults, ...load('config', {}) };
if (!Object.hasOwn(modes, config.mode) || !lengths.includes(config.seconds) ||
    !Array.isArray(config.ops) || !ops.some(x => config.ops.includes(x)) ||
    !Array.isArray(config.ranges) || config.ranges.length !== 4 ||
    !config.ranges.every(r => Array.isArray(r) && r.length === 2 && r.every(n => Number.isInteger(n) && n > 0 && n < 1000) && r[0] <= r[1])) config = { ...defaults };
let historyList = load('history', []);
let historyPage = 1;
let records = load('records', {});
let active = null;
let currentPage = 'practice';
let lastRun;
let toastId;
let audio;
let modalCancel;
const duration = () => modes[config.mode].seconds || config.seconds;
const recordKey = () => JSON.stringify([config.mode, duration(), ...(config.mode === 'sprint' ? [config.ops, config.ranges] : [])]);

function sound(kind) {
  if (!config.sound || !window.AudioContext) return;
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const pitch = { right: [740, 988], wrong: [247, 196], start: [494, 740], end: [494, 622, 740, 988], tap: [659] };
    const step = kind === 'end' ? .095 : .047;
    pitch[kind].forEach((freq, i) => {
      const osc = audio.createOscillator(), gain = audio.createGain();
      const when = audio.currentTime + i * step;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(.04, when + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, when + step * 2.4);
      osc.connect(gain).connect(audio.destination);
      osc.start(when);
      osc.stop(when + step * 2.5);
    });
  } catch { /* Keep the game playable if audio is blocked. */ }
}
function toast(message) {
  clearTimeout(toastId);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastId = setTimeout(() => $('#toast').hidden = true, 3100);
}
function setPrefs() {
  $('#sound').innerHTML = icon(config.sound ? 'on' : 'off');
  $('#sound').setAttribute('aria-pressed', String(config.sound));
  $('#sound').title = config.sound ? 'Mute sounds' : 'Enable sounds';
  document.body.classList.toggle('still', !config.motion);
  document.body.classList.toggle('plain', config.plain);
}
function modal(title, body, cancel) {
  const dlg = $('#dialog');
  modalCancel = cancel;
  dlg.innerHTML = `<div class="dialog-head"><h2 id="modalTitle">${title}</h2><button class="icon-btn" id="close" aria-label="Close">${icon('close')}</button></div>${body}`;
  $('#close').onclick = closeModal;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function closeModal() {
  $('#dialog').close();
  const action = modalCancel;
  modalCancel = null;
  action?.();
}
function settings() {
  if (active && !active.paused) pause();
  const rows = [['sound','Sound effects','Play short tones for answers and results.'],['plain','Simple numbers','Use standard text for the practice preview.'],
    ['motion','Twinkling stars','Animate the stars in the night sky.'],['autoPause','Pause in the background','Stop the clock when you switch tabs.']];
  modal('Settings', rows.map(([key,label,hint]) => `<label class="setting"><span><strong>${label}</strong><small>${hint}</small></span><input type="checkbox" role="switch" data-pref="${key}" ${config[key] ? 'checked' : ''}></label>`).join('') +
    '<button class="secondary wide" id="done">Done</button>', () => { if (active) pause(); });
  all('[data-pref]').forEach(el => el.onchange = () => {
    config[el.dataset.pref] = el.checked;
    setPrefs();
    save('config', config);
    if (el.dataset.pref === 'sound') sound('tap');
  });
  $('#done').onclick = closeModal;
}
function howTo() {
  const mode = modes[config.mode];
  modal('How to play', `<div class="mode-title">${sprite(config.mode)}${mode.name}</div>
    <p>${mode.about}</p>${config.mode === 'sprint' ? '' : '<p>Choose an answer with keys 1–4 or tap a choice. Each selection is final.</p>'}
    <p>Each correct answer earns one point. Wrong answers and skips earn zero. Accuracy is the share you solve out of all questions answered or skipped. Personal bests compare completed rounds with the same settings.</p>
    <div class="key-list"><span>Start practice <kbd>Enter</kbd></span><span>Skip question <kbd>Space</kbd></span><span>Pause or resume <kbd>Esc</kbd></span></div>
    <p class="small">These are independent practice drills. See the <a href="#guide" id="seeGuide">firm guide</a> for sources and differences between interviews.</p>
    <button id="gotIt" class="secondary wide">Got it</button>`);
  $('#gotIt').onclick = closeModal;
  $('#seeGuide').onclick = closeModal;
}
function rangeDialog() {
  const formRows = ['Addition & subtraction', 'Multiplication & division'].map((title, pair) => `
    <fieldset><legend>${title}</legend>${[0,1].map(index => {
      const i = 2 * pair + index;
      return `<div class="bounds"><span>${index ? 'Second' : 'First'} number</span>
        <input type="number" min="1" max="999" required aria-label="${title} number ${index + 1} minimum" value="${config.ranges[i][0]}">to
        <input type="number" min="1" max="999" required aria-label="${title} number ${index + 1} maximum" value="${config.ranges[i][1]}"></div>`;
    }).join('')}</fieldset>`).join('');
  modal('Number ranges', `<form id="rangesForm">${formRows}
    <p class="small">Use whole numbers from 1 to 999. Subtraction reverses addition. Division reverses multiplication, so every answer is a whole number.</p>
    <p id="formError" role="alert"></p><div class="actions"><button class="quiet" type="button" id="resetRanges">Reset defaults</button><button class="secondary accent">Save ranges</button></div></form>`);
  const fields = all('#rangesForm input');
  $('#resetRanges').onclick = () => fields.forEach((el,i) => el.value = defaults.ranges.flat()[i]);
  $('#rangesForm').onsubmit = e => {
    e.preventDefault();
    const ranges = config.ranges.map((_, i) => [fields[i*2].valueAsNumber, fields[i*2 + 1].valueAsNumber]);
    const invalid = ranges.findIndex(([low,high]) => high < low);
    if (invalid !== -1) {
      $('#formError').textContent = 'The minimum must be at most the maximum.';
      fields[invalid*2].focus();
      return;
    }
    config.ranges = ranges;
    closeModal();
    update();
  };
}

// Block numerals keep the illustrated preview legible at different widths.
// Timed rounds always use standard text with tabular figures.
const glyphs = {
  '0':[62,127,99,99,99,99,99,127,62], '1':[12,28,60,12,12,12,12,63,63],
  '2':[62,127,99,3,14,56,96,127,127], '3':[126,127,3,3,30,3,3,127,126],
  '4':[14,30,54,102,102,127,127,6,6], '5':[127,127,96,126,127,3,3,127,126],
  '6':[62,127,96,126,127,99,99,127,62], '7':[127,127,3,6,12,24,24,24,24],
  '8':[62,127,99,99,62,99,99,127,62], '9':[62,127,99,99,127,63,3,127,62],
  '?':[62,127,99,3,14,24,0,24,24], '+':[0,8,8,8,127,8,8,8,0],
  '−':[0,0,0,0,127,0,0,0,0], '=':[0,0,0,127,0,127,0,0,0],
  '×':[0,0,34,20,8,20,34,0,0], '÷':[0,0,8,0,127,0,8,0,0]
};
function pixelMath(text) {
  let x = 0, d = '';
  for (const char of text) {
    if (char === ' ') { x += 2.7; continue; }
    if (!glyphs[char]) return '';
    let shape = '';
    glyphs[char].forEach((row,y) => {
      for (let i=0; i<7; i++) if (row & (64 >> i)) shape += `M${i} ${y}h1v1h-1Z`;
    });
    const operator = ops.includes(char) || char === '=';
    d += `<path transform="translate(${x} 0)" d="${shape}" fill="${char === '?' ? '#ffda75' : 'currentColor'}" ${operator ? 'stroke="currentColor" stroke-width=".55"' : ''}/>`;
    x += 8.5;
  }
  return `<svg class="pixel-math" viewBox="-1 -1 ${x+0.5} 11" aria-hidden="true">${d}</svg>`;
}
function showQuestion(prompt, preview = false) {
  const text = prompt + ({estimate: ' ≈ ?', odds: '', sequence: ''}[config.mode] ?? ' = ?');
  const el = $('#equation');
  const art = preview && pixelMath(text);
  el.className = [art ? 'has-art' : '', text.length > 30 ? 'story' : text.length > 15 ? 'long' : ''].join(' ');
  el.setAttribute('aria-label', text);
  el.innerHTML = (art || '') + '<span>' + safe(text).replace('?', '<em>?</em>') + '</span>';
  el.style.setProperty('--chars', text.length);
}
function previewPrompt() {
  if (config.mode !== 'sprint') return modes[config.mode].example;
  const [a,b,c,d] = config.ranges.map(([lo,hi],i) => Math.max(lo, Math.min(hi, [38,47,7,28][i])));
  return { '+': a + ' + ' + b, '−': (a+b) + ' − ' + b, '×': c + ' × ' + d, '÷': (c*d) + ' ÷ ' + c }[config.ops[0]];
}
function update() {
  save('config', config);
  const mode = modes[config.mode];
  $('#time').textContent = clock(duration());
  $('#bestValue').textContent = records[recordKey()] ?? '—';
  showQuestion(previewPrompt(), true);
  all('#modes button').forEach(el => el.setAttribute('aria-pressed', el.dataset.mode === config.mode));
  const custom = JSON.stringify(config.ranges) !== JSON.stringify(defaults.ranges);
  const times = `<div><h3>Duration</h3><div id="times" class="options" role="group" aria-label="Duration">${lengths.map(s =>
    `<button data-time="${s}" aria-pressed="${s === config.seconds}">${s === 30 ? '30s' : s/60 + ' min'}</button>`).join('')}</div></div>`;
  const operations = `<div><h3>Operations</h3><div id="operations" class="options" role="group" aria-label="Operations">${ops.map((op,i) =>
    `<button data-op="${op}" title="${opNames[i]}" aria-label="${opNames[i]}" aria-pressed="${config.ops.includes(op)}">${op}</button>`).join('')}</div></div>
    <button class="secondary" id="ranges">${icon('tune')}${custom ? 'Custom ranges' : 'Number ranges'}</button>`;
  $('#config').className = mode.count ? 'fixed' : config.mode;
  $('#config').innerHTML = (mode.count ? '' : times) + (config.mode === 'sprint' ? operations :
    `<div class="info"><h3>${mode.count ? mode.count + ' questions · ' + mode.seconds / 60 + ' minutes' : 'Multiple choice'}</h3><p>${mode.about}</p></div>`);
}
function chooseMode(key) {
  config.mode = key;
  update();
  sound('tap');
}
function bindSetup() {
  $('#modes').innerHTML = Object.entries(modes).map(([key, m]) => `
    <button data-mode="${key}">${sprite(key)}<span class="check">${icon('check')}</span>
    <strong>${m.name}</strong><small>${m.caption}</small></button>`).join('');
  all('#modes button').forEach(el => el.onclick = e => {
    chooseMode(el.dataset.mode);
    if (e.detail) el.blur();
  });
  $('#config').onclick = e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.id === 'ranges') return rangeDialog();
    const op = btn.dataset.op;
    if (op) {
      if (config.ops.length === 1 && config.ops[0] === op) return toast('Keep at least one operation selected.');
      config.ops = ops.filter(x => x === op ? !config.ops.includes(x) : config.ops.includes(x));
    } else if (btn.dataset.time) config.seconds = Number(btn.dataset.time);
    update();
    if (e.detail === 0) $(op ? '[data-op="' + op + '"]' : '[data-time="' + config.seconds + '"]').focus();
  };
  $('#start').onclick = () => start();
  $('#help').onclick = howTo;
  $('#prefs').onclick = settings;
  $('#sound').onclick = () => {
    config.sound = !config.sound;
    save('config',config);
    setPrefs();
    sound('tap');
    focusAnswer();
  };
  $('#dialog').oncancel = e => { e.preventDefault(); closeModal(); };
  $('#dialog').onclick = e => {
    const r = $('#dialog').getBoundingClientRect();
    if (e.target === $('#dialog') && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closeModal();
  };
}

// One monotonic clock drives both the progress bar and answer deadlines.
function elapsed() {
  return active.spent + (active.paused ? 0 : performance.now() - active.since);
}
function tick() {
  if (!active || active.paused) return false;
  const remaining = active.limit - elapsed();
  const t = Math.ceil(Math.max(0, remaining) / 1000);
  if (t !== active.shown) {
    active.shown = t;
    $('#time').textContent = clock(t);
    $('#timer').classList.toggle('urgent', t <= 10);
  }
  $('#bar').style.transform = 'scaleX(' + Math.max(0, remaining / active.limit) + ')';
  if (remaining <= 0) { finish(true); return false; }
  return true;
}
function start(retry = null) {
  if (active) return;
  go('practice', true);
  const mode = modes[config.mode];
  active = {
    since: performance.now(), spent: 0, previous: 0, paused: false, limit: duration() * 1000,
    count: retry ? retry.length : mode.count, score: 0, items: [], retry
  };
  $('#best').hidden = $('#setup').hidden = $('#start').hidden = true;
  $('#points').hidden = $('#bar').hidden = $('#session').hidden = false;
  $('#score').textContent = '0';
  $('#feedback').textContent = '';
  document.body.classList.add('playing');
  const touch = matchMedia('(pointer: coarse)').matches;
  $('#instructions').textContent = (config.mode === 'sprint' ?
    'Type your answer to advance automatically.' :
    touch ? 'Tap one of the four answers.' : 'Choose an answer or press 1–4.') +
    (touch ? '' : ' Use Space to skip.');
  sound('start');
  nextQuestion();
  tick();
  active.interval = setInterval(tick, 100);
}
function focusAnswer() {
  if (active && !active.paused && config.mode === 'sprint') $('#answer').focus({preventScroll:true});
}
function choiceLabel(q, n) {
  if (n == null) return 'Skipped';
  return fmt(n) + (q.category === 'Probability' ? '%' : '');
}
function nextQuestion() {
  const { items, count, retry } = active;
  let q;
  if (retry) q = retry[items.length];
  else {
    // Avoid back-to-back repeats, including after a skip. Fixed ranges can have just one problem.
    for (let i = 0; i < 10; i++) {
      q = MathEngine.next(config);
      if (!items.slice(-6).some(item => item.q.prompt === q.prompt)) break;
    }
  }
  active.q = q;
  showQuestion(q.prompt);
  $('#current').innerHTML = sprite(config.mode) + (retry ? 'Retry' : modes[config.mode].name) +
    `<small>Question ${items.length + 1}${count ? ' / ' + count : ''}</small>`;
  $('#entry').hidden = !!q.choices;
  $('#choices').hidden = !q.choices;
  $('#answer').value = '';
  if (q.choices) {
    $('#choices').innerHTML = q.choices.map((n, i) =>
      `<button data-index="${i}"><kbd>${i+1}</kbd>${choiceLabel(q,n)}</button>`).join('');
    all('#choices button').forEach((el, i) => el.onclick = () => submit(q.choices[i]));
  } else focusAnswer();
}
function submit(value) {
  if (!tick()) return;
  const q = active.q;
  const time = elapsed();
  const correct = value === q.answer;
  active.items.push({q, value, ms: Math.round(time - active.previous)});
  active.previous = time;
  if (correct) active.score++;
  $('#score').textContent = active.score;
  $('#feedback').className = correct ? 'right' : 'wrong';
  $('#feedback').textContent = correct ? 'Correct  +1' :
    (value === null ? 'Skipped' : 'Incorrect') + ' · Answer was ' + choiceLabel(q, q.answer);
  sound(correct ? 'right' : 'wrong');
  if (active.items.length === active.count) finish(true);
  else nextQuestion();
}
function pause() {
  if (!active) return;
  if (!active.paused) {
    if (!tick()) return;
    active.spent = elapsed();
    active.paused = true;
  }
  document.body.classList.add('paused');
  modal('Practice paused', `<p>${modes[config.mode].name} · ${clock(Math.ceil((active.limit - active.spent)/1000))} remaining</p>
    <p>Your current score is ${active.score}. Ending early won’t update your best.</p>
    <div class="actions"><button id="end" class="quiet">End practice</button>
    <button class="secondary accent" id="resume">${icon('play')}Resume</button></div>`, resume);
  $('#resume').onclick = closeModal;
  $('#end').onclick = () => { modalCancel = null; closeModal(); finish(false); };
  $('#resume').focus();
}
function resume() {
  if (!active) return;
  document.body.classList.remove('paused');
  active.since = performance.now();
  active.paused = false;
  focusAnswer();
}
function finish(complete) {
  const run = active;
  clearInterval(run.interval);
  const seconds = Math.min(elapsed(), run.limit) / 1000;
  const key = recordKey();
  const best = complete && !run.retry && run.score > (records[key] || 0);
  if (best) {
    records[key] = run.score;
    save('records',records);
  }
  lastRun = { mode: config.mode, seconds: duration(), key, date: Date.now(), elapsed: seconds,
    correct: run.score, total: run.items.length, complete, retry: !!run.retry, count:run.count,
    skipped: run.items.filter(x => x.value === null).length, items: run.items };
  if (!run.retry && (complete || run.items.length)) {
    historyList = retainedHistory([lastRun, ...historyList]);
    historyPage = 1;
    save('history', historyList);
  }
  active = null;
  document.body.classList.remove('playing','paused');
  $('#timer').classList.remove('urgent');
  $('#entry').hidden = $('#choices').hidden = $('#points').hidden = $('#bar').hidden = $('#session').hidden = true;
  $('#best').hidden = $('#setup').hidden = $('#start').hidden = false;
  if (complete) sound('end');
  update();
  results(lastRun, best);
}
function bindGame() {
  $('#answer').oninput = e => {
    const field = e.target;
    field.value = field.value.replace(/[^0-9]/g, '');
    if (active && field.value && Number(field.value) === active.q.answer) submit(active.q.answer);
  };
  $('#pause').onclick = pause;
  $('#skip').onclick = () => submit(null);
  document.addEventListener('visibilitychange', () => {
    if (active && !active.paused && config.autoPause && document.hidden) pause();
  });
  document.addEventListener('keydown', e => {
    if ($('#dialog').open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!active) {
      if (currentPage === 'practice' && e.key === 'Enter' && !e.repeat && !e.target.closest('button,a,input')) {
        e.preventDefault(); start();
      }
      return;
    }
    if (e.repeat && !e.target.matches('input')) { e.preventDefault(); return; }
    if (e.key === 'Escape') { e.preventDefault(); pause(); }
    else if (e.code === 'Space' && !e.target.matches('button,a')) { e.preventDefault(); submit(null); }
    else if (active.q.choices && /^[1-4]$/.test(e.key)) {
      e.preventDefault(); submit(active.q.choices[Number(e.key)-1]);
    } else if (!active.q.choices && /^[0-9]$/.test(e.key) && e.target !== $('#answer')) focusAnswer();
  });
}


// History and review
function metrics(pairs) {
  return '<div class="metrics">' + pairs.map(([name,value]) => `<div><small>${name}</small><strong>${value}</strong></div>`).join('') + '</div>';
}
function breakdown(items) {
  if (items.length < 4) return '';
  const topics = new Map();
  for (const {q, value, ms} of items) {
    const group = topics.get(q.category) || {name:q.category, solved:0, count:0, ms:0};
    group.count++;
    group.ms += ms;
    if (value === q.answer) group.solved++;
    topics.set(q.category, group);
  }
  if (topics.size < 2) return '';
  const rows = [...topics.values()].map(t => ({...t, avg:t.ms / t.count / 1000})).sort((a,b) => b.avg-a.avg);
  const max = Math.max(.001, rows[0].avg);
  return `<div class="section-head"><h2>Time by topic</h2></div>
    <table class="topics"><thead><tr><th>Topic</th><th>Correct</th><th>Avg. time</th></tr></thead><tbody>
    ${rows.map(t => `<tr><td>${safe(t.name)}</td><td>${t.solved} / ${t.count}</td>
      <td><div><span><i style="width:${100*t.avg/max}%"></i></span>${t.avg.toFixed(1)}s</div></td></tr>`).join('')}
    </tbody></table>`;
}
function results(run, best = false, past = false) {
  const missed = run.items.filter(item => item.q.answer !== item.value);
  const again = past ? 'Back to history' : 'Change setup';
  const title = past ? 'Session review' : run.complete ? 'Practice complete' : 'Practice ended';
  const perMinute = run.elapsed ? (run.correct * 60 / run.elapsed).toFixed(1) : '—';
  $('#results').innerHTML = `
    <div class="section-head"><h1>${title}</h1><button class="quiet" id="back">${again}${icon('arrow')}</button></div>
    <div class="mode-title">${sprite(run.mode)}${modes[run.mode].name} <small>${clock(Math.round(run.elapsed))} of ${clock(run.seconds)}${run.retry ? ' · Retry' : ''}</small>
    ${best ? '<span class="badge">' + icon('trophy') + ' Personal best</span>' : ''}</div>
    ${metrics([['Correct',run.correct + ' / ' + (run.count || run.total)], ['Accuracy',rate(run.correct,run.total)], ['Skipped',run.skipped], ['Correct / min',perMinute]])}
    <div class="row result-actions">
      ${past ? '' : `<button id="again" class="primary">${icon('retry')}Practice again</button>
      ${missed.length ? '<button id="missed" class="secondary">Retry missed (' + missed.length + ')</button>' : ''}`}
      ${!past && run.complete && run.count && run.total < run.count ? '<small>Time ran out with ' + (run.count-run.total) + ' questions left.</small>' : ''}
    </div>
    ${breakdown(run.items)}
    <div class="section-head"><h2>Answer review</h2>${missed.length ? '<label class="small row"><input type="checkbox" id="onlyMissed"> Missed only</label>' : ''}</div>
    <div class="review">${run.items.map(({q,value,ms},i) => `
      <details class="${value === q.answer ? 'correct' : 'incorrect'}">
        <summary><span class="status">${icon(value === q.answer ? 'check' : value == null ? 'skip' : 'close')}</span><strong>${safe(q.prompt)}</strong>
        <span>${safe(choiceLabel(q,value))}</span><small>${(ms/1000).toFixed(1)}s</small>${icon('down')}</summary>
        <div class="detail"><small>${safe(q.category)}</small><p>Answer <strong>${safe(choiceLabel(q,q.answer))}</strong></p>${safe(q.explanation)}</div>
      </details>`).join('') || '<p>No answers recorded. Start another round to see worked solutions.</p>'}</div>`;
  show('results');
  $('#back').onclick = () => go(past ? 'history' : 'practice', true);
  if ($('#onlyMissed')) $('#onlyMissed').onchange = e => $('.review').classList.toggle('misses', e.target.checked);
  if ($('#again')) $('#again').onclick = () => start();
  if ($('#missed')) $('#missed').onclick = () => start(missed.map(x => x.q));
}
function renderScoreTrend(key) {
  const chart = $('#scoreTrend');
  const { points, total } = scoreTrend(historyList, key);
  if (!total) {
    chart.innerHTML = '<h3>Score trend</h3><p>Complete a round to see your score trend.</p>';
    return;
  }

  const values = points.map(p => p.score);
  const low = Math.min(...values);
  const high = Math.max(...values);
  // Center four evenly spaced intervals around the scores, including flat series.
  const step = Math.max(1, Math.ceil((high - low + 1) / 4));
  const base = Math.max(0, Math.round((low + high) / 2) - 2 * step);
  const y = score => 170 - 35 * (score - base) / step;
  const x = i => (i + .5) * 100 / points.length + '%';
  const grid = [0, 1, 2, 3, 4].map(i => {
    const tick = base + i * step;
    return `<line x2="100%" y1="${y(tick)}" y2="${y(tick)}"/>
      <text x="-6" y="${y(tick) + 4}" text-anchor="end">${tick}</text>`;
  }).join('');
  const line = points.slice(1).map((p, i) =>
    `<line x1="${x(i)}" x2="${x(i + 1)}" y1="${y(points[i].score)}" y2="${y(p.score)}"
      ${points[i].partial ? 'stroke-dasharray="5 5"' : ''}/>`).join('');
  function label(p, full = false) {
    if (p.first === 1) return p.last === 1 ? 'Latest' : 'Last ' + p.last;
    if (p.first === p.last) return full ? 'Round ' + p.first : p.first;
    return (full ? 'Rounds ' : '') + `${p.first}–${p.last}`;
  }
  const shown = points[0].last;
  chart.innerHTML = `
    <div class="row"><h3>Score trend</h3><small>${total > shown ? `Latest ${shown} of ${total} rounds` :
      `${total} completed ${total === 1 ? 'round' : 'rounds'}`}</small></div>
    <p>Rounds are grouped in tens, counting back from the latest.</p>
    <div class="trend-plot">
      <svg aria-hidden="true">${grid}<g>${line}</g></svg>
      ${points.map(p => `<button style="--y:${y(p.score)}px" class="${p.partial ? 'partial' : ''}"
        aria-label="${label(p, true)}, average ${p.score.toFixed(1)}${p.partial ? ', partial group' : ''}">
        <strong>${p.score.toFixed(1)}</strong>
        <span>${label(p)}${p.partial ? '<em>Partial</em>' : ''}</span>
      </button>`).join('')}
    </div>
    <output></output>`;

  const buttons = all('#scoreTrend button');
  function select(index) {
    const p = points[index];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    $('#scoreTrend output').innerHTML = `<strong>${label(p, true)} · ${p.score.toFixed(1)} avg</strong>
      <span>${safe(p.scores.join(' · '))}</span>`;
  }
  buttons.forEach((button, i) => button.onclick = () => select(i));
  select(points.length - 1);
}
function renderAverages() {
  const setup = $('#currentSetupOnly');
  setup.checked = config.currentSetupOnly;
  const days = $('#averageDays');
  const attempts = $('#averageAttempts');

  function refresh() {
    const averages = scoreAverages(historyList, days.valueAsNumber, attempts.valueAsNumber,
      setup.checked ? recordKey() : null);
    for (const [input, result, unit] of [[days, averages.days, 'day'], [attempts, averages.attempts, 'attempt']]) {
      input.nextElementSibling.textContent = unit + (input.valueAsNumber === 1 ? '' : 's');
      const output = $('#' + input.id + 'Result');
      const { score, count } = result;
      output.innerHTML = input.validity.valid
        ? `<strong>${score === null ? '—' : score.toFixed(1)}</strong><small>${count} ${count === 1 ? 'round' : 'rounds'}</small>`
        : `<small>${input.max ? 'Enter 1–' + input.max : 'Enter a positive whole number'}</small>`;
    }
  }

  for (const input of [days, attempts]) {
    input.value = config[input.id];
    if (!input.validity.valid) input.value = config[input.id] = defaults[input.id];
    input.oninput = refresh;
    input.onchange = () => {
      if (input.validity.valid) {
        config[input.id] = input.valueAsNumber;
        save('config', config);
      } else {
        input.value = config[input.id];
        refresh();
      }
    };
  }
  function refreshSetup() {
    refresh();
    renderScoreTrend(setup.checked ? recordKey() : null);
  }
  setup.onchange = () => {
    config.currentSetupOnly = setup.checked;
    save('config', config);
    refreshSetup();
  };
  refreshSetup();
}
function emptySessions(message) {
  return `<div class="empty"><img src="./assets/star.svg" width="64" height="56" alt=""><h2>Ready for your first round?</h2>
    <p>${message}</p><button class="primary">${icon('play')}Go to practice</button></div>`;
}
function renderStats() {
  const total = historyList.reduce((sum,x) => sum + x.total, 0);
  const correct = historyList.reduce((sum,x) => sum + x.correct, 0);
  const seconds = historyList.reduce((sum,x) => sum + x.elapsed, 0);
  $('#stats').innerHTML = `
    <h1>Your stats</h1><p class="lead">${inMemory ? 'Browser storage is unavailable. Progress stays in this tab.' : 'Totals include all sessions saved in this browser.'}</p>
    ${metrics([['Sessions',historyList.length],['Correct answers',correct],['Accuracy',rate(correct,total)],['Practice time',clock(Math.round(seconds))]])}
    ${historyList.length ? `<div class="section-head average-head"><h2>Average score</h2>
      <label class="small row"><input type="checkbox" id="currentSetupOnly">Current setup only (${modes[config.mode].name} · ${clock(duration())})</label></div>
    <div class="averages">
      <div><label>Last <input id="averageDays" aria-label="Number of days" type="number" inputmode="numeric" min="1" max="999" required> <span>days</span></label>
        <output id="averageDaysResult" for="averageDays currentSetupOnly"></output></div>
      <div><label>Last <input id="averageAttempts" aria-label="Number of attempts" type="number" inputmode="numeric" min="1" required> <span>attempts</span></label>
        <output id="averageAttemptsResult" for="averageAttempts currentSetupOnly"></output></div>
    </div>
    <div id="scoreTrend"></div>
    <p class="tip">Accuracy counts skipped questions as misses. Only completed sessions count toward average scores and personal bests. Retries are for review.</p>` :
    emptySessions('Practice a few questions to see your scores here.')}`;
  if (historyList.length) renderAverages();
  else $('#stats .empty button').onclick = () => go('practice');
}
function renderHistory() {
  const pageSize = 10;
  const pages = Math.ceil(historyList.length / pageSize);
  const pager = pages <= 1 ? '' : `
    <div class="history-pager" role="group" aria-label="History pages">
      <small></small>
      <div class="row">
        <button class="secondary prev" aria-label="Previous page">${icon('arrow')}</button>
        <select class="secondary" aria-label="History page">
          ${Array.from({length: pages}, (_, i) => `<option value="${i+1}">Page ${i+1} of ${pages}</option>`).join('')}
        </select>
        <button class="secondary next" aria-label="Next page">${icon('arrow')}</button>
      </div>
    </div>`;
  $('#history').innerHTML = `
    <div class="section-head"><h1>Session history</h1>${historyList.length ? '<button id="clear" class="quiet">Clear history</button>' : ''}</div>
    <p class="lead">${inMemory ? 'Browser storage is unavailable. Progress stays in this tab.' : 'This browser saves up to 2 MB of history, removing the oldest sessions first.'} Review answers for up to ${reviewLimit} recent sessions.</p>
    ${historyList.length ? `${pager}<div class="history"></div>${pager}` : emptySessions('Practice a few questions to see your sessions and worked solutions here.')}`;
  if (!historyList.length) {
    $('#history .empty button').onclick = () => go('practice');
    return;
  }
  const pagers = all('.history-pager');
  function showPage(page, focus) {
    historyPage = page;
    const start = (page - 1) * pageSize;
    const rows = historyList.slice(start, start + pageSize);
    $('.history').innerHTML = rows.map((r,i) => {
      const date = new Date(r.date).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
      const tag = r.items ? 'button' : 'div';
      return `<${tag} class="history-row" data-index="${start + i}">${sprite(r.mode)}<span><strong>${modes[r.mode].name} · ${clock(r.seconds)}</strong>
        <small>${date}${r.complete ? '' : ' · Ended early'}</small></span><span>${r.correct} / ${r.total}<small>Correct</small></span>
        <span>${rate(r.correct,r.total)}<small>Accuracy</small></span>${r.items ? icon('arrow') : ''}</${tag}>`;
    }).join('');
    all('button.history-row').forEach(btn => btn.onclick = () => results(historyList[Number(btn.dataset.index)],false,true));
    for (const bar of pagers) {
      bar.querySelector('small').textContent = `${start + 1}–${start + rows.length} of ${historyList.length} sessions`;
      bar.querySelector('select').value = page;
      bar.querySelector('.prev').disabled = page === 1;
      bar.querySelector('.next').disabled = page === pages;
    }
    if (focus) {
      const control = pagers[0].querySelector(focus);
      (control.disabled ? pagers[0].querySelector('select') : control).focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  for (const bar of pagers) {
    bar.querySelector('.prev').onclick = () => showPage(historyPage - 1, '.prev');
    bar.querySelector('.next').onclick = () => showPage(historyPage + 1, '.next');
    bar.querySelector('select').onchange = e => showPage(Number(e.target.value), 'select');
  }
  showPage(historyPage);
  $('#clear').onclick = () => {
    modal('Clear practice history?', '<p>This removes all saved sessions and personal bests from this browser. Your settings will stay.</p><div class="actions"><button id="cancel" class="quiet">Cancel</button><button id="erase" class="secondary danger">Clear history</button></div>');
    $('#cancel').onclick = closeModal;
    $('#erase').onclick = () => {
      historyList = []; historyPage = 1; records = {};
      save('history', historyList); save('records', records);
      closeModal(); renderHistory(); update();
    };
  };
}
function renderGuide() {
  $('#guide').innerHTML = `
    <h1>Firm guide</h1>
    <p class="lead">What do quant interviews test? Explore ${firmGuide.length-1} firms and Zetamac. Formats vary by role, office and hiring cycle. Follow your invitation for exact rules.</p>
    <label id="searchBox">${icon('search')}<input id="search" type="search" placeholder="Search firms or skills" aria-label="Search firms or skills"></label>
    <p class="small">The suggested drills use original questions and scoring. They’re independent of the firms below.</p>
    <div class="guide-list">${firmGuide.map(f => `<article>
      <div><h2>${safe(f.name)}</h2><p>${safe(f.note)}</p>
      <div class="sources">${f.sources.map(s => `<a href="${safe(s.url)}" target="_blank" rel="noopener noreferrer">
        <small class="${s.type}">${s.type === 'official' ? 'Official' : 'Reported'}</small>${safe(s.label)} ${icon('link')}</a>`).join('')}</div></div>
      <button class="secondary" data-train="${f.mode}" aria-label="Practice ${modes[f.mode].name} for ${safe(f.name)}">${sprite(f.mode)}${modes[f.mode].name}${icon('arrow')}</button>
    </article>`).join('')}</div><p id="noResults" hidden>No results. Try a firm name, “probability” or “arithmetic”.</p>`;
  $('#search').oninput = e => {
    const term = e.target.value.trim().toLowerCase();
    let shown = 0;
    all('#guide article').forEach((el,i) => {
      const f = firmGuide[i];
      el.hidden = !(f.name + ' ' + f.note + ' ' + modes[f.mode].name).toLowerCase().includes(term);
      if (!el.hidden) shown++;
    });
    $('#noResults').hidden = shown !== 0;
  };
  all('[data-train]').forEach(el => el.onclick = () => { chooseMode(el.dataset.train); go('practice'); });
}
function show(page) {
  currentPage = page;
  all('main > section').forEach(el => el.hidden = el.id !== page);
  all('nav a').forEach(el => {
    const on = el.dataset.page === (page === 'results' ? location.hash.slice(1) || 'practice' : page);
    if (on) el.setAttribute('aria-current','page');
    else el.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
}
function go(page, replace = false) {
  if (active) {
    history.replaceState(null,'','#practice');
    pause();
    return;
  }
  if (!['guide','practice','stats','history'].includes(page)) page = 'practice';
  if ($('#dialog').open) closeModal();
  if (location.hash !== '#' + page) history[replace ? 'replaceState' : 'pushState'](null,'','#' + page);
  if (page === 'guide' && !$('#search')) renderGuide();
  if (page === 'stats') renderStats();
  if (page === 'history') renderHistory();
  show(page);
}
function init() {
  all('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
  $('#sky').innerHTML = [[21,18],[28,40],[61,13],[68,24],[41,15],[71,45],[25,32],[57,23],[34,13],[75,33],[49,9],[83,39],[29,55],[64,38]].map(([x,y],i) =>
    `<b style="left:${x}%;top:${y}%;animation-delay:-${i*.79}s"></b>`).join('');
  setPrefs(); bindSetup(); update(); bindGame();
  all('header a').forEach(el => el.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(el.hash.slice(1));
    el.blur();
  });
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', () => go(location.hash.slice(1), true));
  window.addEventListener('load', () => requestAnimationFrame(() => window.scrollTo(0,0)), {once:true});
  go(location.hash.slice(1), true);
}
init();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(error => {
    console.warn('Sumrush offline setup failed', error);
  });
}
