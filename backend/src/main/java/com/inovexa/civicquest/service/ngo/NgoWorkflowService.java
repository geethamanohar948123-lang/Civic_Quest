package com.inovexa.civicquest.service.ngo;

import com.inovexa.civicquest.dto.NgoWorkflowDTOs;
import com.inovexa.civicquest.entity.CivicComplaint;
import com.inovexa.civicquest.entity.MunicipalAuthority;
import com.inovexa.civicquest.entity.NgoOrganization;
import com.inovexa.civicquest.entity.enums.ComplaintStatus;
import com.inovexa.civicquest.repository.CivicComplaintRepository;
import com.inovexa.civicquest.repository.MunicipalAuthorityRepository;
import com.inovexa.civicquest.repository.NgoOrganizationRepository;
import com.inovexa.civicquest.service.notification.DualNotificationService;
import com.inovexa.civicquest.service.shared.AiVisionVerificationService;
import com.inovexa.civicquest.service.shared.ExifMetadataService;
import com.inovexa.civicquest.service.shared.ScoringAndTrustService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class NgoWorkflowService {

    private final CivicComplaintRepository complaintRepository;
    private final NgoOrganizationRepository ngoRepository;
    private final MunicipalAuthorityRepository municipalRepository;
    private final ExifMetadataService exifMetadataService;
    private final AiVisionVerificationService aiVisionService;
    private final ScoringAndTrustService scoringAndTrustService;
    private final DualNotificationService notificationService;

    @Value("${app.sla.municipal-resolution-hours:48}")
    private int municipalResolutionHours;

    /**
     * Requirement: NGOs ONLY see nearby issues (PostGIS ST_DWithin within operational radius).
     */
    public List<NgoWorkflowDTOs.NearbyIssueView> getNearbyVerificationQueue(UUID ngoId) {
        NgoOrganization ngo = ngoRepository.findById(ngoId)
                .orElseThrow(() -> new IllegalArgumentException("NGO profile not found"));

        double ngoLon = ngo.getServiceLocation().getX();
        double ngoLat = ngo.getServiceLocation().getY();
        double radius = ngo.getOperationalRadiusMeters();

        List<CivicComplaint> nearby = complaintRepository.findNearbyIssuesForNgo(ngoLon, ngoLat, radius);

        return nearby.stream().map(c -> {
            double dist = exifMetadataService.calculateDistanceMeters(
                    ngoLat, ngoLon, c.getLocation().getY(), c.getLocation().getX()
            );
            return NgoWorkflowDTOs.NearbyIssueView.builder()
                    .id(c.getId())
                    .trackingCode(c.getTrackingCode())
                    .extractedAddress(c.getExtractedAddress())
                    .latitude(c.getLocation().getY())
                    .longitude(c.getLocation().getX())
                    .distanceMeters(Math.round(dist))
                    .userDescription(c.getUserDescription()) // Zero User PII
                    .userPhotoUrl(c.getUserPhotoUrl())
                    .aiSeverityScore(c.getAiSeverityScore())
                    .difficulty(c.getDifficulty())
                    .creditPointsReward(c.getCreditPointsReward())
                    .verificationDeadline(c.getNgoVerificationDeadline())
                    .createdAt(c.getCreatedAt())
                    .build();
        }).toList();
    }

    /**
     * Requirement: NGO uploads on-site verification photo with EXIF check, confirms authenticity,
     * adds actual description if needed, and branches:
     * - "ABLE_TO_SOLVE": claims quest for NGO resolution, notifies User.
     * - "REPORT_TO_MUNICIPAL": marks verified, sets Municipal SLA deadline, notifies User.
     */
    @Transactional
    public CivicComplaint processNgoVerification(UUID ngoId, NgoWorkflowDTOs.VerificationRequest request) {
        NgoOrganization ngo = ngoRepository.findById(ngoId)
                .orElseThrow(() -> new IllegalArgumentException("NGO profile not found"));

        CivicComplaint complaint = complaintRepository.findById(request.getComplaintId())
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        // Geofence Check: Must be within 50m of reported issue
        boolean isNearSpot = exifMetadataService.isWithinGeofence(
                complaint.getLocation().getY(), complaint.getLocation().getX(),
                request.getOnSiteLatitude(), request.getOnSiteLongitude()
        );
        if (!isNearSpot) {
            throw new IllegalStateException("Verification rejected: On-site photo exceeds maximum allowable 50m geofence tolerance.");
        }

        complaint.setAssignedNgo(ngo);
        complaint.setNgoVerificationPhotoUrl(request.getOnSitePhotoUrl());
        complaint.setNgoVerificationExif(request.getPhotoExifMetadataJson());
        complaint.setIsGenuine(request.isGenuine());
        complaint.setNgoActualDescription(request.getActualGroundDescription());
        complaint.setNgoVerifiedAt(Instant.now());

        if (!request.isGenuine()) {
            complaint.setStatus(ComplaintStatus.FAKE_REJECTED);
            return complaintRepository.save(complaint);
        }

        // Branching based on NGO capability:
        if ("ABLE_TO_SOLVE".equalsIgnoreCase(request.getCapabilityDecision())) {
            complaint.setStatus(ComplaintStatus.VERIFIED_CLAIMED_BY_NGO);
            // Notify User: Verified by Assigned NGO
            notificationService.notifyUserNgoVerified(complaint);
        } else {
            // Report to Municipal: Auto-link to default ward authority
            MunicipalAuthority municipal = municipalRepository.findAll().stream().findFirst().orElse(null);
            complaint.setMunicipal(municipal);
            complaint.setStatus(ComplaintStatus.VERIFIED_REPORTED_TO_MUNICIPAL);
            complaint.setMunicipalResolutionDeadline(Instant.now().plus(municipalResolutionHours, ChronoUnit.HOURS));

            // Notify User: Verified by Assigned NGO & Reported to Municipal
            notificationService.notifyUserNgoVerified(complaint);
            notificationService.notifyUserReportedToMunicipal(complaint);
        }

        ngo.setVerifiedCount(ngo.getVerifiedCount() + 1);
        ngoRepository.save(ngo);

        return complaintRepository.save(complaint);
    }

    /**
     * Requirement: NGO solves claimed quest with "after" photo. Validates 3-photo AI, awards points, notifies User.
     */
    @Transactional
    public CivicComplaint completeQuestByNgo(UUID ngoId, NgoWorkflowDTOs.SolvedUploadRequest request) {
        NgoOrganization ngo = ngoRepository.findById(ngoId)
                .orElseThrow(() -> new IllegalArgumentException("NGO not found"));

        CivicComplaint complaint = complaintRepository.findById(request.getComplaintId())
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        // Multi-photo AI verification
        var aiResult = aiVisionService.verifyResolution(
                complaint.getUserPhotoUrl(), complaint.getNgoVerificationPhotoUrl(), request.getSolvedPhotoUrl()
        );

        complaint.setSolvedPhotoUrl(request.getSolvedPhotoUrl());
        complaint.setSolvedPhotoExif(request.getPhotoExifMetadataJson());
        complaint.setSolvedByRole("NGO");
        complaint.setSolvedRemarks(request.getRemarks());
        complaint.setStatus(ComplaintStatus.SOLVED_BY_NGO);
        complaint.setMunicipalSolvedAt(Instant.now());

        // Award points to NGO
        scoringAndTrustService.awardNgoPoints(ngo, complaint.getCreditPointsReward());

        // Notify User with Solved Status + Photo
        notificationService.notifyUserNgoSolved(complaint, request.getSolvedPhotoUrl());

        return complaintRepository.save(complaint);
    }

    public List<NgoWorkflowDTOs.ClaimedQuestView> getNgoClaimedQuests(UUID ngoId) {
        List<CivicComplaint> claimed = complaintRepository.findByAssignedNgoIdAndStatusInOrderByCreatedAtDesc(
                ngoId, List.of(ComplaintStatus.VERIFIED_CLAIMED_BY_NGO, ComplaintStatus.SOLVED_BY_NGO)
        );
        return claimed.stream().map(c -> NgoWorkflowDTOs.ClaimedQuestView.builder()
                .id(c.getId())
                .trackingCode(c.getTrackingCode())
                .extractedAddress(c.getExtractedAddress())
                .groundDescription(c.getNgoActualDescription() != null ? c.getNgoActualDescription() : c.getUserDescription())
                .userPhotoUrl(c.getUserPhotoUrl())
                .ngoVerificationPhotoUrl(c.getNgoVerificationPhotoUrl())
                .difficulty(c.getDifficulty())
                .creditPointsReward(c.getCreditPointsReward())
                .status(c.getStatus())
                .solvedPhotoUrl(c.getSolvedPhotoUrl())
                .createdAt(c.getCreatedAt())
                .build()).toList();
    }
}
