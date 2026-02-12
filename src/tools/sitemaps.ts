import { z } from "zod";
import { getWebmasters } from "../auth.js";

export const getSitemapsSchema = z.object({
  siteUrl: z.string().describe("Site URL"),
  sitemapUrl: z.string().optional().describe("Specific sitemap URL to get details for"),
});

export type GetSitemapsInput = z.infer<typeof getSitemapsSchema>;

export async function getSitemaps(input: GetSitemapsInput) {
  const webmasters = await getWebmasters();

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
