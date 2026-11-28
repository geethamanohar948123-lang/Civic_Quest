package com.inovexa.civicquest.service.sla;

import com.inovexa.civicquest.entity.CivicComplaint;
import com.inovexa.civicquest.entity.SlaEscalationLog;
import com.inovexa.civicquest.entity.enums.ComplaintStatus;
import com.inovexa.civicquest.repository.CivicComplaintRepository;
import com.inovexa.civicquest.repository.SlaEscalationLogRepository;
import com.inovexa.civicquest.service.notification.DualNotificationService;
import com.inovexa.civicquest.service.shared.ScoringAndTrustService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SlaEscalationScheduler {

    private final CivicComplaintRepository complaintRepository;
    private final SlaEscalationLogRepository escalationLogRepository;
    private final ScoringAndTrustService scoringAndTrustService;
    private final DualNotificationService notificationService;

    /**
     * Requirement: Dual-stage fixed-time SLA escalation to Higher-Up authorities:
     * - Stage 1: NGO fails to verify within its fixed time window
     * - Stage 2: Municipal fails to solve within its fixed time window
     * Runs every 60 seconds.
     */
    @Scheduled(fixedRate = 60000, initialDelay = 15000)
    @Transactional
    public void executeDualStageSlaCheck() {
        try {
            Instant now = Instant.now();

            // 1. Stage 1 Check: NGO failed to verify in time
            List<CivicComplaint> ngoBreaches = complaintRepository.findNgoVerificationBreaches(now);
            for (CivicComplaint complaint : ngoBreaches) {
                log.warn("SLA Stage 1 Breach: NGO verification timed out for complaint {}", complaint.getTrackingCode());
                complaint.setStatus(ComplaintStatus.ESCALATED_TO_HIGHER_UP);
                complaint.setIsEscalatedToHigherUp(true);
                complaint.setEscalatedReason("Stage 1 SLA Timeout: Nearest field NGO failed to conduct on-site verification within 24 hours.");
                complaint.setEscalatedAt(now);
                complaintRepository.save(complaint);

                // Audit Log
                escalationLogRepository.save(SlaEscalationLog.builder()
                        .complaint(complaint)
                        .escalationStage("STAGE_1_NGO_TIMEOUT")
                        .failedEntityType("NGO")
                        .breachDurationHours(24)
                        .reason(complaint.getEscalatedReason())
                        .build());

                // Notify User & NGO
                notificationService.notifyEscalatedToHigherUps(complaint, complaint.getEscalatedReason());
            }

            // 2. Stage 2 Check: Municipal failed to solve in time
            List<CivicComplaint> municipalBreaches = complaintRepository.findMunicipalResolutionBreaches(now);
            for (CivicComplaint complaint : municipalBreaches) {
                log.warn("SLA Stage 2 Breach: Municipal resolution timed out for complaint {}", complaint.getTrackingCode());
                complaint.setStatus(ComplaintStatus.ESCALATED_TO_HIGHER_UP);
                complaint.setIsEscalatedToHigherUp(true);
                complaint.setEscalatedReason("Stage 2 SLA Timeout: Municipal Authority failed to upload verified solve within 48 hours.");
                complaint.setEscalatedAt(now);
                complaintRepository.save(complaint);

                // Penalize Municipal Trust Score
                if (complaint.getMunicipal() != null) {
                    scoringAndTrustService.penalizeMunicipalTrustScore(complaint.getMunicipal(), true);
                }

                // Audit Log
                escalationLogRepository.save(SlaEscalationLog.builder()
                        .complaint(complaint)
                        .escalationStage("STAGE_2_MUNICIPAL_TIMEOUT")
                        .failedEntityType("MUNICIPAL")
                        .breachDurationHours(48)
                        .reason(complaint.getEscalatedReason())
                        .build());

                // Notify BOTH User and NGO of the escalation
                notificationService.notifyEscalatedToHigherUps(complaint, complaint.getEscalatedReason());
            }
        } catch (Exception e) {
            log.info("SLA check deferred (database initializing or no records): {}", e.getMessage());
        }
    }
}
