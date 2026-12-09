# SkillsBridge — Verified Youth Employment & Career Hub (Prototype)

SkillsBridge is a functional full-stack web prototype built for the **PM-10-PS01 / PM-03** Technopreneur Practical Assessment to address **youth unemployment** and **limited access to reliable, verified employment information** in South Africa.

## Reference Documents & Traceability
- **Problem & Design-Thinking Plan (`SECTION A-PM-10-PS01.docx`)**: Defines the dual problem (youth unemployment + lack of access/knowledge) and the 5-phase Design-Thinking process across the team: Lerato Shihambe (Project Lead), Palesa Kotelo (Research & Community Engagement), Thene Mohloai (Business & Innovation Analyst), Anoxolo Madonsela (Technical & Prototype Developer), and John Phiri (Marketing, Testing & Documentation).
- **Survey Instrument (`Youth_Employment_Access_Survey.docx`)**: Captures all 9 SA provinces, education tiers, preferred notification channels, requested opportunity categories, and career support needs.
- **Market Research Report (`Illustrative_Youth_Employment_Market_Research_Report_50_Respondents.docx`)**: Grounds every core feature in the illustrative baseline findings (`n=50`):
  - **96%** rate opportunity verification important/very important &rarr; *5-Point Verification Gate, Source URL/Domain display, and R0 Fee Guarantee*.
  - **72%** encountered fake job ads or scams &rarr; *Scam Shield Job Ad Analyzer + User Reporting*.
  - **58%** missed opportunities due to late information &rarr; *Closing-Soon countdown badges + WhatsApp/SMS/Email Alerts*.
  - **64%** lacked career guidance & **54%** needed CV help &rarr; *Career Studio (No-Experience CV & Cover Letter Builder + STAR Interview Coach)*.
  - **26%** faced limited internet access &rarr; *Low-Data Mode toggle*.

## Running the Prototype
Requires Node.js (tested on Node v25.2.1; zero external npm dependencies required).

```powershell
cd skillsbridge
npm start
```
Then open `http://localhost:3050` in your browser.

To run the automated API & verification test suite:
```powershell
cd skillsbridge
npm test
```
