package com.inovexa.civicquest.repository;

import com.inovexa.civicquest.entity.SlaEscalationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SlaEscalationLogRepository extends JpaRepository<SlaEscalationLog, UUID> {
    List<SlaEscalationLog> findAllByOrderByLoggedAtDesc();
}
