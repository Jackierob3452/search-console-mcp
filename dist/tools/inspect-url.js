"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inspectUrlSchema = void 0;
exports.inspectUrl = inspectUrl;
const zod_1 = require("zod");
const auth_js_1 = require("../auth.js");
exports.inspectUrlSchema = zod_1.z.object({
    inspectionUrl: zod_1.z.string().describe("Full URL to inspect"),
    siteUrl: zod_1.z.string().describe("Site URL (e.g. https://example.com or sc-domain:example.com)"),
    languageCode: zod_1.z.string().optional().describe("Language code for results (default en-US)"),
});
async function inspectUrl(input) {
    const searchConsole = await (0, auth_js_1.getSearchConsole)();
    const response = await searchConsole.urlInspection.index.inspect({
        requestBody: {
            inspectionUrl: input.inspectionUrl,
            siteUrl: input.siteUrl,
            languageCode: input.languageCode ?? "en-US",
        },
    });
    const result = response.data.inspectionResult;
    if (!result) {
        return { error: "No inspection result returned" };
    }
    const indexStatus = result.indexStatusResult;
    const mobileUsability = result.mobileUsabilityResult;
    const richResults = result.richResultsResult;
    return {
        indexStatus: indexStatus
            ? {
                verdict: indexStatus.verdict,
                coverageState: indexStatus.coverageState,
                robotsTxtState: indexStatus.robotsTxtState,
                indexingState: indexStatus.indexingState,
                lastCrawlTime: indexStatus.lastCrawlTime,
                pageFetchState: indexStatus.pageFetchState,
                googleCanonical: indexStatus.googleCanonical,
                userCanonical: indexStatus.userCanonical,
                crawledAs: indexStatus.crawledAs,
                referringUrls: indexStatus.referringUrls,
                sitemap: indexStatus.sitemap,
            }
            : null,
        mobileUsability: mobileUsability
            ? {
                verdict: mobileUsability.verdict,
                issues: mobileUsability.issues?.map((i) => ({
                    issueType: i.issueType,
                    severity: i.severity,
                    message: i.message,
                })),
            }
            : null,
        richResults: richResults
            ? {
                verdict: richResults.verdict,
                detectedItems: richResults.detectedItems?.map((item) => ({
                    richResultType: item.richResultType,
                    items: item.items?.map((i) => ({
                        name: i.name,
                        issues: i.issues?.map((iss) => ({
                            issueMessage: iss.issueMessage,
                            severity: iss.severity,
                        })),
                    })),
                })),
            }
            : null,
    };
}
//# sourceMappingURL=inspect-url.js.map