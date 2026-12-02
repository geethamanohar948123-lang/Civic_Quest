package com.inovexa.civicquest.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "live_civic_issues")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LiveCivicIssue {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, unique = true, length = 32)
    private String trackingCode;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String extractedAddress;

    private Double latitude;
    private Double longitude;

    @Column(length = 64)
    private String extractedTimestamp;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String userPhotoUrl;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String userDescription;

    @Column(length = 64, nullable = false)
    private String status;

    private Integer stageIndex;

    @Column(length = 64)
    private String aiSeverity;

    private Double aiSeverityScore;

    @Column(length = 128)
    private String difficulty;

    private Integer distanceMeters;

    @Column(length = 64)
    private String verificationDeadline;

    @Column(length = 64)
    private String municipalDeadline;

    private Boolean isNgoVerified;

    @Column(columnDefinition = "TEXT")
    private String ngoVerificationPhotoUrl;

    @Column(columnDefinition = "TEXT")
    private String ngoVerifiedDescription;

    @Column(length = 64)
    private String ngoVerifiedAt;

    @Column(length = 64)
    private String verifierRef;

    @Column(columnDefinition = "TEXT")
    private String solvedPhotoUrl;

    @Column(length = 128)
    private String solvedByRole;

    @Column(columnDefinition = "TEXT")
    private String solvedRemarks;

    @Column(length = 64)
    private String solvedAt;

    private Boolean isEscalated;

    @Column(columnDefinition = "TEXT")
    private String escalatedReason;

    @Column(length = 64)
    private String createdAt;
}
