'use strict';

const { factors, grades, predict } = window.StudySignal;
const get = id => document.getElementById(id);
const form = get('prediction-form');
const storageKey = 'studysignal.predictions.v1';
const historyLimit = 30;
const sample = Object.fromEntries(factors.map(factor => [factor.id, factor.sample]));
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const fields = new Map();

for (const factor of factors) {
  const field = document.createElement('label');
  field.className = 'field';
  field.innerHTML = `<span>${factor.label}</span>
    <span class="number-box"><input type="number" name="${factor.id}" min="0" max="${factor.max}" step="any" inputmode="decimal" required aria-describedby="hint-${factor.id}"><span aria-hidden="true">${factor.unit}</span></span>
    <span class="hint" id="hint-${factor.id}">0–${factor.max} ${factor.unit === 'hrs' ? 'hours per week' : factor.unit === '%' ? 'percent' : 'self-rating'}</span>`;
  get('fields').append(field);
  fields.set(factor.id, field.querySelector('input'));

  const term = document.createElement('dt');
  term.textContent = factor.label;
  const value = document.createElement('dd');
  value.textContent = `${factor.weight} points · ${factor.target} ${factor.unit} for full credit`;
  get('weights').append(term, value);
}

get('grade-guide').textContent = 'Grade thresholds · ' + grades.map(level => `${level.grade} ≥ ${level.min}`).join('  ·  ');

function showStorageStatus(message) {
  get('storage-status').textContent = message;
  get('storage-status').hidden = !message;
}

function readHistory() {
  try {
    const rows = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(rows)) return [];
    return rows.flatMap(row => {
      try {
        if (typeof row.date !== 'number' || !Number.isFinite(new Date(row.date).getTime())) return [];
        return [{ date: row.date, inputs: row.inputs, result: predict(row.inputs) }];
      } catch {
        return [];
      }
    }).slice(0, historyLimit);
  } catch {
    showStorageStatus('Saved history could not be loaded. You can still calculate a score.');
    return [];
  }
}

let history = readHistory();

function saveHistory(next) {
  history = next;
  try {
    localStorage.setItem(storageKey, JSON.stringify(next.map(({ date, inputs }) => ({ date, inputs }))));
    showStorageStatus('');
    return true;
  } catch {
    showStorageStatus('History changed for this session only. Browser storage could not be updated.');
    return false;
  }
}

function renderHistory() {
  get('history-empty').hidden = history.length > 0;
  get('clear').disabled = history.length === 0;
  get('history-list').replaceChildren(...history.map(row => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    const date = document.createElement('span');
    date.textContent = dateFormat.format(row.date);
    const score = document.createElement('strong');
    score.textContent = `${row.result.score.toFixed(1)} / 100 · Grade ${row.result.grade}`;
    button.append(date, score);
    button.addEventListener('click', () => {
      fill(row.inputs);
      renderResult(row.result, 'Saved prediction · ' + date.textContent);
      fields.values().next().value.focus();
    });
    item.append(button);
    return item;
  }));
}

function fill(inputs) {
  for (const [id, field] of fields) field.value = inputs[id];
}

function renderResult(result, description) {
  get('result-description').textContent = description;
  get('bars').replaceChildren();
  get('insight-list').replaceChildren();
  get('score').textContent = result ? result.score.toFixed(1) : '–';
  get('gauge').style.setProperty('--score', `${result?.score ?? 0}%`);
  get('grade').textContent = result ? `Grade ${result.grade}` : 'Awaiting inputs';
  get('band').textContent = result?.band ?? '';
  get('announcement').textContent = result
    ? `${description} Estimated score ${result.score.toFixed(1)} out of 100, grade ${result.grade}.`
    : 'Prediction cleared.';
  if (!result) {
    const item = document.createElement('li');
    item.textContent = 'Calculate a prediction to see suggested next steps.';
    get('insight-list').append(item);
    return;
  }

  for (const factor of result.contributions) {
    const item = document.createElement('li');
    const title = document.createElement('span');
    title.textContent = factor.short;
    const track = document.createElement('span');
    track.className = 'track';
    track.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('span');
    bar.style.width = `${factor.share * 100}%`;
    track.append(bar);
    const points = document.createElement('span');
    points.textContent = `${factor.points.toFixed(1)} / ${factor.weight}`;
    item.append(title, track, points);
    get('bars').append(item);
  }

  const improvements = [...result.contributions]
    .filter(factor => factor.gap >= 0.05).sort((a, b) => b.gap - a.gap).slice(0, 3);
  for (const factor of improvements) {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = factor.label;
    const detail = document.createElement('p');
    detail.textContent = factor.tip;
    const points = document.createElement('span');
    points.textContent = `Up to ${factor.gap.toFixed(1)} more model points`;
    item.append(title, detail, points);
    get('insight-list').append(item);
  }
  if (!improvements.length) {
    const item = document.createElement('li');
    item.textContent = 'Your inputs are at or near the maximum for every factor. Keep up the habits that are working for you.';
    get('insight-list').append(item);
  }
}

function loadSample() {
  fill(sample);
  renderResult(predict(sample), 'Sample preview · Calculate to save a result.');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const inputs = Object.fromEntries([...fields].map(([id, field]) => [id, field.valueAsNumber]));
  const result = predict(inputs);
  const saved = saveHistory([{ date: Date.now(), inputs, result }, ...history].slice(0, historyLimit));
  renderResult(result, saved ? 'Latest prediction · Saved to history.' : 'Latest prediction · Available for this session.');
  renderHistory();
});
form.addEventListener('input', () => {
  renderResult(null, 'Inputs changed · Calculate to update your result.');
});
form.addEventListener('reset', () => {
  renderResult(null, 'Enter your inputs to calculate a new prediction.');
});
get('sample').addEventListener('click', loadSample);
get('clear').addEventListener('click', () => {
  if (window.confirm('Clear all saved predictions in this browser?')) {
    saveHistory([]);
    renderHistory();
  }
});
loadSample();
renderHistory();
