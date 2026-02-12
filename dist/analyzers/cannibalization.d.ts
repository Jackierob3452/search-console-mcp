export interface CannibalizationGroup {
    query: string;
    pages: Array<{
        page: string;
        clicks: number;
        impressions: number;
        ctr: number;
        position: number;
    }>;
    severity: "high" | "medium" | "low";
    recommendation: string;
}
interface AnalyticsRow {
    keys?: string[];
    clicks?: number;
    impressions?: number;
    ctr?: number;
    position?: number;
}
export declare function detectCannibalization(rows: AnalyticsRow[], minImpressions?: number): CannibalizationGroup[];
export {};
//# sourceMappingURL=cannibalization.d.ts.map