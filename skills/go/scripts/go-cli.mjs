#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const PHASES = new Set([
  "brainstorming",
  "awaiting_approval",
  "planned",
  "executing",
  "pending_review",
  "pending_archive",
  "archived",
]);
const SIZES = new Set(["S", "M", "L"]);
const REVIEWS = new Set(["pending", "passed", "skipped_by_user"]);
const IGNORE_DIRS = new Set([
  ".git",
  ".go",
  ".codegraph",
  "node_modules",
  "dist",
  "build",
  "bin",
  "obj",
  ".venv",
  "venv",
  "__pycache__",
  ".next",
  "target",
]);
const PROJECT_MARKERS = new Set([
  ".git",
  ".go",
  "package.json",
  "pyproject.toml",
  "Cargo.toml",
  "go.mod",
  "pom.xml",
  "build.gradle",
  "build.gradle.kts",
  "Makefile",
  "CMakeLists.txt",
]);

const DEFAULT_MEMORY_TEMPLATE = `# Workspace Memory

Durable folder-level knowledge (project aliases, agreed domain terms, workspace rules, environment gotchas).
Updated deliberately; distinct from DECISIONS.md (task evolution history).
Never store secrets, tokens, passwords, or sensitive credentials here.

## Project Aliases & Terms

<!-- Example: - \`web\`: \`./frontend-app\` (React + Vite) -->
<!-- Example: - \`Prescription\`: immutable domain aggregate in Billing context -->

## Workspace Rules

<!-- Example: - Always build Release config before running integration tests -->

## Environment & Gotchas

<!-- Example: - Local DB runs on port 5433 -->
`;

const DEFAULT_DECISIONS_TEMPLATE = `# Decisions & Archive Lineage

Newest entries appear first. Before modifying an existing capability, check the latest entry here (e.g. A1 rather than A) and read its archived \`SUMMARY.md\` if deeper context is needed.
`;

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function fail(message, code = 1) {
  process.stderr.write(`Error: ${message}\n`);
  process.exit(code);
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  fs.renameSync(tmp, filePath);
}

function hasProjectMarker(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir);
  } catch {
    return false;
  }
  return entries.some(
    (name) =>
      PROJECT_MARKERS.has(name) ||
      name.endsWith(".sln") ||
      name.endsWith(".csproj")
  );
}

function isEmptyWorkspace(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir);
  } catch {
    return true;
  }
  const meaningful = entries.filter(
    (name) =>
      name !== ".git" &&
      name !== ".go" &&
      name !== ".DS_Store" &&
      name !== "Thumbs.db"
  );
  return meaningful.length === 0;
}

function detectChildProjects(root) {
  let entries;
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    return [];
  }
  const projects = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || IGNORE_DIRS.has(entry.name) || entry.name.startsWith(".")) {
      continue;
    }
    const fullPath = path.join(root, entry.name);
    if (hasProjectMarker(fullPath)) {
      projects.push({
        name: entry.name,
        path: fullPath,
        hasGo: fs.existsSync(path.join(fullPath, ".go")),
        hasCodegraph: fs.existsSync(path.join(fullPath, ".codegraph")),
      });
    }
  }
  return projects;
}

function detectCodegraph(root) {
  let available = false;
  try {
    const cmd = process.platform === "win32" ? "where" : "which";
    execFileSync(cmd, ["codegraph"], {
      stdio: "ignore",
      timeout: 2000,
    });
    available = true;
  } catch {
    available = false;
  }
  return {
    available,
    initialized: fs.existsSync(path.join(root, ".codegraph")),
  };
}

function attentionFor(state) {
  switch (state.phase) {
    case "pending_review":
      return "Review pending: run /go-review (or confirm explicit skip)";
    case "pending_archive":
      return "Archive pending (mandatory): run /go-archive";
    case "awaiting_approval":
      return "Design ready: waiting for user approval";
    case "executing":
    case "planned":
      return "In progress: ready to resume with /go-run";
    case "brainstorming":
      return "Brainstorming incomplete: continue with /go-new";
    default:
      return "";
  }
}

function scanActiveTasksInGoDir(goDir, scopeLabel) {
  const activeDir = path.join(goDir, "active");
  if (!fs.existsSync(activeDir)) return [];
  const tasks = [];
  for (const entry of fs.readdirSync(activeDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const taskDir = path.join(activeDir, entry.name);
    const statePath = path.join(taskDir, "state.json");
    const state = readJsonSafe(statePath);
    if (!state) {
      tasks.push({
        scope: scopeLabel,
        topic: entry.name,
        phase: "unknown",
        size: "?",
        reviewStatus: "unknown",
        project: null,
        supersedes: null,
        done: 0,
        total: 0,
        updatedAt: null,
        attention: "Missing or invalid state.json",
        dir: taskDir,
      });
      continue;
    }
    tasks.push({
      scope: scopeLabel,
      topic: state.topic || entry.name,
      phase: state.phase || "unknown",
      size: state.size || "M",
      reviewStatus: state.reviewStatus || "pending",
      project: state.project || null,
      supersedes: state.supersedes || null,
      done: state.tasks?.done ?? 0,
      total: state.tasks?.total ?? 0,
      updatedAt: state.updatedAt || null,
      attention: attentionFor(state),
      dir: taskDir,
    });
  }
  return tasks;
}

function countArchived(goDir) {
  const archiveDir = path.join(goDir, "archive");
  if (!fs.existsSync(archiveDir)) return 0;
  return fs
    .readdirSync(archiveDir, { withFileTypes: true })
    .filter((e) => e.isDirectory()).length;
}

function inspectDecisions(goDir, scopeLabel) {
  const filePath = path.join(goDir, "DECISIONS.md");
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, "utf8");
  const headings = content
    .split(/\r?\n/)
    .filter((line) => line.startsWith("## "))
    .map((line) => line.slice(3).trim());
  return {
    scope: scopeLabel,
    path: filePath,
    entries: headings.length,
    recent: headings.slice(0, 5),
  };
}

function inspectMemoryFiles(root, childProjects) {
  const found = [];
  const seen = new Set();
  const addIfExists = (dir, scopeLabel) => {
    const filePath = path.join(dir, ".go", "MEMORY.md");
    const norm = path.resolve(filePath);
    if (seen.has(norm) || !fs.existsSync(norm)) return;
    seen.add(norm);
    const lines = fs.readFileSync(norm, "utf8").split(/\r?\n/).length;
    found.push({ scope: scopeLabel, path: norm, lines });
  };

  // Up to 2 ancestor levels for parent multi-project memory
  let cur = path.dirname(root);
  for (let depth = 1; depth <= 2; depth++) {
    if (!cur || cur === path.dirname(cur)) break;
    addIfExists(cur, `parent-${depth}`);
    cur = path.dirname(cur);
  }
  addIfExists(root, "root");
  for (const proj of childProjects) {
    addIfExists(proj.path, `child:${proj.name}`);
  }
  return found;
}

function buildProbeData(root) {
  const resolvedRoot = path.resolve(root);
  const childProjects = detectChildProjects(resolvedRoot);
  const rootHasMarker = hasProjectMarker(resolvedRoot);
  const isMultiProject =
    childProjects.length >= 2 || (childProjects.length >= 1 && !rootHasMarker);

  const rootGo = path.join(resolvedRoot, ".go");
  const activeTasks = [...scanActiveTasksInGoDir(rootGo, "root")];
  const decisions = [];
  const rootDec = inspectDecisions(rootGo, "root");
  if (rootDec) decisions.push(rootDec);

  let archivedCount = countArchived(rootGo);
  for (const proj of childProjects) {
    const childGo = path.join(proj.path, ".go");
    if (!fs.existsSync(childGo)) continue;
    activeTasks.push(...scanActiveTasksInGoDir(childGo, `child:${proj.name}`));
    archivedCount += countArchived(childGo);
    const dec = inspectDecisions(childGo, `child:${proj.name}`);
    if (dec) decisions.push(dec);
  }

  return {
    root: resolvedRoot,
    isEmpty: isEmptyWorkspace(resolvedRoot),
    isMultiProject,
    projects: childProjects,
    codegraph: detectCodegraph(resolvedRoot),
    memory: inspectMemoryFiles(resolvedRoot, childProjects),
    decisions,
    activeTasks,
    archivedCount,
  };
}

function formatStatusTable(data) {
  const lines = [];
  lines.push(`Workspace: ${data.root}`);
  lines.push(
    `Mode: ${data.isEmpty ? "empty (greenfield)" : data.isMultiProject ? `multi-project (${data.projects.length} repos)` : "single-project"} | CodeGraph: ${data.codegraph.available ? (data.codegraph.initialized ? "ready" : "installed (not init)") : "not installed"} | Archived: ${data.archivedCount}`
  );
  if (data.memory.length > 0) {
    lines.push(
      `Memory: ${data.memory.map((m) => `${m.scope} (${m.lines}L)`).join(", ")}`
    );
  }
  lines.push("");
  if (data.activeTasks.length === 0) {
    lines.push("Active tasks: none (all clear).");
  } else {
    lines.push("| Scope | Topic | Size | Phase | Review | Tasks | Next Action |");
    lines.push("| :--- | :--- | :---: | :--- | :--- | :---: | :--- |");
    for (const t of data.activeTasks) {
      const progress = t.total > 0 ? `${t.done}/${t.total}` : "-";
      lines.push(
        `| ${t.scope} | ${t.topic} | ${t.size} | ${t.phase} | ${t.reviewStatus} | ${progress} | ${t.attention} |`
      );
    }
  }
  const allRecent = data.decisions.flatMap((d) =>
    d.recent.map((title) => `[${d.scope}] ${title}`)
  );
  if (allRecent.length > 0) {
    lines.push("");
    lines.push("Recent archived decisions:");
    for (const item of allRecent.slice(0, 5)) {
      lines.push(`- ${item}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

function validateTopic(topic) {
  if (!topic || typeof topic !== "string") {
    fail("Topic name is required (English kebab-case, 1-10 words).");
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(topic)) {
    fail(
      `Invalid topic "${topic}". Use lowercase English kebab-case (e.g. "add-oauth-login").`
    );
  }
  const words = topic.split("-");
  if (words.length > 10) {
    fail(
      `Topic "${topic}" has ${words.length} words; maximum is 10 words.`
    );
  }
}

function ensureGoScaffold(goDir) {
  fs.mkdirSync(path.join(goDir, "active"), { recursive: true });
  fs.mkdirSync(path.join(goDir, "archive"), { recursive: true });
  const memoryPath = path.join(goDir, "MEMORY.md");
  if (!fs.existsSync(memoryPath)) {
    fs.writeFileSync(memoryPath, DEFAULT_MEMORY_TEMPLATE, "utf8");
  }
  const decisionsPath = path.join(goDir, "DECISIONS.md");
  if (!fs.existsSync(decisionsPath)) {
    fs.writeFileSync(decisionsPath, DEFAULT_DECISIONS_TEMPLATE, "utf8");
  }
}

function cmdInit(positional, flags) {
  const topic = positional[0];
  validateTopic(topic);
  const size = (flags.size || "M").toUpperCase();
  if (!SIZES.has(size)) fail(`Invalid --size "${size}". Use S, M, or L.`);

  const root = path.resolve(flags.root || process.cwd());
  const goDir = path.join(root, ".go");
  ensureGoScaffold(goDir);

  const taskDir = path.join(goDir, "active", topic);
  if (fs.existsSync(taskDir)) {
    fail(`Active task "${topic}" already exists at ${taskDir}.`);
  }
  fs.mkdirSync(taskDir, { recursive: true });

  const now = new Date().toISOString();
  const state = {
    schemaVersion: 1,
    topic,
    size,
    phase: "brainstorming",
    reviewStatus: "pending",
    project: flags.project || null,
    supersedes: flags.supersedes || null,
    tasks: { done: 0, total: 0 },
    lastAgent: flags.agent || null,
    createdAt: now,
    updatedAt: now,
  };
  writeJsonAtomic(path.join(taskDir, "state.json"), state);
  process.stdout.write(`${JSON.stringify({ dir: taskDir, state }, null, 2)}\n`);
}

function cmdUpdate(positional, flags) {
  const topic = positional[0];
  if (!topic) fail("Topic name is required.");
  const root = path.resolve(flags.root || process.cwd());
  const statePath = path.join(root, ".go", "active", topic, "state.json");
  const state = readJsonSafe(statePath);
  if (!state) fail(`Active task "${topic}" not found at ${statePath}.`);

  if (flags.phase) {
    if (!PHASES.has(flags.phase)) {
      fail(`Invalid --phase "${flags.phase}". Allowed: ${[...PHASES].join(", ")}`);
    }
    state.phase = flags.phase;
  }
  if (flags.size) {
    const s = String(flags.size).toUpperCase();
    if (!SIZES.has(s)) fail(`Invalid --size "${s}". Use S, M, or L.`);
    state.size = s;
  }
  if (flags.review) {
    if (!REVIEWS.has(flags.review)) {
      fail(`Invalid --review "${flags.review}". Allowed: ${[...REVIEWS].join(", ")}`);
    }
    state.reviewStatus = flags.review;
  }
  if (flags.done !== undefined) state.tasks.done = Number(flags.done);
  if (flags.total !== undefined) state.tasks.total = Number(flags.total);
  if (flags.project !== undefined) state.project = flags.project;
  if (flags.supersedes !== undefined) state.supersedes = flags.supersedes;
  if (flags.agent !== undefined) state.lastAgent = flags.agent;
  state.updatedAt = new Date().toISOString();

  writeJsonAtomic(statePath, state);
  process.stdout.write(`${JSON.stringify(state, null, 2)}\n`);
}

function extractSection(markdown, headingPatterns) {
  const lines = markdown.split(/\r?\n/);
  let capturing = false;
  const body = [];
  for (const line of lines) {
    const match = line.match(/^##\s+(.+)$/);
    if (match) {
      if (capturing) break;
      const title = match[1].trim().toLowerCase();
      if (headingPatterns.some((p) => title.includes(p))) {
        capturing = true;
      }
      continue;
    }
    if (capturing) body.push(line);
  }
  return body.join("\n").trim();
}

function compactText(text, maxLines = 4) {
  const cleaned = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, maxLines);
  return cleaned.join(" ");
}

function cmdArchive(positional, flags) {
  const topic = positional[0];
  if (!topic) fail("Topic name is required.");
  const root = path.resolve(flags.root || process.cwd());
  const goDir = path.join(root, ".go");
  const activeDir = path.join(goDir, "active", topic);
  const statePath = path.join(activeDir, "state.json");
  const state = readJsonSafe(statePath);
  if (!state) fail(`Active task "${topic}" not found at ${statePath}.`);

  if (state.reviewStatus === "pending" && !flags.force) {
    fail(
      `Code review is still pending for "${topic}". Run /go-review first, or explicitly mark --review skipped_by_user after user confirmation.`,
      2
    );
  }

  const summaryPath = path.join(activeDir, "SUMMARY.md");
  if (!fs.existsSync(summaryPath)) {
    fail(
      `Missing ${summaryPath}. Write SUMMARY.md with ## Background, ## Approach, and ## Conclusion before archiving.`,
      3
    );
  }

  const summaryMd = fs.readFileSync(summaryPath, "utf8");
  const background = extractSection(summaryMd, ["background", "背景"]);
  const approach = extractSection(summaryMd, ["approach", "design", "方案"]);
  const conclusion = extractSection(summaryMd, ["conclusion", "changes", "result", "结论", "修改"]);
  if (!background || !approach || !conclusion) {
    fail(
      "SUMMARY.md must contain non-empty sections for Background, Approach, and Conclusion.",
      3
    );
  }

  const datePrefix = new Date().toISOString().slice(0, 10);
  const archiveBase = path.join(goDir, "archive");
  fs.mkdirSync(archiveBase, { recursive: true });
  let destName = `${datePrefix}-${topic}`;
  let suffix = 2;
  while (fs.existsSync(path.join(archiveBase, destName))) {
    destName = `${datePrefix}-${topic}-${suffix++}`;
  }
  const destDir = path.join(archiveBase, destName);
  const relArchivePath = `.go/archive/${destName}/SUMMARY.md`;

  const supersedes = flags.supersedes || state.supersedes || null;
  const now = new Date().toISOString();
  state.phase = "archived";
  state.archivedAt = now;
  state.updatedAt = now;
  state.supersedes = supersedes;
  state.archivePath = relArchivePath;
  writeJsonAtomic(statePath, state);

  fs.renameSync(activeDir, destDir);

  // Prepend structured entry to .go/DECISIONS.md (newest on top)
  ensureGoScaffold(goDir);
  const decisionsPath = path.join(goDir, "DECISIONS.md");
  const existing = fs.readFileSync(decisionsPath, "utf8");
  const metaBits = [
    `Review: \`${state.reviewStatus}\``,
    state.project ? `Project: \`${state.project}\`` : null,
    supersedes ? `Supersedes: \`${supersedes}\`` : null,
    `Archive: \`${relArchivePath}\``,
  ].filter(Boolean);

  const entry = [
    `## ${datePrefix} | ${topic}`,
    `- **Meta**: ${metaBits.join(" | ")}`,
    `- **Background**: ${compactText(background)}`,
    `- **Approach**: ${compactText(approach)}`,
    `- **Conclusion**: ${compactText(conclusion)}`,
    "",
  ].join("\n");

  const firstEntryIdx = existing.indexOf("\n## ");
  const updatedDecisions =
    firstEntryIdx === -1
      ? `${existing.trimEnd()}\n\n${entry}`
      : `${existing.slice(0, firstEntryIdx)}\n\n${entry}${existing.slice(firstEntryIdx + 1)}`;
  fs.writeFileSync(decisionsPath, updatedDecisions, "utf8");

  process.stdout.write(
    `${JSON.stringify({ archivedTo: destDir, decisionsUpdated: decisionsPath, state }, null, 2)}\n`
  );
}

function cmdMemory(positional, flags) {
  const action = positional[0] || "show";
  const root = path.resolve(flags.root || process.cwd());
  if (action === "show") {
    const childProjects = detectChildProjects(root);
    const files = inspectMemoryFiles(root, childProjects);
    if (files.length === 0) {
      process.stdout.write("No .go/MEMORY.md found in this workspace or parent folders.\n");
      return;
    }
    for (const f of files) {
      process.stdout.write(`=== [${f.scope}] ${f.path} ===\n`);
      process.stdout.write(`${fs.readFileSync(f.path, "utf8").trimEnd()}\n\n`);
    }
    return;
  }

  if (action === "add") {
    const text = flags.text;
    if (!text) fail("Provide --text \"<memory item>\" to add.");
    const section = flags.section || "Workspace Rules";
    const goDir = path.join(root, ".go");
    ensureGoScaffold(goDir);
    const memPath = path.join(goDir, "MEMORY.md");
    let content = fs.readFileSync(memPath, "utf8");
    const bullet = `- ${text.trim()}`;
    if (content.includes(bullet)) {
      process.stdout.write(`Already present in ${memPath}\n`);
      return;
    }
    const header = `## ${section}`;
    const idx = content.indexOf(header);
    if (idx === -1) {
      content = `${content.trimEnd()}\n\n${header}\n\n${bullet}\n`;
    } else {
      const afterHeader = idx + header.length;
      const nextSection = content.indexOf("\n## ", afterHeader);
      if (nextSection === -1) {
        content = `${content.trimEnd()}\n${bullet}\n`;
      } else {
        content = `${content.slice(0, nextSection).trimEnd()}\n${bullet}\n${content.slice(nextSection)}`;
      }
    }
    fs.writeFileSync(memPath, content, "utf8");
    process.stdout.write(`Added to ${memPath} under "${section}"\n`);
    return;
  }

  fail(`Unknown memory action "${action}". Use "show" or "add".`);
}

function printHelp() {
  process.stdout.write(`go-cli.mjs — Zero-dependency state engine for the "go" workflow skill

Commands:
  probe [--root <dir>] [--table]         Single-call workspace, CodeGraph, memory & active task probe
  status [--root <dir>] [--json]         Compact status table of active tasks & recent decisions
  init <topic> [options]                 Initialize .go/active/<topic> (kebab-case, <=10 words)
    --size S|M|L --project <rel> --supersedes <prev> --agent <name> --root <dir>
  update <topic> [options]               Update state.json atomically
    --phase <phase> --size S|M|L --review pending|passed|skipped_by_user
    --done <n> --total <n> --supersedes <prev> --agent <name> --root <dir>
  archive <topic> [options]              Validate SUMMARY.md, prepend DECISIONS.md, move to archive/
    --supersedes <prev> --force --root <dir>
  memory show [--root <dir>]             Show hierarchical .go/MEMORY.md files
  memory add --text <str> [--section <name>] [--root <dir>]
`);
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = positional[0];
  if (!cmd || flags.help || cmd === "help") {
    printHelp();
    return;
  }
  const rest = positional.slice(1);
  const root = flags.root || process.cwd();

  switch (cmd) {
    case "probe": {
      const data = buildProbeData(root);
      process.stdout.write(
        flags.table ? formatStatusTable(data) : `${JSON.stringify(data, null, 2)}\n`
      );
      break;
    }
    case "status": {
      const data = buildProbeData(root);
      process.stdout.write(
        flags.json ? `${JSON.stringify(data, null, 2)}\n` : formatStatusTable(data)
      );
      break;
    }
    case "init":
      cmdInit(rest, flags);
      break;
    case "update":
      cmdUpdate(rest, flags);
      break;
    case "archive":
      cmdArchive(rest, flags);
      break;
    case "memory":
      cmdMemory(rest, flags);
      break;
    default:
      fail(`Unknown command "${cmd}". Run with --help.`);
  }
}

main();
