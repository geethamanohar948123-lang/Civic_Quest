package com.inovexa.civicquest.repository;

import com.inovexa.civicquest.entity.StatusNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface StatusNotificationRepository extends JpaRepository<StatusNotification, UUID> {
    List<StatusNotification> findByRecipientUserIdOrderByCreatedAtDesc(UUID userId);
    List<StatusNotification> findByRecipientNgoIdOrderByCreatedAtDesc(UUID ngoId);
}
