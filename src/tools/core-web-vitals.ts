import { z } from "zod";
import { getAuthenticatedClient } from "../auth.js";

export const coreWebVitalsSchema = z.object({
  url: z.string().describe("URL or origin to check (e.g. https://example.com or https://example.com/page)"),
  formFactor: z.enum(["PHONE", "DESKTOP", "ALL_FORM_FACTORS"]).optional().describe("Device type (default ALL_FORM_FACTORS)"),
  category: z.enum(["performance", "accessibility", "best-practices", "seo"]).optional(),
});

export type CoreWebVitalsInput = z.infer<typeof coreWebVitalsSchema>;

interface CrUXRecord {
  metrics?: Record<
    string,
    {
      histogram?: Array<{ start: number; end?: number; density?: number }>;
      percentiles?: { p75?: number };
    }
  >;
  key?: {
    url?: string;
    origin?: string;
    formFactor?: string;
  };
}

export async function coreWebVitals(input: CoreWebVitalsInput) {
  const auth = await getAuthenticatedClient();
  const accessToken = (await auth.getAccessToken()).token;

  // Try URL-level first, fall back to origin-level
  const formFactor = input.formFactor ?? "ALL_FORM_FACTORS";

  const queryCrUX = async (
    urlOrOrigin: "url" | "origin",
    value: string
  ): Promise<CrUXRecord | null> => {
    const body: Record<string, unknown> = {
      [urlOrOrigin]: value,
    };
    if (formFactor !== "ALL_FORM_FACTORS") {
      body.formFactor = formFactor;
    }

    const res = await fetch(
      `https://chromeuxreport.googleapis.com/v1/records:queryRecord`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      if (res.status === 404) return null;
      const text = await res.text();
      throw new Error(`CrUX API error (${res.status}): ${text}`);
    }

    const data = await res.json();
    return data.record as CrUXRecord;
  };

  // Try URL first, then origin
  let record = await queryCrUX("url", input.url);
  let level: "url" | "origin" = "url";
  if (!record) {
    const origin = new URL(input.url).origin;
    record = await queryCrUX("origin", origin);
    level = "origin";
  }

  if (!record || !record.metrics) {
    return {
      available: false,
      message:
        "No Core Web Vitals data available for this URL/origin. The page may not have enough traffic in the Chrome UX Report.",
    };
  }

  const formatMetric = (
    name: string,
    unit: string,
    thresholds: [number, number]
  ) => {
    const metric = record!.metrics![name];
    if (!metric) return null;

    const p75 = metric.percentiles?.p75;
    let rating: "good" | "needs-improvement" | "poor" = "good";
    if (p75 !== undefined) {
      if (p75 > thresholds[1]) rating = "poor";
      else if (p75 > thresholds[0]) rating = "needs-improvement";
    }

    return {
      p75: p75 !== undefined ? `${p75}${unit}` : null,
      p75Raw: p75,
      rating,
      histogram: metric.histogram?.map((h) => ({
        range: `${h.start}${unit}${h.end ? `-${h.end}${unit}` : "+"}`,
        density: Math.round((h.density ?? 0) * 10000) / 100,
      })),
    };
  };

  return {
    available: true,
    level,
    formFactor,
    key: record.key,
    metrics: {
      LCP: formatMetric(
        "largest_contentful_paint",
        "ms",
        [2500, 4000]
      ),
      INP: formatMetric(
        "interaction_to_next_paint",
        "ms",
        [200, 500]
      ),
      CLS: formatMetric(
        "cumulative_layout_shift",
        "",
        [0.1, 0.25]
      ),
      FCP: formatMetric(
        "first_contentful_paint",
        "ms",
        [1800, 3000]
      ),
      TTFB: formatMetric(
        "experimental_time_to_first_byte",
        "ms",
        [800, 1800]
      ),
    },
  };
}
