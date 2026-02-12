"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.queryAnalyticsSchema = void 0;
exports.queryAnalytics = queryAnalytics;
const zod_1 = require("zod");
const auth_js_1 = require("../auth.js");
exports.queryAnalyticsSchema = zod_1.z.object({
    siteUrl: zod_1.z.string().describe("Site URL (e.g. https://example.com or sc-domain:example.com)"),
    startDate: zod_1.z.string().describe("Start date (YYYY-MM-DD)"),
    endDate: zod_1.z.string().describe("End date (YYYY-MM-DD)"),
    dimensions: zod_1.z
        .array(zod_1.z.enum(["query", "page", "country", "device", "date", "searchAppearance"]))
        .optional()
        .describe("Dimensions to group by"),
    dimensionFilterGroups: zod_1.z
        .array(zod_1.z.object({
        groupType: zod_1.z.enum(["and"]).optional(),
        filters: zod_1.z.array(zod_1.z.object({
            dimension: zod_1.z.enum(["query", "page", "country", "device", "searchAppearance"]),
            operator: zod_1.z.enum(["contains", "equals", "notContains", "notEquals", "includingRegex", "excludingRegex"]).optional(),
            expression: zod_1.z.string(),
        })),
    }))
        .optional()
        .describe("Filters to apply"),
    rowLimit: zod_1.z.number().min(1).max(25000).optional().describe("Max rows (default 1000, max 25000)"),
    startRow: zod_1.z.number().optional().describe("Starting row for pagination"),
    searchType: zod_1.z.enum(["web", "image", "video", "news", "discover", "googleNews"]).optional().describe("Search type"),
    dataState: zod_1.z.enum(["all", "final"]).optional().describe("Data freshness"),
    aggregationType: zod_1.z.enum(["auto", "byPage", "byProperty"]).optional().describe("Aggregation type"),
});
async function queryAnalytics(input) {
    const webmasters = await (0, auth_js_1.getWebmasters)();
    const response = await webmasters.searchanalytics.query({
        siteUrl: input.siteUrl,
        requestBody: {
            startDate: input.startDate,
            endDate: input.endDate,
            dimensions: input.dimensions,
            dimensionFilterGroups: input.dimensionFilterGroups,
            rowLimit: input.rowLimit ?? 1000,
            startRow: input.startRow ?? 0,
            searchType: input.searchType ?? "web",
            dataState: input.dataState ?? "all",
            aggregationType: input.aggregationType ?? "auto",
        },
    });
    const rows = response.data.rows ?? [];
    const totalClicks = rows.reduce((s, r) => s + (r.clicks ?? 0), 0);
    const totalImpressions = rows.reduce((s, r) => s + (r.impressions ?? 0), 0);
    return {
        rows: rows.map((r) => ({
            keys: r.keys,
            clicks: r.clicks ?? 0,
            impressions: r.impressions ?? 0,
            ctr: Math.round((r.ctr ?? 0) * 10000) / 100,
            position: Math.round((r.position ?? 0) * 10) / 10,
        })),
        summary: {
            totalRows: rows.length,
            totalClicks,
            totalImpressions,
            averageCtr: totalImpressions > 0
                ? Math.round((totalClicks / totalImpressions) * 10000) / 100
                : 0,
            responseAggregationType: response.data.responseAggregationType,
        },
    };
}
//# sourceMappingURL=query-analytics.js.map