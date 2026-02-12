export interface DropAttribution {
  dimension: string;
  key: string;
  currentClicks: number;
  previousClicks: number;
  clickDelta: number;
  currentImpressions: number;
  previousImpressions: number;
  impressionDelta: number;
  currentPosition: number;
  previousPosition: number;
  positionDelta: number;
  currentCtr: number;
  previousCtr: number;
  ctrDelta: number;
  dropType: "ranking" | "impression" | "ctr" | "mixed";
  contribution: number; // percentage of total drop explained by this row
}

export interface DropReport {
  totalClickDelta: number;
  totalImpressionDelta: number;
  attributions: DropAttribution[];
  summary: string;
}

interface PeriodRow {
  keys?: string[];
  clicks?: number;
  impressions?: number;
  ctr?: number;
  position?: number;
}

export function attributeDrops(
  currentRows: PeriodRow[],
  previousRows: PeriodRow[],
  dimension: string
): DropReport {
  const currentMap = new Map<string, PeriodRow>();
  const previousMap = new Map<string, PeriodRow>();

  for (const row of currentRows) {
    const key = row.keys?.join(" | ") ?? "";
    currentMap.set(key, row);
  }
  for (const row of previousRows) {
    const key = row.keys?.join(" | ") ?? "";
    previousMap.set(key, row);
  }

  const allKeys = new Set([...currentMap.keys(), ...previousMap.keys()]);

  const totalCurrentClicks = currentRows.reduce((s, r) => s + (r.clicks ?? 0), 0);
  const totalPreviousClicks = previousRows.reduce((s, r) => s + (r.clicks ?? 0), 0);
  const totalClickDelta = totalCurrentClicks - totalPreviousClicks;
  const totalImpressionDelta =
    currentRows.reduce((s, r) => s + (r.impressions ?? 0), 0) -
    previousRows.reduce((s, r) => s + (r.impressions ?? 0), 0);

  const attributions: DropAttribution[] = [];

  for (const key of allKeys) {
    const curr = currentMap.get(key);
    const prev = previousMap.get(key);

    const cc = curr?.clicks ?? 0;
    const pc = prev?.clicks ?? 0;
    const clickDelta = cc - pc;

    const ci = curr?.impressions ?? 0;
    const pi = prev?.impressions ?? 0;
    const impressionDelta = ci - pi;

    const cpos = curr?.position ?? 0;
    const ppos = prev?.position ?? 0;
    const positionDelta = cpos - ppos; // positive = worse

    const cctr = curr?.ctr ?? 0;
    const pctr = prev?.ctr ?? 0;
    const ctrDelta = cctr - pctr;

    // Classify drop type
    let dropType: DropAttribution["dropType"];
    if (positionDelta > 2 && impressionDelta < 0) {
      dropType = "ranking";
    } else if (impressionDelta < 0 && Math.abs(positionDelta) <= 2) {
      dropType = "impression";
    } else if (ctrDelta < -0.01 && impressionDelta >= 0) {
      dropType = "ctr";
    } else {
      dropType = "mixed";
    }

    const contribution =
      totalClickDelta !== 0
        ? Math.round((clickDelta / totalClickDelta) * 100)
        : 0;

    attributions.push({
      dimension,
      key,
      currentClicks: cc,
      previousClicks: pc,
      clickDelta,
      currentImpressions: ci,
      previousImpressions: pi,
      impressionDelta,
      currentPosition: Math.round(cpos * 10) / 10,
      previousPosition: Math.round(ppos * 10) / 10,
      positionDelta: Math.round(positionDelta * 10) / 10,
      currentCtr: Math.round(cctr * 10000) / 10000,
      previousCtr: Math.round(pctr * 10000) / 10000,
      ctrDelta: Math.round(ctrDelta * 10000) / 10000,
      dropType,
      contribution,
    });
  }

  // Sort by absolute click delta (biggest drops first)
  attributions.sort((a, b) => a.clickDelta - b.clickDelta);

  // Build summary
  const rankingDrops = attributions.filter(
    (a) => a.dropType === "ranking" && a.clickDelta < 0
  );
  const impressionDrops = attributions.filter(
    (a) => a.dropType === "impression" && a.clickDelta < 0
  );
  const ctrDrops = attributions.filter(
    (a) => a.dropType === "ctr" && a.clickDelta < 0
  );

  const parts: string[] = [];
  if (totalClickDelta < 0) {
    parts.push(`Total click change: ${totalClickDelta}.`);
    if (rankingDrops.length > 0)
      parts.push(
        `${rankingDrops.length} ${dimension}(s) lost traffic due to ranking drops.`
      );
    if (impressionDrops.length > 0)
      parts.push(
        `${impressionDrops.length} ${dimension}(s) lost impressions (possible index/visibility issue).`
      );
    if (ctrDrops.length > 0)
      parts.push(
        `${ctrDrops.length} ${dimension}(s) had CTR declines (snippet/SERP changes).`
      );
  } else {
    parts.push(
      `Traffic is stable or growing (click delta: ${totalClickDelta >= 0 ? "+" : ""}${totalClickDelta}).`
    );
  }

  return {
    totalClickDelta,
    totalImpressionDelta,
    attributions: attributions.slice(0, 50), // top 50
    summary: parts.join(" "),
  };
}
