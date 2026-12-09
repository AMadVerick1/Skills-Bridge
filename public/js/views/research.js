import { apiRequest, escapeHtml } from '../api.js';

export async function renderResearchView(root, ctx) {
  const [{ baseline, livePrototypeStats }, fbData] = await Promise.all([
    apiRequest('/api/research-insights'),
    apiRequest('/api/feedback')
  ]);

  root.innerHTML = `
    <h1 class="section-heading">Research Alignment &amp; Phase 5 Prototype Testing</h1>
    <p class="muted-sm" style="margin-bottom:14px;">
      Connecting the <strong>PM-10-PS01</strong> Design-Thinking project plan and <strong>PM-03</strong> Market Research insights directly to live user testing.
    </p>

    <div class="grid-3" style="margin-bottom:16px;">
      <div class="card">
        <span class="muted-sm">Verified Listings Live</span>
        <h2 style="margin:4px 0 0; color:var(--primary);">${livePrototypeStats.verifiedOpportunities}</h2>
      </div>
      <div class="card">
        <span class="muted-sm">Alert Subscribers</span>
        <h2 style="margin:4px 0 0; color:var(--primary);">${livePrototypeStats.activeAlertSubscribers}</h2>
      </div>
      <div class="card">
        <span class="muted-sm">Tester Avg Ease / Trust</span>
        <h2 style="margin:4px 0 0; color:var(--primary);">${fbData.summary.avgEase}/5 &bull; ${fbData.summary.avgTrust}/5</h2>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:16px;">
      <section class="card">
        <h2 style="margin-top:0;">Illustrative Market Research Baseline (n=${baseline.sampleSize})</h2>
        <div class="risk-banner risk-caution" style="font-size:0.82rem;">
          <strong>Methodological Note:</strong> ${escapeHtml(baseline.disclaimer)}
        </div>
        ${baseline.metrics
          .map(
            (m) => `
            <div class="bar-row">
              <div class="bar-label">
                <span>${escapeHtml(m.label)}</span>
                <strong>${m.percent}% (${m.count}/${baseline.sampleSize})</strong>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width:${m.percent}%;"></div></div>
            </div>`
          )
          .join('')}
      </section>

      <section class="card">
        <h2 style="margin-top:0;">Phase 5: Youth User Testing Feedback Form</h2>
        <p class="muted-sm" style="margin-bottom:10px;">
          Facilitated by John Phiri &amp; Palesa Kotelo to test SkillsBridge with potential youth users and iterate based on real feedback.
        </p>
        <div class="grid-2">
          <div class="field">
            <label for="fb-name">Tester Name / Initials *</label>
            <input id="fb-name" type="text" placeholder="e.g. Sipho N. (KZN)" />
          </div>
          <div class="field">
            <label for="fb-use">Would you use SkillsBridge regularly?</label>
            <select id="fb-use">
              <option value="Yes">Yes</option>
              <option value="Maybe">Maybe</option>
              <option value="No">No</option>
            </select>
          </div>
          <div class="field">
            <label for="fb-ease">Ease of Navigation (1–5)</label>
            <select id="fb-ease">
              <option value="5">5 - Very Easy</option>
              <option value="4">4 - Easy</option>
              <option value="3">3 - Average</option>
              <option value="2">2 - Difficult</option>
              <option value="1">1 - Very Difficult</option>
            </select>
          </div>
          <div class="field">
            <label for="fb-trust">Verification Trust Clarity (1–5)</label>
            <select id="fb-trust">
              <option value="5">5 - Very Trustworthy</option>
              <option value="4">4 - Trustworthy</option>
              <option value="3">3 - Neutral</option>
              <option value="2">2 - Unclear</option>
              <option value="1">1 - Not Trustworthy</option>
            </select>
          </div>
        </div>
        <div class="field" style="margin-top:10px;">
          <label for="fb-feat">Most Helpful Feature</label>
          <select id="fb-feat">
            <option value="Verified Opportunities & Closing Badges">Verified Opportunities &amp; Closing Badges</option>
            <option value="Scam Shield & Source Verification">Scam Shield &amp; Source Verification</option>
            <option value="Low-Data Mode & WhatsApp Alerts">Low-Data Mode &amp; WhatsApp Alerts</option>
            <option value="Career Studio (CV & Interview Coach)">Career Studio (CV &amp; Interview Coach)</option>
          </select>
        </div>
        <div class="field" style="margin-top:10px;">
          <label for="fb-comment">Feedback / Improvement Suggestion</label>
          <textarea id="fb-comment" rows="2" placeholder="What worked well or needs improvement?"></textarea>
        </div>
        <div style="margin-top:10px;">
          <button class="btn btn-primary" id="submit-fb-btn" type="button">Record Prototype Test Feedback</button>
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <h2 style="margin-top:0;">Project Team &amp; Design-Thinking Roles (PM-10-PS01)</h2>
        ${baseline.team
          .map(
            (t) => `
            <div style="padding:8px 0; border-bottom:1px solid var(--border); font-size:0.86rem;">
              <strong>${escapeHtml(t.name)}</strong> &mdash; <span style="color:var(--primary); font-weight:600;">${escapeHtml(t.role)}</span>
              <div class="muted-sm">${escapeHtml(t.focus)}</div>
            </div>`
          )
          .join('')}
      </section>

      <section class="card">
        <h2 style="margin-top:0;">Recorded Prototype Testing Log (${fbData.summary.count})</h2>
        ${fbData.feedback
          .map(
            (f) => `
            <div style="padding:8px 0; border-bottom:1px solid var(--border); font-size:0.85rem;">
              <strong>${escapeHtml(f.testerName)}</strong>
              <span class="badge badge-verified">Ease ${f.easeOfUse}/5</span>
              <span class="badge badge-type">Trust ${f.verificationTrust}/5</span>
              <div class="muted-sm">Liked: ${escapeHtml(f.mostHelpfulFeature)} &bull; Regular use: ${escapeHtml(f.wouldUseRegularly)}</div>
              ${f.comment ? `<p style="margin:4px 0 0;">"${escapeHtml(f.comment)}"</p>` : ''}
            </div>`
          )
          .join('')}
      </section>
    </div>
  `;

  root.querySelector('#submit-fb-btn').addEventListener('click', async () => {
    const payload = {
      testerName: root.querySelector('#fb-name').value,
      wouldUseRegularly: root.querySelector('#fb-use').value,
      easeOfUse: Number(root.querySelector('#fb-ease').value),
      verificationTrust: Number(root.querySelector('#fb-trust').value),
      mostHelpfulFeature: root.querySelector('#fb-feat').value,
      comment: root.querySelector('#fb-comment').value
    };
    try {
      await apiRequest('/api/feedback', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      ctx.showToast('User testing feedback recorded.');
      await renderResearchView(root, ctx);
    } catch (err) {
      ctx.showToast(err.message);
    }
  });
}
