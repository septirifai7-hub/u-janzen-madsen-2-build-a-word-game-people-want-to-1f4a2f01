// One Letter Heist — game logic: ladder, timer, combo, hints, daily route, scoring.
import { isWord, dictionarySize } from './dictionary.js';
import { PUZZLES, dailyPuzzle, randomPuzzle } from './puzzles.js';

const $ = (id) => document.getElementById(id);
const state = {
  puzzle: null, ladder: [], seconds: 180, timer: null, started: false, over: false,
  score: 0, combo: 1, bestCombo: 1, lastMoveAt: 0, hints: 0, sound: true, mode: 'quick',
};

function tiles(word, target, changedAt = -1) {
  return [...word].map((ch, i) =>
    `<span class="tile${target && ch === target[i] ? ' match' : ''}${i === changedAt ? ' changed' : ''}">${ch}</span>`).join('');
}
function diffAt(a, b) {
  const diffs = [];
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diffs.push(i);
  return diffs;
}
function beep(freq, ms = 90) {
  if (!state.sound) return;
  try {
    const ctx = beep.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = freq; osc.connect(gain); gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
    osc.start(); osc.stop(ctx.currentTime + ms / 1000);
  } catch { /* sound is a bonus, never a blocker */ }
}
function say(text, kind = '') { const f = $('feedback'); f.textContent = text; f.className = kind; }

function render() {
  const p = state.puzzle, current = state.ladder[state.ladder.length - 1];
  $('startWord').innerHTML = tiles(p.start, p.target);
  $('targetWord').innerHTML = tiles(p.target, p.target);
  $('par').textContent = `${p.name} · par ${p.route.length - 1} moves · ${state.mode === 'daily' ? 'Daily Heist' : 'Quick Heist'}`;
  $('currentName').textContent = current;
  $('ladder').innerHTML = state.ladder.map((word, i) => {
    const changed = i ? diffAt(state.ladder[i - 1], word)[0] : -1;
    const label = i === 0 ? 'START' : `MOVE ${i}`;
    return `<div class="rung${i === state.ladder.length - 1 ? ' current' : ''}"><span class="step">${label}</span><div class="tiles">${tiles(word, p.target, changed)}</div></div>`;
  }).join('');
  $('pips').innerHTML = [...p.target].map((ch, i) =>
    `<span class="pip${current[i] === ch ? ' on' : ''}">${ch}</span>`).join('');
  $('moves').textContent = state.ladder.length - 1;
  $('score').textContent = state.score;
  $('combo').textContent = `×${state.combo}`;
  const mm = Math.floor(state.seconds / 60), ss = String(state.seconds % 60).padStart(2, '0');
  $('time').textContent = `${mm}:${ss}`;
  $('time').className = state.seconds <= 30 && !state.over ? 'low' : '';
}

function startTimer() {
  clearInterval(state.timer);
  state.timer = setInterval(() => {
    if (state.over || !state.started) return;
    state.seconds = Math.max(0, state.seconds - 1);
    if (state.seconds === 0) {
      state.over = true;
      say(`⏰ Time's up! The vault resets — the target was ${state.puzzle.target}. Deal a new heist and try again.`, 'bad');
      beep(180, 250);
    }
    render();
  }, 1000);
}

function newGame(puzzle, mode) {
  state.puzzle = puzzle; state.mode = mode;
  state.ladder = [puzzle.start]; state.seconds = 180; state.started = false; state.over = false;
  state.score = 0; state.combo = 1; state.bestCombo = 1; state.hints = 0; state.lastMoveAt = 0;
  $('win').hidden = true; $('guess').value = '';
  $('guess').maxLength = puzzle.start.length;
  say(`${puzzle.note} Turn ${puzzle.start} into ${puzzle.target} in ${puzzle.route.length - 1} moves for par. Dictionary: ${dictionarySize()} words.`);
  render(); startTimer(); $('guess').focus();
}

function tryMove(raw) {
  if (state.over) { say('This heist is over — deal a Quick or Daily Heist to play again.', 'bad'); return false; }
  const word = raw.trim().toUpperCase(), current = state.ladder[state.ladder.length - 1];
  const reject = (msg) => { say(msg, 'bad'); $('guess').classList.remove('shake'); void $('guess').offsetWidth; $('guess').classList.add('shake'); beep(160); return false; };
  if (word.length !== current.length) return reject(`✗ ${word || 'That'} is ${word.length} letters — every step keeps ${current.length} letters.`);
  if (!/^[A-Z]+$/.test(word)) return reject('✗ Letters only, please.');
  const diffs = diffAt(current, word);
  if (diffs.length === 0) return reject(`✗ ${word} is the same word — change exactly one letter.`);
  if (diffs.length > 1) return reject(`✗ ${word} changes ${diffs.length} letters from ${current}. One letter per move!`);
  if (state.ladder.includes(word)) return reject(`✗ ${word} is already on your ladder — no repeats.`);
  if (!isWord(word)) return reject(`✗ “${word}” is not in the heist dictionary. Try another letter.`);

  const now = Date.now();
  state.combo = state.started && now - state.lastMoveAt < 9000 ? Math.min(5, state.combo + 1) : 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.lastMoveAt = now; state.started = true;
  state.ladder.push(word);
  const matched = [...word].filter((ch, i) => ch === state.puzzle.target[i]).length;
  state.score += 40 * state.combo + matched * 10;
  $('guess').value = '';
  if (word === state.puzzle.target) return win();
  say(`✓ ${word} — clean step! ${matched}/${word.length} letters match the target.${state.combo > 1 ? ` Combo ×${state.combo}!` : ''}`, 'good');
  beep(520 + state.combo * 60);
  render();
  return true;
}

function win() {
  state.over = true;
  const moves = state.ladder.length - 1, par = state.puzzle.route.length - 1;
  const parBonus = Math.max(0, (par + 2 - moves)) * 120;
  const timeBonus = state.seconds * 5;
  state.score += 300 + parBonus + timeBonus;
  $('winText').textContent = `You turned ${state.puzzle.start} into ${state.puzzle.target} in ${moves} moves (par ${par}) with ${state.seconds}s to spare.`;
  $('winStats').innerHTML =
    `<div><span>SCORE</span><strong>${state.score}</strong></div>` +
    `<div><span>MOVES / PAR</span><strong>${moves} / ${par}</strong></div>` +
    `<div><span>TIME LEFT</span><strong>${state.seconds}s</strong></div>` +
    `<div><span>BEST COMBO</span><strong>×${state.bestCombo}</strong></div>`;
  $('win').hidden = false;
  say(`🏆 ${state.puzzle.target} stolen in ${moves} moves!`, 'good');
  beep(880, 200);
  render();
}

$('moveForm').addEventListener('submit', (e) => { e.preventDefault(); tryMove($('guess').value); });
$('dailyBtn').addEventListener('click', () => { const d = dailyPuzzle(); newGame(d.puzzle, 'daily'); say(`★ Daily Heist ${d.key}: ${d.puzzle.name}. Same route for everyone today.`); });
$('quickBtn').addEventListener('click', () => newGame(randomPuzzle(state.puzzle), 'quick'));
$('againBtn').addEventListener('click', () => newGame(randomPuzzle(state.puzzle), 'quick'));
$('undoBtn').addEventListener('click', () => {
  if (state.ladder.length > 1 && !state.over) { state.ladder.pop(); state.combo = 1; say('↩ Undone. One letter back, no harm done.'); render(); }
});
$('hintBtn').addEventListener('click', () => {
  if (state.over) return;
  const current = state.ladder[state.ladder.length - 1];
  // Prefer the known route; otherwise search the dictionary for a step toward the target.
  let next = null;
  const at = state.puzzle.route.indexOf(current);
  if (at >= 0 && at < state.puzzle.route.length - 1) next = state.puzzle.route[at + 1];
  if (!next) {
    outer: for (let i = 0; i < current.length; i++) {
      for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
        const cand = current.slice(0, i) + ch + current.slice(i + 1);
        if (ch !== current[i] && isWord(cand) && !state.ladder.includes(cand) &&
            diffAt(cand, state.puzzle.target).length < diffAt(current, state.puzzle.target).length) { next = cand; break outer; }
      }
    }
  }
  state.seconds = Math.max(1, state.seconds - 15); state.hints++;
  say(next ? `💡 Hint (−15s): try ${next} — it changes letter ${diffAt(current, next)[0] + 1} of ${current}.` : '💡 No clean step toward the target from here — undo and reroute.', next ? 'good' : 'bad');
  render();
});
$('soundBtn').addEventListener('click', (e) => {
  state.sound = !state.sound;
  e.currentTarget.textContent = state.sound ? '♪ Sound on' : '♪ Sound off';
  e.currentTarget.setAttribute('aria-pressed', String(state.sound));
});
$('copyBtn').addEventListener('click', async () => {
  const text = `One Letter Heist: ${state.puzzle.start} → ${state.puzzle.target} in ${state.ladder.length - 1} moves, score ${state.score}. ${state.ladder.join(' → ')}`;
  try { await navigator.clipboard.writeText(text); say('Result copied — share the heist!', 'good'); }
  catch { say(text, 'good'); }
});

// Screenshot / demo states: ?shot=start|play|win renders a real, fixed game state.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'play' || shot === 'win') {
  newGame(PUZZLES[0], 'daily');
  state.started = true; state.seconds = shot === 'win' ? 96 : 141;
  for (const word of PUZZLES[0].route.slice(1, shot === 'win' ? 5 : 3)) tryMove(word);
  state.seconds = shot === 'win' ? 96 : 141; render();
} else {
  const d = dailyPuzzle();
  newGame(d.puzzle, 'daily');
}
