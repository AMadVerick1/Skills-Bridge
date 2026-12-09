import { apiRequest, escapeHtml } from '../api.js';

const STATUSES = ['Saved', 'Preparing Docs', 'Applied', 'Interview', 'Outcome Received'];

export async function renderTrackerView(root, ctx) {
  const { applications } = await apiRequest('/api/applications');

  root.innerHTML = `
    <h1 class="section-heading">My Application &amp; Document Readiness Tracker</h1>
    <p class="muted-sm" style="margin-bottom:14px;">
      Keep track of closing dates, certified documents, and application progress across all saved opportunities.
    </p>

    ${
      applications.length === 0
        ? `<div class="card">
            <h3>No opportunities tracked yet</h3>
            <p class="muted-sm">Browse Verified Opportunities and click <strong>Save &amp; Track</strong> or complete an application checklist to add items here.</p>
            <button class="btn btn-primary" id="tracker-browse-btn" type="button">Browse Verified Opportunities</button>
          </div>`
        : `<div class="grid-2">
            ${applications
              .map((app) => {
                const done = (app.completedChecklist || []).length;
                const total = app.totalChecklist || 4;
                const pct = Math.round((done / Math.max(1, total)) * 100);
                return `
                <article class="card" data-app-id="${escapeHtml(app.id)}">
                  <div class="badge-row">
                    <span class="badge badge-type">${escapeHtml(app.status)}</span>
                    <span class="badge badge-neutral">Docs Ready: ${done}/${total} (${pct}%)</span>
                  </div>
                  <h2 class="opp-title">${escapeHtml(app.opportunityTitle)}</h2>
                  <p class="opp-org">${escapeHtml(app.organization)}</p>

                  <div class="bar-track" style="margin:8px 0 12px;">
                    <div class="bar-fill" style="width:${pct}%;"></div>
                  </div>

                  <div class="grid-2">
                    <div class="field">
                      <label for="st-${escapeHtml(app.id)}">Application Status</label>
                      <select id="st-${escapeHtml(app.id)}" data-app-status="${escapeHtml(app.id)}">
                        ${STATUSES.map((s) => `<option value="${escapeHtml(s)}" ${app.status === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
                      </select>
                    </div>
                    <div class="field">
                      <label>Last Updated</label>
                      <input type="text" value="${escapeHtml(app.updatedAt)}" disabled />
                    </div>
                  </div>

                  <div class="field" style="margin-top:10px;">
                    <label for="nt-${escapeHtml(app.id)}">Personal Notes / Reminder</label>
                    <input id="nt-${escapeHtml(app.id)}" type="text" value="${escapeHtml(app.notes || '')}" placeholder="e.g. Certify Matric at SAPS..." />
                  </div>

                  <div class="chip-row">
                    <button class="btn btn-primary btn-sm" data-save-app="${escapeHtml(app.id)}" type="button">Update Progress</button>
                    <button class="btn btn-danger-outline btn-sm" data-del-app="${escapeHtml(app.id)}" type="button">Remove</button>
                  </div>
                </article>`;
              })
              .join('')}
          </div>`
    }
  `;

  const browseBtn = root.querySelector('#tracker-browse-btn');
  if (browseBtn) {
    browseBtn.addEventListener('click', () => ctx.navigate('opportunities'));
  }

  root.querySelectorAll('[data-save-app]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.saveApp;
      const status = root.querySelector(`#st-${id}`).value;
      const notes = root.querySelector(`#nt-${id}`).value;
      try {
        await apiRequest(`/api/applications/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status, notes })
        });
        await ctx.refreshTrackerCount();
        ctx.showToast('Application progress updated.');
        renderTrackerView(root, ctx);
      } catch (err) {
        ctx.showToast(err.message);
      }
    });
  });

  root.querySelectorAll('[data-del-app]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.delApp;
      try {
        await apiRequest(`/api/applications/${encodeURIComponent(id)}`, { method: 'DELETE' });
        await ctx.refreshTrackerCount();
        ctx.showToast('Removed from tracker.');
        renderTrackerView(root, ctx);
      } catch (err) {
        ctx.showToast(err.message);
      }
    });
  });
}
