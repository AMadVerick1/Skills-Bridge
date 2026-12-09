import { apiRequest } from './api.js';
import { renderOpportunitiesView } from './views/opportunities.js';
import { renderCareerToolsView } from './views/career-tools.js';
import { renderScamShieldView } from './views/scam-shield.js';
import { renderAlertsView } from './views/alerts.js';
import { renderTrackerView } from './views/tracker.js';
import { renderResearchView } from './views/research.js';

const STORAGE_KEY = 'skillsbridge_local_v1';

function loadLocalProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const savedLocal = loadLocalProfile();

const state = {
  tab: 'opportunities',
  lowData: Boolean(savedLocal.lowData),
  careerSubTab: 'cv',
  scamSubTab: 'checker',
  cvTargetRole: '',
  filters: {
    q: '',
    type: 'All',
    province: 'All',
    education: 'All',
    experience: 'All',
    verifiedOnly: true,
    urgentOnly: false
  },
  applications: [],
  trackedIds: new Set(),
  cv: savedLocal.cv || {
    fullName: 'Kagiso Mokoena',
    phone: '+27 72 555 0148',
    email: 'kagiso.mokoena@example.co.za',
    province: 'Gauteng',
    education: 'Grade 12 (Matric) — Bachelor Pass (Mathematics, English, Life Sciences)',
    skills: 'Customer service, Microsoft Word & Excel, Teamwork, Time management',
    experience:
      'Peer Study Group Coordinator (2025) & Community Library Weekend Volunteer assisting learners with basic computer skills.',
    references: 'Mrs N. Dlamini (School HOD, 011 555 0112) | Mr T. Mthembu (Library Coordinator, 082 555 0189)'
  },
  interviewNotes: savedLocal.interviewNotes || {}
};

function persistLocal() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        lowData: state.lowData,
        cv: state.cv,
        interviewNotes: state.interviewNotes
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

function resetFilters() {
  state.filters = {
    q: '',
    type: 'All',
    province: 'All',
    education: 'All',
    experience: 'All',
    verifiedOnly: true,
    urgentOnly: false
  };
}

function showToast(message) {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3400);
}

function openModal(html) {
  const modal = document.getElementById('modal-root');
  modal.innerHTML = `<div class="modal-panel">${html}</div>`;
  modal.classList.remove('hidden');
}

function closeModal() {
  const modal = document.getElementById('modal-root');
  modal.classList.add('hidden');
  modal.innerHTML = '';
}

async function refreshTrackerCount() {
  try {
    const { applications } = await apiRequest('/api/applications');
    state.applications = applications || [];
    state.trackedIds = new Set(state.applications.map((a) => a.opportunityId));
    const badge = document.getElementById('tracker-count');
    if (badge) badge.textContent = String(state.applications.length);
  } catch {
    // Ignore offline error during count refresh
  }
}

function applyLowDataMode() {
  document.body.classList.toggle('low-data', state.lowData);
  const btn = document.getElementById('low-data-toggle');
  const label = document.getElementById('low-data-label');
  const indicator = document.getElementById('payload-indicator');
  if (btn) btn.setAttribute('aria-pressed', String(state.lowData));
  if (label) label.textContent = state.lowData ? 'Low-Data Mode: On' : 'Low-Data Mode: Off';
  if (indicator) indicator.textContent = state.lowData ? 'Low-Data View (Lightweight)' : 'Standard View';
}

async function renderCurrentView() {
  const root = document.getElementById('view-root');
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.tab);
  });

  const ctx = {
    state,
    persistLocal,
    resetFilters,
    showToast,
    openModal,
    closeModal,
    refreshTrackerCount,
    navigate
  };

  try {
    if (state.tab === 'opportunities') await renderOpportunitiesView(root, ctx);
    else if (state.tab === 'career') renderCareerToolsView(root, ctx);
    else if (state.tab === 'scam-shield') renderScamShieldView(root, ctx);
    else if (state.tab === 'alerts') await renderAlertsView(root, ctx);
    else if (state.tab === 'tracker') await renderTrackerView(root, ctx);
    else if (state.tab === 'research') await renderResearchView(root, ctx);
  } catch (err) {
    root.innerHTML = `<div class="card"><h2>Unable to load view</h2><p class="muted-sm">${err.message}</p></div>`;
  }
}

function navigate(tab) {
  state.tab = tab;
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: state.lowData ? 'auto' : 'smooth' });
}

function init() {
  document.getElementById('nav-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (btn) navigate(btn.dataset.tab);
  });

  document.getElementById('brand-home').addEventListener('click', () => navigate('opportunities'));
  document.getElementById('quick-scam-link').addEventListener('click', () => navigate('scam-shield'));

  document.getElementById('low-data-toggle').addEventListener('click', () => {
    state.lowData = !state.lowData;
    persistLocal();
    applyLowDataMode();
    showToast(state.lowData ? 'Low-Data Mode enabled for mobile data savings.' : 'Standard View restored.');
  });

  document.getElementById('modal-root').addEventListener('click', (e) => {
    if (e.target.id === 'modal-root') closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  applyLowDataMode();
  refreshTrackerCount().then(() => renderCurrentView());
}

init();
