// Point directly to your Railway backend /api/v1 gateway
const API_BASE = 
  process.env.NEXT_PUBLIC_API_URL 
    ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1`
    : 'https://clinical-trial-portal-production.up.railway.app/api/v1';

export const fetchAllStudies = async () => {
  const res = await fetch(`${API_BASE}/studies`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to retrieve clinical protocols');
  return res.json();
};

export const fetchProtocolMatches = async (studyId) => {
  const res = await fetch(`${API_BASE}/studies/${studyId}/match`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to evaluate cohort eligibility matrix');
  return res.json();
};