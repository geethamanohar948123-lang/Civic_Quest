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

public class NgoWorkflowDTOs {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NearbyIssueView {
        private UUID id;
        private String trackingCode;
        private String extractedAddress;
        private double latitude;
        private double longitude;
        private double distanceMeters;
        private String userDescription; // Zero User PII
        private String userPhotoUrl;
        private BigDecimal aiSeverityScore;
        private DifficultyTier difficulty;
        private Integer creditPointsReward;
        private Instant verificationDeadline;
        private Instant createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerificationRequest {
        private UUID complaintId;
        private String onSitePhotoUrl;
        private String photoExifMetadataJson;
        private double onSiteLatitude;
        private double onSiteLongitude;
        private boolean isGenuine;
        private String actualGroundDescription; // Optional actual ground issue description
        private String capabilityDecision; // 'ABLE_TO_SOLVE' or 'REPORT_TO_MUNICIPAL'
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SolvedUploadRequest {
        private UUID complaintId;
        private String solvedPhotoUrl;
        private String photoExifMetadataJson;
        private double solvedLatitude;
        private double solvedLongitude;
        private String remarks;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClaimedQuestView {
        private UUID id;
        private String trackingCode;
        private String extractedAddress;
        private String groundDescription;
        private String userPhotoUrl;
        private String ngoVerificationPhotoUrl;
        private DifficultyTier difficulty;
        private Integer creditPointsReward;
        private ComplaintStatus status;
        private String solvedPhotoUrl;
        private Instant createdAt;
    }
}
