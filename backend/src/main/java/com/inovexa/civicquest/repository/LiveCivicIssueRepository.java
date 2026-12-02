package com.inovexa.civicquest.repository;

import com.inovexa.civicquest.entity.LiveCivicIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LiveCivicIssueRepository extends JpaRepository<LiveCivicIssue, String> {
    List<LiveCivicIssue> findAllByOrderByCreatedAtDesc();
    Optional<LiveCivicIssue> findByIdOrTrackingCodeIgnoreCase(String id, String trackingCode);
}
