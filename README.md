# search-console-mcp

An MCP (Model Context Protocol) server that connects AI assistants to Google Search Console. Query your search analytics, inspect URLs, find SEO opportunities, and monitor Core Web Vitals — all through natural conversation.

## What can you ask?

Once connected, you can ask your AI assistant things like:

- *"Show me my top 20 queries by clicks for the last 28 days"*
- *"Compare this month's traffic to last month — what dropped?"*
- *"Find striking distance keywords I could push to page 1"*
- *"Which pages are cannibalizing each other?"*
- *"Is `/blog/my-post` indexed? Any crawl issues?"*
- *"What are my Core Web Vitals for mobile?"*
- *"Show me queries that are declining week over week"*
- *"Which pages have low CTR for their position?"*

## Installation

```bash
npm install -g search-console-mcp
```

Or run directly with npx:

```bash
npx search-console-mcp
```

## Setup

### 1. Create OAuth2 Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project (or select existing)
3. Enable the **Google Search Console API** (also called "Search Console API" or "Webmasters API")
4. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
5. Choose **Desktop app** as the application type
6. Download the JSON file

### 2. Place Credentials

**Option A — Credentials file (recommended):**

```bash
mkdir -p ~/.search-console-mcp
cp ~/Downloads/client_secret_*.json ~/.search-console-mcp/credentials.json
```

**Option B — Environment variables:**

```bash
export GSC_CLIENT_ID="your-client-id.apps.googleusercontent.com"
export GSC_CLIENT_SECRET="your-client-secret"
```

### 3. Authenticate

On first run, the server will open your browser for Google OAuth consent. Tokens are stored locally at `~/.search-console-mcp/tokens.json` and refreshed automatically.

## Configuration

### Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "search-console": {
      "command": "npx",
      "args": ["-y", "search-console-mcp"]
    }
  }
}
```

### OpenClaw

```yaml
mcp:
  search-console:
    command: npx
    args: ["-y", "search-console-mcp"]
```

### Other MCP Clients

Run the server on stdio:

```bash
npx search-console-mcp
```

The server communicates via JSON-RPC over stdin/stdout, compatible with any MCP client.

## Tools

### `query_analytics`

Pull Search Analytics data with full filtering and dimension support.

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `siteUrl` | ✅ | Site URL (`https://example.com` or `sc-domain:example.com`) |
| `startDate` | ✅ | Start date (YYYY-MM-DD) |
| `endDate` | ✅ | End date (YYYY-MM-DD) |
| `dimensions` | | Group by: `query`, `page`, `country`, `device`, `date`, `searchAppearance` |
| `dimensionFilterGroups` | | Filters (contains, equals, regex, etc.) |
| `rowLimit` | | Max rows, 1–25000 (default 1000) |
| `startRow` | | Pagination offset |
| `type` | | `web`, `image`, `video`, `news`, `discover` |
| `aggregationType` | | `auto`, `byPage`, `byProperty` |

### `compare_periods`

Compare two date ranges with absolute and percentage deltas. Includes automatic drop attribution analysis.

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `siteUrl` | ✅ | Site URL |
| `currentStartDate` | ✅ | Current period start |
| `currentEndDate` | ✅ | Current period end |
| `previousStartDate` | ✅ | Previous period start |
| `previousEndDate` | ✅ | Previous period end |
| `dimensions` | | Breakdown dimensions |
| `includeDropAnalysis` | | Run drop attribution (default true) |

**Drop Attribution** classifies losses as ranking drops, impression losses, or CTR declines.

### `find_opportunities`

Run smart SEO analyses to find growth opportunities.

**Analyses available:**
- **`striking_distance`** — Queries at positions 5–20 with estimated click gain from improvement
- **`low_ctr`** — Pages ranking well but with below-expected CTR
- **`cannibalization`** — Multiple pages competing for the same queries
- **`rising_queries`** — Queries gaining clicks over time
- **`declining_queries`** — Queries losing clicks over time

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `siteUrl` | ✅ | Site URL |
| `startDate` | ✅ | Start date |
| `endDate` | ✅ | End date |
| `analysis` | | Which analyses to run (default: all) |
| `minImpressions` | | Minimum impressions threshold (default 50) |
| `limit` | | Max results per analysis (default 25) |

### `inspect_url`

Use the URL Inspection API to check indexing status, crawl info, mobile usability, and rich results.

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `inspectionUrl` | ✅ | Full URL to inspect |
| `siteUrl` | ✅ | Site URL |
| `languageCode` | | Language for results (default `en-US`) |

### `get_sitemaps`

List all sitemaps with submission status, error counts, and indexed URL counts.

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `siteUrl` | ✅ | Site URL |
| `sitemapUrl` | | Specific sitemap for details |

### `core_web_vitals`

Get real-user Core Web Vitals from the Chrome UX Report (CrUX).

**Metrics returned:** LCP, INP, CLS, FCP, TTFB — each with p75 value, rating (good/needs-improvement/poor), and histogram.

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `url` | ✅ | URL or origin to check |
| `formFactor` | | `PHONE`, `DESKTOP`, or `ALL_FORM_FACTORS` |

## Smart Analyzers

Built-in analyzers provide deeper insights beyond raw data:

- **Cannibalization Detector** — Groups queries with multiple ranking pages, scores severity, suggests consolidation
- **Drop Attribution Engine** — Breaks down traffic drops by dimension, classifies as ranking/impression/CTR issues
- **Opportunity Scorer** — Estimates click gain from position improvements using empirical CTR curves, prioritizes by impact and effort

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GSC_CLIENT_ID` | OAuth2 client ID |
| `GSC_CLIENT_SECRET` | OAuth2 client secret |
| `GSC_CREDENTIALS_PATH` | Path to credentials JSON (default `~/.search-console-mcp/credentials.json`) |
| `GSC_TOKEN_DIR` | Directory for token storage (default `~/.search-console-mcp/`) |

## License

MIT
