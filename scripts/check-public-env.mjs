#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const allow = new Set([
  "NEXT_PUBLIC_API_URL",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_VAPID_PUBLIC_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_STELLAR_NETWORK",
  "NEXT_PUBLIC_STELLAR_RPC_URL",
  "NEXT_PUBLIC_STELLAR_HORIZON_URL",
  "NEXT_PUBLIC_ESCROW_CONTRACT_ID",
  "NEXT_PUBLIC_XLM_TOKEN_ID",
  "NEXT_PUBLIC_ESCROW_FEE_BPS",
]);

const skipDirs = new Set(["node_modules", ".git", ".next", "storybook-static"]);

const forbiddenRe = /process\.env\.(NEXT_PUBLIC_[A-Z0-9_]+)/g;

function walk(dir, out) {
  for (const name of fs.readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|js|mjs|cjs)$/.test(name)) out.push(p);
  }
}

function main() {
  const files = [];
  walk(path.join(root, "src"), files);
  const bad = [];
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    let m;
    while ((m = forbiddenRe.exec(text)) !== null) {
      const name = m[1];
      if (!allow.has(name)) {
        bad.push(`${path.relative(root, file)}: unexpected ${name}`);
      }
    }
  }
  if (bad.length) {
    console.error("Disallowed NEXT_PUBLIC_* usage:\n" + bad.join("\n"));
    process.exit(1);
  }
  console.log("check-public-env: OK");
}

main();