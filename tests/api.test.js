const assert = require('assert');
const fs = require('fs');
const { createServer } = require('../server');
const { resetDb, DB_PATH } = require('../lib/store');
const { daysFromNow } = require('../data/seed');

async function runTests() {
  const backup = fs.existsSync(DB_PATH) ? fs.readFileSync(DB_PATH, 'utf8') : null;
  resetDb();

  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health & static HTML check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.strictEqual(healthRes.status, 200);
    const health = await healthRes.json();
    assert.strictEqual(health.status, 'ok');

    const indexRes = await fetch(`${baseUrl}/`);
    assert.strictEqual(indexRes.status, 200);
    const indexHtml = await indexRes.text();
    assert.ok(indexHtml.includes('SkillsBridge'), 'Index page should render SkillsBridge title');

    // 2. Opportunities filtering
    const allRes = await fetch(`${baseUrl}/api/opportunities`);
    const allData = await allRes.json();
    assert.ok(allData.opportunities.length >= 12, 'Should seed at least 12 SA opportunities');

    const gpRes = await fetch(`${baseUrl}/api/opportunities?province=Gauteng`);
    const gpData = await gpRes.json();
    assert.ok(gpData.opportunities.length >= 2);
    assert.ok(
      gpData.opportunities.every((o) => o.province === 'Gauteng' || o.province === 'National / Remote'),
      'Province filter must return Gauteng or National/Remote opportunities'
    );

    // 3. Employer Verification Gate (pass vs pending)
    const verifiedPost = await fetch(`${baseUrl}/api/opportunities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test ICT Learnership',
        organization: 'MICT Partner',
        type: 'Learnership',
        province: 'Limpopo',
        location: 'Polokwane',
        education: 'Grade 12 (Matric)',
        closingDate: daysFromNow(10),
        sourceUrl: 'https://www.mict.org.za/careers',
        officialEmailDomain: '@mict.org.za',
        summary: 'Accredited 12-month workplace IT support learnership for Limpopo youth.',
        zeroFeeConfirmed: true
      })
    });
    assert.strictEqual(verifiedPost.status, 201);
    const verifiedJson = await verifiedPost.json();
    assert.strictEqual(verifiedJson.verification.verified, true);
    assert.strictEqual(verifiedJson.opportunity.verified, true);

    const suspiciousPost = await fetch(`${baseUrl}/api/opportunities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Unverified Job',
        organization: 'Quick Hire',
        type: 'Permanent / Temporary Job',
        province: 'Gauteng',
        closingDate: daysFromNow(5),
        sourceUrl: 'https://bit.ly/quick-hire',
        officialEmailDomain: '@gmail.com',
        summary: 'Short text',
        zeroFeeConfirmed: false
      })
    });
    assert.strictEqual(suspiciousPost.status, 201);
    const suspiciousJson = await suspiciousPost.json();
    assert.strictEqual(suspiciousJson.verification.verified, false);
    assert.strictEqual(suspiciousJson.opportunity.flaggedForReview, true);

    // 4. Scam Shield check
    const scamRes = await fetch(`${baseUrl}/api/scam-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'Urgent hiring today, no interview needed! Pay R200 uniform fee via CashSend.',
        contactEmail: 'hr.bank@gmail.com',
        sourceUrl: 'https://bit.ly/fake',
        askedForMoney: true
      })
    });
    assert.strictEqual(scamRes.status, 200);
    const scamData = await scamRes.json();
    assert.strictEqual(scamData.level, 'High Risk');
    assert.ok(scamData.flags.length >= 3);

    // 5. Application tracker & report listing
    const appRes = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: 'opp-102',
        status: 'Preparing Docs',
        completedChecklist: [0, 1]
      })
    });
    assert.strictEqual(appRes.status, 201);

    const repRes = await fetch(`${baseUrl}/api/opportunities/opp-102/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Link expired or closed early', details: 'Testing report workflow' })
    });
    assert.strictEqual(repRes.status, 201);
    const repData = await repRes.json();
    assert.strictEqual(repData.opportunity.flaggedForReview, true);

    // 6. Alerts & Phase 5 Feedback
    const alertRes = await fetch(`${baseUrl}/api/alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Palesa Test',
        channel: 'WhatsApp',
        contact: '+27 71 000 0000',
        province: 'Mpumalanga',
        types: ['Internship']
      })
    });
    assert.strictEqual(alertRes.status, 201);
    const alertData = await alertRes.json();
    assert.ok(Array.isArray(alertData.previewMatches));

    const fbRes = await fetch(`${baseUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        testerName: 'John P. Test',
        easeOfUse: 5,
        verificationTrust: 5,
        mostHelpfulFeature: 'Scam Shield & Source Verification',
        wouldUseRegularly: 'Yes',
        comment: 'Clear and easy to use.'
      })
    });
    assert.strictEqual(fbRes.status, 201);

    console.log('ALL_TESTS_PASSED: 6 SkillsBridge test suites verified.');
  } finally {
    server.close();
    if (backup !== null) {
      fs.writeFileSync(DB_PATH, backup, 'utf8');
    } else {
      resetDb();
    }
  }
}

runTests().catch((err) => {
  console.error('TEST_FAILED:', err);
  process.exit(1);
});
