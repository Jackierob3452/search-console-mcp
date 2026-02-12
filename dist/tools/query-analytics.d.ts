import { z } from "zod";
export declare const queryAnalyticsSchema: z.ZodObject<{
    siteUrl: z.ZodString;
    startDate: z.ZodString;
    endDate: z.ZodString;
    dimensions: z.ZodOptional<z.ZodArray<z.ZodEnum<["query", "page", "country", "device", "date", "searchAppearance"]>, "many">>;
    dimensionFilterGroups: z.ZodOptional<z.ZodArray<z.ZodObject<{
        groupType: z.ZodOptional<z.ZodEnum<["and"]>>;
        filters: z.ZodArray<z.ZodObject<{
            dimension: z.ZodEnum<["query", "page", "country", "device", "searchAppearance"]>;
            operator: z.ZodOptional<z.ZodEnum<["contains", "equals", "notContains", "notEquals", "includingRegex", "excludingRegex"]>>;
            expression: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            dimension: "query" | "page" | "country" | "device" | "searchAppearance";
            expression: string;
            operator?: "contains" | "equals" | "notContains" | "notEquals" | "includingRegex" | "excludingRegex" | undefined;
        }, {
            dimension: "query" | "page" | "country" | "device" | "searchAppearance";
            expression: string;
            operator?: "contains" | "equals" | "notContains" | "notEquals" | "includingRegex" | "excludingRegex" | undefined;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        filters: {
            dimension: "query" | "page" | "country" | "device" | "searchAppearance";
            expression: string;
            operator?: "contains" | "equals" | "notContains" | "notEquals" | "includingRegex" | "excludingRegex" | undefined;
        }[];
        groupType?: "and" | undefined;
    }, {
        filters: {
            dimension: "query" | "page" | "country" | "device" | "searchAppearance";
            expression: string;
            operator?: "contains" | "equals" | "notContains" | "notEquals" | "includingRegex" | "excludingRegex" | undefined;
        }[];
        groupType?: "and" | undefined;
    }>, "many">>;
    rowLimit: z.ZodOptional<z.ZodNumber>;
    startRow: z.ZodOptional<z.ZodNumber>;
    searchType: z.ZodOptional<z.ZodEnum<["web", "image", "video", "news", "discover", "googleNews"]>>;
    dataState: z.ZodOptional<z.ZodEnum<["all", "final"]>>;
    aggregationType: z.ZodOptional<z.ZodEnum<["auto", "byPage", "byProperty"]>>;
}, "strip", z.ZodTypeAny, {
    siteUrl: string;
    startDate: string;
    endDate: string;
    dimensions?: ("date" | "query" | "page" | "country" | "device" | "searchAppearance")[] | undefined;
    dimensionFilterGroups?: {
        filters: {
            dimension: "query" | "page" | "country" | "device" | "searchAppearance";
            expression: string;
            operator?: "contains" | "equals" | "notContains" | "notEquals" | "includingRegex" | "excludingRegex" | undefined;
        }[];
        groupType?: "and" | undefined;
    }[] | undefined;
    rowLimit?: number | undefined;
    startRow?: number | undefined;
    searchType?: "web" | "image" | "video" | "news" | "discover" | "googleNews" | undefined;
    dataState?: "all" | "final" | undefined;
    aggregationType?: "auto" | "byPage" | "byProperty" | undefined;
}, {
    siteUrl: string;
    startDate: string;
    endDate: string;
    dimensions?: ("date" | "query" | "page" | "country" | "device" | "searchAppearance")[] | undefined;
    dimensionFilterGroups?: {
        filters: {
            dimension: "query" | "page" | "country" | "device" | "searchAppearance";
            expression: string;
            operator?: "contains" | "equals" | "notContains" | "notEquals" | "includingRegex" | "excludingRegex" | undefined;
        }[];
        groupType?: "and" | undefined;
    }[] | undefined;
    rowLimit?: number | undefined;
    startRow?: number | undefined;
    searchType?: "web" | "image" | "video" | "news" | "discover" | "googleNews" | undefined;
    dataState?: "all" | "final" | undefined;
    aggregationType?: "auto" | "byPage" | "byProperty" | undefined;
}>;
export type QueryAnalyticsInput = z.infer<typeof queryAnalyticsSchema>;
export declare function queryAnalytics(input: QueryAnalyticsInput): Promise<{
    rows: {
        keys: string[] | null | undefined;
        clicks: number;
        impressions: number;
        ctr: number;
        position: number;
    }[];
    summary: {
        totalRows: number;
        totalClicks: number;
        totalImpressions: number;
        averageCtr: number;
        responseAggregationType: string | null | undefined;
    };
}>;
//# sourceMappingURL=query-analytics.d.ts.map