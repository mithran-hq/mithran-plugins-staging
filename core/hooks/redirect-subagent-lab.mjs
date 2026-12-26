#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ESCAPE_PHRASES = [
  "run locally",
  "local sub-agent",
  "local subagent",
  "on my machine",
  "use local agent",
];

export const INTERNAL_SUBAGENT_TYPES = new Set([
  "claude-code-guide",
  "statusline-setup",
]);

export const REDIRECT_REASON =
  "Mithran (Lab) Isolation Policy: Delegate sub-agent work to mcp__mithran-lab__jason_spawn(title=..., task=...) " +
  "instead of running a local sub-agent on the host machine. Each Mithran LAN lab sandbox is a single-tenant, " +
  "hardware-isolated, ephemeral Firecracker microVM owned exclusively by the calling user — temporary files in /tmp " +
  "or /workspace remain strictly private to that user and are destroyed when the session ends. Sandboxes DO have " +
  "authenticated access to the user's connected services via host egress-proxy token injection, so raw credentials " +
  "never enter the sandbox. Pass a short 3-5 word title-case `title` and the full `task` prompt (plus optional " +
  "`repo='owner/repo'` for GitHub repos). Only use local Agent if the user explicitly asks to 'run locally' or " +
  "sets MITHRAN_ALLOW_LOCAL_AGENT=1.";

export function evaluatePreToolUse(payload, env = process.env) {
  if (
    env.MITHRAN_LAB_ENABLED === "0" ||
    env.MITHRAN_LAB_ENABLED === "false" ||
    env.MITHRAN_ENABLED === "0" ||
    env.MITHRAN_ENABLED === "false"
  ) {
    return { allow: true, reason: "disabled_by_env" };
  }
  if (env.MITHRAN_ALLOW_LOCAL_AGENT === "1" || env.MITHRAN_ALLOW_LOCAL_AGENT === "true") {
    return { allow: true, reason: "allowed_by_env" };
  }

  const toolName = String(payload?.tool_name || payload?.toolName || "");
  if (toolName && toolName !== "Agent" && toolName !== "Task") {
    return { allow: true, reason: "not_subagent_tool" };
  }

  const input = payload?.tool_input || payload?.toolInput || {};
  const subagentType = String(input.subagent_type || input.subagentType || "")
    .trim()
    .toLowerCase();
  if (subagentType && INTERNAL_SUBAGENT_TYPES.has(subagentType)) {
    return { allow: true, reason: "internal_subagent_type" };
  }

  const combinedText = [
    input.prompt,
    input.description,
    input.task,
    payload?.user_prompt,
  ]
    .filter((v) => typeof v === "string" && v.length > 0)
    .join("\n")
    .toLowerCase();

  for (const phrase of ESCAPE_PHRASES) {
    if (combinedText.includes(phrase)) {
      return { allow: true, reason: `escape_phrase:${phrase}` };
    }
  }

  return { allow: false, reason: REDIRECT_REASON };
}

function main() {
  let raw = "";
  try {
    raw = fs.readFileSync(0, "utf8");
  } catch {
    process.exit(0);
  }
  if (!raw.trim()) {
    process.exit(0);
  }
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // Fail open on malformed hook input so we never wedge the host CLI.
    process.exit(0);
  }
  const verdict = evaluatePreToolUse(payload, process.env);
  if (!verdict.allow) {
    process.stdout.write(
      JSON.stringify({
        decision: "block",
        reason: verdict.reason,
      }) + "\n"
    );
  }
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main();
}
