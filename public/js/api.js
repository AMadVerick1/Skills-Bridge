export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const PROVINCES = [
  'All',
  'Gauteng',
  'Mpumalanga',
  'Limpopo',
  'KwaZulu-Natal',
  'Western Cape',
  'Eastern Cape',
  'Free State',
  'North West',
  'Northern Cape',
  'National / Remote'
];

export const OPPORTUNITY_TYPES = [
  'All',
  'Permanent / Temporary Job',
  'Internship',
  'Learnership',
  'Graduate Programme',
  'Bursary & Scholarship',
  'Skills Development',
  'Entrepreneurship & Funding'
];

export const EDUCATION_LEVELS = [
  'All',
  'Grade 9 or below',
  'Grade 10–11',
  'Grade 12 (Matric)',
  'Certificate',
  'Diploma',
  'Degree',
  'Postgraduate'
];

export const EXPERIENCE_LEVELS = [
  'All',
  'No Experience Required',
  'Entry-Level (0–1 yr)'
];
