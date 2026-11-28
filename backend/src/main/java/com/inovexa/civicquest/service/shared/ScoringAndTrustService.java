package com.inovexa.civicquest.service.shared;

import com.inovexa.civicquest.entity.MunicipalAuthority;
import com.inovexa.civicquest.entity.NgoOrganization;
import com.inovexa.civicquest.repository.MunicipalAuthorityRepository;
import com.inovexa.civicquest.repository.NgoOrganizationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
@Slf4j
public class ScoringAndTrustService {

    private final NgoOrganizationRepository ngoRepository;
    private final MunicipalAuthorityRepository municipalRepository;

    @Transactional
    public void awardNgoPoints(NgoOrganization ngo, int points) {
        ngo.setCreditPoints(ngo.getCreditPoints() + points);
        ngo.setSolvedCount(ngo.getSolvedCount() + 1);
        ngoRepository.save(ngo);
        log.info("Awarded {} credit points to NGO {}", points, ngo.getAnonymousCode());
    }

    @Transactional
    public void boostMunicipalTrustScore(MunicipalAuthority municipal) {
        BigDecimal updated = municipal.getTrustScore().add(new BigDecimal("1.50"));
        if (updated.compareTo(new BigDecimal("100.00")) > 0) {
            updated = new BigDecimal("100.00");
        }
        municipal.setTrustScore(updated.setScale(2, RoundingMode.HALF_UP));
        municipal.setTotalSolvedCount(municipal.getTotalSolvedCount() + 1);
        municipalRepository.save(municipal);
        log.info("Boosted Municipal Ward {} Trust Score to {}", municipal.getWardNumber(), updated);
    }

    @Transactional
    public void penalizeMunicipalTrustScore(MunicipalAuthority municipal, boolean isBreach) {
        BigDecimal penalty = isBreach ? new BigDecimal("5.00") : new BigDecimal("2.00");
        BigDecimal updated = municipal.getTrustScore().subtract(penalty);
        if (updated.compareTo(BigDecimal.ZERO) < 0) {
            updated = BigDecimal.ZERO;
        }
        municipal.setTrustScore(updated.setScale(2, RoundingMode.HALF_UP));
        municipal.setEscalatedBreachCount(municipal.getEscalatedBreachCount() + 1);
        municipalRepository.save(municipal);
        log.warn("Penalized Municipal Ward {} Trust Score by -{} -> New Score: {}",
                municipal.getWardNumber(), penalty, updated);
    }
}
