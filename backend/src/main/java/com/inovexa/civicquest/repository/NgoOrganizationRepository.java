package com.inovexa.civicquest.repository;

import com.inovexa.civicquest.entity.NgoOrganization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface NgoOrganizationRepository extends JpaRepository<NgoOrganization, UUID> {

    Optional<NgoOrganization> findByEmail(String email);

    Optional<NgoOrganization> findByAnonymousCode(String anonymousCode);

    /**
     * PostGIS KNN Nearest Neighbor Routing (<-> operator):
     * Finds the single nearest active NGO to a complaint's coordinates.
     */
    @Query(value = """
        SELECT ngo.* FROM ngo_organizations ngo
        WHERE ngo.is_active = true
        ORDER BY ngo.service_location <-> ST_SetSRID(ST_MakePoint(:longitude, :latitude), 4326)::geography
        LIMIT 1
        """, nativeQuery = true)
    Optional<NgoOrganization> findNearestActiveNgo(
            @Param("longitude") double longitude,
            @Param("latitude") double latitude
    );

    List<NgoOrganization> findAllByOrderByCreditPointsDesc();
}
