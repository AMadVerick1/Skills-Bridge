import { apiRequest, escapeHtml, PROVINCES, OPPORTUNITY_TYPES, EDUCATION_LEVELS } from '../api.js';

export async function renderAlertsView(root, ctx) {
  const [{ alerts }, { opportunities }] = await Promise.all([
    apiRequest('/api/alerts'),
    apiRequest('/api/opportunities?verifiedOnly=true')
  ]);

  const firstSub = alerts[0] || {
    name: 'Youth Job Seeker',
    channel: 'WhatsApp',
    contact: '+27 72 000 0000',
    province: 'Gauteng',
    education: 'Grade 12 (Matric)',
    types: ['Learnership', 'Internship']
  };

  const sampleMatches = opportunities
    .filter((o) => o.province === firstSub.province || o.province === 'National / Remote')
    .slice(0, 3);

  root.innerHTML = `
    <h1 class="section-heading">WhatsApp, SMS &amp; Email Opportunity Alerts</h1>
    <p class="muted-sm" style="margin-bottom:14px;">
      58% of youth missed opportunities because information arrived too late, and WhatsApp (34%) was the #1 preferred alert channel. Subscribe below and preview an instant digest.
    </p>

    <div class="grid-2">
      <section class="card">
        <h2 style="margin-top:0;">Subscribe to Verified Opportunity Alerts</h2>
        <div class="grid-2">
          <div class="field">
            <label for="al-name">Your First Name</label>
            <input id="al-name" type="text" value="${escapeHtml(firstSub.name)}" />
          </div>
          <div class="field">
            <label for="al-channel">Preferred Channel</label>
            <select id="al-channel">
              <option value="WhatsApp" ${firstSub.channel === 'WhatsApp' ? 'selected' : ''}>WhatsApp Notifications (Low Data)</option>
              <option value="Email" ${firstSub.channel === 'Email' ? 'selected' : ''}>Email Notifications</option>
              <option value="SMS" ${firstSub.channel === 'SMS' ? 'selected' : ''}>SMS Notifications (No Internet Needed)</option>
            </select>
          </div>
          <div class="field">
            <label for="al-contact">WhatsApp Number / Phone / Email *</label>
            <input id="al-contact" type="text" value="${escapeHtml(firstSub.contact)}" placeholder="+27 72 555 0194 or email" />
          </div>
          <div class="field">
            <label for="al-prov">Province</label>
            <select id="al-prov">
              ${PROVINCES.filter((p) => p !== 'All').map((p) => `<option value="${escapeHtml(p)}" ${firstSub.province === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="al-edu">Education Level</label>
            <select id="al-edu">
              ${EDUCATION_LEVELS.filter((e) => e !== 'All').map((e) => `<option value="${escapeHtml(e)}" ${firstSub.education === e ? 'selected' : ''}>${escapeHtml(e)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="al-freq">Alert Timing</label>
            <select id="al-freq">
              <option value="Instant Closing-Soon & Weekly Digest">Instant Closing-Soon &amp; Weekly Digest</option>
              <option value="Daily Morning Digest (07:00)">Daily Morning Digest (07:00)</option>
              <option value="Closing-Soon Reminders Only">Closing-Soon Reminders Only</option>
            </select>
          </div>
        </div>

        <div class="field" style="margin-top:10px;">
          <label>Select Opportunity Categories</label>
          <div class="chip-group">
            ${OPPORTUNITY_TYPES.filter((t) => t !== 'All')
              .map(
                (t) => `
                <label class="chip-btn" style="display:inline-flex; align-items:center; gap:5px;">
                  <input type="checkbox" name="al-type" value="${escapeHtml(t)}" ${firstSub.types.includes(t) ? 'checked' : ''} />
                  <span>${escapeHtml(t)}</span>
                </label>`
              )
              .join('')}
          </div>
        </div>

        <div style="margin-top:14px;">
          <button class="btn btn-primary" id="save-alert-btn" type="button">Activate Alerts &amp; Preview Message</button>
        </div>
      </section>

      <section class="card">
        <h2 style="margin-top:0;">Live Alert Message Preview (${escapeHtml(firstSub.channel)})</h2>
        <div class="wa-bubble" id="wa-preview-box">${escapeHtml(formatAlertPreview(firstSub, sampleMatches))}</div>

        <h3 style="margin:16px 0 8px;">Active Prototype Subscribers (${alerts.length})</h3>
        <div style="max-height:180px; overflow-y:auto;">
          ${alerts
            .map(
              (a) => `
              <div style="padding:8px 0; border-bottom:1px solid var(--border); font-size:0.84rem;">
                <strong>${escapeHtml(a.name)}</strong> &bull; <span class="badge badge-type">${escapeHtml(a.channel)}</span>
                <div class="muted-sm">${escapeHtml(a.province)} &bull; ${escapeHtml(a.contact)} &bull; ${(a.types || []).map(escapeHtml).join(', ')}</div>
              </div>`
            )
            .join('')}
        </div>
      </section>
    </div>
  `;

  root.querySelector('#save-alert-btn').addEventListener('click', async () => {
    const types = [...root.querySelectorAll('input[name="al-type"]:checked')].map((el) => el.value);
    const payload = {
      name: root.querySelector('#al-name').value,
      channel: root.querySelector('#al-channel').value,
      contact: root.querySelector('#al-contact').value,
      province: root.querySelector('#al-prov').value,
      education: root.querySelector('#al-edu').value,
      frequency: root.querySelector('#al-freq').value,
      types
    };
    try {
      const res = await apiRequest('/api/alerts', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      ctx.showToast(`Alert subscription activated for ${res.alert.channel}!`);
      await renderAlertsView(root, ctx);
    } catch (err) {
      ctx.showToast(err.message);
    }
  });
}

function formatAlertPreview(sub, matches) {
  const lines = [
    `*SkillsBridge Verified Alert* (${sub.province})`,
    `Hi ${sub.name}, here are verified R0-fee opportunities matching your profile:`,
    ''
  ];
  if (!matches.length) {
    lines.push('• New verified listings in your province will be sent as soon as they pass our 5-point check.');
  } else {
    matches.forEach((m, idx) => {
      lines.push(`${idx + 1}. *${m.title}*`);
      lines.push(`   Org: ${m.organization} | Closes: ${m.closingDate}`);
      lines.push(`   Source: ${m.sourceName} (Verified, R0 Fee)`);
    });
  }
  lines.push('');
  lines.push('Reply STOP to pause or open SkillsBridge Low-Data View to apply.');
  return lines.join('\n');
}
