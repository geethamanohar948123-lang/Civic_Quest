package com.inovexa.civicquest.controller.user;

import com.inovexa.civicquest.dto.UserComplaintDTOs;
import com.inovexa.civicquest.entity.StatusNotification;
import com.inovexa.civicquest.repository.CivicComplaintRepository;
import com.inovexa.civicquest.repository.MunicipalAuthorityRepository;
import com.inovexa.civicquest.repository.StatusNotificationRepository;
import com.inovexa.civicquest.service.user.UserComplaintService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserComplaintController {

    private final UserComplaintService userComplaintService;
    private final StatusNotificationRepository notificationRepository;
    private final MunicipalAuthorityRepository municipalRepository;
    private final CivicComplaintRepository complaintRepository;

    /**
     * Requirement: User reports issue with automatic metadata-extracted address and photo upload.
     */
    @PostMapping("/complaints/submit")
    public ResponseEntity<UserComplaintDTOs.ComplaintView> submitComplaint(
            Authentication authentication,
            @RequestBody UserComplaintDTOs.SubmissionRequest request
    ) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(userComplaintService.submitComplaint(userId, request));
    }

    /**
     * Requirement: Live complaint tracking with NGO verified updates and solved-photo proof.
     */
    @GetMapping("/complaints/my")
    public ResponseEntity<List<UserComplaintDTOs.ComplaintView>> getMyComplaints(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(userComplaintService.getMyComplaints(userId));
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<StatusNotification>> getMyNotifications(Authentication authentication) {
        UUID userId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(notificationRepository.findByRecipientUserIdOrderByCreatedAtDesc(userId));
    }

    /**
     * Public Ward Accountability & Trust View
     */
    @GetMapping("/accountability/stats")
    public ResponseEntity<Map<String, Object>> getAccountabilityStats() {
        return ResponseEntity.ok(Map.of(
                "municipalTrustLeaderboard", municipalRepository.findAllByOrderByTrustScoreDesc(),
                "totalEscalationsToHigherUps", complaintRepository.findByIsEscalatedToHigherUpTrueOrderByEscalatedAtDesc().size()
        ));
    }
}
