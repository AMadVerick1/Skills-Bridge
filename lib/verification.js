// Scam Shield analyzer and Employer Verification rules for SkillsBridge.
// Directly addresses PM-03 findings: 72% encountered fake job ads/scams, 96% want pre-publication verification.

const FREE_EMAIL_DOMAINS = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'ymail.com'];
const SHORT_URL_HOSTS = ['bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'cutt.ly'];

function analyzeJobAd({ text = '', contactEmail = '', sourceUrl = '', askedForMoney = false }) {
  const combined = `${text} ${contactEmail} ${sourceUrl}`.toLowerCase();
  const flags = [];
  let riskPoints = 0;

  if (askedForMoney || /\b(r\s?\d+|fee|deposit|registration fee|admin fee|uniform fee|medical fee|eft|ewallet|cashsend|payfast|processing fee)\b/i.test(text)) {
    if (/r0|free|no fee|never pay/i.test(text) && !askedForMoney) {
      // Explicitly states no fee
    } else {
      riskPoints += 45;
      flags.push({
        severity: 'high',
        title: 'Mentions payment, deposit, or application fee',
        detail: 'Legitimate South African employers, SETAs, and government programmes NEVER charge applicants an admin, uniform, medical, or placement fee.'
      });
    }
  }

  const emailLower = (contactEmail || '').trim().toLowerCase();
  const emailDomain = emailLower.includes('@') ? emailLower.split('@')[1] : '';
  if (emailDomain && FREE_EMAIL_DOMAINS.includes(emailDomain)) {
    riskPoints += 30;
    flags.push({
      severity: 'high',
      title: `Free webmail recruiter address (@${emailDomain})`,
      detail: 'Major companies, mines, banks, and government departments recruit through official company or .gov.za domains—not @gmail.com or @yahoo.com.'
    });
  }

  if (/\b(whatsapp only|inbox me|dm for job|send id on whatsapp|urgent hiring today|no interview needed|guaranteed job)\b/i.test(combined)) {
    riskPoints += 25;
    flags.push({
      severity: 'medium',
      title: 'High-pressure or informal-only recruitment tactics',
      detail: 'Phrases like "no interview needed", "guaranteed job", or "WhatsApp only" are common in recruitment scams and identity-harvesting posts.'
    });
  }

  const urlLower = (sourceUrl || '').trim().toLowerCase();
  if (urlLower && SHORT_URL_HOSTS.some((host) => urlLower.includes(host))) {
    riskPoints += 20;
    flags.push({
      severity: 'medium',
      title: 'Shortened or masked application link',
      detail: 'Short links hide the real destination website. Always verify the full domain (e.g., .gov.za, .org.za, or official company career page) before submitting your ID.'
    });
  }

  if (!sourceUrl && !emailLower) {
    riskPoints += 15;
    flags.push({
      severity: 'low',
      title: 'No official source URL or corporate email provided',
      detail: 'Verify that the company exists on CIPC or official SETA/SAYouth portals before sharing your SA ID number.'
    });
  }

  if (/\b(bank pin|banking details|copy of bank card|capitec pin|otp)\b/i.test(combined)) {
    riskPoints += 50;
    flags.push({
      severity: 'high',
      title: 'Requests sensitive banking PIN, card, or OTP details',
      detail: 'Never share banking PINs, card numbers, or OTPs during a job application. This is a strong indicator of financial fraud.'
    });
  }

  let level = 'Low Risk';
  let summary = 'No major scam red flags detected, though you should still confirm the employer on their official careers page.';
  if (riskPoints >= 45) {
    level = 'High Risk';
    summary = 'Strong indicators of an employment scam. Do NOT pay any money or send your SA ID copy to unverified contacts.';
  } else if (riskPoints >= 20) {
    level = 'Caution';
    summary = 'Some warning signs found. Cross-check this listing on the official organisation website or SAYouth.mobi before applying.';
  }

  return {
    riskScore: Math.min(100, riskPoints),
    level,
    summary,
    flags,
    safeChecklist: [
      'Confirm the role appears on the employer’s official .co.za, .org.za, or .gov.za site.',
      'Never pay a registration, uniform, clearance, or training deposit.',
      'Redact/watermark your ID copy with "FOR JOB APPLICATION ONLY" and the date if emailing.'
    ]
  };
}

function evaluateOpportunityVerification(input) {
  const checks = [];
  const url = (input.sourceUrl || '').trim();
  const domain = (input.officialEmailDomain || '').trim().toLowerCase();
  const closingDate = (input.closingDate || '').trim();
  const zeroFee = input.zeroFeeConfirmed === true || input.zeroFeeConfirmed === 'true';

  const hasValidUrl = /^https?:\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(url) && !SHORT_URL_HOSTS.some((h) => url.toLowerCase().includes(h));
  checks.push({ name: 'Official Source URL (no shorteners)', passed: hasValidUrl });

  const hasCorporateDomain = domain.startsWith('@') && !FREE_EMAIL_DOMAINS.some((d) => domain.includes(d));
  checks.push({ name: 'Official Organisation Domain (non-free email)', passed: hasCorporateDomain });

  checks.push({ name: 'Zero Application Fee Confirmed (R0)', passed: zeroFee });

  const today = new Date().toISOString().slice(0, 10);
  const hasFutureDeadline = /^\d{4}-\d{2}-\d{2}$/.test(closingDate) && closingDate >= today;
  checks.push({ name: 'Active Future Closing Date', passed: hasFutureDeadline });

  const hasClearRequirements = Boolean(input.summary && input.summary.trim().length >= 20 && input.organization && input.title);
  checks.push({ name: 'Complete Role & Eligibility Details', passed: hasClearRequirements });

  const passedCount = checks.filter((c) => c.passed).length;
  const verified = passedCount === checks.length;

  return {
    verified,
    passedCount,
    totalChecks: checks.length,
    checks,
    verificationMethod: verified
      ? 'Automated 5-Point Domain & Zero-Fee Verification Passed'
      : `Pending Manual Review (${passedCount}/${checks.length} checks passed)`
  };
}

module.exports = { analyzeJobAd, evaluateOpportunityVerification };
