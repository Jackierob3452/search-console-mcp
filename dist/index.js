#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const query_analytics_js_1 = require("./tools/query-analytics.js");
const compare_periods_js_1 = require("./tools/compare-periods.js");
const find_opportunities_js_1 = require("./tools/find-opportunities.js");
const inspect_url_js_1 = require("./tools/inspect-url.js");
const sitemaps_js_1 = require("./tools/sitemaps.js");
const core_web_vitals_js_1 = require("./tools/core-web-vitals.js");
const server = new mcp_js_1.McpServer({
    name: "search-console-mcp",
    version: "1.0.0",
});
function wrapTool(fn) {
    return async (input) => {
        try {
            const result = await fn(input);
            return {
                content: [
                    { type: "text", text: JSON.stringify(result, null, 2) },
                ],
            };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            return {
                content: [{ type: "text", text: `Error: ${message}` }],
                isError: true,
            };
        }
    };
}
// Register tools
server.tool("query_analytics", "Pull Search Analytics data from Google Search Console. Get clicks, impressions, CTR, and position with flexible filtering and dimension grouping.", query_analytics_js_1.queryAnalyticsSchema.shape, wrapTool(query_analytics_js_1.queryAnalytics));
server.tool("compare_periods", "Compare two date ranges in Search Console. Returns absolute and percentage deltas for all metrics, with optional drop attribution analysis.", compare_periods_js_1.comparePeriodsSchema.shape, wrapTool(compare_periods_js_1.comparePeriods));
server.tool("find_opportunities", "Find SEO opportunities: striking distance queries (pos 5-20), low CTR pages, keyword cannibalization, rising/declining queries.", find_opportunities_js_1.findOpportunitiesSchema.shape, wrapTool(find_opportunities_js_1.findOpportunities));
server.tool("inspect_url", "Inspect a URL using the Google URL Inspection API. Get index status, crawl info, mobile usability, and rich results status.", inspect_url_js_1.inspectUrlSchema.shape, wrapTool(inspect_url_js_1.inspectUrl));
server.tool("get_sitemaps", "List sitemaps for a site, including submission status, error counts, and content breakdowns.", sitemaps_js_1.getSitemapsSchema.shape, wrapTool(sitemaps_js_1.getSitemaps));
server.tool("core_web_vitals", "Get Core Web Vitals data (LCP, INP, CLS, FCP, TTFB) from the Chrome UX Report for a URL or origin, with mobile vs desktop breakdown.", core_web_vitals_js_1.coreWebVitalsSchema.shape, wrapTool(core_web_vitals_js_1.coreWebVitals));
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("Search Console MCP server running on stdio");
}
main().catch((err) => {
    console.error("Fatal error:", err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map