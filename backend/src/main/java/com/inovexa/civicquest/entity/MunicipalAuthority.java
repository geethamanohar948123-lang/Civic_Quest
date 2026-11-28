package com.inovexa.civicquest.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.Polygon;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "municipal_authorities")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MunicipalAuthority {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private Integer wardNumber;

    @Column(nullable = false)
    private String wardName;

    @Column(nullable = false)
    private String departmentName;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String passwordHash;

    @Column(columnDefinition = "geometry(Polygon,4326)")
    private Polygon jurisdictionBoundary;

    @Builder.Default
    @Column(precision = 5, scale = 2)
    private BigDecimal trustScore = new BigDecimal("75.00");

    @Builder.Default
    private Integer totalReceivedCount = 0;

    @Builder.Default
    private Integer totalSolvedCount = 0;

    @Builder.Default
    private Integer escalatedBreachCount = 0;

    @Builder.Default
    private Instant createdAt = Instant.now();
}
