const KEY = 'pamasahe-log';

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const uid = () => Math.random().toString(36).slice(2, 9);
const isoDate = (d) => d.toLocaleDateString('en-CA');
const today = () => isoDate(new Date());
const fmt = (iso, options) => new Date(iso + 'T00:00').toLocaleDateString('en', options);

const wholePeso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });
const exactPeso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const peso = (n) => (Number.isInteger(Math.round(n * 100) / 100) ? wholePeso : exactPeso).format(n);

let db = { budget: { week: 0, month: 0 }, fares: [] };
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved && Array.isArray(saved.fares)) db = { ...db, ...saved, budget: { ...db.budget, ...saved.budget } };
} catch {}

const find = (id) => db.fares.find((f) => f.id === id);
const sum = (list) => list.reduce((total, f) => total + f.amount, 0);
const faresBetween = (from, to) => db.fares.filter((f) => f.date >= from && f.date <= to);

function addDays(iso, days) {
  const d = new Date(iso + 'T00:00');
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

function weekStart(iso) {
  return addDays(iso, -((new Date(iso + 'T00:00').getDay() + 6) % 7));
}

function weeksOfMonth(month) {
  const [year, number] = month.split('-').map(Number);
  const last = isoDate(new Date(year, number, 0));
  const weeks = [];
  for (let start = weekStart(`${month}-01`); start <= last; start = addDays(start, 7)) {
    const end = addDays(start, 6);
    weeks.push({ start, end, total: sum(faresBetween(start, end)) });
  }
  return weeks;
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(db));
  render();
}