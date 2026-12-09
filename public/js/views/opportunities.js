import {
  apiRequest,
  escapeHtml,
  PROVINCES,
  OPPORTUNITY_TYPES,
  EDUCATION_LEVELS,
  EXPERIENCE_LEVELS
} from '../api.js';

export async function renderOpportunitiesView(root, ctx) {
  const filters = ctx.state.filters;

  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.type !== 'All') params.set('type', filters.type);
  if (filters.province !== 'All') params.set('province', filters.province);
  if (filters.education !== 'All') params.set('education', filters.education);
  if (filters.experience !== 'All') params.set('experience', filters.experience);
  if (filters.verifiedOnly) params.set('verifiedOnly', 'true');
  if (filters.urgentOnly) params.set('urgentOnly', 'true');

  const data = await apiRequest(`/api/opportunities?${params.toString()}`);
  const opps = data.opportunities || [];
  const verifiedCount = opps.filter((o) => o.verified).length;
  const urgentCount = opps.filter((o) => o.daysLeft >= 0 && o.daysLeft <= 7).length;

  root.innerHTML = `
    <section class="hero-panel">
      <div>
        <h1>One Trusted Bridge to Verified SA Youth Opportunities</h1>
        <p>Jobs, learnerships, internships, graduate programmes, bursaries, and skills training—pre-checked for authenticity with clear closing dates and step-by-step application guidance.</p>
        <div class="chip-group">
          <button class="btn btn-secondary btn-sm" id="hero-no-exp" type="button">Filter: No Experience Needed</button>
          <button class="btn btn-secondary btn-sm" id="hero-urgent" type="button">Filter: Closing Within 7 Days</button>
        </div>
      </div>
      <div class="hero-stats">
        <div class="stat-box">
          <strong>${verifiedCount}</strong>
          <span>Verified Active</span>
        </div>
        <div class="stat-box">
          <strong>${urgentCount}</strong>
          <span>Closing &le; 7 Days</span>
        </div>
        <div class="stat-box">
          <strong>R0</strong>
          <span>Application Fee</span>
        </div>
      </div>
    </section>

    <section class="filter-bar" aria-label="Filter opportunities">
      <div class="filter-grid">
        <div class="field">
          <label for="f-q">Search role, town, SETA, or company</label>
          <input id="f-q" type="text" placeholder="e.g. Soweto, MICT, Matric, Solar..." value="${escapeHtml(filters.q)}" />
        </div>
        <div class="field">
          <label for="f-type">Opportunity Type</label>
          <select id="f-type">
            ${OPPORTUNITY_TYPES.map((t) => `<option value="${escapeHtml(t)}" ${filters.type === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="f-province">Province</label>
          <select id="f-province">
            ${PROVINCES.map((p) => `<option value="${escapeHtml(p)}" ${filters.province === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="f-edu">Education Level</label>
          <select id="f-edu">
            ${EDUCATION_LEVELS.map((e) => `<option value="${escapeHtml(e)}" ${filters.education === e ? 'selected' : ''}>${escapeHtml(e)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="f-exp">Experience</label>
          <select id="f-exp">
            ${EXPERIENCE_LEVELS.map((x) => `<option value="${escapeHtml(x)}" ${filters.experience === x ? 'selected' : ''}>${escapeHtml(x)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="chip-row">
        <div class="chip-group">
          <button id="chip-verified" class="chip-btn ${filters.verifiedOnly ? 'active' : ''}" type="button">Verified Sources Only</button>
          <button id="chip-urgent" class="chip-btn ${filters.urgentOnly ? 'active' : ''}" type="button">Closing Soon (&le;7 days)</button>
          <button id="chip-reset" class="chip-btn" type="button">Reset Filters</button>
        </div>
        <span class="muted-sm">Showing <strong>${opps.length}</strong> of ${data.total} opportunities</span>
      </div>
    </section>

    <section class="opp-grid" id="opp-list">
      ${
        opps.length === 0
          ? `<div class="card" style="grid-column: 1 / -1;">
              <h3>No matching opportunities found</h3>
              <p class="muted-sm">Try clearing a province or qualification filter, or subscribe to WhatsApp/SMS Alerts to be notified as soon as new verified listings open.</p>
            </div>`
          : opps.map((opp) => renderOpportunityCard(opp, ctx)).join('')
      }
    </section>
  `;

  // Filter event bindings
  const qInput = root.querySelector('#f-q');
  let searchTimer = null;
  qInput.addEventListener('input', (e) => {
    filters.q = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderOpportunitiesView(root, ctx), 220);
  });

  root.querySelector('#f-type').addEventListener('change', (e) => {
    filters.type = e.target.value;
    renderOpportunitiesView(root, ctx);
  });
  root.querySelector('#f-province').addEventListener('change', (e) => {
    filters.province = e.target.value;
    renderOpportunitiesView(root, ctx);
  });
  root.querySelector('#f-edu').addEventListener('change', (e) => {
    filters.education = e.target.value;
    renderOpportunitiesView(root, ctx);
  });
  root.querySelector('#f-exp').addEventListener('change', (e) => {
    filters.experience = e.target.value;
    renderOpportunitiesView(root, ctx);
  });

  root.querySelector('#chip-verified').addEventListener('click', () => {
    filters.verifiedOnly = !filters.verifiedOnly;
    renderOpportunitiesView(root, ctx);
  });
  root.querySelector('#chip-urgent').addEventListener('click', () => {
    filters.urgentOnly = !filters.urgentOnly;
    renderOpportunitiesView(root, ctx);
  });
  root.querySelector('#chip-reset').addEventListener('click', () => {
    ctx.resetFilters();
    renderOpportunitiesView(root, ctx);
  });
  root.querySelector('#hero-no-exp').addEventListener('click', () => {
    filters.experience = 'No Experience Required';
    renderOpportunitiesView(root, ctx);
  });
  root.querySelector('#hero-urgent').addEventListener('click', () => {
    filters.urgentOnly = true;
    renderOpportunitiesView(root, ctx);
  });

  // Card actions
  root.querySelectorAll('[data-open-opp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const opp = opps.find((o) => o.id === btn.dataset.openOpp);
      if (opp) openOpportunityModal(opp, ctx, () => renderOpportunitiesView(root, ctx));
    });
  });

  root.querySelectorAll('[data-save-opp]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const oppId = btn.dataset.saveOpp;
      try {
        await apiRequest('/api/applications', {
          method: 'POST',
          body: JSON.stringify({ opportunityId: oppId, status: 'Saved' })
        });
        await ctx.refreshTrackerCount();
        ctx.showToast('Opportunity saved to My Tracker.');
        renderOpportunitiesView(root, ctx);
      } catch (err) {
        ctx.showToast(err.message);
      }
    });
  });
}

function renderOpportunityCard(opp, ctx) {
  const isSaved = ctx.state.trackedIds.has(opp.id);
  const urgencyText =
    opp.daysLeft < 0
      ? 'Closed'
      : opp.daysLeft === 0
      ? 'Closes Today'
      : opp.daysLeft <= 7
      ? `${opp.daysLeft} day${opp.daysLeft === 1 ? '' : 's'} left`
      : `Closes ${opp.closingDate}`;

  return `
    <article class="opp-card ${opp.flaggedForReview ? 'flagged' : ''}">
      <div>
        <div class="badge-row">
          <span class="badge ${opp.verified ? 'badge-verified' : 'badge-pending'}">
            ${opp.verified ? 'Verified Source' : 'Pending Verification'}
          </span>
          <span class="badge badge-type">${escapeHtml(opp.type)}</span>
          <span class="badge ${opp.daysLeft <= 7 ? 'badge-urgent' : 'badge-neutral'}">${escapeHtml(urgencyText)}</span>
          ${opp.flaggedForReview ? '<span class="badge badge-urgent">Under Review</span>' : ''}
        </div>
        <h2 class="opp-title">${escapeHtml(opp.title)}</h2>
        <p class="opp-org">${escapeHtml(opp.organization)}</p>
        <div class="opp-meta">
          <span><strong>Location:</strong> ${escapeHtml(opp.location)}, ${escapeHtml(opp.province)}</span>
          <span><strong>Education:</strong> ${escapeHtml(opp.education)}</span>
          <span><strong>Experience:</strong> ${escapeHtml(opp.experience)}</span>
          <span><strong>Stipend/Pay:</strong> ${escapeHtml(opp.stipend)}</span>
        </div>
        <p class="opp-summary">${escapeHtml(opp.summary)}</p>
      </div>
      <div class="opp-footer">
        <span class="muted-sm">Source: ${escapeHtml(opp.sourceName)} &bull; <strong>R0 Fee</strong></span>
        <div class="chip-group">
          <button class="btn btn-secondary btn-sm" data-save-opp="${escapeHtml(opp.id)}" type="button">
            ${isSaved ? 'Saved in Tracker' : 'Save & Track'}
          </button>
          <button class="btn btn-primary btn-sm" data-open-opp="${escapeHtml(opp.id)}" type="button">
            View &amp; Apply Guide
          </button>
        </div>
      </div>
    </article>
  `;
}

function openOpportunityModal(opp, ctx, onUpdate) {
  const existingApp = ctx.state.applications.find((a) => a.opportunityId === opp.id);
  const checkedSet = new Set(existingApp ? existingApp.completedChecklist : []);

  ctx.openModal(`
    <div class="modal-header">
      <div>
        <div class="badge-row">
          <span class="badge ${opp.verified ? 'badge-verified' : 'badge-pending'}">
            ${opp.verified ? 'Verified Source' : 'Pending Review'}
          </span>
          <span class="badge badge-type">${escapeHtml(opp.type)}</span>
          <span class="badge badge-neutral">Closing: ${escapeHtml(opp.closingDate)}</span>
        </div>
        <h2 id="modal-title" style="margin:0;">${escapeHtml(opp.title)}</h2>
        <p class="opp-org" style="margin-top:4px;">${escapeHtml(opp.organization)} &bull; ${escapeHtml(opp.location)}, ${escapeHtml(opp.province)}</p>
      </div>
      <button class="modal-close" id="close-modal-btn" type="button" aria-label="Close modal">Close</button>
    </div>

    <div class="card" style="background:var(--primary-soft); border-color:#a7f3d0; margin-bottom:14px;">
      <strong>Verification &amp; Safety Audit</strong>
      <p class="muted-sm" style="color:#064e3b;">
        Method: ${escapeHtml(opp.verificationMethod)} | Checked: ${escapeHtml(opp.verifiedDate)}<br/>
        Official Source: ${escapeHtml(opp.sourceName)} (${escapeHtml(opp.sourceUrl || 'Official Portal')})<br/>
        Fee Policy: <strong>${escapeHtml(opp.applicationFee)}</strong>
      </p>
    </div>

    <p>${escapeHtml(opp.summary)}</p>

    <h3 style="margin:12px 0 6px;">Eligibility Requirements</h3>
    <ul style="margin-top:0;">
      ${(opp.requirements || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
    </ul>

    <h3 style="margin:12px 0 6px;">Step-by-Step Application Guidance</h3>
    <p style="margin-top:0;">${escapeHtml(opp.applySteps)}</p>

    <h3 style="margin:12px 0 6px;">Document Readiness Checklist (Saves to My Tracker)</h3>
    <div id="modal-checklist">
      ${(opp.checklist || [])
        .map(
          (item, idx) => `
          <label class="checklist-item">
            <input type="checkbox" data-chk-idx="${idx}" ${checkedSet.has(idx) ? 'checked' : ''} />
            <span>${escapeHtml(item)}</span>
          </label>`
        )
        .join('')}
    </div>

    <div class="chip-row">
      <div class="chip-group">
        <button class="btn btn-primary" id="modal-save-apply" type="button">Save Progress &amp; Mark Preparing</button>
        <button class="btn btn-secondary" id="modal-open-cv" type="button">Tailor CV in Career Studio</button>
      </div>
      <button class="btn btn-danger-outline btn-sm" id="modal-report-btn" type="button">Report Expired / Suspicious</button>
    </div>

    <div id="report-box" class="card hidden" style="margin-top:12px; border-color:#fca5a5;">
      <h4 style="margin:0 0 8px; color:var(--danger);">Report Listing Issue</h4>
      <div class="field" style="margin-bottom:8px;">
        <label for="rep-reason">Reason</label>
        <select id="rep-reason">
          <option value="Asked for application or admin fee">Asked for application or admin fee</option>
          <option value="Link expired or closed early">Link expired or closed early</option>
          <option value="Suspicious email or fake contact">Suspicious email or fake contact</option>
          <option value="Incorrect province or qualification details">Incorrect province or qualification details</option>
        </select>
      </div>
      <div class="field" style="margin-bottom:8px;">
        <label for="rep-details">Additional details</label>
        <input id="rep-details" type="text" placeholder="Describe what happened..." />
      </div>
      <button class="btn btn-danger-outline btn-sm" id="submit-report-btn" type="button">Submit Report to Moderators</button>
    </div>
  `);

  const modal = document.getElementById('modal-root');
  modal.querySelector('#close-modal-btn').addEventListener('click', ctx.closeModal);

  modal.querySelector('#modal-save-apply').addEventListener('click', async () => {
    const selected = [...modal.querySelectorAll('[data-chk-idx]:checked')].map((el) => Number(el.dataset.chkIdx));
    const status = selected.length === (opp.checklist || []).length ? 'Applied' : 'Preparing Docs';
    try {
      await apiRequest('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
          opportunityId: opp.id,
          status,
          completedChecklist: selected
        })
      });
      await ctx.refreshTrackerCount();
      ctx.showToast(`Saved checklist (${selected.length}/${(opp.checklist || []).length}) — Status: ${status}`);
      ctx.closeModal();
      onUpdate();
    } catch (err) {
      ctx.showToast(err.message);
    }
  });

  modal.querySelector('#modal-open-cv').addEventListener('click', () => {
    ctx.state.cvTargetRole = `${opp.title} at ${opp.organization}`;
    ctx.closeModal();
    ctx.navigate('career');
  });

  modal.querySelector('#modal-report-btn').addEventListener('click', () => {
    modal.querySelector('#report-box').classList.toggle('hidden');
  });

  modal.querySelector('#submit-report-btn').addEventListener('click', async () => {
    const reason = modal.querySelector('#rep-reason').value;
    const details = modal.querySelector('#rep-details').value;
    try {
      await apiRequest(`/api/opportunities/${encodeURIComponent(opp.id)}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason, details })
      });
      ctx.showToast('Report submitted. Listing flagged for verification review.');
      ctx.closeModal();
      onUpdate();
    } catch (err) {
      ctx.showToast(err.message);
    }
  });
}
