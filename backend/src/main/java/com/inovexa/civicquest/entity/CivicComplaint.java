package com.inovexa.civicquest.entity;

import com.inovexa.civicquest.entity.enums.ComplaintStatus;
import com.inovexa.civicquest.entity.enums.DifficultyTier;
import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.Point;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "civic_complaints")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CivicComplaint {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 32)
    private String trackingCode;

    // Strict Privacy: user_id is foreign key but NEVER surfaced to NGO or Municipal
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;

    @Column(columnDefinition = "geometry(Point,4326)", nullable = false)
    private Point location;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String extractedAddress;

    @Column(nullable = false)
    private Instant extractedTimestamp;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String userDescription;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String userPhotoUrl;

    @Column(columnDefinition = "TEXT")
    private String userPhotoExif;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ComplaintStatus status = ComplaintStatus.SUBMITTED_AI_SCREENED;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private DifficultyTier difficulty = DifficultyTier.TIER_2_MODERATE;

    @Builder.Default
    private Integer creditPointsReward = 75;

    @Builder.Default
    @Column(precision = 3, scale = 2)
    private BigDecimal aiSeverityScore = new BigDecimal("5.00");

    // Nearest Assigned NGO
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_ngo_id")
    private NgoOrganization assignedNgo;

    @Column(nullable = false)
    private Instant ngoVerificationDeadline;

    private Instant ngoVerifiedAt;

    @Column(columnDefinition = "TEXT")
    private String ngoVerificationPhotoUrl;

    @Column(columnDefinition = "TEXT")
    private String ngoVerificationExif;

    @Column(columnDefinition = "TEXT")
    private String ngoActualDescription;

    @Builder.Default
    private Boolean isGenuine = true;

    // Municipal Authority Link
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipal_id")
    private MunicipalAuthority municipal;

    private Instant municipalResolutionDeadline;

    private Instant municipalSolvedAt;

    // Closed-Loop Solved Evidence
    @Column(columnDefinition = "TEXT")
    private String solvedPhotoUrl;

    @Column(columnDefinition = "TEXT")
    private String solvedPhotoExif;

    private String solvedByRole; // 'NGO' or 'MUNICIPAL'

    @Column(columnDefinition = "TEXT")
    private String solvedRemarks;

    @Builder.Default
    private Boolean isEscalatedToHigherUp = false;

    private String escalatedReason;

    private Instant escalatedAt;

    @Builder.Default
    private Instant createdAt = Instant.now();

    @Builder.Default
    private Instant updatedAt = Instant.now();
}
