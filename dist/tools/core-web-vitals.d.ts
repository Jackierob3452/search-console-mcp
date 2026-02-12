import { z } from "zod";
export declare const coreWebVitalsSchema: z.ZodObject<{
    url: z.ZodString;
    formFactor: z.ZodOptional<z.ZodEnum<["PHONE", "DESKTOP", "ALL_FORM_FACTORS"]>>;
    category: z.ZodOptional<z.ZodEnum<["performance", "accessibility", "best-practices", "seo"]>>;
}, "strip", z.ZodTypeAny, {
    url: string;
    formFactor?: "PHONE" | "DESKTOP" | "ALL_FORM_FACTORS" | undefined;
    category?: "performance" | "accessibility" | "best-practices" | "seo" | undefined;
}, {
    url: string;
    formFactor?: "PHONE" | "DESKTOP" | "ALL_FORM_FACTORS" | undefined;
    category?: "performance" | "accessibility" | "best-practices" | "seo" | undefined;
}>;
export type CoreWebVitalsInput = z.infer<typeof coreWebVitalsSchema>;
export declare function coreWebVitals(input: CoreWebVitalsInput): Promise<{
    available: boolean;
    message: string;
    level?: undefined;
    formFactor?: undefined;
    key?: undefined;
    metrics?: undefined;
} | {
    available: boolean;
    level: "url" | "origin";
    formFactor: "PHONE" | "DESKTOP" | "ALL_FORM_FACTORS";
    key: {
        url?: string;
        origin?: string;
        formFactor?: string;
    } | undefined;
    metrics: {
        LCP: {
            p75: string | null;
            p75Raw: number | undefined;
            rating: "good" | "needs-improvement" | "poor";
            histogram: {
                range: string;
                density: number;
            }[] | undefined;
        } | null;
        INP: {
            p75: string | null;
            p75Raw: number | undefined;
            rating: "good" | "needs-improvement" | "poor";
            histogram: {
                range: string;
                density: number;
            }[] | undefined;
        } | null;
        CLS: {
            p75: string | null;
            p75Raw: number | undefined;
            rating: "good" | "needs-improvement" | "poor";
            histogram: {
                range: string;
                density: number;
            }[] | undefined;
        } | null;
        FCP: {
            p75: string | null;
            p75Raw: number | undefined;
            rating: "good" | "needs-improvement" | "poor";
            histogram: {
                range: string;
                density: number;
            }[] | undefined;
        } | null;
        TTFB: {
            p75: string | null;
            p75Raw: number | undefined;
            rating: "good" | "needs-improvement" | "poor";
            histogram: {
                range: string;
                density: number;
            }[] | undefined;
        } | null;
    };
    message?: undefined;
}>;
//# sourceMappingURL=core-web-vitals.d.ts.map