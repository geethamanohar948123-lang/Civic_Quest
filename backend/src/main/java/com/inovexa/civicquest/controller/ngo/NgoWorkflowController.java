package com.inovexa.civicquest.controller.ngo;

import com.inovexa.civicquest.dto.NgoWorkflowDTOs;
import com.inovexa.civicquest.entity.CivicComplaint;
import com.inovexa.civicquest.entity.NgoOrganization;
import com.inovexa.civicquest.entity.StatusNotification;
import com.inovexa.civicquest.repository.NgoOrganizationRepository;
import com.inovexa.civicquest.repository.StatusNotificationRepository;
import com.inovexa.civicquest.service.ngo.NgoWorkflowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/ngo")
@RequiredArgsConstructor
public class NgoWorkflowController {

    private final NgoWorkflowService ngoWorkflowService;
    private final NgoOrganizationRepository ngoRepository;
    private final StatusNotificationRepository notificationRepository;

    /**
     * Requirement: NGOs ONLY see nearby issues (PostGIS spatial filter within operational radius).
     */
    @GetMapping("/nearby-issues")
    public ResponseEntity<List<NgoWorkflowDTOs.NearbyIssueView>> getNearbyIssues(Authentication authentication) {
        UUID ngoId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(ngoWorkflowService.getNearbyVerificationQueue(ngoId));
    }

    /**
     * Requirement: On-site verification photo, genuine check, actual description, and capability decision
     * (Able to Solve vs. Report to Municipal).
     */
    @PostMapping("/verify")
    public ResponseEntity<CivicComplaint> verifyIssue(
            Authentication authentication,
            @RequestBody NgoWorkflowDTOs.VerificationRequest request
    ) {
        UUID ngoId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(ngoWorkflowService.processNgoVerification(ngoId, request));
    }

    /**
     * Requirement: NGO active quests queue.
     */
    @GetMapping("/quests")
    public ResponseEntity<List<NgoWorkflowDTOs.ClaimedQuestView>> getClaimedQuests(Authentication authentication) {
        UUID ngoId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(ngoWorkflowService.getNgoClaimedQuests(ngoId));
    }

    /**
     * Requirement: NGO uploads solved "after" photo with multi-photo AI check and awards points.
     */
    @PostMapping("/solve")
    public ResponseEntity<CivicComplaint> solveQuest(
            Authentication authentication,
            @RequestBody NgoWorkflowDTOs.SolvedUploadRequest request
    ) {
        UUID ngoId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(ngoWorkflowService.completeQuestByNgo(ngoId, request));
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<NgoOrganization>> getLeaderboard() {
        return ResponseEntity.ok(ngoRepository.findAllByOrderByCreditPointsDesc());
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<StatusNotification>> getNgoNotifications(Authentication authentication) {
        UUID ngoId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(notificationRepository.findByRecipientNgoIdOrderByCreatedAtDesc(ngoId));
    }
}
