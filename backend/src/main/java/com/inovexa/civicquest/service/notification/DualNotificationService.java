package com.inovexa.civicquest.service.notification;

import com.inovexa.civicquest.entity.CivicComplaint;
import com.inovexa.civicquest.entity.StatusNotification;
import com.inovexa.civicquest.repository.StatusNotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class DualNotificationService {

    private final StatusNotificationRepository notificationRepository;

    /**
     * Requirement: Update User when NGO verifies on-site (without revealing NGO PII).
     */
    @Transactional
    public void notifyUserNgoVerified(CivicComplaint complaint) {
        StatusNotification notif = StatusNotification.builder()
                .complaint(complaint)
                .recipientUser(complaint.getUser())
                .eventType("NGO_VERIFIED")
                .title("Issue Verified on Ground")
                .message("Your reported issue at " + complaint.getExtractedAddress() +
                        " has been physically verified on-site by the assigned field NGO.")
                .build();
        notificationRepository.save(notif);
        log.info("Notified citizen that complaint {} was verified on ground.", complaint.getTrackingCode());
    }

    /**
     * Requirement: Update User when reported to Municipal.
     */
    @Transactional
    public void notifyUserReportedToMunicipal(CivicComplaint complaint) {
        StatusNotification notif = StatusNotification.builder()
                .complaint(complaint)
                .recipientUser(complaint.getUser())
                .eventType("REPORTED_TO_MUNICIPAL")
                .title("Reported to Municipal Authority")
                .message("Verified issue has been forwarded to Municipal Authority with a 48h resolution SLA.")
                .build();
        notificationRepository.save(notif);
    }

    /**
     * Requirement: Closed-Loop Solved + Photo Updates to BOTH User and NGO.
     * When Municipal solves, notify BOTH parties with solved photo proof.
     */
    @Transactional
    public void notifyBothPartiesMunicipalSolved(CivicComplaint complaint, String solvedPhotoUrl, String remarks) {
        // 1. Notify Citizen (User)
        StatusNotification userNotif = StatusNotification.builder()
                .complaint(complaint)
                .recipientUser(complaint.getUser())
                .eventType("SOLVED_BY_MUNICIPAL")
                .title("Civic Issue Successfully Solved!")
                .message("Municipal Authority has completed the fix at " + complaint.getExtractedAddress() +
                        ". See the verified photo proof attached.")
                .solvedPhotoUrl(solvedPhotoUrl)
                .build();
        notificationRepository.save(userNotif);

        // 2. Notify NGO
        if (complaint.getAssignedNgo() != null) {
            StatusNotification ngoNotif = StatusNotification.builder()
                    .complaint(complaint)
                    .recipientNgo(complaint.getAssignedNgo())
                    .eventType("SOLVED_BY_MUNICIPAL")
                    .title("Municipal Resolved Verified Quest")
                    .message("The issue you verified (" + complaint.getTrackingCode() + ") has been solved by Municipal.")
                    .solvedPhotoUrl(solvedPhotoUrl)
                    .build();
            notificationRepository.save(ngoNotif);
        }

        log.info("Dual closed-loop notifications dispatched to User and NGO for resolved complaint {}", complaint.getTrackingCode());
    }

    /**
     * Requirement: Notify User when NGO solves the quest directly.
     */
    @Transactional
    public void notifyUserNgoSolved(CivicComplaint complaint, String solvedPhotoUrl) {
        StatusNotification userNotif = StatusNotification.builder()
                .complaint(complaint)
                .recipientUser(complaint.getUser())
                .eventType("SOLVED_BY_NGO")
                .title("Civic Issue Solved by Field NGO!")
                .message("Your reported issue at " + complaint.getExtractedAddress() + " has been repaired directly by the field NGO.")
                .solvedPhotoUrl(solvedPhotoUrl)
                .build();
        notificationRepository.save(userNotif);
    }

    /**
     * Requirement: Notify both parties on Higher-Up escalation.
     */
    @Transactional
    public void notifyEscalatedToHigherUps(CivicComplaint complaint, String reason) {
        StatusNotification userNotif = StatusNotification.builder()
                .complaint(complaint)
                .recipientUser(complaint.getUser())
                .eventType("ESCALATED_HIGHER_UP")
                .title("Escalated to Higher-Up Authorities")
                .message("Due to SLA breach, this complaint has been escalated directly to Higher-Up Authorities: " + reason)
                .build();
        notificationRepository.save(userNotif);

        if (complaint.getAssignedNgo() != null) {
            StatusNotification ngoNotif = StatusNotification.builder()
                    .complaint(complaint)
                    .recipientNgo(complaint.getAssignedNgo())
                    .eventType("ESCALATED_HIGHER_UP")
                    .title("Escalated to Higher-Up Authorities")
                    .message("Complaint " + complaint.getTrackingCode() + " escalated to Higher-Ups: " + reason)
                    .build();
            notificationRepository.save(ngoNotif);
        }
    }
}
