'use client';

import { apiRequest } from './authService';
import { MunicipalInboxIssue, MunicipalIssueDetail, MunicipalDashboardSummary } from '@/types/municipal';

export const municipalApi = {
  getDashboardSummary: async (): Promise<MunicipalDashboardSummary> => {
    return apiRequest('/municipal/dashboard');
  },

  getVerifiedInbox: async (): Promise<MunicipalInboxIssue[]> => {
    return apiRequest('/municipal/inbox');
  },

  getIssueDetail: async (id: string): Promise<MunicipalIssueDetail> => {
    return apiRequest(`/municipal/issues/${id}`);
  },

  resolveWithPhoto: async (data: {
    complaintId: string;
    solvedPhotoUrl: string;
    photoExifMetadataJson: string;
    solvedLatitude: number;
    solvedLongitude: number;
    remarks: string;
  }): Promise<MunicipalIssueDetail> => {
    return apiRequest('/municipal/resolve', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getEscalations: async () => {
    return apiRequest('/municipal/escalations');
  }
};
