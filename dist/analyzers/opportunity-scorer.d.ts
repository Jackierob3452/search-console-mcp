/**
 * Estimates potential click gains from position improvements.
 * Uses an empirical CTR curve to model expected CTR at each position.
 */
export interface Opportunity {
    query: string;
    page: string;
    currentPosition: number;
    targetPosition: number;
    currentClicks: number;
    currentImpressions: number;
    currentCtr: number;
    estimatedNewCtr: number;
    estimatedClickGain: number;
    score: number;
    effort: "low" | "medium" | "high";
}
interface AnalyticsRow {
    keys?: string[];
    clicks?: number;
    impressions?: number;
    ctr?: number;
    position?: number;
}
export declare function scoreOpportunities(rows: AnalyticsRow[], options?: {
    minImpressions?: number;
    maxPosition?: number;
    minPosition?: number;
    targetImprovement?: number;
}): Opportunity[];
export {};
//# sourceMappingURL=opportunity-scorer.d.ts.map