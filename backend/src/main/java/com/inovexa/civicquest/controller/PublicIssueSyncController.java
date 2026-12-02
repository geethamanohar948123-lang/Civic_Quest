package com.inovexa.civicquest.controller;

import com.inovexa.civicquest.entity.LiveCivicIssue;
import com.inovexa.civicquest.repository.LiveCivicIssueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/public/issues")
@RequiredArgsConstructor
public class PublicIssueSyncController {

    private final LiveCivicIssueRepository repository;

    @GetMapping
    public ResponseEntity<List<LiveCivicIssue>> getAllIssues() {
        return ResponseEntity.ok(repository.findAllByOrderByCreatedAtDesc());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LiveCivicIssue> getIssueById(@PathVariable String id) {
        return repository.findByIdOrTrackingCodeIgnoreCase(id, id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<LiveCivicIssue> createIssue(@RequestBody LiveCivicIssue issue) {
        if (issue.getCreatedAt() == null) {
            issue.setCreatedAt(Instant.now().toString());
        }
        return ResponseEntity.ok(repository.save(issue));
    }

    @PostMapping("/{id}/ngo-verify")
    public ResponseEntity<LiveCivicIssue> ngoVerify(
            @PathVariable String id,
            @RequestBody Map<String, Object> body
    ) {
        return repository.findByIdOrTrackingCodeIgnoreCase(id, id).map(issue -> {
            boolean isGenuine = Boolean.TRUE.equals(body.get("isGenuine"));
            String actualDescription = (String) body.getOrDefault("actualDescription", issue.getUserDescription());
            String verificationPhotoUrl = (String) body.getOrDefault("verificationPhotoUrl", "");
            String decision = (String) body.getOrDefault("decision", "REPORT_TO_MUNICIPAL");
            String verifierRef = (String) body.getOrDefault("verifierRef", "NGO-7A41B9");

            if (!isGenuine) {
                issue.setStatus("FAKE_REJECTED");
                issue.setStageIndex(0);
                issue.setIsNgoVerified(false);
                issue.setNgoVerifiedDescription("Rejected during physical on-site check: Issue was staged or nonexistent.");
            } else if ("ABLE_TO_SOLVE".equals(decision)) {
                issue.setStatus("VERIFIED_CLAIMED_BY_NGO");
                issue.setStageIndex(1);
                issue.setIsNgoVerified(true);
                issue.setNgoVerificationPhotoUrl(verificationPhotoUrl);
                issue.setNgoVerifiedDescription(actualDescription);
                issue.setNgoVerifiedAt(Instant.now().toString());
                issue.setVerifierRef(verifierRef);
            } else {
                issue.setStatus("VERIFIED_REPORTED_TO_MUNICIPAL");
                issue.setStageIndex(2);
                issue.setIsNgoVerified(true);
                issue.setNgoVerificationPhotoUrl(verificationPhotoUrl);
                issue.setNgoVerifiedDescription(actualDescription);
                issue.setNgoVerifiedAt(Instant.now().toString());
                issue.setVerifierRef(verifierRef);
                issue.setMunicipalDeadline(Instant.now().plus(48, ChronoUnit.HOURS).toString());
            }

            return ResponseEntity.ok(repository.save(issue));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/ngo-solve")
    public ResponseEntity<LiveCivicIssue> ngoSolve(
            @PathVariable String id,
            @RequestBody Map<String, Object> body
    ) {
        return repository.findByIdOrTrackingCodeIgnoreCase(id, id).map(issue -> {
            issue.setStatus("SOLVED_BY_NGO");
            issue.setStageIndex(3);
            issue.setSolvedPhotoUrl((String) body.getOrDefault("solvedPhotoUrl", ""));
            issue.setSolvedByRole("Field NGO Rapid Response Team");
            issue.setSolvedRemarks((String) body.getOrDefault("remarks", "Fixed directly on-ground by NGO field volunteers."));
            issue.setSolvedAt(Instant.now().toString());
            return ResponseEntity.ok(repository.save(issue));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/municipal-solve")
    public ResponseEntity<LiveCivicIssue> municipalSolve(
            @PathVariable String id,
            @RequestBody Map<String, Object> body
    ) {
        return repository.findByIdOrTrackingCodeIgnoreCase(id, id).map(issue -> {
            issue.setStatus("SOLVED_BY_MUNICIPAL");
            issue.setStageIndex(3);
            issue.setSolvedPhotoUrl((String) body.getOrDefault("solvedPhotoUrl", ""));
            issue.setSolvedByRole("Municipal Authority (BBMP Operations)");
            issue.setSolvedRemarks((String) body.getOrDefault("remarks", "Repairs completed by Municipal Field Operations crew."));
            issue.setSolvedAt(Instant.now().toString());
            return ResponseEntity.ok(repository.save(issue));
        }).orElse(ResponseEntity.notFound().build());
    }
}
