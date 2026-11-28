package com.inovexa.civicquest.repository;

import com.inovexa.civicquest.entity.CivicComplaint;
import com.inovexa.civicquest.entity.enums.ComplaintStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CivicComplaintRepository extends JpaRepository<CivicComplaint, UUID> {

    Optional<CivicComplaint> findByTrackingCode(String trackingCode);

    List<CivicComplaint> findByUserIdOrderByCreatedAtDesc(UUID userId);

    /**
     * PostGIS Spatial Radius Query (ST_DWithin):
     * Guarantees an NGO ONLY sees issues within its nearby operational radius.
     */
    @Query(value = """
        SELECT c.* FROM civic_complaints c
        WHERE c.status = 'SUBMITTED_AI_SCREENED'
          AND ST_DWithin(
                c.location,
                ST_SetSRID(ST_MakePoint(:ngoLongitude, :ngoLatitude), 4326)::geography,
                :radiusMeters
              )
        ORDER BY c.created_at DESC
        """, nativeQuery = true)
    List<CivicComplaint> findNearbyIssuesForNgo(
            @Param("ngoLongitude") double ngoLongitude,
            @Param("ngoLatitude") double ngoLatitude,
            @Param("radiusMeters") double radiusMeters
    );

    List<CivicComplaint> findByAssignedNgoIdAndStatusInOrderByCreatedAtDesc(
            UUID ngoId, List<ComplaintStatus> statuses
    );

    /**
     * Municipal Inbox: strictly shows ONLY issues verified by an NGO and reported to Municipal.
     */
    List<CivicComplaint> findByStatusOrderByNgoVerifiedAtDesc(ComplaintStatus status);

    /**
     * Dual-Stage SLA Lookups for Scheduled Higher-Up Escalations:
     * Stage 1: NGO failed to verify within fixed deadline
     */
    @Query("""
        SELECT c FROM CivicComplaint c
        WHERE c.status = 'SUBMITTED_AI_SCREENED'
          AND c.ngoVerificationDeadline < :now
          AND c.isEscalatedToHigherUp = false
        """)
    List<CivicComplaint> findNgoVerificationBreaches(@Param("now") Instant now);

    /**
     * Stage 2: Municipal failed to solve within fixed deadline
     */
    @Query("""
        SELECT c FROM CivicComplaint c
        WHERE c.status = 'VERIFIED_REPORTED_TO_MUNICIPAL'
          AND c.municipalResolutionDeadline < :now
          AND c.isEscalatedToHigherUp = false
        """)
    List<CivicComplaint> findMunicipalResolutionBreaches(@Param("now") Instant now);

    List<CivicComplaint> findByIsEscalatedToHigherUpTrueOrderByEscalatedAtDesc();
}
