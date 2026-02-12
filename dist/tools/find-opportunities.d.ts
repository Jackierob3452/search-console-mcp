import { z } from "zod";
export declare const findOpportunitiesSchema: z.ZodObject<{
    siteUrl: z.ZodString;
    startDate: z.ZodString;
    endDate: z.ZodString;
    analysis: z.ZodOptional<z.ZodArray<z.ZodEnum<["striking_distance", "low_ctr", "cannibalization", "rising_queries", "declining_queries"]>, "many">>;
    minImpressions: z.ZodOptional<z.ZodNumber>;
    limit: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    siteUrl: string;
    startDate: string;
    endDate: string;
    minImpressions?: number | undefined;
    analysis?: ("striking_distance" | "low_ctr" | "cannibalization" | "rising_queries" | "declining_queries")[] | undefined;
    limit?: number | undefined;
}, {
    siteUrl: string;
    startDate: string;
    endDate: string;
    minImpressions?: number | undefined;
    analysis?: ("striking_distance" | "low_ctr" | "cannibalization" | "rising_queries" | "declining_queries")[] | undefined;
    limit?: number | undefined;
}>;
export type FindOpportunitiesInput = z.infer<typeof findOpportunitiesSchema>;
export declare function findOpportunities(input: FindOpportunitiesInput): Promise<Record<string, unknown>>;
//# sourceMappingURL=find-opportunities.d.ts.map