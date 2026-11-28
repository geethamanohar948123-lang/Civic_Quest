package com.inovexa.civicquest.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sla_escalation_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SlaEscalationLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id", nullable = false)
    private CivicComplaint complaint;

    @Column(nullable = false, length = 30)
    private String escalationStage; // STAGE_1_NGO_TIMEOUT or STAGE_2_MUNICIPAL_TIMEOUT

    @Column(nullable = false, length = 20)
    private String failedEntityType; // NGO or MUNICIPAL

    @Column(nullable = false)
    private Integer breachDurationHours;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Builder.Default
    private Instant loggedAt = Instant.now();
}
