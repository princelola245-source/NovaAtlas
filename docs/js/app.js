/* NovaAtlas — Country Data Explorer
   Built by Prince Lola and Aabirah Lone
   Data: REST Countries API https://restcountries.com/
*/

'use strict';

const API_ALL = 'https://restcountries.com/v3.1/all?fields=name,flags,population,region,capital,languages,cca3,subregion,timezones,currencies';
const API_ALPHA = 'https://restcountries.com/v3.1/alpha/';

function debounce(fn, delay = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

const els = {
  q: document.getElementById('q'),
  region: document.getElementById('region'),
  sort: document.getElementById('sort'),
  toggleUnits: document.getElementById('toggleUnits'),
  reset: document.getElementById('reset'),
  retry: document.getElementById('retry'),
  grid: document.getElementById('grid'),
  loading: document.getElementById('loading'),
  error: document.getElementById('error'),
  errorMsg: document.getElementById('errorMsg'),
  empty: document.getElementById('empty'),
  countText: document.getElementById('countText'),
  year: document.getElementById('year'),
  backToTop: document.getElementById('backToTop'),
  modal: document.getElementById('modal'),
  modalBody: document.getElementById('modalBody'),
  closeModal: document.getElementById('closeModal'),
};

const state = {
  all: [],
  filtered: [],
  compactPop: false,
  lastFocus: null,
  modalOpen: false
};

function setStatus({ loading=false, error=null, empty=false, countText='—' } = {}) {
  els.loading.classList.toggle('hidden', !loading);
  els.error.classList.toggle('hidden', !error);
  els.empty.classList.toggle('hidden', !empty);
  if (error) els.errorMsg.textContent = error;
  els.countText.textContent = countText;
}

function escapeHTML(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatPopulation(n) {
  if (!Number.isFinite(n)) return '—';
  if (!state.compactPop) return n.toLocaleString();
  const abs = Math.abs(n);
  if (abs >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  if (abs >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (abs >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}

function getLanguages(languages) {
  if (!languages || typeof languages !== 'object') return '—';
  const vals = Object.values(languages).filter(Boolean);
  return vals.length ? vals.slice(0, 4).join(', ') : '—';
}

function getCapital(capital) {
  if (!capital) return '—';
  if (Array.isArray(capital)) return capital.join(', ');
  return String(capital);
}

function applyFilters() {
  const q = els.q.value.trim().toLowerCase();
  const region = els.region.value;

  let list = [...state.all];

  if (region) {
    list = list.filter(c => (c.region || '') === region);
  }
  if (q) {
    list = list.filter(c => {
      const name = c?.name?.common?.toLowerCase() || '';
      const official = c?.name?.official?.toLowerCase() || '';
      return name.includes(q) || official.includes(q);
    });
  }

  // sort
  const mode = els.sort.value;
  list.sort((a,b) => {
    const an = (a?.name?.common || '').toLowerCase();
    const bn = (b?.name?.common || '').toLowerCase();
    const ap = a?.population ?? 0;
    const bp = b?.population ?? 0;
    switch(mode){
      case 'name-desc': return bn.localeCompare(an);
      case 'pop-desc': return bp - ap;
      case 'pop-asc': return ap - bp;
      case 'name-asc':
      default: return an.localeCompare(bn);
    }
  });

  state.filtered = list;
  renderList();
}

function cardTemplate(c) {
  const name = escapeHTML(c?.name?.common || 'Unknown');
  const region = escapeHTML(c?.region || '—');
  const capital = escapeHTML(getCapital(c?.capital));
  const langs = escapeHTML(getLanguages(c?.languages));
  const pop = formatPopulation(c?.population ?? NaN);
  const code = escapeHTML(c?.cca3 || '');

  const flagUrl = c?.flags?.png || c?.flags?.svg || '';
  const flagAlt = c?.flags?.alt ? escapeHTML(c.flags.alt) : `Flag of ${name}`;

  return `
    <article class="card" role="listitem">
      <div class="card-top">
        <div>
          <h4>${name}</h4>
          <div class="meta">Region: <strong>${region}</strong></div>
        </div>
        <img class="flag" src="${escapeHTML(flagUrl)}" alt="${flagAlt}" loading="lazy" />
      </div>

      <div class="meta">
        <div>Capital: <strong>${capital}</strong></div>
        <div>Population: <strong>${escapeHTML(pop)}</strong></div>
      </div>

      <div class="pills" aria-label="Languages">
        <span class="pill">${langs}</span>
      </div>

      <div class="card-actions">
        <button class="btn btn-ghost" type="button" data-code="${code}" data-action="details">
          Details
        </button>
      </div>
    </article>
  `;
}

function renderList() {
  const total = state.filtered.length;

  if (!total) {
    els.grid.innerHTML = '';
    setStatus({ loading:false, error:null, empty:true, countText:'0 countries shown' });
    return;
  }

  els.grid.innerHTML = state.filtered.map(cardTemplate).join('');
  setStatus({ loading:false, error:null, empty:false, countText:`${total} countr${total === 1 ? 'y' : 'ies'} shown` });
}

async function fetchCountries() {
  setStatus({ loading:true, error:null, empty:false, countText:'Fetching live data…' });
  try {
    const res = await fetch(API_ALL);
    if (!res.ok) throw new Error(`API error (${res.status})`);
    const data = await res.json();

    // sanity: keep only objects with names
    state.all = Array.isArray(data) ? data.filter(c => c?.name?.common) : [];
    state.filtered = [...state.all];
    applyFilters();
  } catch (e) {
    console.error(e);
    setStatus({
      loading:false,
      error:'Network or API error. Check your connection and try again.',
      empty:false,
      countText:'Unable to load countries'
    });
  }
}

function openModal(html) {
  state.lastFocus = document.activeElement;
  state.modalOpen = true;

  els.modalBody.innerHTML = html;
  els.modal.classList.remove('hidden');

  // focus first focusable element (close button)
  els.closeModal.focus();
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  if (!state.modalOpen) return;
  state.modalOpen = false;
  els.modal.classList.add('hidden');
  els.modalBody.innerHTML = '';
  document.body.style.overflow = '';

  if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
    state.lastFocus.focus();
  }
}

function trapFocus(e) {
  if (!state.modalOpen || e.key !== 'Tab') return;

  const focusable = els.modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  const nodes = Array.from(focusable).filter(n => !n.disabled && n.offsetParent !== null);
  if (!nodes.length) return;

  const first = nodes[0];
  const last = nodes[nodes.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function detailsTemplate(country) {
  const name = escapeHTML(country?.name?.common || 'Unknown');
  const official = escapeHTML(country?.name?.official || '—');
  const region = escapeHTML(country?.region || '—');
  const subregion = escapeHTML(country?.subregion || '—');
  const capital = escapeHTML(getCapital(country?.capital));
  const pop = escapeHTML(formatPopulation(country?.population ?? NaN));
  const timezones = Array.isArray(country?.timezones) ? country.timezones.slice(0, 4).join(', ') : '—';
  const langs = escapeHTML(getLanguages(country?.languages));

  let currencies = '—';
  if (country?.currencies && typeof country.currencies === 'object') {
    const vals = Object.values(country.currencies).map(c => c?.name).filter(Boolean);
    currencies = vals.length ? vals.slice(0, 4).join(', ') : '—';
  }

  const flagUrl = country?.flags?.svg || country?.flags?.png || '';
  const flagAlt = country?.flags?.alt ? escapeHTML(country.flags.alt) : `Flag of ${name}`;

  return `
    <div class="detail-grid">
      <div>
        <img class="detail-flag" src="${escapeHTML(flagUrl)}" alt="${flagAlt}" />
      </div>
      <div class="detail-card">
        <h5>Identity</h5>
        <p><strong>${name}</strong></p>
        <p class="meta">Official: ${official}</p>
      </div>

      <div class="detail-card">
        <h5>Location</h5>
        <p>Region: <strong>${region}</strong></p>
        <p>Subregion: <strong>${subregion}</strong></p>
        <p>Capital: <strong>${capital}</strong></p>
      </div>

      <div class="detail-card">
        <h5>People</h5>
        <p>Population: <strong>${pop}</strong></p>
        <p>Languages: <strong>${langs}</strong></p>
      </div>

      <div class="detail-card">
        <h5>Other</h5>
        <p>Timezones: <strong>${escapeHTML(timezones)}</strong></p>
        <p>Currencies: <strong>${escapeHTML(currencies)}</strong></p>
      </div>
    </div>
  `;
}

async function showDetailsByCode(code) {
  const local = state.all.find(c => c?.cca3 === code);
  // Use local data immediately for responsiveness
  openModal(detailsTemplate(local || {}));

  // Optionally refresh with alpha endpoint for completeness (still safe if it fails)
  try {
    const res = await fetch(API_ALPHA + encodeURIComponent(code));
    if (!res.ok) return;
    const data = await res.json();
    const country = Array.isArray(data) ? data[0] : data;
    if (country) els.modalBody.innerHTML = detailsTemplate(country);
  } catch (e) {
    // Keep local view; do not interrupt user experience
    console.warn('Details fetch failed:', e);
  }
}

function setupEvents() {
  els.q.addEventListener('input', applyFilters);
  els.region.addEventListener('change', applyFilters);
  els.sort.addEventListener('change', applyFilters);

  els.toggleUnits.addEventListener('click', () => {
    state.compactPop = !state.compactPop;
    els.toggleUnits.setAttribute('aria-pressed', String(state.compactPop));
    els.toggleUnits.textContent = `Compact: ${state.compactPop ? 'On' : 'Off'}`;
    renderList();
  });

  // ✅ Hero badges (Search / Region / Sorting) — jump + focus
  document.querySelectorAll('.badge-btn[data-focus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-focus');
      const target = document.getElementById(id);

      document.getElementById('explore')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

      setTimeout(() => target?.focus(), 350);
    });
  });

  // ✅ "Details modal" badge — show a demo modal
  document.querySelectorAll('.badge-btn[data-demo="modal"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(`
        <p style="margin-top:0">
          This is a demo of the <strong>Details modal</strong>.
          Click any country card’s <strong>Details</strong> button to view real data.
        </p>
      `);
    });
  });

  els.reset.addEventListener('click', () => {
    els.q.value = '';
    els.region.value = '';
    els.sort.value = 'name-asc';
    state.compactPop = false;
    els.toggleUnits.setAttribute('aria-pressed', 'false');
    els.toggleUnits.textContent = 'Compact: Off';
    applyFilters();
  });

  els.retry.addEventListener('click', fetchCountries);

  // Event delegation for cards
  els.grid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="details"]');
    if (!btn) return;
    const code = btn.getAttribute('data-code');
    if (code) showDetailsByCode(code);
  });

  // Modal close controls
  els.closeModal.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (e) => {
    const close = e.target?.getAttribute?.('data-close') === 'true';
    if (close) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!state.modalOpen) return;
    if (e.key === 'Escape') closeModal();
    trapFocus(e);
  });

  els.backToTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


function init() {
  els.year.textContent = String(new Date().getFullYear());
  setupEvents();
  fetchCountries();
}

init();
