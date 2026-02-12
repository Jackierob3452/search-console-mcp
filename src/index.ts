#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { queryAnalyticsSchema, queryAnalytics } from "./tools/query-analytics.js";
import { comparePeriodsSchema, comparePeriods } from "./tools/compare-periods.js";
import { findOpportunitiesSchema, findOpportunities } from "./tools/find-opportunities.js";
import { inspectUrlSchema, inspectUrl } from "./tools/inspect-url.js";
import { getSitemapsSchema, getSitemaps } from "./tools/sitemaps.js";
import { coreWebVitalsSchema, coreWebVitals } from "./tools/core-web-vitals.js";

const server = new McpServer({
  name: "search-console-mcp",
  version: "1.0.0",
});

function wrapTool<T>(fn: (input: T) => Promise<unknown>) {
  return async (input: T) => {
    try {
      const result = await fn(input);
      return {
        content: [
          { type: "text" as const, text: JSON.stringify(result, null, 2) },
        ],
      };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: "text" as const, text: `Error: ${message}` }],
        isError: true,
      };
    }
  };
}

// Register tools
server.tool(
  "query_analytics",
  "Pull Search Analytics data from Google Search Console. Get clicks, impressions, CTR, and position with flexible filtering and dimension grouping.",
  queryAnalyticsSchema.shape,
  wrapTool(queryAnalytics)
);

server.tool(
  "compare_periods",
  "Compare two date ranges in Search Console. Returns absolute and percentage deltas for all metrics, with optional drop attribution analysis.",
  comparePeriodsSchema.shape,
  wrapTool(comparePeriods)
);

server.tool(
  "find_opportunities",
  "Find SEO opportunities: striking distance queries (pos 5-20), low CTR pages, keyword cannibalization, rising/declining queries.",
  findOpportunitiesSchema.shape,
  wrapTool(findOpportunities)
);

server.tool(
  "inspect_url",
  "Inspect a URL using the Google URL Inspection API. Get index status, crawl info, mobile usability, and rich results status.",
  inspectUrlSchema.shape,
  wrapTool(inspectUrl)
);

server.tool(
  "get_sitemaps",
  "List sitemaps for a site, including submission status, error counts, and content breakdowns.",
  getSitemapsSchema.shape,
  wrapTool(getSitemaps)
);

server.tool(
  "core_web_vitals",
  "Get Core Web Vitals data (LCP, INP, CLS, FCP, TTFB) from the Chrome UX Report for a URL or origin, with mobile vs desktop breakdown.",
  coreWebVitalsSchema.shape,
  wrapTool(coreWebVitals)
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Search Console MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
