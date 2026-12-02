import { ComplaintStatus } from '@/types/user';

export interface CivicIssue {
  id: string;
  trackingCode: string;
  extractedAddress: string;
  latitude: number;
  longitude: number;
  extractedTimestamp: string;
  userPhotoUrl: string;
  userDescription: string;
  status: ComplaintStatus;
  stageIndex: number; // 0: Submitted, 1: Verified by NGO, 2: Forwarded to Municipal, 3: Solved
  aiSeverity: string;
  aiSeverityScore: number;
  difficulty: string;
  distanceMeters: number;
  verificationDeadline?: string;
  municipalDeadline?: string;
  isNgoVerified: boolean;
  ngoVerificationPhotoUrl?: string;
  ngoVerifiedDescription?: string;
  ngoVerifiedAt?: string;
  verifierRef?: string;
  solvedPhotoUrl?: string;
  solvedByRole?: string;
  solvedRemarks?: string;
  solvedAt?: string;
  isEscalated: boolean;
  escalatedReason?: string;
  createdAt: string;
}

export interface EscalationRecord {
  id: string;
  code: string;
  address: string;
  breachStage: string;
  failedEntity: string;
  duration: string;
  reason: string;
  escalatedTo: string;
  date: string;
}

const STORAGE_KEY = 'civicquest_real_issues_v3';
const ESCALATIONS_KEY = 'civicquest_real_escalations_v3';
const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || 'https://civic-quest.onrender.com/api') + '/public/issues';

let syncInFlight: Promise<CivicIssue[]> | null = null;

export function getStoredIssues(): CivicIssue[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading issues from storage', e);
    return [];
  }
}

export function saveStoredIssues(issues: CivicIssue[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
    window.dispatchEvent(new Event('civicquest-storage-change'));
  } catch (e) {
    console.error('Error saving issues to storage', e);
  }
}

/**
 * Syncs issues from Render PostgreSQL so submissions on mobile appear on desktop/NGO/Municipal portals.
 */
export async function syncIssuesFromBackend(): Promise<CivicIssue[]> {
  if (typeof window === 'undefined') return [];
  if (syncInFlight) return syncInFlight;

  syncInFlight = (async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(API_BASE, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) return getStoredIssues();
      const remoteIssues = (await res.json()) as CivicIssue[];

      // Merge: keep any brand-new local issues created in the last 30s not yet in remote
      const localIssues = getStoredIssues();
      const remoteIds = new Set(remoteIssues.map((r) => r.id));
      const now = Date.now();
      const pendingLocal = localIssues.filter((l) => {
        if (remoteIds.has(l.id)) return false;
        const ageMs = now - new Date(l.createdAt).getTime();
        return ageMs < 30000;
      });

      const merged = [...pendingLocal, ...remoteIssues];
      saveStoredIssues(merged);
      return merged;
    } catch {
      return getStoredIssues();
    } finally {
      syncInFlight = null;
    }
  })();

  return syncInFlight;
}

export async function fetchIssueByIdFromBackend(id: string): Promise<CivicIssue | undefined> {
  const local = getIssueById(id);
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, { cache: 'no-store' });
    if (res.ok) {
      return (await res.json()) as CivicIssue;
    }
  } catch {
    // Fallback to local cache
  }
  return local;
}

export function getStoredEscalations(): EscalationRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ESCALATIONS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStoredEscalations(escalations: EscalationRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ESCALATIONS_KEY, JSON.stringify(escalations));
    window.dispatchEvent(new Event('civicquest-storage-change'));
  } catch (e) {
    console.error('Error saving escalations', e);
  }
}

export function getIssueById(id: string): CivicIssue | undefined {
  const issues = getStoredIssues();
  return issues.find((i) => i.id === id || i.trackingCode.toLowerCase() === id.toLowerCase());
}

export function runAiTriageScreening(description: string): {
  severityLabel: string;
  severityScore: number;
  difficulty: string;
} {
  const text = (description || '').toLowerCase();

  if (
    text.includes('garbage') || text.includes('waste') ||
    text.includes('trash') || text.includes('debris') ||
    text.includes('litter') || text.includes('dump')
  ) {
    return {
      severityLabel: 'Standard (3.8 / 10.0)',
      severityScore: 3.8,
      difficulty: 'Tier 1 • Solid Waste & Sanitation',
    };
  }

  if (
    text.includes('hazard') ||
    text.includes('crater') || text.includes('deep pothole') ||
    text.includes('collapse') || text.includes('electric') ||
    text.includes('open drain') || text.includes('sinkhole')
  ) {
    return {
      severityLabel: 'Critical Hazard (8.9 / 10.0)',
      severityScore: 8.9,
      difficulty: 'Tier 3 • High Urgency Infrastructure',
    };
  }

  if (
    text.includes('water') || text.includes('sewage') ||
    text.includes('pipe') || text.includes('drain') ||
    text.includes('road') || text.includes('traffic') ||
    text.includes('pothole')
  ) {
    return {
      severityLabel: 'Moderate Severity (6.4 / 10.0)',
      severityScore: 6.4,
      difficulty: 'Tier 2 • Municipal Works Required',
    };
  }

  return {
    severityLabel: 'Standard Review (5.2 / 10.0)',
    severityScore: 5.2,
    difficulty: 'Tier 2 • General Civic Works',
  };
}

export function createNewIssue(params: {
  address: string;
  description: string;
  photoUrl: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}): CivicIssue {
  const issues = getStoredIssues();
  const id = 'cq-' + Math.random().toString(36).substring(2, 9);
  const trackingCode = 'CQ-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const aiTriage = runAiTriageScreening(params.description);

  const newIssue: CivicIssue = {
    id,
    trackingCode,
    extractedAddress: params.address,
    latitude: params.latitude,
    longitude: params.longitude,
    extractedTimestamp: params.timestamp,
    userPhotoUrl: params.photoUrl,
    userDescription: params.description,
    status: 'SUBMITTED_AI_SCREENED',
    stageIndex: 0,
    aiSeverity: aiTriage.severityLabel,
    aiSeverityScore: aiTriage.severityScore,
    difficulty: aiTriage.difficulty,
    distanceMeters: Math.floor(Math.random() * 800) + 150,
    verificationDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    isNgoVerified: false,
    isEscalated: false,
    createdAt: new Date().toISOString(),
  };

  issues.unshift(newIssue);
  saveStoredIssues(issues);

  // Sync to Render PostgreSQL in background for cross-device visibility
  if (typeof window !== 'undefined') {
    fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newIssue),
    }).catch((err) => console.warn('Background issue sync failed:', err));
  }

  return newIssue;
}

export function recordNgoVerification(
  id: string,
  data: {
    isGenuine: boolean;
    actualDescription: string;
    verificationPhotoUrl: string;
    decision: 'ABLE_TO_SOLVE' | 'REPORT_TO_MUNICIPAL';
    verifierRef?: string;
  }
): CivicIssue | null {
  const issues = getStoredIssues();
  const index = issues.findIndex((i) => i.id === id || i.trackingCode === id);
  if (index === -1) return null;

  const issue = issues[index];

  if (!data.isGenuine) {
    issue.status = 'FAKE_REJECTED';
    issue.stageIndex = 0;
    issue.isNgoVerified = false;
    issue.ngoVerifiedDescription = 'Rejected during physical on-site check: Issue was staged or nonexistent.';
  } else if (data.decision === 'ABLE_TO_SOLVE') {
    issue.status = 'VERIFIED_CLAIMED_BY_NGO';
    issue.stageIndex = 1;
    issue.isNgoVerified = true;
    issue.ngoVerificationPhotoUrl = data.verificationPhotoUrl;
    issue.ngoVerifiedDescription = data.actualDescription;
    issue.ngoVerifiedAt = new Date().toLocaleString();
    issue.verifierRef = data.verifierRef || 'NGO-7A41B9';
  } else {
    issue.status = 'VERIFIED_REPORTED_TO_MUNICIPAL';
    issue.stageIndex = 2;
    issue.isNgoVerified = true;
    issue.ngoVerificationPhotoUrl = data.verificationPhotoUrl;
    issue.ngoVerifiedDescription = data.actualDescription;
    issue.ngoVerifiedAt = new Date().toLocaleString();
    issue.verifierRef = data.verifierRef || 'NGO-7A41B9';
    issue.municipalDeadline = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  }

  issues[index] = issue;
  saveStoredIssues(issues);

  if (typeof window !== 'undefined') {
    fetch(`${API_BASE}/${encodeURIComponent(issue.id)}/ngo-verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).catch((err) => console.warn('Background NGO verify sync failed:', err));
  }

  return issue;
}

export function recordNgoDirectSolve(
  id: string,
  data: {
    solvedPhotoUrl: string;
    remarks?: string;
  }
): CivicIssue | null {
  const issues = getStoredIssues();
  const index = issues.findIndex((i) => i.id === id || i.trackingCode === id);
  if (index === -1) return null;

  const issue = issues[index];
  issue.status = 'SOLVED_BY_NGO';
  issue.stageIndex = 3;
  issue.solvedPhotoUrl = data.solvedPhotoUrl;
  issue.solvedByRole = 'Field NGO Rapid Response Team';
  issue.solvedRemarks = data.remarks || 'Fixed directly on-ground by NGO field volunteers.';
  issue.solvedAt = new Date().toLocaleString();

  issues[index] = issue;
  saveStoredIssues(issues);

  if (typeof window !== 'undefined') {
    fetch(`${API_BASE}/${encodeURIComponent(issue.id)}/ngo-solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).catch((err) => console.warn('Background NGO solve sync failed:', err));
  }

  return issue;
}

export function recordMunicipalSolve(
  id: string,
  data: {
    solvedPhotoUrl: string;
    remarks: string;
  }
): CivicIssue | null {
  const issues = getStoredIssues();
  const index = issues.findIndex((i) => i.id === id || i.trackingCode === id);
  if (index === -1) return null;

  const issue = issues[index];
  issue.status = 'SOLVED_BY_MUNICIPAL';
  issue.stageIndex = 3;
  issue.solvedPhotoUrl = data.solvedPhotoUrl;
  issue.solvedByRole = 'Municipal Authority (BBMP Operations)';
  issue.solvedRemarks = data.remarks;
  issue.solvedAt = new Date().toLocaleString();

  issues[index] = issue;
  saveStoredIssues(issues);

  if (typeof window !== 'undefined') {
    fetch(`${API_BASE}/${encodeURIComponent(issue.id)}/municipal-solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).catch((err) => console.warn('Background municipal solve sync failed:', err));
  }

  return issue;
}

export function resetAllCivicData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(ESCALATIONS_KEY);
  window.dispatchEvent(new Event('civicquest-storage-change'));
}
