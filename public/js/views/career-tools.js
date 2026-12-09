import { escapeHtml, PROVINCES } from '../api.js';

const INTERVIEW_QUESTIONS = [
  {
    q: 'Tell us about yourself and why you are applying for this learnership / entry-level role.',
    tip: 'Keep it to 60–90 seconds: State your highest qualification, a key strength (e.g., reliability, teamwork, digital literacy), and why this organisation matches your career goal.',
    sample:
      'I am a Matriculant from Soweto with strong passes in Mathematics and English. During school I volunteered as a peer tutor, which taught me patience and communication. I am applying for this retail learnership to build practical customer-service skills and grow into a permanent store operations role.'
  },
  {
    q: 'You do not have formal work experience yet. Why should we choose you?',
    tip: 'Highlight transferable experience: school projects, church/community volunteering, sports captaincy, or helping a family micro-business.',
    sample:
      'While this will be my first formal workplace placement, I managed inventory and daily cash records for my aunt’s weekend tuckshop for 8 months, achieving zero stock discrepancies and learning how to serve customers politely under pressure.'
  },
  {
    q: 'Describe a challenge you faced and how you solved it (STAR Method).',
    tip: 'Use STAR: Situation, Task, Action you took, and positive Result.',
    sample:
      'Situation: Our Matric study group struggled with Physical Sciences before prelims. Task: As coordinator, I needed to keep everyone on track. Action: I downloaded past DBE papers and set up a 3-times-a-week peer session. Result: All 6 members passed Science in our final Matric exams.'
  },
  {
    q: 'How do you handle a difficult customer or tight deadline?',
    tip: 'Show calmness, active listening, and willingness to escalate appropriately.',
    sample:
      'I listen carefully without interrupting so the customer feels heard, apologise for the inconvenience, and either resolve the issue using company guidelines or politely bring in a supervisor when needed.'
  }
];

export function renderCareerToolsView(root, ctx) {
  const cv = ctx.state.cv;
  const activeSub = ctx.state.careerSubTab || 'cv';

  root.innerHTML = `
    <div class="no-print">
      <h1 class="section-heading">Career Studio &amp; Job Application Support</h1>
      <p class="muted-sm" style="margin-bottom:14px;">
        Built for young South Africans with or without formal work experience—addressing the 64% gap in career guidance and 54% need for CV &amp; cover-letter support.
      </p>

      <div class="sub-tabs">
        <button class="chip-btn ${activeSub === 'cv' ? 'active' : ''}" data-csub="cv" type="button">1. SA No-Experience CV &amp; Cover Letter Builder</button>
        <button class="chip-btn ${activeSub === 'interview' ? 'active' : ''}" data-csub="interview" type="button">2. Interview Prep Coach (STAR Method)</button>
      </div>
    </div>

    ${activeSub === 'cv' ? renderCvBuilder(cv, ctx) : renderInterviewCoach(ctx)}
  `;

  root.querySelectorAll('[data-csub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.state.careerSubTab = btn.dataset.csub;
      renderCareerToolsView(root, ctx);
    });
  });

  if (activeSub === 'cv') {
    bindCvEvents(root, ctx);
  } else {
    bindInterviewEvents(root, ctx);
  }
}

function renderCvBuilder(cv, ctx) {
  const targetRole = ctx.state.cvTargetRole || 'Entry-Level Learnership / Internship';
  return `
    <div class="grid-2">
      <section class="card no-print">
        <h2 style="margin-top:0;">Your Details (Auto-Saved Locally)</h2>
        <div class="grid-2">
          <div class="field">
            <label for="cv-name">Full Name</label>
            <input id="cv-name" type="text" value="${escapeHtml(cv.fullName)}" />
          </div>
          <div class="field">
            <label for="cv-phone">Mobile / WhatsApp Number</label>
            <input id="cv-phone" type="text" value="${escapeHtml(cv.phone)}" />
          </div>
          <div class="field">
            <label for="cv-email">Professional Email</label>
            <input id="cv-email" type="email" value="${escapeHtml(cv.email)}" />
          </div>
          <div class="field">
            <label for="cv-province">Town &amp; Province</label>
            <select id="cv-province">
              ${PROVINCES.filter((p) => p !== 'All').map((p) => `<option value="${escapeHtml(p)}" ${cv.province === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="field" style="margin-top:10px;">
          <label for="cv-target">Target Role / Opportunity</label>
          <input id="cv-target" type="text" value="${escapeHtml(targetRole)}" />
        </div>

        <div class="field" style="margin-top:10px;">
          <label for="cv-edu">Highest Education (e.g. Grade 12 Matric / NQF Level / Diploma)</label>
          <input id="cv-edu" type="text" value="${escapeHtml(cv.education)}" />
        </div>

        <div class="field" style="margin-top:10px;">
          <label for="cv-skills">Key Skills (comma-separated)</label>
          <input id="cv-skills" type="text" value="${escapeHtml(cv.skills)}" />
        </div>

        <div class="field" style="margin-top:10px;">
          <label for="cv-exp">Volunteering, School Leadership, Informal Work, or Projects</label>
          <textarea id="cv-exp" rows="3">${escapeHtml(cv.experience)}</textarea>
        </div>

        <div class="field" style="margin-top:10px;">
          <label for="cv-ref">References (2 reliable contacts, e.g. Teacher, Community Leader)</label>
          <input id="cv-ref" type="text" value="${escapeHtml(cv.references)}" />
        </div>

        <div class="chip-row">
          <button class="btn btn-primary" id="print-cv-btn" type="button">Print / Save CV as PDF</button>
          <button class="btn btn-secondary" id="copy-cover-btn" type="button">Copy Tailored Cover Letter</button>
        </div>
      </section>

      <section class="cv-paper" id="cv-preview">
        <div id="cv-preview-inner"></div>
      </section>
    </div>

    <section class="card no-print" style="margin-top:16px;">
      <h3 style="margin-top:0;">Generated Cover Letter Preview</h3>
      <pre id="cover-letter-box" style="white-space:pre-wrap; font-family:inherit; background:var(--surface-alt); padding:14px; border-radius:8px; margin:0; font-size:0.88rem;"></pre>
    </section>
  `;
}

function updateCvPreview(root, ctx) {
  const cv = ctx.state.cv;
  const targetRole = ctx.state.cvTargetRole || 'Entry-Level Learnership / Internship';
  const skillList = cv.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const previewEl = root.querySelector('#cv-preview-inner');
  if (previewEl) {
    previewEl.innerHTML = `
      <h2>${escapeHtml(cv.fullName || 'Your Full Name')}</h2>
      <p class="muted-sm" style="margin-bottom:8px;">
        ${escapeHtml(cv.province)} &bull; ${escapeHtml(cv.phone)} &bull; ${escapeHtml(cv.email)}
      </p>
      <div class="cv-section-title">Career Objective</div>
      <p style="margin:6px 0;">
        Motivated and reliable young South African candidate applying for <strong>${escapeHtml(targetRole)}</strong>. Eager to contribute strong teamwork, digital readiness, and commitment while gaining accredited workplace experience.
      </p>
      <div class="cv-section-title">Education &amp; Qualifications</div>
      <p style="margin:6px 0;">${escapeHtml(cv.education)}</p>
      <div class="cv-section-title">Core Skills</div>
      <ul style="margin:6px 0; padding-left:18px;">
        ${skillList.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ul>
      <div class="cv-section-title">Experience, Volunteering &amp; Projects</div>
      <p style="margin:6px 0;">${escapeHtml(cv.experience)}</p>
      <div class="cv-section-title">References</div>
      <p style="margin:6px 0;">${escapeHtml(cv.references)}</p>
    `;
  }

  const coverBox = root.querySelector('#cover-letter-box');
  if (coverBox) {
    coverBox.textContent =
`Dear Hiring / Programme Coordinator,

I am writing to apply for the ${targetRole} opportunity. I hold ${cv.education} and am based in ${cv.province}.

Although I am early in my formal career, I bring practical strengths in ${skillList.slice(0, 3).join(', ') || 'teamwork and communication'}. ${cv.experience}

I have attached my CV and supporting certified documents and would welcome the chance to prove my dedication at an interview.

Kind regards,
${cv.fullName}
${cv.phone} | ${cv.email}`;
  }
}

function bindCvEvents(root, ctx) {
  const fields = [
    ['#cv-name', 'fullName'],
    ['#cv-phone', 'phone'],
    ['#cv-email', 'email'],
    ['#cv-province', 'province'],
    ['#cv-edu', 'education'],
    ['#cv-skills', 'skills'],
    ['#cv-exp', 'experience'],
    ['#cv-ref', 'references']
  ];

  fields.forEach(([sel, key]) => {
    const el = root.querySelector(sel);
    el.addEventListener('input', (e) => {
      ctx.state.cv[key] = e.target.value;
      ctx.persistLocal();
      updateCvPreview(root, ctx);
    });
  });

  root.querySelector('#cv-target').addEventListener('input', (e) => {
    ctx.state.cvTargetRole = e.target.value;
    updateCvPreview(root, ctx);
  });

  root.querySelector('#print-cv-btn').addEventListener('click', () => window.print());
  root.querySelector('#copy-cover-btn').addEventListener('click', async () => {
    const text = root.querySelector('#cover-letter-box').textContent;
    try {
      await navigator.clipboard.writeText(text);
      ctx.showToast('Cover letter copied to clipboard.');
    } catch {
      ctx.showToast('Select and copy the cover letter text below.');
    }
  });

  updateCvPreview(root, ctx);
}

function renderInterviewCoach(ctx) {
  return `
    <div class="grid-2">
      ${INTERVIEW_QUESTIONS.map(
        (item, idx) => `
        <article class="card">
          <span class="badge badge-type">Question ${idx + 1}</span>
          <h3 style="margin:8px 0 6px;">${escapeHtml(item.q)}</h3>
          <p class="muted-sm"><strong>Coach Tip:</strong> ${escapeHtml(item.tip)}</p>
          <details style="margin:10px 0;">
            <summary style="cursor:pointer; font-weight:600; color:var(--primary);">View Sample Strong Answer</summary>
            <p style="background:var(--surface-alt); padding:10px; border-radius:8px; font-size:0.86rem; margin-top:8px;">
              ${escapeHtml(item.sample)}
            </p>
          </details>
          <div class="field">
            <label for="iq-${idx}">Draft your own answer (saved locally)</label>
            <textarea id="iq-${idx}" rows="3" placeholder="Write your STAR answer here...">${escapeHtml(ctx.state.interviewNotes[idx] || '')}</textarea>
          </div>
        </article>`
      ).join('')}
    </div>
  `;
}

function bindInterviewEvents(root, ctx) {
  INTERVIEW_QUESTIONS.forEach((_, idx) => {
    const el = root.querySelector(`#iq-${idx}`);
    if (el) {
      el.addEventListener('input', (e) => {
        ctx.state.interviewNotes[idx] = e.target.value;
        ctx.persistLocal();
      });
    }
  });
}
