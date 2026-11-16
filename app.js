(() => {
  const storeKey = 'dayleaf.tasks.v1';
  const prefsKey = 'dayleaf.prefs.v1';
  const categories = {
    Work: { color: 'var(--cyan)', icon: '↗' }, Health: { color: 'var(--green)', icon: '♡' },
    Personal: { color: 'var(--amber)', icon: '✳' }, Learning: { color: 'var(--violet)', icon: '⌁' },
    Social: { color: 'var(--pink)', icon: '◌' }, Other: { color: 'var(--subtle)', icon: '·' }
  };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const shiftDate = (date, days) => { const next = new Date(date); next.setDate(next.getDate() + days); return next; };
  const dateFromISO = value => { const [y, m, d] = value.split('-').map(Number); return new Date(y, m - 1, d); };
  const timeText = value => { const [h, m] = value.split(':').map(Number); const date = new Date(); date.setHours(h, m); return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const seededTasks = () => {
    const monday = shiftDate(today, -((today.getDay() + 6) % 7));
    const plans = [
      [0, 'Weekly planning & coffee', '09:00', 45, 'Personal', 'Start with the big picture. Keep it light.'],
      [0, 'Deep work: project outline', '10:00', 90, 'Work', 'One thing at a time.'],
      [0, 'Take a walk outside', '12:30', 30, 'Health', 'A small reset counts.'],
      [0, 'Read a few pages', '17:00', 30, 'Learning', ''],
      [1, 'Team check-in', '09:30', 30, 'Work', 'Bring your questions.'],
      [1, 'Lunch away from your desk', '12:00', 45, 'Health', ''],
      [2, 'Call a friend', '18:00', 45, 'Social', ''],
      [3, 'Work on something just for you', '16:00', 60, 'Personal', ''],
      [4, 'Friday wrap-up', '15:30', 30, 'Work', 'Notice what went well this week.'],
      [5, 'A slow morning', '10:00', 60, 'Health', 'No rush.']
    ];
    return plans.map(([offset, title, time, duration, category, notes]) => ({ id: uid(), title, date: iso(shiftDate(monday, offset)), time, duration, category, notes, done: false }));
  };
  const safeRead = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  let tasks = safeRead(storeKey, null);
  if (!Array.isArray(tasks)) { tasks = seededTasks(); localStorage.setItem(storeKey, JSON.stringify(tasks)); }
  let prefs = safeRead(prefsKey, { theme: 'dark' });
  let page = 'today', dayOffset = 0, weekOffset = 0, monthOffset = 0, activeFilter = 'All';
  const content = document.querySelector('#content');
  const dialog = document.querySelector('#task-dialog');
  const form = document.querySelector('#task-form');
  const toastEl = document.querySelector('#toast');
  let toastTimer;
  document.body.classList.toggle('light', prefs.theme === 'light');

  const save = () => { localStorage.setItem(storeKey, JSON.stringify(tasks)); updateCount(); };
  const showToast = message => { toastEl.textContent = message; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300); };
  const niceDate = (date, options = { weekday: 'long', month: 'long', day: 'numeric' }) => date.toLocaleDateString(undefined, options);
  const shortDate = date => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const currentTasks = () => tasks.filter(task => !document.querySelector('#search-input').value.trim() || task.title.toLowerCase().includes(document.querySelector('#search-input').value.trim().toLowerCase()) || (task.notes || '').toLowerCase().includes(document.querySelector('#search-input').value.trim().toLowerCase()));
  const getDayTasks = date => currentTasks().filter(task => task.date === iso(date) && (activeFilter === 'All' || task.category === activeFilter)).sort((a, b) => a.time.localeCompare(b.time));
  const completionStats = list => ({ done: list.filter(task => task.done).length, total: list.length, percent: list.length ? Math.round(list.filter(task => task.done).length / list.length * 100) : 0 });
  function updateCount() {
    const count = tasks.filter(task => task.date === iso(today) && !task.done).length;
    document.querySelector('#nav-count').textContent = count;
  }
  function navTo(next) {
    page = next; activeFilter = 'All';
    document.querySelectorAll('[data-page]').forEach(button => button.classList.toggle('active', button.dataset.page === page));
    const labels = { today: 'My day', week: 'Week', month: 'Month', progress: 'Progress', focus: 'Focus & streaks', settings: 'Settings' };
    document.querySelector('#crumb-current').textContent = labels[page] || 'My day';
    render();
  }
  function getPeriodTasks(start, length) {
    const end = shiftDate(start, length);
    return currentTasks().filter(task => { const d = dateFromISO(task.date); return d >= start && d < end; });
  }
  function filterBar() {
    return `<div class="filter-row" aria-label="Filter by category">${['All', ...Object.keys(categories)].map(category => `<button class="filter-chip ${activeFilter === category ? 'active' : ''}" data-filter="${category}">${category}</button>`).join('')}</div>`;
  }
  function taskCard(task) {
    const cat = categories[task.category] || categories.Other;
    const start = timeText(task.time), endDate = new Date();
    const [hour, minute] = task.time.split(':').map(Number); endDate.setHours(hour, minute + Number(task.duration));
    const end = endDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `<article class="task-card ${task.done ? 'completed' : ''}" style="--cat:${cat.color}">
      <input class="task-check" type="checkbox" aria-label="Mark ${escapeHtml(task.title)} complete" data-complete="${task.id}" ${task.done ? 'checked' : ''}>
      <div><div class="task-title">${escapeHtml(task.title)}</div><div class="task-meta"><span class="task-time">${start} – ${end}</span><span>·</span><span>${task.duration < 60 ? `${task.duration} min` : `${task.duration / 60} hr${task.duration > 60 ? 's' : ''}`}</span><span class="category-chip">${escapeHtml(task.category)}</span></div>${task.notes ? `<div class="task-note">${escapeHtml(task.notes)}</div>` : ''}</div>
      <div class="task-actions"><button class="task-menu" data-edit="${task.id}" aria-label="Edit ${escapeHtml(task.title)}" title="Edit task">✎</button><button class="task-menu delete-task" data-delete="${task.id}" aria-label="Delete ${escapeHtml(task.title)}" title="Delete task">×</button></div>
    </article>`;
  }
  function renderToday() {
    const date = shiftDate(today, dayOffset), dayTasks = getDayTasks(date), stats = completionStats(dayTasks);
    const buckets = [
      ['Morning', t => Number(t.time.slice(0, 2)) >= 5 && Number(t.time.slice(0, 2)) < 12],
      ['Afternoon', t => Number(t.time.slice(0, 2)) >= 12 && Number(t.time.slice(0, 2)) < 17],
      ['Evening', t => Number(t.time.slice(0, 2)) >= 17 && Number(t.time.slice(0, 2)) < 22],
      ['Night', t => Number(t.time.slice(0, 2)) < 5 || Number(t.time.slice(0, 2)) >= 22]
    ];
    const groups = buckets.map(([name, predicate]) => { const list = dayTasks.filter(predicate); return list.length ? `<section class="task-group"><h2 class="group-heading">${name}<span>${list.length}</span></h2><div class="task-list">${list.map(taskCard).join('')}</div></section>` : ''; }).join('');
    const left = Math.max(0, stats.total - stats.done);
    return `<div class="page-header"><div><div class="eyebrow">A FRESH PAGE</div><h1>${dayOffset === 0 ? `Today, ${niceDate(date)}` : niceDate(date)}</h1><p class="page-subtitle">${left ? `You have ${left} ${left === 1 ? 'plan' : 'plans'} today. Take it one step at a time.` : 'Make room for what matters, at your own pace.'}</p></div><div class="header-actions"><div class="segmented" aria-label="Calendar view"><button class="active" data-page="today">Day</button><button data-page="week">Week</button><button data-page="month">Month</button></div><button class="button button-primary" id="add-task"><span>＋</span> New task</button></div></div>
      <div class="day-layout"><div class="task-column"><div class="date-strip"><div class="date-label">${niceDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div><div class="date-arrows"><button data-day-shift="-1" aria-label="Previous day">‹</button><button class="today-link" data-day-shift="0">Today</button><button data-day-shift="1" aria-label="Next day">›</button></div></div>${filterBar()}${groups || `<div class="empty-state"><div class="empty-plant">☘</div><h3>Your day is open.</h3><p>Ready to plan something? Keep it simple.</p><button class="button button-primary" id="add-task-empty">＋ Add a task</button></div>`}</div>
      <aside class="side-rail"><section class="widget focus-card"><div class="widget-heading"><div class="widget-title">Your day, gently</div><span class="widget-date">${stats.total ? `${stats.done}/${stats.total}` : 'A blank canvas'}</span></div><div class="focus-number">${stats.percent}<span style="font-size:16px">%</span></div><div class="focus-caption">of today's plans complete</div><div class="progress-track"><div class="progress-fill" style="width:${stats.percent}%"></div></div><div class="progress-foot"><span>Every little step counts</span><span>${stats.done} done</span></div></section>
      <section class="widget"><div class="widget-heading"><div class="widget-title">This week</div><button class="widget-more" data-page="progress">See progress →</button></div><div class="streak-row"><div class="streak-icon">✺</div><div><div class="streak-val">${weekStats().percent}%</div><div class="streak-caption">plans completed this week</div></div></div><div class="progress-track"><div class="progress-fill" style="width:${weekStats().percent}%"></div></div></section>
      <section class="widget quote-widget"><div class="widget-heading"><div class="widget-title">A gentle reminder</div><span style="color:var(--green)">✳</span></div><p class="quote-text">“You don't have to see the whole staircase. Just take the first step.”</p><div class="quote-by">A little encouragement for today</div></section></aside></div>`;
  }
  function weekStarts() { const monday = shiftDate(today, -((today.getDay() + 6) % 7)); return shiftDate(monday, weekOffset * 7); }
  function renderWeek() {
    const start = weekStarts(), end = shiftDate(start, 6), period = getPeriodTasks(start, 7), stats = completionStats(period);
    const days = Array.from({ length: 7 }, (_, i) => shiftDate(start, i));
    return `<div class="page-header"><div><div class="eyebrow">THE BIGGER PICTURE</div><h1>${weekOffset === 0 ? 'Your week' : `Week of ${shortDate(start)}`}</h1><p class="page-subtitle">${shortDate(start)} – ${niceDate(end, { month: 'short', day: 'numeric', year: 'numeric' })} <span>·</span> ${stats.done} of ${stats.total} plans complete</p></div><div class="header-actions"><div class="calendar-toolbar"><button class="button button-quiet" data-week-shift="-1" aria-label="Previous week">‹</button><button class="button button-quiet" data-week-shift="0">Today</button><button class="button button-quiet" data-week-shift="1" aria-label="Next week">›</button></div><button class="button button-primary" id="add-task">＋ New task</button></div></div><div class="week-grid">${days.map(date => { const dayTasks = tasks.filter(task => task.date === iso(date)).sort((a,b) => a.time.localeCompare(b.time)); return `<section class="week-day ${iso(date) === iso(today) ? 'is-today' : ''}"><header class="week-day-head">${date.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase()}<strong>${date.getDate()}</strong></header>${dayTasks.map(task => { const cat = categories[task.category] || categories.Other; return `<div class="week-task ${task.done ? 'done' : ''}" style="--cat:${cat.color}" data-edit="${task.id}"><span class="week-task-time">${timeText(task.time)}</span><span class="week-task-title">${escapeHtml(task.title)}</span></div>`; }).join('')}<button class="week-add" data-add-date="${iso(date)}">＋ Add plan</button></section>`; }).join('')}</div><div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="button button-quiet" data-page="month">See month view →</button></div>`;
  }
  function renderMonth() {
    const first = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1), start = shiftDate(first, -((first.getDay() + 6) % 7));
    const cells = Array.from({ length: 42 }, (_, i) => shiftDate(start, i));
    return `<div class="page-header"><div><div class="eyebrow">YOUR MONTH, AT A GLANCE</div><h1>${first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h1><p class="page-subtitle">A little structure, with plenty of breathing room.</p></div><div class="header-actions"><div class="calendar-toolbar"><button class="button button-quiet" data-month-shift="-1">‹</button><button class="button button-quiet" data-month-shift="0">This month</button><button class="button button-quiet" data-month-shift="1">›</button></div><button class="button button-primary" id="add-task">＋ New task</button></div></div><div class="month-grid">${['MON','TUE','WED','THU','FRI','SAT','SUN'].map(day => `<div class="month-weekday">${day}</div>`).join('')}${cells.map(date => { const dayTasks = tasks.filter(task => task.date === iso(date)).sort((a,b) => a.time.localeCompare(b.time)); return `<div class="month-cell ${date.getMonth() !== first.getMonth() ? 'outside' : ''} ${iso(date) === iso(today) ? 'today' : ''}" data-add-date="${iso(date)}"><div class="month-date">${date.getDate()}</div>${dayTasks.slice(0,3).map(task => `<div class="month-chip" style="--cat:${(categories[task.category] || categories.Other).color}" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</div>`).join('')}${dayTasks.length > 3 ? `<div class="widget-date">+${dayTasks.length - 3} more</div>` : ''}</div>`; }).join('')}</div>`;
  }
  function weekStats() { return completionStats(getPeriodTasks(weekStarts(), 7)); }
  function renderProgress() {
    const weekStart = weekStarts(), period = getPeriodTasks(weekStart, 7), stats = completionStats(period);
    const previous = getPeriodTasks(shiftDate(weekStart, -7), 7), priorPct = completionStats(previous).percent;
    const days = Array.from({ length: 7 }, (_, i) => shiftDate(weekStart, i));
    const daily = days.map(date => completionStats(tasks.filter(t => t.date === iso(date))));
    const cats = Object.keys(categories).map(category => ({ category, count: period.filter(t => t.category === category).length })).filter(x => x.count);
    return `<div class="page-header"><div><div class="eyebrow">NOTICE HOW FAR YOU'VE COME</div><h1>Your progress</h1><p class="page-subtitle">Small steps add up. Here's the shape of your week.</p></div><button class="button button-quiet" data-page="week">← Back to week</button></div><div class="stats-grid"><div class="stat-card"><div class="stat-label">Plans completed</div><div class="stat-value">${stats.done}<span style="color:var(--subtle);font-size:15px"> / ${stats.total}</span></div><div class="stat-foot">for the week</div></div><div class="stat-card"><div class="stat-label">Completion rate</div><div class="stat-value">${stats.percent}%</div><div class="stat-foot">${priorPct ? `${stats.percent >= priorPct ? '↑' : '↓'} ${Math.abs(stats.percent-priorPct)} points from last week` : 'A fresh start this week'}</div></div><div class="stat-card"><div class="stat-label">Time you made</div><div class="stat-value">${Math.round(period.filter(t => t.done).reduce((sum,t)=>sum+Number(t.duration),0)/60*10)/10}<span style="font-size:15px"> hr</span></div><div class="stat-foot">spent on what matters to you</div></div></div><div class="progress-panel"><div class="widget-heading"><div><div class="widget-title">A week of small wins</div><div class="widget-date">Completed plans by day</div></div><div class="widget-date">${shortDate(weekStart)} – ${shortDate(days[6])}</div></div><div class="bar-chart">${daily.map((d,i)=>`<div class="bar-col"><div class="bar-track"><div class="bar" style="height:${d.total ? Math.max(6,d.percent) : 3}%" title="${d.done} of ${d.total} done"></div></div><div class="bar-day">${days[i].toLocaleDateString(undefined,{weekday:'short'})}</div></div>`).join('')}</div></div><div class="progress-panel"><div class="widget-heading"><div class="widget-title">Where your time went</div><span class="widget-date">by category</span></div>${cats.length ? `<div class="category-breakdown">${cats.map(({category,count})=>`<div class="category-line"><span>${category}</span><div class="progress-track"><div class="progress-fill" style="background:${categories[category].color};width:${period.length ? Math.round(count/period.length*100):0}%"></div></div><strong>${count}</strong></div>`).join('')}</div>` : '<div class="widget-date">Add a few plans to see your patterns here.</div>'}</div>`;
  }
  function renderFocus() {
    const week = weekStarts(), days = Array.from({length:7},(_,i)=>shiftDate(week,i)), total = tasks.filter(t=>t.done).length;
    const activeDays = days.filter(date => tasks.some(task => task.date === iso(date) && task.done)).length;
    return `<div class="page-header"><div><div class="eyebrow">CONSISTENCY, YOUR WAY</div><h1>Focus &amp; streaks</h1><p class="page-subtitle">Showing up looks different every day. You're doing just fine.</p></div></div><div class="streak-hero"><div><div class="eyebrow">THIS WEEK</div><h2>Your steady rhythm</h2><p>You've made time for yourself on ${activeDays} ${activeDays === 1 ? 'day' : 'days'} this week.</p></div><div class="streak-big">${activeDays}<small> / 7 days</small></div></div><section class="widget" style="margin-bottom:15px"><div class="widget-heading"><div class="widget-title">Your week of showing up</div><span class="widget-date">${shortDate(week)} – ${shortDate(days[6])}</span></div><div class="week-dots">${days.map(date=>`<div class="week-dot ${tasks.some(t=>t.date===iso(date)&&t.done)?'done':''}" title="${niceDate(date,{weekday:'long',month:'short',day:'numeric'})}">${date.toLocaleDateString(undefined,{weekday:'narrow'})}</div>`).join('')}</div></section><div class="stats-grid"><div class="stat-card"><div class="stat-label">Plans you've completed</div><div class="stat-value">${total}</div><div class="stat-foot">Every one of them counts.</div></div><div class="stat-card"><div class="stat-label">Time invested</div><div class="stat-value">${Math.round(tasks.filter(t=>t.done).reduce((s,t)=>s+Number(t.duration),0)/60*10)/10}<span style="font-size:15px"> hr</span></div><div class="stat-foot">A gift to your future self.</div></div><div class="stat-card"><div class="stat-label">This week's plans</div><div class="stat-value">${weekStats().percent}%</div><div class="stat-foot">No pressure. Just information.</div></div></div><section class="widget"><div class="widget-title">A note to remember</div><p class="quote-text" style="margin-top:11px">Rest is productive. Pausing is part of the plan. You can always begin again, right where you are.</p></section>`;
  }
  function renderSettings() {
    return `<div class="page-header"><div><div class="eyebrow">MAKE THIS SPACE YOURS</div><h1>Settings</h1><p class="page-subtitle">A few simple ways to make dayleaf feel right for you.</p></div></div><div class="settings-list"><div class="setting-row"><div><div class="setting-name">Light theme</div><div class="setting-help">Choose a softer, brighter look for your workspace.</div></div><button class="toggle ${prefs.theme === 'light' ? 'on' : ''}" id="theme-setting" role="switch" aria-checked="${prefs.theme === 'light'}" aria-label="Toggle light theme"></button></div><div class="setting-row"><div><div class="setting-name">Your plans stay on this device</div><div class="setting-help">This simple version saves data in this browser only. No account or cloud sync.</div></div><span style="color:var(--green)">●</span></div><div class="setting-row"><div><div class="setting-name">Start fresh</div><div class="setting-help">Remove your plans and return to a blank schedule.</div></div><button class="danger-link" id="clear-data">Clear my plans</button></div><div class="setting-row"><div><div class="setting-name">Restore sample plans</div><div class="setting-help">Bring back a few examples to explore the app.</div></div><button class="button button-quiet" id="restore-samples">Restore examples</button></div></div>`;
  }
  function render() {
    content.innerHTML = ({ today: renderToday, week: renderWeek, month: renderMonth, progress: renderProgress, focus: renderFocus, settings: renderSettings }[page] || renderToday)();
    bindPageEvents();
  }
  function bindPageEvents() {
    content.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => navTo(button.dataset.page)));
    content.querySelectorAll('#add-task, #add-task-empty').forEach(button => button.addEventListener('click', () => openTask()));
    content.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { activeFilter = button.dataset.filter; render(); }));
    content.querySelectorAll('[data-day-shift]').forEach(button => button.addEventListener('click', () => { dayOffset = Number(button.dataset.dayShift) === 0 ? 0 : dayOffset + Number(button.dataset.dayShift); render(); }));
    content.querySelectorAll('[data-week-shift]').forEach(button => button.addEventListener('click', () => { weekOffset = Number(button.dataset.weekShift) === 0 ? 0 : weekOffset + Number(button.dataset.weekShift); render(); }));
    content.querySelectorAll('[data-month-shift]').forEach(button => button.addEventListener('click', () => { monthOffset = Number(button.dataset.monthShift) === 0 ? 0 : monthOffset + Number(button.dataset.monthShift); render(); }));
    content.querySelectorAll('[data-add-date]').forEach(button => button.addEventListener('click', event => { if (event.target.closest('[data-edit]')) return; openTask(null, button.dataset.addDate); }));
    content.querySelectorAll('[data-complete]').forEach(box => box.addEventListener('change', () => { const task = tasks.find(item => item.id === box.dataset.complete); if (task) task.done = box.checked; save(); render(); showToast(box.checked ? 'Nicely done. One step at a time.' : 'Plan moved back to your list.'); }));
    content.querySelectorAll('[data-edit]').forEach(button => button.addEventListener('click', event => { event.stopPropagation(); openTask(button.dataset.edit); }));
    content.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', event => { event.stopPropagation(); const task = tasks.find(item => item.id === button.dataset.delete); if (task && confirm(`Remove “${task.title}” from your plans?`)) { tasks = tasks.filter(item => item.id !== task.id); save(); render(); showToast('Plan removed.'); } }));
    const themeSetting = content.querySelector('#theme-setting'); if (themeSetting) themeSetting.addEventListener('click', toggleTheme);
    const clear = content.querySelector('#clear-data'); if (clear) clear.addEventListener('click', () => { if (confirm('Clear all your plans from this browser? This cannot be undone.')) { tasks = []; save(); render(); showToast('Your schedule is clear.'); } });
    const restore = content.querySelector('#restore-samples'); if (restore) restore.addEventListener('click', () => { tasks = seededTasks(); save(); render(); showToast('Sample plans are back.'); });
  }
  function openTask(id = null, date = null) {
    form.reset();
    document.querySelector('#task-id').value = '';
    document.querySelector('#task-date').value = date || iso(shiftDate(today, dayOffset));
    document.querySelector('#task-time').value = '09:00';
    document.querySelector('#dialog-title').textContent = id ? 'Edit your plan' : 'Add a task';
    if (id) {
      const task = tasks.find(item => item.id === id); if (!task) return;
      document.querySelector('#task-id').value = task.id;
      document.querySelector('#task-title').value = task.title;
      document.querySelector('#task-date').value = task.date;
      document.querySelector('#task-time').value = task.time;
      document.querySelector('#task-duration').value = String(task.duration);
      document.querySelector('#task-category').value = task.category;
      document.querySelector('#task-notes').value = task.notes || '';
    }
    dialog.showModal(); setTimeout(() => document.querySelector('#task-title').focus(), 40);
  }
  function toggleTheme() { prefs.theme = prefs.theme === 'light' ? 'dark' : 'light'; localStorage.setItem(prefsKey, JSON.stringify(prefs)); document.body.classList.toggle('light', prefs.theme === 'light'); render(); }
  function escapeHtml(text) { return String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const id = document.querySelector('#task-id').value;
    const taskData = { title: document.querySelector('#task-title').value.trim(), date: document.querySelector('#task-date').value, time: document.querySelector('#task-time').value, duration: Number(document.querySelector('#task-duration').value), category: document.querySelector('#task-category').value, notes: document.querySelector('#task-notes').value.trim() };
    if (!taskData.title || !taskData.date) return;
    if (id) { const task = tasks.find(item => item.id === id); Object.assign(task, taskData); showToast('Your plan has been updated.'); }
    else { tasks.push({ id: uid(), ...taskData, done: false }); showToast('A little space made for it.'); }
    save(); dialog.close(); render();
  });
  document.querySelectorAll('.close-dialog, .cancel-dialog').forEach(button => button.addEventListener('click', () => dialog.close()));
  document.querySelector('#theme-toggle').addEventListener('click', toggleTheme);
  document.querySelector('#search-input').addEventListener('input', () => { if (page !== 'today') navTo('today'); else render(); });
  document.addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.querySelector('#search-input').focus(); } });
  document.querySelectorAll('.primary-nav [data-page], .mobile-nav [data-page]').forEach(button => button.addEventListener('click', () => navTo(button.dataset.page)));
  updateCount(); render();
})();
