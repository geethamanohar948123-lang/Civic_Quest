import { ComplaintStatus } from './user';

export interface MunicipalInboxIssue {
  id: string;
  trackingCode: string;
  extractedAddress: string;
  latitude: number;
  longitude: number;
  verifiedDescription: string;
  aiSeverityScore: number;
  difficulty: string;
  anonymizedVerifierRef: string; // 'NGO-XXXXXX'
  ngoVerifiedAt: string;
  municipalResolutionDeadline: string;
  remainingMinutes: number;
  status: ComplaintStatus;
}

export interface MunicipalIssueDetail {
  id: string;
  trackingCode: string;
  extractedAddress: string;
  latitude: number;
  longitude: number;
  extractedTimestamp: string;
  initialUserPhotoUrl: string;
  userInitialDescription: string;
  ngoVerificationPhotoUrl: string;
  ngoVerifiedDescription: string;
  anonymizedVerifierRef: string;
  ngoVerifiedAt: string;
  resolutionDeadline: string;
  isEscalated: boolean;
  status: ComplaintStatus;
  solvedPhotoUrl?: string;
  solvedRemarks?: string;
  solvedAt?: string;
}

export interface MunicipalDashboardSummary {
  wardName: string;
  wardNumber: number;
  trustScore: number;
  verifiedInboxCount: number;
  solvedCount: number;
  escalatedCount: number;
}
