import { z } from "zod";
export declare const getSitemapsSchema: z.ZodObject<{
    siteUrl: z.ZodString;
    sitemapUrl: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    siteUrl: string;
    sitemapUrl?: string | undefined;
}, {
    siteUrl: string;
    sitemapUrl?: string | undefined;
}>;
export type GetSitemapsInput = z.infer<typeof getSitemapsSchema>;
export declare function getSitemaps(input: GetSitemapsInput): Promise<{
    sitemap: {
        path: string | null | undefined;
        lastSubmitted: string | null | undefined;
        lastDownloaded: string | null | undefined;
        isPending: boolean | null | undefined;
        isSitemapsIndex: boolean | null | undefined;
        type: string | null | undefined;
        warnings: number;
        errors: number;
        contents: {
            type: string | null | undefined;
            submitted: string | null | undefined;
            indexed: string | null | undefined;
        }[] | undefined;
    };
    sitemaps?: undefined;
    total?: undefined;
    withErrors?: undefined;
    withWarnings?: undefined;
} | {
    sitemaps: {
        path: string | null | undefined;
        lastSubmitted: string | null | undefined;
        lastDownloaded: string | null | undefined;
        isPending: boolean | null | undefined;
        isSitemapsIndex: boolean | null | undefined;
        type: string | null | undefined;
        warnings: number;
        errors: number;
        contents: {
            type: string | null | undefined;
            submitted: string | null | undefined;
            indexed: string | null | undefined;
        }[] | undefined;
    }[];
    total: number;
    withErrors: number;
    withWarnings: number;
    sitemap?: undefined;
}>;
//# sourceMappingURL=sitemaps.d.ts.map