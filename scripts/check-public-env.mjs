#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

/**
 * Guards the public environment surface.
 *
 * `NEXT_PUBLIC_*` values are inlined into the browser bundle at build time, so
 * every one of them must be public by design and documented in `.env.example`.
 * A value that looks like a secret — a service-role key, a private key or a
 * password — must never carry the prefix, and must never be imported from a
 * `"use client"` module.
 */
const root = process.cwd();
const envExamplePath = path.join(root, ".env.example");
const targets = ["src", "next.config.ts"];
const skipped = new Set(["node_modules", ".git", ".next", "coverage"]);
const sourceFile = /\.(?:[cm]?[jt]sx?)$/;
const publicName = /NEXT_PUBLIC_[A-Z0-9_]+/g;
const secretEnv = /process\.env\.([A-Z0-9_]*(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|PASSWORD)[A-Z0-9_]*)/g;
const clientDirective = /^\s*["']use client["']\s*;?/m;
const forbiddenFragments = ["SECRET", "SERVICE_ROLE", "PRIVATE_KEY", "PASSWORD"];

function walk(target, out) {
  if (!fs.existsSync(target)) return;
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(target)) {
      if (skipped.has(name)) continue;
      walk(path.join(target, name), out);
    }
    return;
  }
  if (sourceFile.test(target)) out.push(target);
}

function documentedPublicNames() {
  const text = fs.readFileSync(envExamplePath, "utf8");
  return new Set(
    [...text.matchAll(/^\s*([A-Z0-9_]+)\s*=/gm)]
      .map((match) => match[1])
      .filter((name) => name.startsWith("NEXT_PUBLIC_")),
  );
}

const files = [];
for (const target of targets) walk(path.join(root, target), files);

const documented = documentedPublicNames();
const used = new Set();
const problems = [];

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file);

  for (const name of text.match(publicName) ?? []) used.add(name);

  for (const [, name] of text.matchAll(secretEnv)) {
    if (name.startsWith("NEXT_PUBLIC_")) {
      problems.push(`${relative}: ${name} is public but looks like a secret`);
    }
  }

  if (clientDirective.test(text) && text.includes("SUPABASE_SERVICE_ROLE_KEY")) {
    problems.push(`${relative}: server-only SUPABASE_SERVICE_ROLE_KEY is referenced from a client module`);
  }
}

for (const name of used) {
  if (!documented.has(name)) {
    problems.push(`.env.example: ${name} is used but not documented`);
  }
  if (forbiddenFragments.some((fragment) => name.includes(fragment))) {
    problems.push(`.env.example: ${name} looks like a secret and cannot be public`);
  }
}

if (problems.length > 0) {
  console.error("check-public-env: public environment check failed");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`check-public-env: OK (${used.size} public variables documented)`);
