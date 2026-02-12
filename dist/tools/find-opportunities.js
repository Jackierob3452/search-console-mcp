"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findOpportunitiesSchema = void 0;
exports.findOpportunities = findOpportunities;
const zod_1 = require("zod");
const auth_js_1 = require("../auth.js");
const cannibalization_js_1 = require("../analyzers/cannibalization.js");
const opportunity_scorer_js_1 = require("../analyzers/opportunity-scorer.js");
exports.findOpportunitiesSchema = zod_1.z.object({
    siteUrl: zod_1.z.string().describe("Site URL"),
    startDate: zod_1.z.string().describe("Start date (YYYY-MM-DD)"),
    endDate: zod_1.z.string().describe("End date (YYYY-MM-DD)"),
    analysis: zod_1.z
        .array(zod_1.z.enum([
        "striking_distance",
        "low_ctr",
        "cannibalization",
        "rising_queries",
        "declining_queries",
    ]))
        .optional()
        .describe("Analyses to run (default: all)"),
    minImpressions: zod_1.z.number().optional().describe("Minimum impressions filter (default 50)"),
    limit: zod_1.z.number().optional().describe("Max results per analysis (default 25)"),
});
async function findOpportunities(input) {
    const webmasters = await (0, auth_js_1.getWebmasters)();
    const analyses = input.analysis ?? [
        "striking_distance",
        "low_ctr",
        "cannibalization",
        "rising_queries",
        "declining_queries",
    ];
    const limit = input.limit ?? 25;
    const minImpressions = input.minImpressions ?? 50;
    const results = {};
    const queryPageData = await webmasters.searchanalytics.query({
        siteUrl: input.siteUrl,
        requestBody: {
            startDate: input.startDate,
            endDate: input.endDate,
            dimensions: ["query", "page"],
            rowLimit: 25000,
            searchType: "web",
            dataState: "all",
        },
    });
    const rows = queryPageData.data.rows ?? [];
    if (analyses.includes("striking_distance")) {
        const scored = (0, opportunity_scorer_js_1.scoreOpportunities)(rows, {
            minImpressions,
            minPosition: 5,
            maxPosition: 20,
        });
        results.striking_distance = scored.slice(0, limit);
    }
    if (analyses.includes("low_ctr")) {
        const CTR_EXPECTED = {
            1: 0.25, 2: 0.12, 3: 0.08, 4: 0.06, 5: 0.04,
            6: 0.03, 7: 0.025, 8: 0.02, 9: 0.018, 10: 0.015,
        };
        const lowCtr = rows
            .filter((r) => {
            const pos = Math.round(r.position ?? 99);
            const expected = CTR_EXPECTED[pos];
            return (pos <= 10 &&
                expected &&
                (r.ctr ?? 0) < expected * 0.6 &&
                (r.impressions ?? 0) >= minImpressions);
        })
            .map((r) => ({
            query: r.keys?.[0],
            page: r.keys?.[1],
            position: Math.round((r.position ?? 0) * 10) / 10,
            ctr: Math.round((r.ctr ?? 0) * 10000) / 100,
            expectedCtr: Math.round((CTR_EXPECTED[Math.round(r.position ?? 99)] ?? 0) * 10000) / 100,
            impressions: r.impressions ?? 0,
            clicks: r.clicks ?? 0,
        }))
            .sort((a, b) => b.impressions - a.impressions)
            .slice(0, limit);
        results.low_ctr = lowCtr;
    }
    if (analyses.includes("cannibalization")) {
        const groups = (0, cannibalization_js_1.detectCannibalization)(rows, minImpressions);
        results.cannibalization = groups.slice(0, limit);
    }
    if (analyses.includes("rising_queries") ||
        analyses.includes("declining_queries")) {
        const start = new Date(input.startDate);
        const end = new Date(input.endDate);
        const mid = new Date(start.getTime() + (end.getTime() - start.getTime()) / 2);
        const midStr = mid.toISOString().split("T")[0];
        const [firstHalf, secondHalf] = await Promise.all([
            webmasters.searchanalytics.query({
                siteUrl: input.siteUrl,
                requestBody: {
                    startDate: input.startDate,
                    endDate: midStr,
                    dimensions: ["query"],
                    rowLimit: 5000,
                    searchType: "web",
                },
            }),
            webmasters.searchanalytics.query({
                siteUrl: input.siteUrl,
                requestBody: {
                    startDate: midStr,
                    endDate: input.endDate,
                    dimensions: ["query"],
                    rowLimit: 5000,
                    searchType: "web",
                },
            }),
        ]);
        const firstMap = new Map((firstHalf.data.rows ?? []).map((r) => [r.keys?.[0] ?? "", r]));
        const secondMap = new Map((secondHalf.data.rows ?? []).map((r) => [r.keys?.[0] ?? "", r]));
        const allQueries = new Set([...firstMap.keys(), ...secondMap.keys()]);
        const trends = [];
        for (const q of allQueries) {
            const f = firstMap.get(q);
            const s = secondMap.get(q);
            const fc = f?.clicks ?? 0;
            const sc = s?.clicks ?? 0;
            if (fc + sc < minImpressions / 2)
                continue;
            trends.push({
                query: q,
                firstClicks: fc,
                secondClicks: sc,
                clickChange: sc - fc,
                pctChange: fc > 0 ? Math.round(((sc - fc) / fc) * 100) : null,
                firstPosition: Math.round((f?.position ?? 0) * 10) / 10,
                secondPosition: Math.round((s?.position ?? 0) * 10) / 10,
            });
        }
        if (analyses.includes("rising_queries")) {
            results.rising_queries = trends
                .filter((t) => t.clickChange > 0)
                .sort((a, b) => b.clickChange - a.clickChange)
                .slice(0, limit);
        }
        if (analyses.includes("declining_queries")) {
            results.declining_queries = trends
                .filter((t) => t.clickChange < 0)
                .sort((a, b) => a.clickChange - b.clickChange)
                .slice(0, limit);
        }
    }
    return results;
}
//# sourceMappingURL=find-opportunities.js.map