import { z } from "zod";
export declare const inspectUrlSchema: z.ZodObject<{
    inspectionUrl: z.ZodString;
    siteUrl: z.ZodString;
    languageCode: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    siteUrl: string;
    inspectionUrl: string;
    languageCode?: string | undefined;
}, {
    siteUrl: string;
    inspectionUrl: string;
    languageCode?: string | undefined;
}>;
export type InspectUrlInput = z.infer<typeof inspectUrlSchema>;
export declare function inspectUrl(input: InspectUrlInput): Promise<{
    error: string;
    indexStatus?: undefined;
    mobileUsability?: undefined;
    richResults?: undefined;
} | {
    indexStatus: {
        verdict: string | null | undefined;
        coverageState: string | null | undefined;
        robotsTxtState: string | null | undefined;
        indexingState: string | null | undefined;
        lastCrawlTime: string | null | undefined;
        pageFetchState: string | null | undefined;
        googleCanonical: string | null | undefined;
        userCanonical: string | null | undefined;
        crawledAs: string | null | undefined;
        referringUrls: string[] | null | undefined;
        sitemap: string[] | null | undefined;
    } | null;
    mobileUsability: {
        verdict: string | null | undefined;
        issues: {
            issueType: string | null | undefined;
            severity: string | null | undefined;
            message: string | null | undefined;
        }[] | undefined;
    } | null;
    richResults: {
        verdict: string | null | undefined;
        detectedItems: {
            richResultType: string | null | undefined;
            items: {
                name: string | null | undefined;
                issues: {
                    issueMessage: string | null | undefined;
                    severity: string | null | undefined;
                }[] | undefined;
            }[] | undefined;
        }[] | undefined;
    } | null;
    error?: undefined;
}>;
//# sourceMappingURL=inspect-url.d.ts.map