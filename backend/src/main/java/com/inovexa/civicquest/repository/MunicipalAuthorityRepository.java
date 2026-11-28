package com.inovexa.civicquest.repository;

import com.inovexa.civicquest.entity.MunicipalAuthority;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MunicipalAuthorityRepository extends JpaRepository<MunicipalAuthority, UUID> {
    Optional<MunicipalAuthority> findByEmail(String email);
    Optional<MunicipalAuthority> findByWardNumber(Integer wardNumber);
    List<MunicipalAuthority> findAllByOrderByTrustScoreDesc();
}
