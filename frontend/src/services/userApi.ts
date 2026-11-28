'use client';

import { apiRequest } from './authService';
import { UserComplaint } from '@/types/user';

export const userApi = {
  submitComplaint: async (data: {
    userDescription: string;
    photoUrl: string;
    photoExifMetadataJson: string;
    extractedLatitude: number;
    extractedLongitude: number;
    extractedAddress: string;
    extractedTimestamp: string;
  }): Promise<UserComplaint> => {
    return apiRequest('/user/complaints/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getMyComplaints: async (): Promise<UserComplaint[]> => {
    return apiRequest('/user/complaints/my');
  },

  getNotifications: async () => {
    return apiRequest('/user/notifications');
  },

  getAccountabilityStats: async () => {
    return apiRequest('/user/accountability/stats');
  }
};
