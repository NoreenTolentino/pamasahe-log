const field = (label, input) => `<label>${label}${input}</label>`;

function toast(text, undo) {
  $('toast').innerHTML = `${text}${undo ? '<button id="undo" type="button">Undo</button>' : ''}`;
  $('toast').hidden = false;
  if (undo)
    $('undo').onclick = () => {
      undo();
      $('toast').hidden = true;
    };
  clearTimeout(toast.timer);
  toast.timer = setTimeout(
    () => {
      $('toast').hidden = true;
    },
    undo ? 5000 : 2200,
  );
}

function recentRoutes() {
  const seen = new Map();
  [...db.fares].sort((a, b) => b.date.localeCompare(a.date)).forEach((f) => seen.has(f.route) || seen.set(f.route, f.amount));
  return [...seen].slice(0, 4);
}

function fareForm(id) {
  const f = find(id);
  const chips = f
    ? ''
    : recentRoutes()
        .map(
          ([route, amount]) =>
            `<button type="button" class="chip" data-act="fill" data-route="${esc(route)}" data-amount="${amount}">${esc(route)}</button>`,
        )
        .join('');
  $('dialog').innerHTML = `<form id="fareForm" class="stack"><h2>${f ? 'Edit' : 'Add'} fare</h2>
    ${chips ? `<div class="chips" aria-label="Recent routes">${chips}</div>` : ''}
    ${field('Date', `<input name="date" type="date" value="${f?.date || today()}" required>`)}
    ${field('Route', `<input name="route" value="${esc(f?.route)}" maxlength="60" placeholder="Home to school" required>`)}
    ${field('Fare (PHP)', `<input name="amount" type="number" min="0.01" step="0.01" value="${f?.amount ?? ''}" inputmode="decimal" required>`)}
    <div class="actions"><button class="btn primary">Save</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`;
  $('dialog').showModal();
  $('fareForm').onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    Object.assign(data, { route: data.route.trim(), amount: Number(data.amount) });
    if (!data.route) return toast('Please enter a route');
    if (f) Object.assign(f, data);
    else db.fares.push({ id: uid(), ...data });
    viewMonth = data.date.slice(0, 7);
    $('dialog').close();
    save();
    toast('Saved');
  };
}

function budgetForm() {
  $('dialog').innerHTML = `<form id="budgetForm" class="stack"><h2>Your budget</h2><p>Use 0 if you do not want a budget.</p>
    ${field('Weekly budget (PHP)', `<input name="week" type="number" min="0" step="1" value="${db.budget.week}" inputmode="decimal" required>`)}
    ${field('Monthly budget (PHP)', `<input name="month" type="number" min="0" step="1" value="${db.budget.month}" inputmode="decimal" required>`)}
    <div class="actions"><button class="btn primary">Save</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`;
  $('dialog').showModal();
  $('budgetForm').onsubmit = (e) => {
    e.preventDefault();
    const { week, month } = Object.fromEntries(new FormData(e.target));
    db.budget = { week: Number(week), month: Number(month) };
    $('dialog').close();
    save();
    toast('Budget saved');
  };
}

function removeFare(id) {
  const backup = JSON.stringify(db);
  db.fares = db.fares.filter((f) => f.id !== id);
  save();
  toast('Fare deleted', () => {
    db = JSON.parse(backup);
    save();
  });
}

function shiftMonth(delta) {
  const [year, month] = viewMonth.split('-').map(Number);
  viewMonth = isoDate(new Date(year, month - 1 + delta, 1)).slice(0, 7);
  render();
}

const actions = {
  edit: fareForm,
  remove: removeFare,
  budget: budgetForm,
  close: () => $('dialog').close(),
  prevMonth: () => shiftMonth(-1),
  nextMonth: () => shiftMonth(1),
};

document.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-act=fill]');
  if (chip) {
    $('fareForm').route.value = chip.dataset.route;
    $('fareForm').amount.value = chip.dataset.amount;
    return;
  }
  const target = e.target.closest('[data-act]');
  if (target) actions[target.dataset.act]?.(target.dataset.id);
});

$('newBtn').onclick = () => fareForm();
render();