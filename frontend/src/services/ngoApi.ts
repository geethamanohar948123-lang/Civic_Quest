'use client';

import { apiRequest } from './authService';
import { NgoNearbyIssue, NgoClaimedQuest, NgoLeaderboardItem } from '@/types/ngo';

export const ngoApi = {
  getNearbyIssues: async (): Promise<NgoNearbyIssue[]> => {
    return apiRequest('/ngo/nearby-issues');
  },

  verifyIssue: async (data: {
    complaintId: string;
    onSitePhotoUrl: string;
    photoExifMetadataJson: string;
    onSiteLatitude: number;
    onSiteLongitude: number;
    isGenuine: boolean;
    actualGroundDescription?: string;
    capabilityDecision: 'ABLE_TO_SOLVE' | 'REPORT_TO_MUNICIPAL';
  }) => {
    return apiRequest('/ngo/verify', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getClaimedQuests: async (): Promise<NgoClaimedQuest[]> => {
    return apiRequest('/ngo/quests');
  },

  solveQuest: async (data: {
    complaintId: string;
    solvedPhotoUrl: string;
    photoExifMetadataJson: string;
    solvedLatitude: number;
    solvedLongitude: number;
    remarks: string;
  }) => {
    return apiRequest('/ngo/solve', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getLeaderboard: async (): Promise<NgoLeaderboardItem[]> => {
    return apiRequest('/ngo/leaderboard');
  },

  getNotifications: async () => {
    return apiRequest('/ngo/notifications');
  }
};
