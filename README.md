# Mithran (Staging) Plugins

Dedicated staging marketplace and AI client plugins for **Mithran (Staging)** (`https://console.staging.mithran.cloud` / `https://mcp.staging.mithran.cloud/mcp`).

Kept completely separate from the public production marketplace (`mithran-hq/mithran-plugins`) with distinct marketplace name (`mithran-plugins-staging`), plugin ID (`mithran-staging`), and MCP server key (`mithran-staging`) so internal accounts (`b@mithran.ai`, `agent@mithran.ai`) can install both production and staging side-by-side without OAuth or server-key collisions.

## Claude Code

```bash
claude plugin marketplace add mithran-hq/mithran-plugins-staging
claude plugin install mithran-staging@mithran-plugins-staging
```

Then run `/mcp`, choose **`mithran-staging`**, and sign in via OAuth.

> Note: If you also have production `mithran@mithran-plugins` installed in the same Claude Code profile, disable whichever plugin you aren't testing (or set `MITHRAN_STAGING_ENABLED=0`) so only one `PreToolUse` sub-agent redirect hook fires per session.

## Claude Desktop / Web

1. Open **Plugins → Add ∨ → Add marketplace** and paste `https://github.com/mithran-hq/mithran-plugins-staging`.
2. Open **Mithran (Staging)** (`mithran-staging`) and click **Add**.
3. Sign in via OAuth when prompted for **`mithran-staging`**.
