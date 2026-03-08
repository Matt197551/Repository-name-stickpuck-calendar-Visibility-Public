const state = { sessions: [], rinks: [] };

const monthPicker = document.getElementById('monthPicker');
const rinkFilter = document.getElementById('rinkFilter');
const ageFilter = document.getElementById('ageFilter');
const searchInput = document.getElementById('searchInput');
const sessionList = document.getElementById('sessionList');
const rinkList = document.getElementById('rinkList');
const sessionCount = document.getElementById('sessionCount');
const rinkCount = document.getElementById('rinkCount');
const monthLabel = document.getElementById('monthLabel');
const copySubscribe = document.getElementById('copySubscribe');

function inferBucket(label = '') {
  const t = label.toLowerCase();
  if (t.includes('adult')) return 'adult';
  if (t.includes('12u') || t.includes('12 & under') || t.includes('12 under') || t.includes('pre-k') || t.includes('youth')) return 'youth';
  return 'all-ages';
}

function fmtDate(iso) {
  return new Date(iso).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function renderRinks() {
  rinkList.innerHTML = state.rinks.map(r => `
    <article class="rink-item">
      <h3>${r.name}</h3>
      <p>${r.city}</p>
      <p>${r.distance_miles ?? '?'} miles from 63376</p>
      <p><a href="${r.url}" target="_blank" rel="noreferrer">Source page</a></p>
    </article>
  `).join('');

  rinkFilter.innerHTML = '<option value="all">All rinks</option>' + state.rinks
    .map(r => `<option value="${r.slug}">${r.name}</option>`)
    .join('');

  rinkCount.textContent = String(state.rinks.length);
}

function getFilteredSessions() {
  const month = monthPicker.value;
  const rink = rinkFilter.value;
  const age = ageFilter.value;
  const q = searchInput.value.trim().toLowerCase();

  return state.sessions.filter(s => {
    const iso = s.start.slice(0, 7);
    const bucket = inferBucket(s.label || s.title);
    return (month ? iso === month : true)
      && (rink === 'all' ? true : s.rink_slug === rink)
      && (age === 'all' ? true : bucket === age)
      && (!q ? true : `${s.title} ${s.label} ${s.rink_name}`.toLowerCase().includes(q));
  });
}

function renderSessions() {
  const filtered = getFilteredSessions();
  sessionCount.textContent = String(filtered.length);
  monthLabel.textContent = monthPicker.value || 'all';

  if (!filtered.length) {
    sessionList.innerHTML = '<div class="empty">No sessions match the current filters. Try widening the month or rink filter.</div>';
    return;
  }

  sessionList.innerHTML = filtered
    .sort((a, b) => a.start.localeCompare(b.start))
    .map(s => `
      <article class="session">
        <div class="topline">
          <strong>${s.title}</strong>
          <a class="button" href="${s.source_url}" target="_blank" rel="noreferrer">Source</a>
        </div>
        <div class="badges">
          <span class="badge">${s.rink_name}</span>
          <span class="badge">${s.label}</span>
          <span class="badge">${inferBucket(s.label)}</span>
        </div>
        <p class="meta">${fmtDate(s.start)} to ${new Date(s.end).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>
        <p class="meta">${s.location}</p>
      </article>
    `).join('');
}

async function boot() {
  const [sessionRes, rinkRes] = await Promise.all([
    fetch('data/sessions.json'),
    fetch('data/rinks.json'),
  ]);
  state.sessions = await sessionRes.json();
  state.rinks = await rinkRes.json();
  renderRinks();

  const now = new Date();
  monthPicker.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  renderSessions();
}

[monthPicker, rinkFilter, ageFilter, searchInput].forEach(el => el.addEventListener('input', renderSessions));
copySubscribe.addEventListener('click', async () => {
  const guessed = `${location.origin}${location.pathname.replace(/\/[^/]*$/, '')}/data/stick_and_puck.ics`;
  try {
    await navigator.clipboard.writeText(guessed);
    copySubscribe.textContent = 'Copied!';
    setTimeout(() => copySubscribe.textContent = 'Copy subscription URL pattern', 1500);
  } catch {
    alert(`Use this pattern for Apple Calendar subscriptions:\n${guessed}`);
  }
});

boot().catch(err => {
  sessionList.innerHTML = `<div class="empty">Dashboard could not load data: ${err.message}</div>`;
});
