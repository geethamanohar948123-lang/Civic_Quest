package com.inovexa.civicquest.dto;

import com.inovexa.civicquest.entity.enums.ComplaintStatus;
import com.inovexa.civicquest.entity.enums.DifficultyTier;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class UserComplaintDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubmissionRequest {
        private String userDescription;
        private String photoUrl;
        private String photoExifMetadataJson;
        // Extracted automatically from photo metadata on client/server
        private double extractedLatitude;
        private double extractedLongitude;
        private String extractedAddress;
        private Instant extractedTimestamp;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ComplaintView {
        private UUID id;
        private String trackingCode;
        private String userDescription;
        private String extractedAddress;
        private double latitude;
        private double longitude;
        private Instant extractedTimestamp;
        private String userPhotoUrl;
        
        private ComplaintStatus status;
        private String stageProgress; // 1: Submitted, 2: Verified by NGO, 3: Reported to Municipal, 4: Solved
        private int stageIndex; // 0 to 3
        
        // Mutual Anonymity: NGO name is strictly masked
        private String assignedNgoLabel; // "Assigned Field NGO"
        private boolean isNgoVerified;
        private Instant ngoVerifiedAt;
        private String ngoActualDescription;
        
        // Closed-Loop Solved Evidence
        private String solvedPhotoUrl;
        private String solvedByRole; // 'NGO' or 'MUNICIPAL'
        private String solvedRemarks;
        private Instant solvedAt;
        
        private boolean isEscalatedToHigherUp;
        private String escalatedReason;
        private Instant createdAt;
    }
}
