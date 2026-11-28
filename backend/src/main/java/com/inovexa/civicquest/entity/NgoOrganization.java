package com.inovexa.civicquest.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.Point;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ngo_organizations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NgoOrganization {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Strict Mutual Anonymity: Public, Citizens, and Municipal authorities only see this opaque code
    @Column(nullable = false, unique = true, length = 32)
    private String anonymousCode;

    @Column(nullable = false)
    private String orgName;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String passwordHash;

    @Column(columnDefinition = "geometry(Point,4326)", nullable = false)
    private Point serviceLocation;

    @Builder.Default
    private Double operationalRadiusMeters = 5000.0;

    @Builder.Default
    private Integer creditPoints = 0;

    @Builder.Default
    private Integer verifiedCount = 0;

    @Builder.Default
    private Integer solvedCount = 0;

    @Builder.Default
    private Boolean isActive = true;

    @Builder.Default
    private Instant createdAt = Instant.now();
}
