//Loads Node.js built-in modules and imports the application's storage and verification functions.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { readDb, writeDb } = require('./lib/store');
const { analyzeJobAd, evaluateOpportunityVerification } = require('./lib/verification');

//Defines the public directory and server port. Uses the hosting provider's assigned port when available.
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3050);

// Maps file extensions to the correct content types so browsers know how to interpret files.
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

// Sends JSON responses to the client with the appropriate HTTP headers.
function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

// Reads incoming request data and converts JSON request bodies into JavaScript objects. Limits requests to 1 MB.
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

// Calculates how many days remain before an opportunity closes.
function daysUntil(dateStr) {
  const target = new Date(dateStr + 'T23:59:59');
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

// Filters opportunities by search term, type, province, education, experience, verification status and urgency.
function filterOpportunities(opportunities, query) {
  const q = (query.get('q') || '').trim().toLowerCase();
  const type = query.get('type') || 'All';
  const province = query.get('province') || 'All';
  const education = query.get('education') || 'All';
  const experience = query.get('experience') || 'All';
  const verifiedOnly = query.get('verifiedOnly') === 'true';
  const urgentOnly = query.get('urgentOnly') === 'true';

  return opportunities
    .map((opp) => ({
      ...opp,
      daysLeft: daysUntil(opp.closingDate)
    }))
    .filter((opp) => {
      if (type !== 'All' && opp.type !== type) return false;
      if (province !== 'All' && opp.province !== province && opp.province !== 'National / Remote') return false;
      if (education !== 'All' && opp.education !== education) return false;
      if (experience !== 'All' && opp.experience !== experience) return false;
      if (verifiedOnly && !opp.verified) return false;
      if (urgentOnly && (opp.daysLeft < 0 || opp.daysLeft > 7)) return false;
      if (q) {
        const hay = `${opp.title} ${opp.organization} ${opp.location} ${opp.province} ${opp.type} ${opp.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

// Serves frontend files such as HTML, CSS, JavaScript and images.
function serveStatic(reqPath, res) {
  let safePath = reqPath === '/' ? '/index.html' : reqPath;
  safePath = path.normalize(safePath).replace(/^(\.\.[/\\])+/, '');
  let fullPath = path.join(PUBLIC_DIR, safePath);

  if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    fullPath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const content = fs.readFileSync(fullPath);
  res.writeHead(200, { 'Content-Type': contentType });
  res.end(content);
}

// Central API controller. Receives requests and directs them to the appropriate endpoint.
async function handleApi(req, res, parsedUrl) {
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // Checks whether the application server is running.
  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, { status: 'ok', app: 'SkillsBridge', timestamp: new Date().toISOString() });
  }

  // Retrieves opportunities and applies the requested filters.
  if (pathname === '/api/opportunities' && method === 'GET') {
    const db = readDb();
    const list = filterOpportunities(db.opportunities, parsedUrl.searchParams);
    return sendJson(res, 200, {
      total: db.opportunities.length,
      filtered: list.length,
      opportunities: list
    });
  }

  // Validates and creates a new opportunity, evaluates its verification status and saves it
  if (pathname === '/api/opportunities' && method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.title || !body.organization || !body.type || !body.province || !body.closingDate) {
      return sendJson(res, 400, { error: 'Title, organisation, type, province, and closing date are required.' });
    }
    const evalResult = evaluateOpportunityVerification(body);
    const db = readDb();
    const newOpp = {
      id: 'opp-' + crypto.randomUUID().slice(0, 8),
      title: String(body.title).trim(),
      organization: String(body.organization).trim(),
      type: String(body.type).trim(),
      province: String(body.province).trim(),
      location: String(body.location || body.province).trim(),
      education: String(body.education || 'Grade 12 (Matric)').trim(),
      experience: String(body.experience || 'No Experience Required').trim(),
      stipend: String(body.stipend || 'Market / Stipend disclosed on portal').trim(),
      closingDate: String(body.closingDate).trim(),
      verified: evalResult.verified,
      verificationMethod: evalResult.verificationMethod,
      sourceName: String(body.sourceName || body.organization).trim(),
      sourceUrl: String(body.sourceUrl || '').trim(),
      officialEmailDomain: String(body.officialEmailDomain || '').trim(),
      verifiedDate: new Date().toISOString().slice(0, 10),
      applicationFee: 'R0 (Free — Never pay to apply)',
      summary: String(body.summary || '').trim(),
      requirements: Array.isArray(body.requirements)
        ? body.requirements
        : String(body.requirements || 'South African youth aged 18–35').split('\n').map((s) => s.trim()).filter(Boolean),
      checklist: [
        'Certified copy of South African ID',
        'Relevant school/qualification results',
        'Updated CV tailored to this role'
      ],
      applySteps: String(body.applySteps || 'Apply directly via the verified official source link listed above.').trim(),
      reports: 0,
      flaggedForReview: !evalResult.verified
    };
    db.opportunities.unshift(newOpp);
    writeDb(db);
    return sendJson(res, 201, { opportunity: newOpp, verification: evalResult });
  }

  // Allows users to report suspicious opportunities and flags them for review.
  const reportMatch = pathname.match(/^\/api\/opportunities\/([^/]+)\/report$/);
  if (reportMatch && method === 'POST') {
    const oppId = reportMatch[1];
    const body = await readJsonBody(req);
    const db = readDb();
    const opp = db.opportunities.find((o) => o.id === oppId);
    if (!opp) return sendJson(res, 404, { error: 'Opportunity not found.' });

    opp.reports = (opp.reports || 0) + 1;
    if (opp.reports >= 1) opp.flaggedForReview = true;

    const report = {
      id: 'rep-' + crypto.randomUUID().slice(0, 8),
      opportunityId: oppId,
      opportunityTitle: opp.title,
      reason: String(body.reason || 'Suspicious or expired listing').trim(),
      details: String(body.details || '').trim(),
      createdAt: new Date().toISOString()
    };
    db.reports.unshift(report);
    writeDb(db);
    return sendJson(res, 201, { report, opportunity: opp });
  }

  // Retrieves existing applications and creates or updates tracked applications.
  if (pathname === '/api/applications' && method === 'GET') {
    const db = readDb();
    return sendJson(res, 200, { applications: db.applications });
  }

  if (pathname === '/api/applications' && method === 'POST') {
    const body = await readJsonBody(req);
    const db = readDb();
    const opp = db.opportunities.find((o) => o.id === body.opportunityId);
    if (!opp) return sendJson(res, 404, { error: 'Opportunity not found.' });

    const existing = db.applications.find((a) => a.opportunityId === opp.id);
    if (existing) {
      if (Array.isArray(body.completedChecklist)) existing.completedChecklist = body.completedChecklist;
      if (body.status) existing.status = body.status;
      if (typeof body.notes === 'string') existing.notes = body.notes;
      existing.updatedAt = new Date().toISOString().slice(0, 10);
      writeDb(db);
      return sendJson(res, 200, { application: existing, updated: true });
    }

    const created = {
      id: 'app-' + crypto.randomUUID().slice(0, 8),
      opportunityId: opp.id,
      opportunityTitle: opp.title,
      organization: opp.organization,
      status: String(body.status || 'Saved'),
      completedChecklist: Array.isArray(body.completedChecklist) ? body.completedChecklist : [],
      totalChecklist: opp.checklist ? opp.checklist.length : 3,
      notes: String(body.notes || ''),
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    db.applications.unshift(created);
    writeDb(db);
    return sendJson(res, 201, { application: created, updated: false });
  }

  const appPatchMatch = pathname.match(/^\/api\/applications\/([^/]+)$/);
  if (appPatchMatch && method === 'PATCH') {
    const appId = appPatchMatch[1];
    const body = await readJsonBody(req);
    const db = readDb();
    const app = db.applications.find((a) => a.id === appId);
    if (!app) return sendJson(res, 404, { error: 'Tracked application not found.' });
    if (body.status) app.status = String(body.status);
    if (typeof body.notes === 'string') app.notes = body.notes;
    if (Array.isArray(body.completedChecklist)) app.completedChecklist = body.completedChecklist;
    app.updatedAt = new Date().toISOString().slice(0, 10);
    writeDb(db);
    return sendJson(res, 200, { application: app });
  }

  if (appPatchMatch && method === 'DELETE') {
    const appId = appPatchMatch[1];
    const db = readDb();
    db.applications = db.applications.filter((a) => a.id !== appId);
    writeDb(db);
    return sendJson(res, 200, { deleted: true });
  }

  // Retrieves alert subscriptions and allows users to subscribe to opportunity alerts.
  if (pathname === '/api/alerts' && method === 'GET') {
    const db = readDb();
    return sendJson(res, 200, { alerts: db.alerts });
  }

  if (pathname === '/api/alerts' && method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.contact || !body.channel || !body.province) {
      return sendJson(res, 400, { error: 'Channel, contact details, and province are required.' });
    }
    const db = readDb();
    const sub = {
      id: 'alert-' + crypto.randomUUID().slice(0, 8),
      name: String(body.name || 'Youth Job Seeker').trim(),
      channel: String(body.channel).trim(),
      contact: String(body.contact).trim(),
      province: String(body.province).trim(),
      education: String(body.education || 'Grade 12 (Matric)').trim(),
      types: Array.isArray(body.types) && body.types.length ? body.types : ['Learnership', 'Internship'],
      frequency: String(body.frequency || 'Instant Closing-Soon & Weekly Digest').trim(),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    db.alerts.unshift(sub);
    writeDb(db);

    const matching = db.opportunities
      .filter((o) => o.verified && (o.province === sub.province || o.province === 'National / Remote'))
      .slice(0, 3);

    return sendJson(res, 201, { alert: sub, previewMatches: matching });
  }

  // Analyses submitted job advertisements, recruiter emails or URLs.
  if (pathname === '/api/scam-check' && method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.text && !body.contactEmail && !body.sourceUrl) {
      return sendJson(res, 400, { error: 'Paste job advert text, recruiter email, or link to scan.' });
    }
    const analysis = analyzeJobAd(body);
    return sendJson(res, 200, analysis);
  }

  // Collects user feedback and calculates average ratings.
  if (pathname === '/api/feedback' && method === 'GET') {
    const db = readDb();
    const items = db.feedback || [];
    const avgEase = items.length ? (items.reduce((s, f) => s + Number(f.easeOfUse || 0), 0) / items.length).toFixed(1) : '0.0';
    const avgTrust = items.length ? (items.reduce((s, f) => s + Number(f.verificationTrust || 0), 0) / items.length).toFixed(1) : '0.0';
    return sendJson(res, 200, { feedback: items, summary: { count: items.length, avgEase, avgTrust } });
  }

  if (pathname === '/api/feedback' && method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.testerName || !body.easeOfUse || !body.verificationTrust) {
      return sendJson(res, 400, { error: 'Tester name, ease-of-use rating, and verification trust rating are required.' });
    }
    const db = readDb();
    const entry = {
      id: 'fb-' + crypto.randomUUID().slice(0, 8),
      testerName: String(body.testerName).trim(),
      easeOfUse: Number(body.easeOfUse),
      verificationTrust: Number(body.verificationTrust),
      mostHelpfulFeature: String(body.mostHelpfulFeature || 'Verified Opportunity Hub').trim(),
      wouldUseRegularly: String(body.wouldUseRegularly || 'Yes').trim(),
      comment: String(body.comment || '').trim(),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    db.feedback.unshift(entry);
    writeDb(db);
    return sendJson(res, 201, { feedback: entry });
  }

  if (pathname === '/api/research-insights' && method === 'GET') {
    const db = readDb();
    return sendJson(res, 200, {
      baseline: db.researchBaseline,
      livePrototypeStats: {
        verifiedOpportunities: db.opportunities.filter((o) => o.verified).length,
        trackedApplications: db.applications.length,
        activeAlertSubscribers: db.alerts.length,
        flaggedReports: db.reports.length,
        testerFeedbackCount: db.feedback.length
      }
    });
  }

  return sendJson(res, 404, { error: 'API endpoint not found' });
}

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      if (parsedUrl.pathname.startsWith('/api/')) {
        await handleApi(req, res, parsedUrl);
      } else {
        serveStatic(parsedUrl.pathname, res);
      }
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Internal server error' });
    }
  });
}


// Start the HTTP server
const server = createServer();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SkillsBridge running on port ${PORT}`);
});

// Gracefully shut down the server
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing server...');

  server.close(() => {
    console.log('SkillsBridge server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Closing server...');

  server.close(() => {
    console.log('SkillsBridge server closed.');
    process.exit(0);
  });
});

module.exports = { createServer };