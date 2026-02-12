import { z } from "zod";
export declare const comparePeriodsSchema: z.ZodObject<{
    siteUrl: z.ZodString;
    currentStartDate: z.ZodString;
    currentEndDate: z.ZodString;
    previousStartDate: z.ZodString;
    previousEndDate: z.ZodString;
    dimensions: z.ZodOptional<z.ZodArray<z.ZodEnum<["query", "page", "country", "device", "date"]>, "many">>;
    searchType: z.ZodOptional<z.ZodEnum<["web", "image", "video", "news"]>>;
    rowLimit: z.ZodOptional<z.ZodNumber>;
    includeDropAnalysis: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    siteUrl: string;
    currentStartDate: string;
    currentEndDate: string;
    previousStartDate: string;
    previousEndDate: string;
    dimensions?: ("date" | "query" | "page" | "country" | "device")[] | undefined;
    rowLimit?: number | undefined;
    searchType?: "web" | "image" | "video" | "news" | undefined;
    includeDropAnalysis?: boolean | undefined;
}, {
    siteUrl: string;
    currentStartDate: string;
    currentEndDate: string;
    previousStartDate: string;
    previousEndDate: string;
    dimensions?: ("date" | "query" | "page" | "country" | "device")[] | undefined;
    rowLimit?: number | undefined;
    searchType?: "web" | "image" | "video" | "news" | undefined;
    includeDropAnalysis?: boolean | undefined;
}>;
export type ComparePeriodsInput = z.infer<typeof comparePeriodsSchema>;
export declare function comparePeriods(input: ComparePeriodsInput): Promise<{
    comparison: {
        current: {
            clicks: number;
            impressions: number;
            ctr: number;
            position: number;
        };
        previous: {
            clicks: number;
            impressions: number;
            ctr: number;
            position: number;
        };
        delta: {
            clicks: number;
            impressions: number;
            ctr: number;
            position: number;
        };
        percentChange: {
            clicks: number | null;
            impressions: number | null;
            ctr: number | null;
            position: number | null;
        };
    };
    dropAnalysis: import("../analyzers/drop-attribution.js").DropReport | undefined;
}>;
//# sourceMappingURL=compare-periods.d.ts.map