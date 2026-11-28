package com.inovexa.civicquest.service.user;

import com.inovexa.civicquest.dto.UserComplaintDTOs;
import com.inovexa.civicquest.entity.CivicComplaint;
import com.inovexa.civicquest.entity.NgoOrganization;
import com.inovexa.civicquest.entity.UserAccount;
import com.inovexa.civicquest.entity.enums.ComplaintStatus;
import com.inovexa.civicquest.repository.CivicComplaintRepository;
import com.inovexa.civicquest.repository.NgoOrganizationRepository;
import com.inovexa.civicquest.repository.UserAccountRepository;
import com.inovexa.civicquest.service.shared.AiVisionVerificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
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
public class UserComplaintService {

    private final CivicComplaintRepository complaintRepository;
    private final UserAccountRepository userRepository;
    private final NgoOrganizationRepository ngoRepository;
    private final AiVisionVerificationService aiVisionService;

    @Value("${app.sla.ngo-verification-hours:24}")
    private int ngoVerificationHours;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    /**
     * Requirement: User submits photo + description. Address is extracted automatically from photo metadata.
     * User identity is kept strictly confidential. Assigned to nearest active NGO via PostGIS KNN.
     */
    @Transactional
    public UserComplaintDTOs.ComplaintView submitComplaint(UUID userId, UserComplaintDTOs.SubmissionRequest request) {
        UserAccount user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User account not found"));

        Point point = geometryFactory.createPoint(new Coordinate(request.getExtractedLongitude(), request.getExtractedLatitude()));

        // AI Initial Screening
        var aiScreening = aiVisionService.screenComplaint(request.getUserDescription(), request.getPhotoUrl());

        // Nearest-NGO Geospatial Routing (PostGIS KNN <->)
        NgoOrganization nearestNgo = ngoRepository.findNearestActiveNgo(
                request.getExtractedLongitude(), request.getExtractedLatitude()
        ).orElse(null);

        String trackingCode = "CQ-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Instant now = Instant.now();

        CivicComplaint complaint = CivicComplaint.builder()
                .trackingCode(trackingCode)
                .user(user)
                .location(point)
                .extractedAddress(request.getExtractedAddress())
                .extractedTimestamp(request.getExtractedTimestamp() != null ? request.getExtractedTimestamp() : now)
                .userDescription(request.getUserDescription())
                .userPhotoUrl(request.getPhotoUrl())
                .userPhotoExif(request.getPhotoExifMetadataJson())
                .status(ComplaintStatus.SUBMITTED_AI_SCREENED)
                .difficulty(aiScreening.getCalculatedDifficulty())
                .creditPointsReward(aiScreening.getCreditPointsReward())
                .aiSeverityScore(aiScreening.getSeverityScore())
                .assignedNgo(nearestNgo)
                .ngoVerificationDeadline(now.plus(ngoVerificationHours, ChronoUnit.HOURS))
                .build();

        complaint = complaintRepository.save(complaint);
        log.info("Complaint {} submitted. Nearest NGO assigned: {}", trackingCode,
                nearestNgo != null ? nearestNgo.getAnonymousCode() : "None Available");

        return mapToUserView(complaint);
    }

    public List<UserComplaintDTOs.ComplaintView> getMyComplaints(UUID userId) {
        return complaintRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::mapToUserView).toList();
    }

    public UserComplaintDTOs.ComplaintView mapToUserView(CivicComplaint c) {
        int stageIndex = 0;
        String stageLabel = "Submitted & AI Screened (NGO Verification Timer Active)";

        if (c.getStatus() == ComplaintStatus.VERIFIED_BY_NGO || c.getStatus() == ComplaintStatus.VERIFIED_CLAIMED_BY_NGO) {
            stageIndex = 1;
            stageLabel = "Verified by Assigned NGO";
        } else if (c.getStatus() == ComplaintStatus.VERIFIED_REPORTED_TO_MUNICIPAL) {
            stageIndex = 2;
            stageLabel = "Reported to Municipal (Resolution Timer Active)";
        } else if (c.getStatus() == ComplaintStatus.SOLVED_BY_NGO || c.getStatus() == ComplaintStatus.SOLVED_BY_MUNICIPAL) {
            stageIndex = 3;
            stageLabel = "Issue Solved (" + (c.getSolvedByRole() != null ? c.getSolvedByRole() : "Verified") + ")";
        } else if (c.getStatus() == ComplaintStatus.ESCALATED_TO_HIGHER_UP) {
            stageLabel = "Escalated to Higher-Up Authorities";
        }

        return UserComplaintDTOs.ComplaintView.builder()
                .id(c.getId())
                .trackingCode(c.getTrackingCode())
                .userDescription(c.getUserDescription())
                .extractedAddress(c.getExtractedAddress())
                .latitude(c.getLocation().getY())
                .longitude(c.getLocation().getX())
                .extractedTimestamp(c.getExtractedTimestamp())
                .userPhotoUrl(c.getUserPhotoUrl())
                .status(c.getStatus())
                .stageProgress(stageLabel)
                .stageIndex(stageIndex)
                .assignedNgoLabel(c.getAssignedNgo() != null ? "Assigned Field NGO" : "Pending Routing")
                .isNgoVerified(c.getNgoVerifiedAt() != null)
                .ngoVerifiedAt(c.getNgoVerifiedAt())
                .ngoActualDescription(c.getNgoActualDescription())
                .solvedPhotoUrl(c.getSolvedPhotoUrl())
                .solvedByRole(c.getSolvedByRole())
                .solvedRemarks(c.getSolvedRemarks())
                .solvedAt(c.getMunicipalSolvedAt())
                .isEscalatedToHigherUp(c.getIsEscalatedToHigherUp())
                .escalatedReason(c.getEscalatedReason())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
