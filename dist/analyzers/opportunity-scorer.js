"use strict";
/**
 * Estimates potential click gains from position improvements.
 * Uses an empirical CTR curve to model expected CTR at each position.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.scoreOpportunities = scoreOpportunities;
// Approximate organic CTR by position (desktop, branded + non-branded blend)
const CTR_CURVE = {
    1: 0.30,
    2: 0.15,
    3: 0.10,
    4: 0.07,
    5: 0.05,
    6: 0.04,
    7: 0.03,
    8: 0.025,
    9: 0.02,
    10: 0.018,
};
function estimatedCtr(position) {
    const floored = Math.max(1, Math.min(Math.round(position), 10));
    return CTR_CURVE[floored] ?? 0.01;
}
function scoreOpportunities(rows, options = {}) {
    const { minImpressions = 50, maxPosition = 20, minPosition = 3, targetImprovement = 3, } = options;
    const opportunities = [];
    for (const row of rows) {
        if (!row.keys || row.keys.length < 1)
            continue;
        const position = row.position ?? 0;
        const impressions = row.impressions ?? 0;
        if (position < minPosition || position > maxPosition)
            continue;
        if (impressions < minImpressions)
            continue;
        const query = row.keys[0];
        const page = row.keys[1] ?? "";
        const clicks = row.clicks ?? 0;
        const ctr = row.ctr ?? 0;
        const targetPosition = Math.max(1, Math.round(position - targetImprovement));
        const newCtr = estimatedCtr(targetPosition);
        const clickGain = Math.round(impressions * (newCtr - ctr));
        if (clickGain <= 0)
            continue;
        // Effort estimation based on how far we need to move
        let effort;
        if (position <= 7)
            effort = "low";
        else if (position <= 13)
            effort = "medium";
        else
            effort = "high";
        // Score: weighted by click gain potential and current impressions
        const score = Math.min(100, Math.round((clickGain * 0.6 + impressions * 0.001 * 40) * (effort === "low" ? 1.3 : effort === "medium" ? 1.0 : 0.7)));
        opportunities.push({
            query,
            page,
            currentPosition: Math.round(position * 10) / 10,
            targetPosition,
            currentClicks: clicks,
            currentImpressions: impressions,
            currentCtr: Math.round(ctr * 10000) / 10000,
            estimatedNewCtr: newCtr,
            estimatedClickGain: clickGain,
            score,
            effort,
        });
    }
    opportunities.sort((a, b) => b.score - a.score);
    return opportunities;
}
//# sourceMappingURL=opportunity-scorer.js.map