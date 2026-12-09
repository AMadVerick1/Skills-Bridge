// Seed data for SkillsBridge prototype grounded in PM-03 / PM-10-PS01 research documents.
// Closing dates are calculated dynamically from today so urgency indicators stay current.

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function createInitialData() {
  return {
    opportunities: [
      {
        id: 'opp-101',
        title: 'Wholesale & Retail Operations Learnership (NQF Level 3)',
        organization: 'W&RSETA / Pepkor Retail Partner',
        type: 'Learnership',
        province: 'Gauteng',
        location: 'Johannesburg & Soweto',
        education: 'Grade 12 (Matric)',
        experience: 'No Experience Required',
        stipend: 'R4,500 / month stipend',
        closingDate: daysFromNow(4),
        verified: true,
        verificationMethod: 'SETA Accredited & Official Employer Portal',
        sourceName: 'SAYouth.mobi & W&RSETA Portal',
        sourceUrl: 'https://sayouth.mobi',
        officialEmailDomain: '@pepkor.co.za',
        verifiedDate: daysAgo(2),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          '12-month accredited retail operations learnership combining classroom training with paid store placement across Soweto and Johannesburg CBD.',
        requirements: [
          'South African citizen aged 18–29',
          'Grade 12 (Matric) certificate or NCV Level 4',
          'Currently unemployed and not studying full-time',
          'Clear criminal record & willingness to work retail shifts'
        ],
        checklist: [
          'Certified copy of South African ID',
          'Certified copy of Matric certificate',
          '1-page updated CV (no prior work experience needed)',
          'Proof of residential address'
        ],
        applySteps:
          'Register on SAYouth.mobi, search "Pepkor W&RSETA Learnership", upload certified Matric & ID PDFs before the closing date.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-102',
        title: 'Junior ICT & Cloud Support Internship',
        organization: 'MICT SETA & Nemisa Digital Hub',
        type: 'Internship',
        province: 'Mpumalanga',
        location: 'Mbombela (Nelspruit)',
        education: 'Diploma',
        experience: 'No Experience Required',
        stipend: 'R7,200 / month stipend',
        closingDate: daysFromNow(6),
        verified: true,
        verificationMethod: 'Government Partner & Registered SETA',
        sourceName: 'MICT SETA Careers Portal',
        sourceUrl: 'https://www.mict.org.za',
        officialEmailDomain: '@mict.org.za',
        verifiedDate: daysAgo(1),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          '12-month workplace-based ICT internship supporting provincial school computer labs, helpdesk ticketing, and basic networking.',
        requirements: [
          'National Diploma or NQF Level 6 in IT / Computer Science',
          'Unemployed youth aged 18–35 residing in Mpumalanga',
          'Basic troubleshooting skills and strong willingness to learn'
        ],
        checklist: [
          'Certified copy of ID',
          'Certified academic transcript and Diploma',
          'Tailored 1–2 page ICT CV',
          'Short motivation letter (cover letter)'
        ],
        applySteps:
          'Submit your combined PDF pack via the official MICT SETA portal using reference MP-ICT-2026.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-103',
        title: '2027 Engineering & Built Environment Graduate Programme',
        organization: 'Transnet SOC Ltd',
        type: 'Graduate Programme',
        province: 'KwaZulu-Natal',
        location: 'Durban Port & Richards Bay',
        education: 'Degree',
        experience: 'No Experience Required',
        stipend: 'R18,500 / month CTC',
        closingDate: daysFromNow(12),
        verified: true,
        verificationMethod: 'State-Owned Enterprise Official Careers Domain',
        sourceName: 'Transnet Official Careers',
        sourceUrl: 'https://www.transnet.net',
        officialEmailDomain: '@transnet.net',
        verifiedDate: daysAgo(3),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          '24-month structured Engineer-in-Training rotation in Civil, Electrical, and Mechanical rail/port infrastructure.',
        requirements: [
          'BEng / BSc Eng / BTech in Civil, Electrical, or Mechanical Engineering',
          'Minimum 60% academic average in final year',
          'South African citizen aged under 35'
        ],
        checklist: [
          'Detailed graduate CV',
          'Full official university academic record',
          'Certified SA ID copy',
          'Proof of completion or confirmation of graduation'
        ],
        applySteps:
          'Create a candidate profile on careers.transnet.net and apply under Graduate Development Programme.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-104',
        title: 'Customer Care & Call Centre Agent (Entry-Level)',
        organization: 'Capitec Bank Operations',
        type: 'Permanent / Temporary Job',
        province: 'Western Cape',
        location: 'Bellville & Cape Town',
        education: 'Grade 12 (Matric)',
        experience: 'No Experience Required',
        stipend: 'R11,800 / month + benefits',
        closingDate: daysFromNow(3),
        verified: true,
        verificationMethod: 'Official Corporate Careers Portal & CIPC Checked',
        sourceName: 'Capitec Careers',
        sourceUrl: 'https://www.capitecbank.co.za/careers',
        officialEmailDomain: '@capitecbank.co.za',
        verifiedDate: daysAgo(1),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          'Full-time entry-level client support role with 6 weeks of paid onboarding training. Ideal for matriculants with strong communication skills.',
        requirements: [
          'Grade 12 (Matric) with Mathematics or Mathematical Literacy',
          'Clear credit and criminal record',
          'Fluency in English plus isiXhosa or Afrikaans'
        ],
        checklist: [
          'Updated CV highlighting communication or volunteer roles',
          'Certified Matric certificate',
          'Certified ID copy',
          'Prepare for short online psychometric & voice assessment'
        ],
        applySteps:
          'Apply directly on capitecbank.co.za/careers. Never send documents to personal WhatsApp numbers.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-105',
        title: 'Funza Lushaka & Provincial STEM Teaching Bursary',
        organization: 'Department of Basic Education',
        type: 'Bursary & Scholarship',
        province: 'Limpopo',
        location: 'Polokwane & All SA Public Universities',
        education: 'Grade 12 (Matric)',
        experience: 'No Experience Required',
        stipend: 'Full tuition, accommodation & meals',
        closingDate: daysFromNow(18),
        verified: true,
        verificationMethod: 'Official .gov.za Portal Verified',
        sourceName: 'Department of Basic Education (.gov.za)',
        sourceUrl: 'https://www.funzalushaka.doe.gov.za',
        officialEmailDomain: '@dbe.gov.za',
        verifiedDate: daysAgo(4),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          'Full-cost bursary for high-performing youth enrolling in BEd or PGCE priority subjects including Mathematics, Physical Sciences, and Foundation Phase.',
        requirements: [
          'South African citizen aged 30 years or younger',
          'Provisional acceptance at an accredited public SA university',
          'Strong Matric results in priority teaching subjects'
        ],
        checklist: [
          'SA ID number and certified copy',
          'Latest Grade 12 results or university transcript',
          'University acceptance / provisional offer letter',
          'e-Gov / Funza Lushaka online registration confirmation'
        ],
        applySteps:
          'Log into eservices.gov.za, select Funza Lushaka Bursary Scheme, and complete all sections before deadline.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-106',
        title: 'Solar PV Installer & Renewable Energy Skills Programme',
        organization: 'EWSETA & East Cape Training Centre',
        type: 'Skills Development',
        province: 'Eastern Cape',
        location: 'Gqeberha (Port Elizabeth)',
        education: 'Grade 10–11',
        experience: 'No Experience Required',
        stipend: 'Free accredited training + R2,000 tool/transport stipend',
        closingDate: daysFromNow(8),
        verified: true,
        verificationMethod: 'QCTO / EWSETA Accredited Training Provider',
        sourceName: 'EWSETA Skills Portal',
        sourceUrl: 'https://www.ewseta.org.za',
        officialEmailDomain: '@ewseta.org.za',
        verifiedDate: daysAgo(2),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          '16-week hands-on technical skills programme teaching rooftop solar installation, battery safety, and basic electrical wiring.',
        requirements: [
          'Completed Grade 10, 11, or N2 Electrical',
          'Youth aged 18–34 residing in Nelson Mandela Bay or surrounding districts',
          'Comfortable working outdoors and on ladders'
        ],
        checklist: [
          'Certified ID copy',
          'Highest school report or N2 statement of results',
          'Proof of residence in Eastern Cape',
          '1-page CV or personal profile'
        ],
        applySteps:
          'Complete the EWSETA Skills Application form online or drop certified copies at the Gqeberha Youth Centre.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-107',
        title: 'Youth Agri-Business & Township Enterprise Grant',
        organization: 'NYDA (National Youth Development Agency)',
        type: 'Entrepreneurship & Funding',
        province: 'Free State',
        location: 'Bloemfontein & Welkom (National)',
        education: 'Grade 9 or below',
        experience: 'No Experience Required',
        stipend: 'Up to R50,000 non-repayable equipment grant + mentorship',
        closingDate: daysFromNow(22),
        verified: true,
        verificationMethod: 'Official NYDA Youth Agency Portal',
        sourceName: 'NYDA ERP Portal',
        sourceUrl: 'https://www.nyda.gov.za',
        officialEmailDomain: '@nyda.gov.za',
        verifiedDate: daysAgo(5),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          'Start-up grant and business management training for young South Africans running or launching micro-enterprises in agriculture, food, tailoring, or services.',
        requirements: [
          'South African youth aged 18–35',
          'Clear business idea or existing informal micro-business',
          'Willingness to complete 5-day NYDA Entrepreneurship training'
        ],
        checklist: [
          'Certified ID copy',
          '1-page business concept note or informal business summary',
          'Quotations for equipment/stock needed',
          'CIPC registration (NYDA assists if unregistered)'
        ],
        applySteps:
          'Apply via erp.nyda.gov.za or visit your nearest NYDA district branch in Bloemfontein/Welkom.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-108',
        title: 'Mining Artisan Assistant Learnership (Diesel & Fitting)',
        organization: 'MQA & Rustenburg Platinum Skills Hub',
        type: 'Learnership',
        province: 'North West',
        location: 'Rustenburg',
        education: 'Certificate',
        experience: 'No Experience Required',
        stipend: 'R5,500 / month allowance',
        closingDate: daysFromNow(5),
        verified: true,
        verificationMethod: 'MQA SETA & Local Mine Social Labour Plan Verified',
        sourceName: 'MQA & Rustenburg Youth Portal',
        sourceUrl: 'https://www.mqa.org.za',
        officialEmailDomain: '@mqa.org.za',
        verifiedDate: daysAgo(1),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          'Apprenticeship pathway leading to Red Seal Artisan trade test for host community youth in Bojanala Platinum District.',
        requirements: [
          'N2 Technical Certificate with Maths, Engineering Science & Trade Theory',
          'Proof of residence within Bojanala District',
          'Medically fit for workshop/surface operations'
        ],
        checklist: [
          'Certified ID copy',
          'Certified N2 Certificate & Statement of Results',
          'Proof of residence stamped by Ward Councillor/Traditional Authority',
          'Updated CV'
        ],
        applySteps:
          'Upload documents on the official MQA partner portal. Beware of middlemen charging placement fees—report immediately.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-109',
        title: 'Community Health & Pharmacy Support Assistant',
        organization: 'Northern Cape Department of Health & HWSETA',
        type: 'Permanent / Temporary Job',
        province: 'Northern Cape',
        location: 'Kimberley & Upington',
        education: 'Grade 12 (Matric)',
        experience: 'Entry-Level (0–1 yr)',
        stipend: 'R9,400 / month contract (12 months)',
        closingDate: daysFromNow(10),
        verified: true,
        verificationMethod: 'Provincial Government Z83 Verified',
        sourceName: 'Northern Cape Provincial Gazette & DPSA',
        sourceUrl: 'https://www.dpsa.gov.za',
        officialEmailDomain: '@ncpg.gov.za',
        verifiedDate: daysAgo(3),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          'Fixed-term public clinic support role assisting with patient intake, dispensary stock logs, and community health outreach.',
        requirements: [
          'Grade 12 (Matric) with Life Sciences or English',
          'Completed Z83 official government application form',
          'Good interpersonal and record-keeping skills'
        ],
        checklist: [
          'New Z83 Application Form (signed and dated)',
          'Comprehensive CV (max 3 pages)',
          'Certified ID & Matric (only shortlisted candidates bring originals later, check circular)',
          'Reference contact details'
        ],
        applySteps:
          'Complete the updated Z83 form and email or hand-deliver to the Kimberley District Health Registry listed in DPSA Circular.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-110',
        title: 'Digital Marketing & E-Commerce Youth Bootcamp (Remote)',
        organization: 'Yes4Youth & Harambee Youth Employment Accelerator',
        type: 'Skills Development',
        province: 'National / Remote',
        location: 'Online (Data-Free Zero-Rated Portal)',
        education: 'Grade 12 (Matric)',
        experience: 'No Experience Required',
        stipend: 'Zero-rated learning + job placement linkage',
        closingDate: daysFromNow(15),
        verified: true,
        verificationMethod: 'Harambee / YES4Youth Partner Verified',
        sourceName: 'SAYouth & Harambee',
        sourceUrl: 'https://www.harambee.co.za',
        officialEmailDomain: '@harambee.co.za',
        verifiedDate: daysAgo(2),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          '8-week mobile-friendly, low-data skills accelerator covering social media management, Canva/shop tools, and workplace readiness with direct employer interviews.',
        requirements: [
          'Aged 18–28 with Matric or equivalent',
          'Access to a smartphone (zero-rated mobile portal supported)',
          'Commitment of 10 hours per week'
        ],
        checklist: [
          'Active SA phone number & email',
          'SA ID number for SAYouth verification',
          'Completed SkillsBridge career profile'
        ],
        applySteps:
          'Sign in via SAYouth.mobi (data-free on major SA networks) and select Digital Commerce Pathway.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-111',
        title: 'Junior Accounting & Public Finance Internship',
        organization: 'National Treasury & FASSET SETA',
        type: 'Internship',
        province: 'Gauteng',
        location: 'Pretoria CBD',
        education: 'Degree',
        experience: 'No Experience Required',
        stipend: 'R8,500 / month stipend',
        closingDate: daysFromNow(2),
        verified: true,
        verificationMethod: 'Official .gov.za & FASSET Accredited',
        sourceName: 'National Treasury Careers',
        sourceUrl: 'https://www.treasury.gov.za',
        officialEmailDomain: '@treasury.gov.za',
        verifiedDate: daysAgo(1),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          '24-month finance and municipal budgeting internship offering structured mentorship and public sector financial management exposure.',
        requirements: [
          'BCom Accounting / Financial Management or National Diploma in Internal Auditing',
          'No prior full-time internship completed in public service',
          'Strong Excel and analytical accuracy'
        ],
        checklist: [
          'Signed New Z83 Form',
          'Tailored Finance CV',
          'Certified ID copy',
          'Certified Degree & full academic transcript'
        ],
        applySteps:
          'Apply online through the National Treasury e-Recruitment system before 16:00 on closing day.',
        reports: 0,
        flaggedForReview: false
      },
      {
        id: 'opp-112',
        title: 'Tourism & Hospitality Front-Office Learnership',
        organization: 'CATHSSETA & Kruger Lowveld Hospitality Group',
        type: 'Learnership',
        province: 'Mpumalanga',
        location: 'Hazyview & White River',
        education: 'Grade 12 (Matric)',
        experience: 'No Experience Required',
        stipend: 'R4,200 / month + staff meals on shift',
        closingDate: daysFromNow(9),
        verified: true,
        verificationMethod: 'CATHSSETA Registered Employer',
        sourceName: 'CATHSSETA Learnership Board',
        sourceUrl: 'https://www.cathsseta.org.za',
        officialEmailDomain: '@cathsseta.org.za',
        verifiedDate: daysAgo(2),
        applicationFee: 'R0 (Free — Never pay to apply)',
        summary:
          'NQF Level 4 Hospitality Reception learnership preparing rural and peri-urban youth for permanent lodge and hotel guest-relations careers.',
        requirements: [
          'Grade 12 (Matric) with English pass',
          'Warm customer-service attitude',
          'Residing near Hazyview, Bushbuckridge, or White River'
        ],
        checklist: [
          'Certified SA ID copy',
          'Certified Matric certificate',
          '1-page CV with 2 community/school references',
          'Proof of address'
        ],
        applySteps:
          'Apply via the official CATHSSETA partner link; interviews take place at White River Lodge HR office.',
        reports: 0,
        flaggedForReview: false
      }
    ],
    applications: [
      {
        id: 'app-demo-1',
        opportunityId: 'opp-101',
        opportunityTitle: 'Wholesale & Retail Operations Learnership (NQF Level 3)',
        organization: 'W&RSETA / Pepkor Retail Partner',
        status: 'Preparing Docs',
        completedChecklist: [0, 1],
        totalChecklist: 4,
        notes: 'Need to get Matric certified at SAPS tomorrow morning.',
        updatedAt: daysAgo(1)
      }
    ],
    alerts: [
      {
        id: 'alert-1',
        name: 'Anoxolo (Demo Profile)',
        channel: 'WhatsApp',
        contact: '+27 72 555 0194',
        province: 'Gauteng',
        education: 'Grade 12 (Matric)',
        types: ['Learnership', 'Internship', 'Permanent / Temporary Job'],
        frequency: 'Instant Closing-Soon & Weekly Digest',
        createdAt: daysAgo(2)
      }
    ],
    reports: [],
    feedback: [
      {
        id: 'fb-1',
        testerName: 'Thabo M. (Pilot Tester - Gauteng)',
        easeOfUse: 5,
        verificationTrust: 5,
        mostHelpfulFeature: 'Scam Shield & Closing Soon badges',
        wouldUseRegularly: 'Yes',
        comment:
          'Seeing the exact official website and R0 fee badge makes it much easier to trust listings than WhatsApp forwards.',
        createdAt: daysAgo(1)
      },
      {
        id: 'fb-2',
        testerName: 'Nomsa K. (Pilot Tester - Mpumalanga)',
        easeOfUse: 4,
        verificationTrust: 5,
        mostHelpfulFeature: 'Low-Data Mode & CV Builder',
        wouldUseRegularly: 'Yes',
        comment:
          'Low-data mode loads fast on mobile and the no-experience CV helper helped me list my school leadership and volunteering.',
        createdAt: daysAgo(1)
      }
    ],
    researchBaseline: {
      disclaimer:
        'Illustrative baseline figures (n=50) from PM-03 Market Research Report — for demonstration and prototype alignment only, not live national census data.',
      sampleSize: 50,
      team: [
        { name: 'Lerato Shihambe', role: 'Project Lead', focus: 'Coordinates team, defines problem statement, supports prototype' },
        { name: 'Palesa Kotelo', role: 'Research & Community Engagement Coordinator', focus: 'Community interviews, survey rollout, user testing' },
        { name: 'Thene Mohloai', role: 'Business & Innovation Analyst', focus: 'Analyses survey findings and defines problem statement' },
        { name: 'Anoxolo Madonsela', role: 'Technical & Prototype Developer', focus: 'Builds working model / prototype with Project Lead' },
        { name: 'John Phiri', role: 'Marketing, Testing & Documentation Coordinator', focus: 'Supports interviews, leads testing sessions, documentation' }
      ],
      metrics: [
        { label: 'Unemployed & actively looking', count: 31, percent: 62 },
        { label: 'Access to accurate info is difficult/very difficult', count: 38, percent: 76 },
        { label: 'Encountered fake job ads or scams', count: 36, percent: 72 },
        { label: 'Missed opportunity due to late info', count: 29, percent: 58 },
        { label: 'Never received career guidance', count: 32, percent: 64 },
        { label: 'Want a central verified platform', count: 44, percent: 88 },
        { label: 'Would use platform regularly', count: 40, percent: 80 },
        { label: 'Rate verification important / very important', count: 48, percent: 96 }
      ],
      preferredChannels: [
        { channel: 'WhatsApp notifications', percent: 34 },
        { channel: 'Website', percent: 26 },
        { channel: 'Email notifications', percent: 16 },
        { channel: 'Social media', percent: 14 },
        { channel: 'Mobile application', percent: 12 },
        { channel: 'SMS notifications', percent: 6 }
      ],
      requestedOpportunities: [
        { label: 'Permanent & temporary jobs', percent: 84 },
        { label: 'Internships', percent: 80 },
        { label: 'Learnerships', percent: 78 },
        { label: 'Graduate programmes', percent: 70 },
        { label: 'Skills development programmes', percent: 68 },
        { label: 'Career advice & guidance', percent: 64 },
        { label: 'Bursaries & scholarships', percent: 60 },
        { label: 'Business & entrepreneurship', percent: 42 }
      ]
    }
  };
}

module.exports = { createInitialData, daysFromNow };
