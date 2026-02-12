"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.comparePeriodsSchema = void 0;
exports.comparePeriods = comparePeriods;
const zod_1 = require("zod");
const auth_js_1 = require("../auth.js");
const drop_attribution_js_1 = require("../analyzers/drop-attribution.js");
exports.comparePeriodsSchema = zod_1.z.object({
    siteUrl: zod_1.z.string().describe("Site URL"),
    currentStartDate: zod_1.z.string().describe("Current period start (YYYY-MM-DD)"),
    currentEndDate: zod_1.z.string().describe("Current period end (YYYY-MM-DD)"),
    previousStartDate: zod_1.z.string().describe("Previous period start (YYYY-MM-DD)"),
    previousEndDate: zod_1.z.string().describe("Previous period end (YYYY-MM-DD)"),
    dimensions: zod_1.z
        .array(zod_1.z.enum(["query", "page", "country", "device", "date"]))
        .optional()
        .describe("Dimensions for breakdown (default: none = site-level)"),
    searchType: zod_1.z.enum(["web", "image", "video", "news"]).optional(),
    rowLimit: zod_1.z.number().min(1).max(25000).optional(),
    includeDropAnalysis: zod_1.z.boolean().optional().describe("Run drop attribution analysis (default true)"),
});
function pctChange(current, previous) {
    if (previous === 0)
        return current > 0 ? 100 : null;
    return Math.round(((current - previous) / previous) * 10000) / 100;
}
async function comparePeriods(input) {
    const webmasters = await (0, auth_js_1.getWebmasters)();
    const queryPeriod = async (startDate, endDate) => {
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
    const sum = (rows) => ({
        clicks: rows.reduce((s, r) => s + (r.clicks ?? 0), 0),
        impressions: rows.reduce((s, r) => s + (r.impressions ?? 0), 0),
        ctr: rows.reduce((s, r) => s + (r.impressions ?? 0), 0) > 0
            ? rows.reduce((s, r) => s + (r.clicks ?? 0), 0) /
                rows.reduce((s, r) => s + (r.impressions ?? 0), 0)
            : 0,
        position: rows.length > 0
            ? rows.reduce((s, r) => s + (r.position ?? 0), 0) / rows.length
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
        dropAnalysis = (0, drop_attribution_js_1.attributeDrops)(currentRows, previousRows, input.dimensions[0]);
    }
    return { comparison, dropAnalysis };
}
//# sourceMappingURL=compare-periods.js.map