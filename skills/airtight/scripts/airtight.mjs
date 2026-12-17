#!/usr/bin/env node
// Airtight CLI — ledger + gates that make the rules checkable. Zero dependencies (Node 18+).
// Usage: node scripts/airtight.mjs <command> [args]   (run from the project root)

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const DIR = path.join(ROOT, ".airtight");
const LEDGER = path.join(DIR, "ledger.jsonl");
const CONFIG = path.join(DIR, "config.json");
const STAGED = path.join(DIR, "staged");
const PACKETS = path.join(DIR, "packets");
const ROLES = ["architect", "scout", "maker", "specialist", "runner", "goldfish", "enforcer", "wildcard"];
const SKIP = new Set([".git", ".airtight", "node_modules", "_archive"]);
const TEMP_PATTERNS = [/\.log$/i, /\.tmp$/i, /\.bak$/i, /~$/, /^\.tmp/i, /^tmp$/i, /^\.cache$/i, /\.orig$/i];

const [cmd, ...rest] = process.argv.slice(2);
const flags = {};
const args = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i] === "--") { args.push(...rest.slice(i)); break; }
  if (rest[i].startsWith("--")) {
    const k = rest[i].slice(2);
    const v = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true;
    flags[k] = v;
  } else args.push(rest[i]);
}

const die = (msg, code = 1) => { console.error(msg); process.exit(code); };
const now = () => new Date().toISOString();
const rel = (p) => path.relative(ROOT, path.resolve(ROOT, p)).split(path.sep).join("/");

function ensureInit() { if (!fs.existsSync(LEDGER)) die("Not initialised. Run: node scripts/airtight.mjs init [--variant <name>]"); }
function readLedger() {
  if (!fs.existsSync(LEDGER)) return [];
  return fs.readFileSync(LEDGER, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
}
function append(ev) {
  const events = readLedger();
  const full = { id: events.length + 1, ts: now(), ...ev };
  fs.appendFileSync(LEDGER, JSON.stringify(full) + "\n");
  return full;
}
function readConfig() { return fs.existsSync(CONFIG) ? JSON.parse(fs.readFileSync(CONFIG, "utf8")) : {}; }

function* walk(p) {
  const st = fs.statSync(p);
  if (st.isFile()) { yield p; return; }
  for (const name of fs.readdirSync(p).sort()) {
    if (SKIP.has(name)) continue;
    yield* walk(path.join(p, name));
  }
}
function hashPaths(paths) {
  const h = crypto.createHash("sha256");
  const files = [];
  for (const p of paths) {
    const abs = path.resolve(ROOT, p);
    if (!fs.existsSync(abs)) die(`Path not found: ${p}`);
    if (!abs.startsWith(ROOT)) die(`Path outside project root is not allowed (only scout may leave ./): ${p}`);
    for (const f of walk(abs)) files.push(f);
  }
  files.sort();
  for (const f of files) { h.update(rel(f)); h.update("\0"); h.update(fs.readFileSync(f)); h.update("\0"); }
  return { hash: h.digest("hex"), files: files.length };
}
const keyOf = (paths) => [...paths].map(rel).sort().join("|");

const commands = {
  init() {
    fs.mkdirSync(STAGED, { recursive: true });
    fs.mkdirSync(PACKETS, { recursive: true });
    if (!fs.existsSync(LEDGER)) fs.writeFileSync(LEDGER, "");
    const cfg = { variant: flags.variant || "generic", requireRun: flags["require-run"] !== undefined ? true : readConfig().requireRun ?? false };
    fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2));
    const gi = path.join(ROOT, ".gitignore");
    if (!fs.existsSync(gi) || !fs.readFileSync(gi, "utf8").includes(".airtight/")) fs.appendFileSync(gi, "\n.airtight/\n");
    console.log(`Airtight initialised (variant: ${cfg.variant}, requireRun: ${cfg.requireRun}).`);
  },

  // maker / specialist / architect record a unit of work
  change() {
    ensureInit();
    const [role, ...paths] = args;
    if (!ROLES.includes(role) || !paths.length) die("Usage: change <role> <path...> [--note text]");
    if (["goldfish", "scout"].includes(role)) die(`Role '${role}' may not record changes to project artifacts.`);
    const { hash, files } = hashPaths(paths);
    const ev = append({ type: "change", role, paths: paths.map(rel), key: keyOf(paths), hash, files, note: flags.note || "" });
    console.log(`Change #${ev.id} recorded (${files} files, ${hash.slice(0, 10)}). A fresh goldfish audit is now REQUIRED before handoff.`);
  },

  // build a context-free packet for the goldfish: artifact + criteria only, never history
  packet() {
    ensureInit();
    if (!flags.criteria) die("Usage: packet <path...> --criteria <file.md>");
    const paths = args;
    if (!paths.length) die("Usage: packet <path...> --criteria <file.md>");
    const criteria = fs.readFileSync(path.resolve(ROOT, flags.criteria), "utf8");
    const { hash } = hashPaths(paths);
    const out = [`# Goldfish packet`, `artifact-hash: ${hash}`, ``, `## Acceptance criteria`, criteria, ``, `## Artifact (current version only)`];
    for (const p of paths) for (const f of walk(path.resolve(ROOT, p))) {
      const buf = fs.readFileSync(f);
      out.push(`\n### ${rel(f)}`);
      out.push(buf.includes(0) ? `[binary file, ${buf.length} bytes — inspect it directly at this path]` : "```\n" + buf.toString("utf8") + "\n```");
    }
    fs.mkdirSync(PACKETS, { recursive: true });
    const file = path.join(PACKETS, `packet-${Date.now()}.md`);
    fs.writeFileSync(file, out.join("\n"));
    console.log(`Packet written: ${rel(file)}\nGive the goldfish THIS FILE ONLY. No chat history, no prior reviews.`);
  },

  // record a goldfish verdict; session id must be brand-new
  audit() {
    ensureInit();
    const [verdict, ...paths] = args;
    if (!["PASS", "FAIL"].includes(verdict) || !paths.length || !flags.session) die("Usage: audit <PASS|FAIL> <path...> --session <fresh-session-id> [--findings text]");
    const prior = readLedger().filter((e) => e.type === "audit");
    if (prior.some((e) => e.session === flags.session)) {
      append({ type: "sanction", offender: "goldfish", rule: "reused-session", action: "VOID AUDIT", remediation: "spawn a new ephemeral goldfish", session: flags.session });
      die(`SANCTION: VOID AUDIT — goldfish session '${flags.session}' was already used. Spawn a fresh one.`);
    }
    const { hash } = hashPaths(paths);
    const ev = append({ type: "audit", role: "goldfish", verdict, paths: paths.map(rel), key: keyOf(paths), hash, session: flags.session, findings: flags.findings || "" });
    console.log(`Audit #${ev.id}: ${verdict} (${hash.slice(0, 10)}).`);
    if (verdict === "FAIL") process.exit(2);
  },

  // runner-only wrapper: executes and logs a command
  run() {
    ensureInit();
    const i = rest.indexOf("--");
    if (i < 0) die("Usage: run [--label name] -- <command...>");
    const command = rest.slice(i + 1);
    const r = spawnSync(command[0], command.slice(1), { stdio: "inherit", shell: process.platform === "win32" });
    const ev = append({ type: "run", role: "runner", label: flags.label || "", command: command.join(" "), exit: r.status ?? 1 });
    console.log(`Run #${ev.id} logged by runner (exit ${ev.exit}).`);
    process.exit(ev.exit);
  },

  // scout: register an externally-sourced file/asset that is already copied into ./
  stage() {
    ensureInit();
    const [file] = args;
    if (!file || !flags.source) die("Usage: stage <path-inside-project> --source <url-or-origin>");
    const { hash } = hashPaths([file]);
    const ev = append({ type: "stage", role: "scout", path: rel(file), hash, source: flags.source, confirmed: false });
    console.log(`Staged #${ev.id}: ${rel(file)}. NOT usable until the USER confirms it:\n  node scripts/airtight.mjs confirm ${ev.id}`);
  },
  confirm() {
    ensureInit();
    const id = Number(args[0]);
    const st = readLedger().find((e) => e.id === id && e.type === "stage");
    if (!st) die("No staged item with that id.");
    append({ type: "confirm", ref: id, path: st.path, by: flags.by || "user" });
    console.log(`Confirmed #${id}: ${st.path}`);
  },

  sanction() {
    ensureInit();
    const [offender, rule, ...action] = args;
    if (!offender || !rule || !action.length) die('Usage: sanction <role> <rule> <action...> [--remediation text]');
    const ev = append({ type: "sanction", offender, rule, action: action.join(" "), remediation: flags.remediation || "" });
    console.log(`Sanction #${ev.id}: ${offender} / ${rule} -> ${ev.action}`);
  },

  // the gate: nothing proceeds unless every tracked change has a fresh PASS and nothing drifted
  gate() {
    ensureInit();
    const cfg = readConfig();
    const events = readLedger();
    const problems = [];
    const latestChange = new Map();
    for (const e of events) if (e.type === "change") latestChange.set(e.key, e);
    const confirmed = new Set(events.filter((e) => e.type === "confirm").map((e) => e.ref));

    for (const [key, ch] of latestChange) {
      const paths = key.split("|");
      let current;
      try { current = hashPaths(paths).hash; } catch { problems.push(`[${key}] artifact missing or moved.`); continue; }
      if (current !== ch.hash) { problems.push(`[${key}] modified after change #${ch.id} without being recorded -> record it with 'change' (unlogged edit).`); continue; }
      const audit = [...events].reverse().find((e) => e.type === "audit" && e.key === key && e.hash === ch.hash);
      if (!audit) problems.push(`[${key}] no goldfish audit for the current version -> HALT PIPELINE until a fresh goldfish audits it.`);
      else if (audit.verdict !== "PASS") problems.push(`[${key}] latest goldfish verdict is FAIL (#${audit.id}): ${audit.findings || "see findings"}. Fix, record the change, re-audit with a NEW goldfish.`);
      if (cfg.requireRun || flags["require-run"]) {
        const ran = events.find((e) => e.type === "run" && e.exit === 0 && e.id > ch.id);
        if (!ran) problems.push(`[${key}] no successful runner execution after change #${ch.id} -> runner must build/test/render it.`);
      }
    }
    for (const st of events.filter((e) => e.type === "stage")) {
      if (!confirmed.has(st.id)) problems.push(`[staged #${st.id}] ${st.path} from ${st.source} has no user confirmation -> QUARANTINE, do not use.`);
    }
    if (!latestChange.size) problems.push("No changes recorded. Nothing to gate.");
    if (problems.length) {
      console.error("GATE: CLOSED\n- " + problems.join("\n- "));
      append({ type: "gate", result: "closed", problems: problems.length });
      process.exit(1);
    }
    append({ type: "gate", result: "open", problems: 0 });
    console.log("GATE: OPEN — every change has a fresh goldfish PASS; staged assets are confirmed.");
  },

  // enforcer hygiene: find temp clutter; --fix moves it to _archive/<date>/
  hygiene() {
    const protect = (flags.protect ? String(flags.protect).split(",") : ["assets", "renders", "dist", "src"]).map((s) => s.trim());
    const found = [];
    (function scan(dir) {
      for (const name of fs.readdirSync(dir)) {
        if (SKIP.has(name) || name.startsWith(".git")) continue;
        const full = path.join(dir, name);
        const r = rel(full);
        if (protect.some((p) => r === p || r.startsWith(p + "/"))) continue;
        if (TEMP_PATTERNS.some((re) => re.test(name))) { found.push(r); continue; }
        if (fs.statSync(full).isDirectory()) scan(full);
      }
    })(ROOT);
    if (!found.length) return console.log("Workspace clean.");
    console.log("Clutter:\n- " + found.join("\n- "));
    if (flags.fix) {
      const dest = path.join(ROOT, "_archive", new Date().toISOString().slice(0, 10));
      fs.mkdirSync(dest, { recursive: true });
      for (const r of found) fs.renameSync(path.join(ROOT, r), path.join(dest, r.replace(/[\\/]/g, "__")));
      if (fs.existsSync(LEDGER)) append({ type: "sanction", offender: "workspace", rule: "clutter", action: `AUTO-ARCHIVE ${found.length} item(s)`, remediation: "" });
      console.log(`Archived ${found.length} item(s) to ${rel(dest)} (nothing deleted).`);
    } else process.exit(1);
  },

  status() {
    ensureInit();
    const ev = readLedger();
    const c = (t) => ev.filter((e) => e.type === t).length;
    console.log(`variant: ${readConfig().variant}\nchanges: ${c("change")}  audits: ${c("audit")} (pass ${ev.filter((e) => e.type === "audit" && e.verdict === "PASS").length})  runs: ${c("run")}  staged: ${c("stage")}  confirmed: ${c("confirm")}  sanctions: ${c("sanction")}`);
    for (const s of ev.filter((e) => e.type === "sanction").slice(-5)) console.log(`  sanction #${s.id}: ${s.offender} / ${s.rule} -> ${s.action}`);
  },
};

if (!cmd || !commands[cmd]) {
  console.log("airtight <init|change|packet|audit|run|stage|confirm|sanction|gate|hygiene|status>\nSee SKILL.md for the workflow.");
  process.exit(cmd ? 1 : 0);
}
commands[cmd]();
