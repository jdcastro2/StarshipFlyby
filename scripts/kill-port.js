#!/usr/bin/env node
// Free up the dev port (3000) before launching Next + Electron.
// Defensive: ignores all errors; never aborts the npm script chain.
const { execFileSync } = require("node:child_process");

const port = process.argv[2] || "3000";

function safeRun(file, args) {
  try {
    return execFileSync(file, args, { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "";
  }
}

const pids = safeRun("lsof", ["-ti", `tcp:${port}`]).split(/\s+/).filter(Boolean);

if (pids.length === 0) {
  console.log(`[kill-port] :${port} is free.`);
  process.exit(0);
}

for (const pid of pids) {
  console.log(`[kill-port] killing PID ${pid} on :${port}`);
  safeRun("kill", ["-9", pid]);
}
