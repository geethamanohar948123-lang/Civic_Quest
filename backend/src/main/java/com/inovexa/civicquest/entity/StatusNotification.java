package com.inovexa.civicquest.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "status_notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatusNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id", nullable = false)
    private CivicComplaint complaint;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recipient_user_id")
    private UserAccount recipientUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recipient_ngo_id")
    private NgoOrganization recipientNgo;

    @Column(nullable = false, length = 50)
    private String eventType; // NGO_VERIFIED, REPORTED_TO_MUNICIPAL, SOLVED_BY_NGO, SOLVED_BY_MUNICIPAL, ESCALATED_HIGHER_UP

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(columnDefinition = "TEXT")
    private String solvedPhotoUrl;

    @Builder.Default
    private Boolean isRead = false;

    @Builder.Default
    private Instant createdAt = Instant.now();
}
