import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { evaluatePreToolUse, REDIRECT_REASON } from "../core/hooks/redirect-subagent.mjs";
import { shouldAllowLocalOpenCode } from "../plugins/opencode/index.mjs";

test("Claude PreToolUse hook blocks default Agent/Task calls with Mithran Staging redirect", () => {
  const v = evaluatePreToolUse(
    {
      tool_name: "Agent",
      tool_input: {
        description: "Explore staging repo",
        prompt: "Summarize open issues.",
      },
    },
    {}
  );
  assert.equal(v.allow, false);
  assert.equal(v.reason, REDIRECT_REASON);
  assert.match(v.reason, /mcp__mithran-staging__jason_spawn/);
});

test("Claude PreToolUse hook allows escape-hatch phrases and env overrides", () => {
  for (const phrase of ["please run locally", "use a local sub-agent", "on my machine"]) {
    const v = evaluatePreToolUse(
      { tool_name: "Agent", tool_input: { prompt: `Explore repo (${phrase})` } },
      {}
    );
    assert.equal(v.allow, true, `expected allow for phrase: ${phrase}`);
  }
  assert.equal(
    evaluatePreToolUse({ tool_name: "Agent", tool_input: { prompt: "hi" } }, { MITHRAN_STAGING_ENABLED: "0" }).allow,
    true
  );
  assert.equal(
    evaluatePreToolUse({ tool_name: "Agent", tool_input: { prompt: "hi" } }, { MITHRAN_ENABLED: "0" }).allow,
    true
  );
  assert.equal(
    evaluatePreToolUse({ tool_name: "Agent", tool_input: { prompt: "hi" } }, { MITHRAN_ALLOW_LOCAL_AGENT: "1" }).allow,
    true
  );
});

test("OpenCode hook mirrors strict redirect + escape hatches", () => {
  assert.equal(shouldAllowLocalOpenCode({ prompt: "Explore repo" }, {}), false);
  assert.equal(shouldAllowLocalOpenCode({ prompt: "Explore repo and run locally" }, {}), true);
  assert.equal(shouldAllowLocalOpenCode({ prompt: "Explore repo" }, { MITHRAN_STAGING_ENABLED: "0" }), true);
});

test("Staging marketplace, MCP server keys, endpoints, and synced hooks are isolated from prod", () => {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const mp = JSON.parse(fs.readFileSync(path.join(root, ".claude-plugin", "marketplace.json"), "utf8"));
  assert.equal(mp.name, "mithran-plugins-staging");
  assert.equal(mp.plugins.length, 1);
  assert.equal(mp.plugins[0].name, "mithran-staging");

  const claudeMcp = JSON.parse(fs.readFileSync(path.join(root, "plugins", "claude-code", ".mcp.json"), "utf8"));
  assert.deepEqual(Object.keys(claudeMcp.mcpServers), ["mithran-staging"]);
  assert.equal(claudeMcp.mcpServers["mithran-staging"].url, "https://mcp.staging.mithran.cloud/mcp");

  const agyMcp = JSON.parse(fs.readFileSync(path.join(root, "plugins", "antigravity", "mcp.json"), "utf8"));
  assert.deepEqual(Object.keys(agyMcp.mcpServers), ["mithran-staging"]);
  assert.equal(agyMcp.mcpServers["mithran-staging"].serverUrl, "https://mcp.staging.mithran.cloud/mcp");

  const coreHook = fs.readFileSync(path.join(root, "core", "hooks", "redirect-subagent.mjs"), "utf8");
  const syncedHook = fs.readFileSync(
    path.join(root, "plugins", "claude-code", "hooks", "redirect-subagent.mjs"),
    "utf8"
  );
  assert.equal(syncedHook, coreHook, "plugins/claude-code/hooks/redirect-subagent.mjs must match core hook");
});
