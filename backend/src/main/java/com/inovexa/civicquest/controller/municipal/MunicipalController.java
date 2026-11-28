package com.inovexa.civicquest.controller.municipal;

import com.inovexa.civicquest.dto.MunicipalDTOs;
import com.inovexa.civicquest.entity.CivicComplaint;
import com.inovexa.civicquest.repository.CivicComplaintRepository;
import com.inovexa.civicquest.service.municipal.MunicipalResolutionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/municipal")
@RequiredArgsConstructor
public class MunicipalController {

    private final MunicipalResolutionService municipalService;
    private final CivicComplaintRepository complaintRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<MunicipalDTOs.DashboardSummary> getDashboard(Authentication authentication) {
        UUID municipalId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(municipalService.getDashboardSummary(municipalId));
    }

    /**
     * Requirement: Municipal portal inbox showing ONLY issues verified by an NGO.
     */
    @GetMapping("/inbox")
    public ResponseEntity<List<MunicipalDTOs.InboxIssueView>> getVerifiedInbox() {
        return ResponseEntity.ok(municipalService.getVerifiedIssuesInbox());
    }

    /**
     * Requirement: Dedicated per-issue detail page showing User initial photo, NGO verified photo, and ground description.
     */
    @GetMapping("/issues/{id}")
    public ResponseEntity<MunicipalDTOs.IssueDetailView> getIssueDetail(@PathVariable UUID id) {
        return ResponseEntity.ok(municipalService.getIssueDetail(id));
    }

    /**
     * Requirement: Slot to upload picture of the solved issue, validating EXIF + 3-photo AI,
     * boosting Municipal Trust Score, and updating BOTH User and NGO with solved status and completion photo.
     */
    @PostMapping("/resolve")
    public ResponseEntity<MunicipalDTOs.IssueDetailView> resolveWithPhoto(
            Authentication authentication,
            @RequestBody MunicipalDTOs.SolvedUploadRequest request
    ) {
        UUID municipalId = (UUID) authentication.getPrincipal();
        return ResponseEntity.ok(municipalService.resolveIssueWithSolvedPhoto(municipalId, request));
    }

    /**
     * Higher-Up Escalations Monitor
     */
    @GetMapping("/escalations")
    public ResponseEntity<List<CivicComplaint>> getEscalatedIssues() {
        return ResponseEntity.ok(complaintRepository.findByIsEscalatedToHigherUpTrueOrderByEscalatedAtDesc());
    }
}
