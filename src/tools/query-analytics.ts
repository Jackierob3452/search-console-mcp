import { z } from "zod";
import { getWebmasters } from "../auth.js";

export const queryAnalyticsSchema = z.object({
  siteUrl: z.string().describe("Site URL (e.g. https://example.com or sc-domain:example.com)"),
  startDate: z.string().describe("Start date (YYYY-MM-DD)"),
  endDate: z.string().describe("End date (YYYY-MM-DD)"),
  dimensions: z
    .array(z.enum(["query", "page", "country", "device", "date", "searchAppearance"]))
    .optional()
    .describe("Dimensions to group by"),
  dimensionFilterGroups: z
    .array(
      z.object({
        groupType: z.enum(["and"]).optional(),
        filters: z.array(
          z.object({
            dimension: z.enum(["query", "page", "country", "device", "searchAppearance"]),
            operator: z.enum(["contains", "equals", "notContains", "notEquals", "includingRegex", "excludingRegex"]).optional(),
            expression: z.string(),
          })
        ),
      })
    )
    .optional()
    .describe("Filters to apply"),
  rowLimit: z.number().min(1).max(25000).optional().describe("Max rows (default 1000, max 25000)"),
  startRow: z.number().optional().describe("Starting row for pagination"),
  searchType: z.enum(["web", "image", "video", "news", "discover", "googleNews"]).optional().describe("Search type"),
  dataState: z.enum(["all", "final"]).optional().describe("Data freshness"),
  aggregationType: z.enum(["auto", "byPage", "byProperty"]).optional().describe("Aggregation type"),
});

export type QueryAnalyticsInput = z.infer<typeof queryAnalyticsSchema>;

export async function queryAnalytics(input: QueryAnalyticsInput) {
  const webmasters = await getWebmasters();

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
  const totalClicks = rows.reduce((s: number, r) => s + (r.clicks ?? 0), 0);
  const totalImpressions = rows.reduce((s: number, r) => s + (r.impressions ?? 0), 0);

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
      averageCtr:
        totalImpressions > 0
          ? Math.round((totalClicks / totalImpressions) * 10000) / 100
          : 0,
      responseAggregationType: response.data.responseAggregationType,
    },
  };
}
