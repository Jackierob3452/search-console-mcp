"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectCannibalization = detectCannibalization;
function detectCannibalization(rows, minImpressions = 10) {
    // Group by query (first key), collect pages (second key)
    const queryMap = new Map();
    for (const row of rows) {
        if (!row.keys || row.keys.length < 2)
            continue;
        const [query, page] = row.keys;
        const impressions = row.impressions ?? 0;
        if (impressions < minImpressions)
            continue;
        if (!queryMap.has(query))
            queryMap.set(query, []);
        queryMap.get(query).push({
            page,
            clicks: row.clicks ?? 0,
            impressions,
            ctr: row.ctr ?? 0,
            position: row.position ?? 0,
        });
    }
    const groups = [];
    for (const [query, pages] of queryMap) {
        if (pages.length < 2)
            continue;
        // Sort by clicks descending
        pages.sort((a, b) => b.clicks - a.clicks);
        const totalClicks = pages.reduce((s, p) => s + p.clicks, 0);
        const topPage = pages[0];
        const topShare = totalClicks > 0 ? topPage.clicks / totalClicks : 0;
        // Determine severity
        let severity;
        let recommendation;
        if (topShare < 0.4 && pages.length >= 3) {
            severity = "high";
            recommendation = `Traffic is split across ${pages.length} pages. Consider consolidating content into a single canonical page and redirecting others.`;
        }
        else if (topShare < 0.6) {
            severity = "medium";
            recommendation = `Two pages compete for this query. Consider merging content or differentiating their target intent.`;
        }
        else {
            severity = "low";
            recommendation = `Minor overlap. The primary page captures most traffic. Monitor for changes.`;
        }
        groups.push({ query, pages, severity, recommendation });
    }
    // Sort by severity then by total impressions
    const severityOrder = { high: 0, medium: 1, low: 2 };
    groups.sort((a, b) => {
        const sd = severityOrder[a.severity] - severityOrder[b.severity];
        if (sd !== 0)
            return sd;
        const aImp = a.pages.reduce((s, p) => s + p.impressions, 0);
        const bImp = b.pages.reduce((s, p) => s + p.impressions, 0);
        return bImp - aImp;
    });
    return groups;
}
//# sourceMappingURL=cannibalization.js.map