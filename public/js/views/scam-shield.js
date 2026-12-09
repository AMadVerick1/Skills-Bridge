import { apiRequest, escapeHtml, PROVINCES, OPPORTUNITY_TYPES, EDUCATION_LEVELS } from '../api.js';

export function renderScamShieldView(root, ctx) {
  const activeSub = ctx.state.scamSubTab || 'checker';

  root.innerHTML = `
    <h1 class="section-heading">Scam Shield &amp; Source Verification Center</h1>
    <p class="muted-sm" style="margin-bottom:14px;">
      72% of surveyed youth encountered fake job ads or scams, and 96% said pre-publication verification is essential. Scan suspicious posts or submit a verified listing below.
    </p>

    <div class="sub-tabs">
      <button class="chip-btn ${activeSub === 'checker' ? 'active' : ''}" data-ssub="checker" type="button">1. Job Ad Scam Checker</button>
      <button class="chip-btn ${activeSub === 'submit' ? 'active' : ''}" data-ssub="submit" type="button">2. Employer / Partner Verification Submission</button>
    </div>

    ${activeSub === 'checker' ? renderScamCheckerHtml() : renderSubmitVerificationHtml()}
  `;

  root.querySelectorAll('[data-ssub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.state.scamSubTab = btn.dataset.ssub;
      renderScamShieldView(root, ctx);
    });
  });

  if (activeSub === 'checker') {
    bindScamChecker(root, ctx);
  } else {
    bindSubmitVerification(root, ctx);
  }
}

function renderScamCheckerHtml() {
  return `
    <div class="grid-2">
      <section class="card">
        <h2 style="margin-top:0;">Scan a Suspicious Job Advert or WhatsApp Forward</h2>
        <div class="chip-group" style="margin-bottom:10px;">
          <button class="btn btn-secondary btn-sm" id="load-scam-sample" type="button">Load Example Scam Post</button>
          <button class="btn btn-secondary btn-sm" id="load-safe-sample" type="button">Load Example Verified Post</button>
        </div>

        <div class="field" style="margin-bottom:10px;">
          <label for="scam-text">Paste Job Advert Text / WhatsApp Message</label>
          <textarea id="scam-text" rows="5" placeholder="Paste the full job message here..."></textarea>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="scam-email">Recruiter Email (optional)</label>
            <input id="scam-email" type="text" placeholder="e.g. hr.sasol@gmail.com" />
          </div>
          <div class="field">
            <label for="scam-url">Application Link / URL (optional)</label>
            <input id="scam-url" type="text" placeholder="e.g. https://bit.ly/..." />
          </div>
        </div>
        <label style="display:flex; align-items:center; gap:8px; margin:10px 0;">
          <input id="scam-fee" type="checkbox" />
          <span>They asked for an admin, uniform, medical, or clearance payment</span>
        </label>
        <button class="btn btn-primary" id="run-scam-check" type="button">Analyze for Red Flags</button>
      </section>

      <section class="card" id="scam-result-panel">
        <h2 style="margin-top:0;">6 Golden Rules to Spot Fake Jobs</h2>
        <ul style="padding-left:18px; margin-bottom:0;">
          <li><strong>Never pay to apply:</strong> No legitimate SA company, SETA, or .gov.za department asks for EFT, eWallet, or CashSend fees.</li>
          <li><strong>Check the email domain:</strong> Real banks, mines, and retail chains do not recruit from <code>@gmail.com</code> or <code>@yahoo.com</code>.</li>
          <li><strong>Inspect shortened links:</strong> Be cautious of <code>bit.ly</code> links asking for your SA ID and banking details.</li>
          <li><strong>Beware "No interview needed":</strong> Guaranteed immediate placement after sending money is a classic scam.</li>
          <li><strong>Cross-check official portals:</strong> Verify on SAYouth.mobi, official company career pages, or SkillsBridge.</li>
          <li><strong>Watermark your ID copy:</strong> Write "FOR JOB APPLICATION ONLY" across any emailed ID copy.</li>
        </ul>
      </section>
    </div>
  `;
}

function bindScamChecker(root, ctx) {
  root.querySelector('#load-scam-sample').addEventListener('click', () => {
    root.querySelector('#scam-text').value =
      'URGENT HIRING TODAY! Sasol Secunda Cleaners & General Workers needed. No interview needed, guaranteed job! Send ID on WhatsApp only and pay R250 uniform & medical fee via CashSend to secure your spot.';
    root.querySelector('#scam-email').value = 'sasol.recruitment2026@gmail.com';
    root.querySelector('#scam-url').value = 'https://bit.ly/sasol-urgent-job';
    root.querySelector('#scam-fee').checked = true;
  });

  root.querySelector('#load-safe-sample').addEventListener('click', () => {
    root.querySelector('#scam-text').value =
      'W&RSETA Retail Learnership NQF Level 3. R4,500 monthly stipend. Free application (R0 fee). Apply via official SAYouth.mobi portal before closing date.';
    root.querySelector('#scam-email').value = 'learnerships@pepkor.co.za';
    root.querySelector('#scam-url').value = 'https://sayouth.mobi';
    root.querySelector('#scam-fee').checked = false;
  });

  root.querySelector('#run-scam-check').addEventListener('click', async () => {
    const payload = {
      text: root.querySelector('#scam-text').value,
      contactEmail: root.querySelector('#scam-email').value,
      sourceUrl: root.querySelector('#scam-url').value,
      askedForMoney: root.querySelector('#scam-fee').checked
    };
    try {
      const result = await apiRequest('/api/scam-check', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const panel = root.querySelector('#scam-result-panel');
      const cls =
        result.level === 'High Risk' ? 'risk-high' : result.level === 'Caution' ? 'risk-caution' : 'risk-low';

      panel.innerHTML = `
        <h2 style="margin-top:0;">Scan Result</h2>
        <div class="risk-banner ${cls}">
          <strong>${escapeHtml(result.level)} (Risk Score: ${result.riskScore}/100)</strong>
          <p style="margin:6px 0 0;">${escapeHtml(result.summary)}</p>
        </div>
        ${
          result.flags.length
            ? `<h3>Detected Warning Signs</h3>
               <ul style="padding-left:18px;">
                 ${result.flags
                   .map(
                     (f) => `<li><strong>${escapeHtml(f.title)}:</strong> ${escapeHtml(f.detail)}</li>`
                   )
                   .join('')}
               </ul>`
            : '<p><strong>No automatic red flags found.</strong> Still confirm on the official company portal.</p>'
        }
        <h3>Safety Checklist</h3>
        <ul style="padding-left:18px; margin-bottom:0;">
          ${result.safeChecklist.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>
      `;
    } catch (err) {
      ctx.showToast(err.message);
    }
  });
}

function renderSubmitVerificationHtml() {
  const defaultClosing = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  return `
    <div class="grid-2">
      <section class="card">
        <h2 style="margin-top:0;">Submit Opportunity for 5-Point Verification</h2>
        <p class="muted-sm" style="margin-bottom:12px;">
          Employers, SETAs, and community hubs can publish opportunities. Listings passing all 5 automated domain &amp; zero-fee checks go live as <strong>Verified Source</strong> immediately.
        </p>
        <div class="grid-2">
          <div class="field">
            <label for="sub-title">Opportunity Title *</label>
            <input id="sub-title" type="text" placeholder="e.g. ICT Support Learnership" />
          </div>
          <div class="field">
            <label for="sub-org">Organisation / SETA *</label>
            <input id="sub-org" type="text" placeholder="e.g. Nemisa Digital Hub" />
          </div>
          <div class="field">
            <label for="sub-type">Category</label>
            <select id="sub-type">
              ${OPPORTUNITY_TYPES.filter((t) => t !== 'All').map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="sub-prov">Province</label>
            <select id="sub-prov">
              ${PROVINCES.filter((p) => p !== 'All').map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="sub-loc">Town / City</label>
            <input id="sub-loc" type="text" placeholder="e.g. Polokwane" />
          </div>
          <div class="field">
            <label for="sub-edu">Minimum Education</label>
            <select id="sub-edu">
              ${EDUCATION_LEVELS.filter((e) => e !== 'All').map((e) => `<option value="${escapeHtml(e)}">${escapeHtml(e)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="sub-close">Closing Date *</label>
            <input id="sub-close" type="date" value="${defaultClosing}" />
          </div>
          <div class="field">
            <label for="sub-stipend">Stipend / Salary</label>
            <input id="sub-stipend" type="text" placeholder="e.g. R5,000 / month" />
          </div>
          <div class="field">
            <label for="sub-url">Official Source URL</label>
            <input id="sub-url" type="url" placeholder="https://www.company.co.za/careers" />
          </div>
          <div class="field">
            <label for="sub-domain">Official Email Domain</label>
            <input id="sub-domain" type="text" placeholder="@company.co.za" />
          </div>
        </div>
        <div class="field" style="margin-top:10px;">
          <label for="sub-summary">Summary &amp; Role Description</label>
          <textarea id="sub-summary" rows="3" placeholder="Describe the role, duration, and who should apply (min 20 chars)..."></textarea>
        </div>
        <label style="display:flex; align-items:center; gap:8px; margin:10px 0;">
          <input id="sub-zerofee" type="checkbox" checked />
          <span>I confirm applicants pay R0 (zero application, admin, or uniform fees)</span>
        </label>
        <button class="btn btn-primary" id="submit-opp-btn" type="button">Run Verification &amp; Publish</button>
      </section>

      <section class="card" id="verification-audit-result">
        <h2 style="margin-top:0;">SkillsBridge 5-Point Verification Gate</h2>
        <ol style="padding-left:18px;">
          <li>Official non-shortened source URL (<code>.gov.za</code>, <code>.org.za</code>, <code>.co.za</code>)</li>
          <li>Verified organisation email domain (rejects free webmail like <code>@gmail.com</code>)</li>
          <li>Confirmed Zero-Fee (R0) policy for applicants</li>
          <li>Valid future closing date so youth don't apply to expired posts</li>
          <li>Complete role &amp; eligibility description</li>
        </ol>
        <p class="muted-sm">Submit the form to see the live verification audit result and view the published card in Verified Opportunities.</p>
      </section>
    </div>
  `;
}

function bindSubmitVerification(root, ctx) {
  root.querySelector('#submit-opp-btn').addEventListener('click', async () => {
    const payload = {
      title: root.querySelector('#sub-title').value,
      organization: root.querySelector('#sub-org').value,
      type: root.querySelector('#sub-type').value,
      province: root.querySelector('#sub-prov').value,
      location: root.querySelector('#sub-loc').value,
      education: root.querySelector('#sub-edu').value,
      closingDate: root.querySelector('#sub-close').value,
      stipend: root.querySelector('#sub-stipend').value,
      sourceUrl: root.querySelector('#sub-url').value,
      officialEmailDomain: root.querySelector('#sub-domain').value,
      summary: root.querySelector('#sub-summary').value,
      zeroFeeConfirmed: root.querySelector('#sub-zerofee').checked
    };

    try {
      const res = await apiRequest('/api/opportunities', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const v = res.verification;
      root.querySelector('#verification-audit-result').innerHTML = `
        <h2 style="margin-top:0;">Verification Audit Result</h2>
        <div class="risk-banner ${v.verified ? 'risk-low' : 'risk-caution'}">
          <strong>${v.verified ? 'APPROVED: Verified Source Badge Granted' : 'PENDING MANUAL REVIEW'}</strong>
          <p style="margin:6px 0 0;">${v.passedCount} of ${v.totalChecks} automated verification checks passed.</p>
        </div>
        <ul style="padding-left:18px;">
          ${v.checks
            .map(
              (c) => `<li><strong>${c.passed ? 'PASS' : 'FAIL'}:</strong> ${escapeHtml(c.name)}</li>`
            )
            .join('')}
        </ul>
        <button class="btn btn-primary" id="goto-opps-after-sub" type="button">View in Opportunities Hub</button>
      `;
      root.querySelector('#goto-opps-after-sub').addEventListener('click', () => ctx.navigate('opportunities'));
      ctx.showToast('Opportunity saved to SkillsBridge database.');
    } catch (err) {
      ctx.showToast(err.message);
    }
  });
}
