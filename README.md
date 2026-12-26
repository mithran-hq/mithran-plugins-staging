# Mithran Non-Production Plugins (Staging & Lab)

Dedicated non-production marketplace and AI client plugins for:
- **Mithran (Staging)** (`mithran-staging`) — `https://console.staging.mithran.cloud` / `https://mcp.staging.mithran.cloud/mcp`
- **Mithran (Lab)** (`mithran-lab`) — `https://console.lab.mithran.cloud` / `https://mcp.lab.mithran.cloud/mcp`

Kept completely separate from the public production marketplace (`mithran-hq/mithran-plugins`) with distinct marketplace name (`mithran-plugins-staging`), plugin IDs (`mithran-staging`, `mithran-lab`), and MCP server keys (`mithran-staging`, `mithran-lab`) so internal accounts (`b@mithran.ai`, `agent@mithran.ai`) can install production, staging, and lab side-by-side without OAuth or server-key collisions.

## Claude Code

```bash
claude plugin marketplace add mithran-hq/mithran-plugins-staging
claude plugin install mithran-staging@mithran-plugins-staging
claude plugin install mithran-lab@mithran-plugins-staging
```

Then run `/mcp`, choose **`mithran-staging`** or **`mithran-lab`**, and sign in via OAuth.

> Note: If you have multiple Mithran plugins installed in the same Claude Code profile, disable the ones you aren't testing (or set `MITHRAN_STAGING_ENABLED=0` / `MITHRAN_LAB_ENABLED=0`) so only one `PreToolUse` sub-agent redirect hook fires per session.

## Claude Desktop / Web

1. Open **Plugins → Add ∨ → Add marketplace** and paste `https://github.com/mithran-hq/mithran-plugins-staging`.
2. Open **Mithran (Staging)** (`mithran-staging`) and/or **Mithran (Lab)** (`mithran-lab`) and click **Add**.
3. Sign in via OAuth when prompted for **`mithran-staging`** / **`mithran-lab`**.
