const ICONS = {
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
  trash: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6',
};
const EMPTY_ART = `<svg class="art" viewBox="0 0 120 96" aria-hidden="true"><rect x="14" y="22" width="92" height="46" rx="12"/><path d="M14 52h92M32 68v10M88 68v10"/><circle cx="36" cy="40" r="5"/><circle cx="84" cy="40" r="5"/></svg>`;
let viewMonth = today().slice(0, 7);

const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
const iconButton = (act, id, glyph, label) =>
  `<button class="icon-btn" data-act="${act}" data-id="${id}" aria-label="${label}">${icon(glyph)}</button>`;

function level(spent, budget) {
  if (!budget) return '';
  const ratio = spent / budget;
  return ratio >= 1 ? 'over' : ratio >= 0.8 ? 'warn' : 'ok';
}

const meter = (spent, budget) =>
  budget
    ? `<div class="meter ${level(spent, budget)}"><i style="width:${Math.min(100, (spent / budget) * 100)}%"></i></div>`
    : '';

const remaining = (spent, budget) => (spent > budget ? `${peso(spent - budget)} over budget` : `${peso(budget - spent)} left`);

function renderSummary(fares) {
  const spent = sum(fares);
  const { month, week } = db.budget;
  $('summary').innerHTML = `<span class="label">Spent in ${fmt(viewMonth + '-01', { month: 'long' })}</span>
    <strong class="big">${peso(spent)}</strong>
    <p>${month ? `of ${peso(month)} monthly budget` : 'No monthly budget set'}</p>
    ${meter(spent, month)}
    <div class="foot"><span class="note ${level(spent, month)}">${month ? remaining(spent, month) : ''}</span><span>${fares.length} ${fares.length === 1 ? 'fare' : 'fares'}</span></div>
    <button class="btn light" data-act="budget">${month || week ? 'Edit budget' : 'Set budget'}</button>`;
}

function renderWeeks() {
  const current = weekStart(today());
  $('weeks').innerHTML = weeksOfMonth(viewMonth)
    .map(({ start, end, total }) => {
      const range = `${fmt(start, { month: 'short', day: 'numeric' })} - ${fmt(end, { month: 'short', day: 'numeric' })}`;
      return `<li><div class="week-row"><span>${range}${start === current ? ' <em>This week</em>' : ''}</span><b>${peso(total)}</b></div>${meter(total, db.budget.week)}</li>`;
    })
    .join('');
}

function fareRow(f) {
  return `<li class="fare"><div><b>${esc(f.route)}</b></div><b class="amount">${peso(f.amount)}</b>
    <div class="row-actions">${iconButton('edit', f.id, 'edit', 'Edit')}${iconButton('remove', f.id, 'trash', 'Delete')}</div></li>`;
}

function renderHistory(fares) {
  if (!fares.length) {
    $('history').innerHTML =
      `<div class="empty">${EMPTY_ART}<h2>No fares logged</h2><p>Add your fare each time you ride, and your totals will appear here.</p></div>`;
    return;
  }
  const days = [...new Set(fares.map((f) => f.date))].sort().reverse();
  $('history').innerHTML = days
    .map((day) => {
      const list = fares.filter((f) => f.date === day);
      return `<div class="day"><div class="day-head"><span>${fmt(day, { weekday: 'long', month: 'short', day: 'numeric' })}</span><b>${peso(sum(list))}</b></div>
        <ul class="fares">${list.map(fareRow).join('')}</ul></div>`;
    })
    .join('');
}

function render() {
  const fares = db.fares.filter((f) => f.date.startsWith(viewMonth));
  $('monthTitle').textContent = fmt(viewMonth + '-01', { month: 'long', year: 'numeric' });
  $('nextBtn').disabled = viewMonth >= today().slice(0, 7);
  renderSummary(fares);
  renderWeeks();
  renderHistory(fares);
}