export type ComplaintStatus =
  | 'SUBMITTED_AI_SCREENED'
  | 'VERIFIED_BY_NGO'
  | 'VERIFIED_CLAIMED_BY_NGO'
  | 'VERIFIED_REPORTED_TO_MUNICIPAL'
  | 'SOLVED_BY_NGO'
  | 'SOLVED_BY_MUNICIPAL'
  | 'ESCALATED_TO_HIGHER_UP'
  | 'FAKE_REJECTED';

export interface UserComplaint {
  id: string;
  trackingCode: string;
  userDescription: string;
  extractedAddress: string;
  latitude: number;
  longitude: number;
  extractedTimestamp: string;
  userPhotoUrl: string;
  status: ComplaintStatus;
  stageProgress: string;
  stageIndex: number;
  assignedNgoLabel: string; // Strictly "Assigned Field NGO"
  isNgoVerified: boolean;
  ngoVerifiedAt?: string;
  ngoActualDescription?: string;
  solvedPhotoUrl?: string;
  solvedByRole?: string;
  solvedRemarks?: string;
  solvedAt?: string;
  isEscalatedToHigherUp: boolean;
  escalatedReason?: string;
  createdAt: string;
}

export interface UserSession {
  token: string;
  role: 'USER' | 'NGO' | 'MUNICIPAL';
  email: string;
  displayName: string;
  anonymousReference?: string;
  creditPoints?: number;
  trustScore?: number;
}
