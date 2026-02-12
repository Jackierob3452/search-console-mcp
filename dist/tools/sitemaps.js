"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSitemapsSchema = void 0;
exports.getSitemaps = getSitemaps;
const zod_1 = require("zod");
const auth_js_1 = require("../auth.js");
exports.getSitemapsSchema = zod_1.z.object({
    siteUrl: zod_1.z.string().describe("Site URL"),
    sitemapUrl: zod_1.z.string().optional().describe("Specific sitemap URL to get details for"),
});
async function getSitemaps(input) {
    const webmasters = await (0, auth_js_1.getWebmasters)();
    if (input.sitemapUrl) {
        const response = await webmasters.sitemaps.get({
            siteUrl: input.siteUrl,
            feedpath: input.sitemapUrl,
        });
        const s = response.data;
        return {
            sitemap: {
                path: s.path,
                lastSubmitted: s.lastSubmitted,
                lastDownloaded: s.lastDownloaded,
                isPending: s.isPending,
                isSitemapsIndex: s.isSitemapsIndex,
                type: s.type,
                warnings: Number(s.warnings ?? 0),
                errors: Number(s.errors ?? 0),
                contents: s.contents?.map((c) => ({
                    type: c.type,
                    submitted: c.submitted,
                    indexed: c.indexed,
                })),
            },
        };
    }
    const response = await webmasters.sitemaps.list({
        siteUrl: input.siteUrl,
    });
    const sitemaps = (response.data.sitemap ?? []).map((s) => ({
        path: s.path,
        lastSubmitted: s.lastSubmitted,
        lastDownloaded: s.lastDownloaded,
        isPending: s.isPending,
        isSitemapsIndex: s.isSitemapsIndex,
        type: s.type,
        warnings: Number(s.warnings ?? 0),
        errors: Number(s.errors ?? 0),
        contents: s.contents?.map((c) => ({
            type: c.type,
            submitted: c.submitted,
            indexed: c.indexed,
        })),
    }));
    return {
        sitemaps,
        total: sitemaps.length,
        withErrors: sitemaps.filter((s) => s.errors > 0).length,
        withWarnings: sitemaps.filter((s) => s.warnings > 0).length,
    };
}
//# sourceMappingURL=sitemaps.js.map