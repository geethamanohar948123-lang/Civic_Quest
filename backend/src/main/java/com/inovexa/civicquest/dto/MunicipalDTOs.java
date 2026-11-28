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

public class MunicipalDTOs {

    /**
     * Municipal Inbox Item: Shows ONLY issues verified by an NGO and reported to Municipal.
     * Zero User identity; NGO is only exposed as an opaque code.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InboxIssueView {
        private UUID id;
        private String trackingCode;
        private String extractedAddress;
        private double latitude;
        private double longitude;
        private String verifiedDescription;
        private BigDecimal aiSeverityScore;
        private DifficultyTier difficulty;
        private String anonymizedVerifierRef; // e.g. 'NGO-7A41B9'
        private Instant ngoVerifiedAt;
        private Instant municipalResolutionDeadline;
        private long remainingMinutes;
        private ComplaintStatus status;
    }

    /**
     * Dedicated Per-Issue Detail Page: Opens on separate page when selected.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IssueDetailView {
        private UUID id;
        private String trackingCode;
        private String extractedAddress;
        private double latitude;
        private double longitude;
        private Instant extractedTimestamp;
        
        // Ground Evidence
        private String initialUserPhotoUrl; // Reporter identity withheld
        private String userInitialDescription;
        private String ngoVerificationPhotoUrl; // Verifier identity withheld
        private String ngoVerifiedDescription;
        private String anonymizedVerifierRef; // 'NGO-XXXXXX'
        private Instant ngoVerifiedAt;
        
        // Timers & SLAs
        private Instant resolutionDeadline;
        private boolean isEscalated;
        private ComplaintStatus status;
        
        // Solved Evidence
        private String solvedPhotoUrl;
        private String solvedRemarks;
        private Instant solvedAt;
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
    public static class DashboardSummary {
        private String wardName;
        private Integer wardNumber;
        private BigDecimal trustScore;
        private int verifiedInboxCount;
        private int solvedCount;
        private int escalatedCount;
    }
}
