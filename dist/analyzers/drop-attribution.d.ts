export interface DropAttribution {
    dimension: string;
    key: string;
    currentClicks: number;
    previousClicks: number;
    clickDelta: number;
    currentImpressions: number;
    previousImpressions: number;
    impressionDelta: number;
    currentPosition: number;
    previousPosition: number;
    positionDelta: number;
    currentCtr: number;
    previousCtr: number;
    ctrDelta: number;
    dropType: "ranking" | "impression" | "ctr" | "mixed";
    contribution: number;
}
export interface DropReport {
    totalClickDelta: number;
    totalImpressionDelta: number;
    attributions: DropAttribution[];
    summary: string;
}
interface PeriodRow {
    keys?: string[];
    clicks?: number;
    impressions?: number;
    ctr?: number;
    position?: number;
}
export declare function attributeDrops(currentRows: PeriodRow[], previousRows: PeriodRow[], dimension: string): DropReport;
export {};
//# sourceMappingURL=drop-attribution.d.ts.map