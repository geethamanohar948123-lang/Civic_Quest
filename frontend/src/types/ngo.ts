import { ComplaintStatus } from './user';

export interface NgoNearbyIssue {
  id: string;
  trackingCode: string;
  extractedAddress: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  userDescription: string; // Zero User PII
  userPhotoUrl: string;
  aiSeverityScore: number;
  difficulty: string;
  creditPointsReward: number;
  verificationDeadline: string;
  createdAt: string;
}

export interface NgoClaimedQuest {
  id: string;
  trackingCode: string;
  extractedAddress: string;
  groundDescription: string;
  userPhotoUrl: string;
  ngoVerificationPhotoUrl: string;
  difficulty: string;
  creditPointsReward: number;
  status: ComplaintStatus;
  solvedPhotoUrl?: string;
  createdAt: string;
}

export interface NgoLeaderboardItem {
  id: string;
  anonymousCode: string;
  orgName: string;
  creditPoints: number;
  verifiedCount: number;
  solvedCount: number;
}
