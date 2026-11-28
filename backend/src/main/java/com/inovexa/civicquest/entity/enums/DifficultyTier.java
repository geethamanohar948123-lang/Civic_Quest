package com.inovexa.civicquest.entity.enums;

public enum DifficultyTier {
    TIER_1_MINOR(25, 50, 12),
    TIER_2_MODERATE(75, 120, 24),
    TIER_3_MAJOR(200, 300, 48),
    TIER_4_CRITICAL(500, 750, 72);

    private final int rewardPoints;
    private final int penaltyPoints;
    private final int resolutionHours;

    DifficultyTier(int rewardPoints, int penaltyPoints, int resolutionHours) {
        this.rewardPoints = rewardPoints;
        this.penaltyPoints = penaltyPoints;
        this.resolutionHours = resolutionHours;
    }

    public int getRewardPoints() {
        return rewardPoints;
    }

    public int getPenaltyPoints() {
        return penaltyPoints;
    }

    public int getResolutionHours() {
        return resolutionHours;
    }
}
