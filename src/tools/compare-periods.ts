import { z } from "zod";
import { getWebmasters } from "../auth.js";
import { attributeDrops } from "../analyzers/drop-attribution.js";
import type { webmasters_v3 } from "googleapis";

export const comparePeriodsSchema = z.object({
  siteUrl: z.string().describe("Site URL"),
  currentStartDate: z.string().describe("Current period start (YYYY-MM-DD)"),
  currentEndDate: z.string().describe("Current period end (YYYY-MM-DD)"),
  previousStartDate: z.string().describe("Previous period start (YYYY-MM-DD)"),
  previousEndDate: z.string().describe("Previous period end (YYYY-MM-DD)"),
  dimensions: z
    .array(z.enum(["query", "page", "country", "device", "date"]))
    .optional()
    .describe("Dimensions for breakdown (default: none = site-level)"),
  searchType: z.enum(["web", "image", "video", "news"]).optional(),
  rowLimit: z.number().min(1).max(25000).optional(),
  includeDropAnalysis: z.boolean().optional().describe("Run drop attribution analysis (default true)"),
});

export type ComparePeriodsInput = z.infer<typeof comparePeriodsSchema>;

type Row = webmasters_v3.Schema$ApiDataRow;

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 10000) / 100;
}

export async function comparePeriods(input: ComparePeriodsInput) {
  const webmasters = await getWebmasters();

  const queryPeriod = async (startDate: string, endDate: string) => {
    const res = await webmasters.searchanalytics.query({
      siteUrl: input.siteUrl,
      requestBody: {
        startDate,
        endDate,
        dimensions: input.dimensions,
        rowLimit: input.rowLimit ?? 1000,
        searchType: input.searchType ?? "web",
        dataState: "all",
      },
    });
    return res.data.rows ?? [];
  };

  const [currentRows, previousRows] = await Promise.all([
    queryPeriod(input.currentStartDate, input.currentEndDate),
    queryPeriod(input.previousStartDate, input.previousEndDate),
  ]);

  const sum = (rows: Row[]) => ({
    clicks: rows.reduce((s: number, r: Row) => s + (r.clicks ?? 0), 0),
    impressions: rows.reduce((s: number, r: Row) => s + (r.impressions ?? 0), 0),
    ctr:
      rows.reduce((s: number, r: Row) => s + (r.impressions ?? 0), 0) > 0
        ? rows.reduce((s: number, r: Row) => s + (r.clicks ?? 0), 0) /
          rows.reduce((s: number, r: Row) => s + (r.impressions ?? 0), 0)
        : 0,
    position:
      rows.length > 0
        ? rows.reduce((s: number, r: Row) => s + (r.position ?? 0), 0) / rows.length
        : 0,
  });

  const current = sum(currentRows);
  const previous = sum(previousRows);

  const comparison = {
    current: {
      clicks: current.clicks,
      impressions: current.impressions,
      ctr: Math.round(current.ctr * 10000) / 100,
      position: Math.round(current.position * 10) / 10,
    },
    previous: {
      clicks: previous.clicks,
      impressions: previous.impressions,
      ctr: Math.round(previous.ctr * 10000) / 100,
      position: Math.round(previous.position * 10) / 10,
    },
    delta: {
      clicks: current.clicks - previous.clicks,
      impressions: current.impressions - previous.impressions,
      ctr: Math.round((current.ctr - previous.ctr) * 10000) / 100,
      position: Math.round((current.position - previous.position) * 10) / 10,
    },
    percentChange: {
      clicks: pctChange(current.clicks, previous.clicks),
      impressions: pctChange(current.impressions, previous.impressions),
      ctr: pctChange(current.ctr, previous.ctr),
      position: pctChange(current.position, previous.position),
    },
  };

  let dropAnalysis = undefined;
  if (input.includeDropAnalysis !== false && input.dimensions?.length) {
    dropAnalysis = attributeDrops(
      currentRows as any,
      previousRows as any,
      input.dimensions[0]
    );
  }

  return { comparison, dropAnalysis };
}
