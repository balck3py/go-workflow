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

const DEFAULT_DECISIONS_TEMPLATE = `# Decisions & Archive Timeline

Human-facing timeline, newest first. Current capability truth lives in \`.go/specs/\` (read it via \`go-cli.mjs spec show\`, not this file).
`;

const DEFAULT_SPEC_INDEX_TEMPLATE = `# Capability Index

One line per capability. Specs hold only the latest truth; read them via \`go-cli.mjs spec show <name>\`.

<!-- Example: - \`booking-form\` — users create and edit bookings -->
`;

const SPEC_MAX_LINES = 60;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LINEAGE_RE = /[ \t]*<!--\s*by:\s*([^>]*?)\s*-->/g;
const SPEC_ITEM_RE = /^\s*-\s+\*\*([RC]\d+)\b/;
const INDEX_ENTRY_RE = /^\s*-\s+`([a-z0-9]+(?:-[a-z0-9]+)*)`\s*(?:—|–|--|-|:|：)\s*(.+)$/;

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

function stripHtmlComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, "");
}

function stripLineageTags(text) {
  return text.replace(LINEAGE_RE, "");
}

function parseCapsFlag(raw) {
  if (raw === undefined || raw === null || raw === false) return [];
  if (raw === true || String(raw).trim() === "") return [];
  const seen = new Set();
  const result = [];
  for (const part of String(raw).split(",")) {
    const slug = part.trim();
    if (!slug) continue;
    if (!SLUG_RE.test(slug)) {
      fail(
        `Invalid capability slug "${slug}" in --caps. Use lowercase kebab-case (e.g. "booking-form").`
      );
    }
    if (!seen.has(slug)) {
      seen.add(slug);
      result.push(slug);
    }
  }
  return result;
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
        reviewStatus: "unknown",
        project: null,
        capabilities: [],
        overlappingCapabilities: [],
        done: 0,
        total: 0,
        updatedAt: null,
        attention: "Missing or invalid state.json",
        dir: taskDir,
      });
      continue;
    }
    const capabilities = Array.isArray(state.capabilities)
      ? state.capabilities.filter((c) => typeof c === "string" && c.trim())
      : [];
    tasks.push({
      scope: scopeLabel,
      topic: state.topic || entry.name,
      phase: state.phase || "unknown",
      reviewStatus: state.reviewStatus || "pending",
      project: state.project || null,
      capabilities,
      overlappingCapabilities: [],
      done: state.tasks?.done ?? 0,
      total: state.tasks?.total ?? 0,
      updatedAt: state.updatedAt || null,
      attention: attentionFor(state),
      dir: taskDir,
    });
  }

  const capOwners = new Map();
  for (const t of tasks) {
    for (const cap of t.capabilities) {
      if (!capOwners.has(cap)) capOwners.set(cap, []);
      capOwners.get(cap).push(t.topic);
    }
  }
  for (const t of tasks) {
    const overlaps = [];
    for (const cap of t.capabilities) {
      const others = (capOwners.get(cap) || []).filter((topic) => topic !== t.topic);
      if (others.length > 0) {
        overlaps.push(`${cap} (also in ${others.join(", ")})`);
      }
    }
    if (overlaps.length > 0) {
      t.overlappingCapabilities = overlaps;
      const note = `Capability overlap: ${overlaps.join("; ")}`;
      t.attention = t.attention ? `${t.attention} | ${note}` : note;
    }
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

function parseSpecIndex(indexPath, { allowPending = false } = {}) {
  const raw = fs.readFileSync(indexPath, "utf8");
  const errors = [];
  if (!allowPending && /<!--\s*by:\s*pending\s*-->/.test(raw)) {
    errors.push(`specs/INDEX.md contains unstamped "<!-- by: pending -->" tag.`);
  }
  const cleaned = stripHtmlComments(raw);
  const entries = [];
  const seen = new Set();
  const lines = cleaned.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!/^\s*-\s+/.test(line)) continue;
    const match = line.match(INDEX_ENTRY_RE);
    if (!match) {
      errors.push(
        `specs/INDEX.md:${i + 1} invalid entry "${line.trim()}". Expected: - \`<capability>\` — <one-line summary>`
      );
      continue;
    }
    const name = match[1];
    const summary = stripLineageTags(match[2]).trim();
    if (!summary) {
      errors.push(`specs/INDEX.md:${i + 1} capability "${name}" is missing a summary.`);
      continue;
    }
    if (seen.has(name)) {
      errors.push(`specs/INDEX.md:${i + 1} duplicate capability "${name}".`);
      continue;
    }
    seen.add(name);
    entries.push({ name, summary });
  }
  return { entries, errors };
}

function parseSpecFile(filePath, capName, { allowPending = false } = {}) {
  const raw = fs.readFileSync(filePath, "utf8");
  const trimmedTrailing = raw.replace(/\r?\n$/, "");
  const lines = trimmedTrailing ? trimmedTrailing.split(/\r?\n/) : [];
  const lineCount = lines.length;

  const errors = [];
  const warnings = [];
  const items = new Map();
  const pendingIds = [];
  let blockquoteSummary = "";

  if (lineCount > SPEC_MAX_LINES) {
    warnings.push(
      `specs/${capName}.md has ${lineCount} lines (recommended <= ${SPEC_MAX_LINES}; consider splitting capability).`
    );
  }

  let section = "header";
  for (let idx = 0; idx < lines.length; idx++) {
    const lineNo = idx + 1;
    const line = lines[idx];
    if (/^\s*<!--.*-->\s*$/.test(line)) continue;

    if (!blockquoteSummary) {
      const bq = line.match(/^>\s+(.+)$/);
      if (bq) blockquoteSummary = stripLineageTags(bq[1]).trim();
    }

    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const title = h2[1].trim().toLowerCase();
      if (title.startsWith("requirements") || title.includes("需求")) {
        section = "req";
      } else if (title.startsWith("constraints") || title.includes("约束") || title.includes("决策")) {
        section = "con";
      } else if (title.startsWith("out of scope") || title.includes("不做")) {
        section = "oos";
      } else {
        section = "other";
      }
      continue;
    }

    const lineWithoutComments = stripHtmlComments(line);
    if (/[（(]\s*Previously\s*[:：]/i.test(lineWithoutComments)) {
      errors.push(
        `specs/${capName}.md:${lineNo} contains "(Previously: ...)" history; capability specs must hold only latest truth.`
      );
    }

    const isTopBullet = /^-\s+/.test(line);
    const itemMatch = line.match(SPEC_ITEM_RE);

    if (isTopBullet && section === "req" && (!itemMatch || !itemMatch[1].startsWith("R"))) {
      errors.push(
        `specs/${capName}.md:${lineNo} requirement bullet must start with bold ID "**R<n>**": "${line.trim()}"`
      );
      continue;
    }
    if (isTopBullet && section === "con" && (!itemMatch || !itemMatch[1].startsWith("C"))) {
      errors.push(
        `specs/${capName}.md:${lineNo} constraint bullet must start with bold ID "**C<n>**": "${line.trim()}"`
      );
      continue;
    }

    if (itemMatch) {
      const id = itemMatch[1];
      if (section === "req" && !id.startsWith("R")) {
        errors.push(`specs/${capName}.md:${lineNo} item ${id} in Requirements must use R<n>.`);
      }
      if (section === "con" && !id.startsWith("C")) {
        errors.push(
          `specs/${capName}.md:${lineNo} item ${id} in Constraints & Decisions must use C<n>.`
        );
      }
      if (items.has(id)) {
        errors.push(
          `specs/${capName}.md:${lineNo} duplicate item ID "${id}" (first defined at line ${items.get(id).lineNo}).`
        );
      }

      const byMatches = [...line.matchAll(/<!--\s*by:\s*([^>]*?)\s*-->/g)];
      if (byMatches.length === 0 || !byMatches[0][1].trim()) {
        errors.push(
          `specs/${capName}.md:${lineNo} item ${id} is missing "<!-- by: <archive-folder> -->" lineage tag.`
        );
      } else if (byMatches.length > 1) {
        errors.push(`specs/${capName}.md:${lineNo} item ${id} has multiple "by:" lineage tags.`);
      } else {
        const by = byMatches[0][1].trim();
        if (by === "pending") {
          pendingIds.push(id);
          if (!allowPending) {
            errors.push(
              `specs/${capName}.md:${lineNo} item ${id} still has unstamped "<!-- by: pending -->" tag.`
            );
          }
        }
        if (!items.has(id)) {
          items.set(id, { id, by, lineNo });
        }
      }
    } else if (/<!--\s*by:\s*pending\s*-->/.test(line)) {
      pendingIds.push(`line:${lineNo}`);
      if (!allowPending) {
        errors.push(
          `specs/${capName}.md:${lineNo} contains unstamped "<!-- by: pending -->" tag.`
        );
      }
    }
  }

  if (items.size === 0) {
    errors.push(`specs/${capName}.md must define at least one R<n> or C<n> item.`);
  }

  return {
    name: capName,
    filePath,
    lineCount,
    summary: blockquoteSummary,
    items,
    pendingIds,
    errors,
    warnings,
  };
}

function validateSpecsInGoDir(goDir, { allowPending = false } = {}) {
  const specsDir = path.join(goDir, "specs");
  if (!fs.existsSync(specsDir)) {
    return { ok: true, capabilities: [], files: new Map(), errors: [], warnings: [] };
  }

  const dirEntries = fs.readdirSync(specsDir, { withFileTypes: true });
  const mdFiles = dirEntries
    .filter((e) => e.isFile() && e.name.endsWith(".md") && e.name !== "INDEX.md")
    .map((e) => e.name.slice(0, -3))
    .sort();

  const indexPath = path.join(specsDir, "INDEX.md");
  const hasIndex = fs.existsSync(indexPath);
  if (mdFiles.length === 0 && !hasIndex) {
    return { ok: true, capabilities: [], files: new Map(), errors: [], warnings: [] };
  }

  const errors = [];
  const warnings = [];
  let indexEntries = [];

  if (!hasIndex) {
    errors.push(`Missing specs/INDEX.md in ${specsDir}.`);
  } else {
    const parsedIndex = parseSpecIndex(indexPath, { allowPending });
    indexEntries = parsedIndex.entries;
    errors.push(...parsedIndex.errors);
  }

  const indexedNames = new Set(indexEntries.map((e) => e.name));
  const fileNames = new Set();

  for (const cap of mdFiles) {
    if (!SLUG_RE.test(cap)) {
      errors.push(
        `Invalid capability filename "specs/${cap}.md". Use lowercase kebab-case.`
      );
    }
    fileNames.add(cap);
    if (hasIndex && !indexedNames.has(cap)) {
      errors.push(`Capability "${cap}" has specs/${cap}.md but is missing from specs/INDEX.md.`);
    }
  }

  for (const entry of indexEntries) {
    if (!fileNames.has(entry.name)) {
      errors.push(
        `Capability "${entry.name}" is listed in specs/INDEX.md but specs/${entry.name}.md does not exist.`
      );
    }
  }

  const files = new Map();
  for (const cap of mdFiles) {
    const parsed = parseSpecFile(path.join(specsDir, `${cap}.md`), cap, { allowPending });
    files.set(cap, parsed);
    errors.push(...parsed.errors);
    warnings.push(...parsed.warnings);
  }

  const summaryByCap = new Map(indexEntries.map((e) => [e.name, e.summary]));
  const capabilities = mdFiles.map((cap) => ({
    name: cap,
    summary: summaryByCap.get(cap) || files.get(cap)?.summary || "",
  }));

  return {
    ok: errors.length === 0,
    capabilities,
    files,
    errors,
    warnings,
  };
}

function inspectSpecsInGoDir(goDir, scopeLabel) {
  const specsDir = path.join(goDir, "specs");
  if (!fs.existsSync(specsDir)) return null;

  const indexPath = path.join(specsDir, "INDEX.md");
  const capabilities = [];
  const seen = new Set();

  if (fs.existsSync(indexPath)) {
    const { entries } = parseSpecIndex(indexPath, { allowPending: true });
    for (const entry of entries) {
      seen.add(entry.name);
      capabilities.push({ name: entry.name, summary: entry.summary });
    }
  }

  for (const e of fs.readdirSync(specsDir, { withFileTypes: true })) {
    if (!e.isFile() || !e.name.endsWith(".md") || e.name === "INDEX.md") continue;
    const cap = e.name.slice(0, -3);
    if (seen.has(cap)) continue;
    const raw = fs.readFileSync(path.join(specsDir, e.name), "utf8");
    const bq = raw.split(/\r?\n/).find((l) => /^>\s+/.test(l));
    const summary = bq ? stripLineageTags(bq.replace(/^>\s+/, "")).trim() : "";
    capabilities.push({ name: cap, summary });
  }

  if (capabilities.length === 0) return null;
  return {
    scope: scopeLabel,
    capabilities,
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
  const specs = [];
  const rootSpecs = inspectSpecsInGoDir(rootGo, "root");
  if (rootSpecs) specs.push(rootSpecs);

  let archivedCount = countArchived(rootGo);
  for (const proj of childProjects) {
    const childGo = path.join(proj.path, ".go");
    if (!fs.existsSync(childGo)) continue;
    activeTasks.push(...scanActiveTasksInGoDir(childGo, `child:${proj.name}`));
    archivedCount += countArchived(childGo);
    const childSpecs = inspectSpecsInGoDir(childGo, `child:${proj.name}`);
    if (childSpecs) specs.push(childSpecs);
  }

  return {
    root: resolvedRoot,
    isEmpty: isEmptyWorkspace(resolvedRoot),
    isMultiProject,
    projects: childProjects,
    codegraph: detectCodegraph(resolvedRoot),
    memory: inspectMemoryFiles(resolvedRoot, childProjects),
    specs,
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
  if (data.specs.length > 0) {
    lines.push(
      `Specs: ${data.specs.map((s) => `${s.scope} (${s.capabilities.map((c) => c.name).join(", ")})`).join("; ")}`
    );
  }
  lines.push("");
  if (data.activeTasks.length === 0) {
    lines.push("Active tasks: none (all clear).");
  } else {
    lines.push("| Scope | Topic | Phase | Review | Tasks | Next Action |");
    lines.push("| :--- | :--- | :--- | :--- | :---: | :--- |");
    for (const t of data.activeTasks) {
      const progress = t.total > 0 ? `${t.done}/${t.total}` : "-";
      lines.push(
        `| ${t.scope} | ${t.topic} | ${t.phase} | ${t.reviewStatus} | ${progress} | ${t.attention} |`
      );
    }
  }
  return `${lines.join("\n")}\n`;
}

function validateTopic(topic) {
  if (!topic || typeof topic !== "string") {
    fail("Topic name is required (English kebab-case, 1-10 words).");
  }
  if (!SLUG_RE.test(topic)) {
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
  fs.mkdirSync(path.join(goDir, "specs"), { recursive: true });
  const memoryPath = path.join(goDir, "MEMORY.md");
  if (!fs.existsSync(memoryPath)) {
    fs.writeFileSync(memoryPath, DEFAULT_MEMORY_TEMPLATE, "utf8");
  }
  const decisionsPath = path.join(goDir, "DECISIONS.md");
  if (!fs.existsSync(decisionsPath)) {
    fs.writeFileSync(decisionsPath, DEFAULT_DECISIONS_TEMPLATE, "utf8");
  }
  const specIndexPath = path.join(goDir, "specs", "INDEX.md");
  if (!fs.existsSync(specIndexPath)) {
    fs.writeFileSync(specIndexPath, DEFAULT_SPEC_INDEX_TEMPLATE, "utf8");
  }
}

function rejectRemovedFlags(flags) {
  if (flags.size !== undefined) {
    fail("--size has been removed; S/M/L sizing is replaced by automatic capability triage.");
  }
  if (flags.supersedes !== undefined) {
    fail("--supersedes has been removed; declare capability evolution via ## Capability Delta in design.md.");
  }
}

function cmdInit(positional, flags) {
  rejectRemovedFlags(flags);
  const topic = positional[0];
  validateTopic(topic);
  const capabilities = parseCapsFlag(flags.caps);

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
    schemaVersion: 2,
    topic,
    phase: "brainstorming",
    reviewStatus: "pending",
    project: flags.project || null,
    capabilities,
    tasks: { done: 0, total: 0 },
    lastAgent: flags.agent || null,
    createdAt: now,
    updatedAt: now,
  };
  writeJsonAtomic(path.join(taskDir, "state.json"), state);
  process.stdout.write(`${JSON.stringify({ dir: taskDir, state }, null, 2)}\n`);
}

function cmdUpdate(positional, flags) {
  rejectRemovedFlags(flags);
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
  if (flags.review) {
    if (!REVIEWS.has(flags.review)) {
      fail(`Invalid --review "${flags.review}". Allowed: ${[...REVIEWS].join(", ")}`);
    }
    state.reviewStatus = flags.review;
  }
  if (flags.caps !== undefined) {
    state.capabilities = parseCapsFlag(flags.caps);
  } else if (!Array.isArray(state.capabilities)) {
    state.capabilities = [];
  }
  if (flags.done !== undefined) state.tasks.done = Number(flags.done);
  if (flags.total !== undefined) state.tasks.total = Number(flags.total);
  if (flags.project !== undefined) state.project = flags.project;
  if (flags.agent !== undefined) state.lastAgent = flags.agent;
  delete state.size;
  delete state.supersedes;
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

function parseCapabilityDelta(designMd) {
  const rawDelta = extractSection(designMd, ["capability delta", "能力差异"]);
  const cleaned = stripHtmlComments(rawDelta).trim();
  if (!cleaned) {
    return {
      ok: false,
      error:
        'Missing or empty "## Capability Delta" section in design.md. Declare "### <capability>" with ADDED/MODIFIED/REMOVED items, or "none — <reason>".',
    };
  }

  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const hasSubheading = lines.some((l) => l.startsWith("### "));
  if (!hasSubheading) {
    if (lines.length === 1) {
      const noneMatch = lines[0].match(
        /^(?:-\s*)?\*{0,2}(?:none|无)\*{0,2}(?:\s*(?:—|–|--|-|:|：)\s*(.+))?$/i
      );
      if (noneMatch) {
        const reason = (noneMatch[1] || "").trim();
        if (!reason) {
          return {
            ok: false,
            error:
              '"Capability Delta: none" requires a justification (e.g. "none — internal refactor with no capability change").',
          };
        }
        return { ok: true, isNone: true, reason, deltas: new Map() };
      }
    }
    return {
      ok: false,
      error:
        'Invalid "## Capability Delta" in design.md. Expected "### <capability>" sections with ADDED/MODIFIED/REMOVED items, or "none — <reason>".',
    };
  }

  const deltas = new Map();
  let currentCap = null;
  for (const line of lines) {
    if (line.startsWith("### ")) {
      const rawCap = line.slice(4).trim();
      const capMatch = rawCap.match(/^(?:capability:\s*)?`?([a-z0-9]+(?:-[a-z0-9]+)*)`?$/i);
      if (!capMatch || !SLUG_RE.test(capMatch[1])) {
        return {
          ok: false,
          error: `Invalid capability heading "${line}" in Capability Delta. Use lowercase kebab-case (e.g. "### booking-form").`,
        };
      }
      currentCap = capMatch[1];
      if (!deltas.has(currentCap)) deltas.set(currentCap, []);
      continue;
    }

    if (!currentCap) {
      return {
        ok: false,
        error: `Delta entry "${line}" must appear under a "### <capability>" heading.`,
      };
    }

    const opMatch = line.match(
      /^-\s+\*{0,2}(ADDED|MODIFIED|REMOVED)\*{0,2}[\s:：]+\*{0,2}([RC]\d+)\b/i
    );
    if (!opMatch) {
      return {
        ok: false,
        error: `Invalid delta item "${line}" under "### ${currentCap}". Expected "- ADDED|MODIFIED|REMOVED R<n>|C<n> ...".`,
      };
    }
    const action = opMatch[1].toUpperCase();
    const id = opMatch[2].toUpperCase();
    const list = deltas.get(currentCap);
    if (list.some((item) => item.id === id)) {
      return {
        ok: false,
        error: `Duplicate delta entry for ${id} under "### ${currentCap}" in design.md.`,
      };
    }
    list.push({ action, id });
  }

  for (const [cap, ops] of deltas.entries()) {
    if (ops.length === 0) {
      return {
        ok: false,
        error: `Capability Delta heading "### ${cap}" has no ADDED/MODIFIED/REMOVED items.`,
      };
    }
  }

  return { ok: true, isNone: false, reason: null, deltas };
}

function cmdArchive(positional, flags) {
  rejectRemovedFlags(flags);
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

  const designPath = path.join(activeDir, "design.md");
  if (!fs.existsSync(designPath)) {
    fail(`Missing ${designPath}. Every archived flow requires design.md with ## Capability Delta.`, 4);
  }
  const designMd = fs.readFileSync(designPath, "utf8");
  const delta = parseCapabilityDelta(designMd);
  if (!delta.ok) {
    fail(delta.error, 4);
  }

  const preCheck = validateSpecsInGoDir(goDir, { allowPending: !delta.isNone });
  if (!preCheck.ok) {
    fail(`Capability spec validation failed:\n- ${preCheck.errors.join("\n- ")}`, 4);
  }

  if (!delta.isNone) {
    const mismatchErrors = [];
    for (const [cap, ops] of delta.deltas.entries()) {
      const specFile = preCheck.files.get(cap);
      for (const op of ops) {
        if (op.action === "ADDED" || op.action === "MODIFIED") {
          if (!specFile) {
            mismatchErrors.push(
              `Capability Delta declares ${op.action} ${op.id} for "${cap}", but .go/specs/${cap}.md (and INDEX.md entry) does not exist. Merge the delta into .go/specs/ before archiving.`
            );
            continue;
          }
          const item = specFile.items.get(op.id);
          if (!item) {
            mismatchErrors.push(
              `Capability Delta declares ${op.action} ${op.id} for "${cap}", but ${op.id} is missing in .go/specs/${cap}.md.`
            );
          } else if (item.by !== "pending") {
            mismatchErrors.push(
              `Capability Delta declares ${op.action} ${op.id} for "${cap}", but ${op.id} in .go/specs/${cap}.md has "by: ${item.by}" instead of "<!-- by: pending -->".`
            );
          }
        } else if (op.action === "REMOVED") {
          if (specFile && specFile.items.has(op.id)) {
            mismatchErrors.push(
              `Capability Delta declares REMOVED ${op.id} for "${cap}", but ${op.id} is still present in .go/specs/${cap}.md.`
            );
          }
        }
      }
    }

    for (const [cap, specFile] of preCheck.files.entries()) {
      const declaredOps = delta.deltas.get(cap) || [];
      for (const pendingId of specFile.pendingIds) {
        const isDeclared = declaredOps.some(
          (op) => (op.action === "ADDED" || op.action === "MODIFIED") && op.id === pendingId
        );
        if (!isDeclared) {
          mismatchErrors.push(
            `specs/${cap}.md has "<!-- by: pending -->" on ${pendingId}, which is not declared as ADDED/MODIFIED in design.md Capability Delta.`
          );
        }
      }
    }

    if (mismatchErrors.length > 0) {
      fail(`Capability Delta mismatch:\n- ${mismatchErrors.join("\n- ")}`, 4);
    }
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

  const specsUpdated = [];
  if (!delta.isNone) {
    for (const [cap] of delta.deltas.entries()) {
      const specPath = path.join(goDir, "specs", `${cap}.md`);
      if (!fs.existsSync(specPath)) continue;
      const before = fs.readFileSync(specPath, "utf8");
      const after = before.replace(/<!--\s*by:\s*pending\s*-->/g, `<!-- by: ${destName} -->`);
      if (after !== before) {
        fs.writeFileSync(specPath, after, "utf8");
      }
      specsUpdated.push(cap);
    }
  }

  const postCheck = validateSpecsInGoDir(goDir, { allowPending: false });
  if (!postCheck.ok) {
    fail(`Post-stamp capability spec validation failed:\n- ${postCheck.errors.join("\n- ")}`, 4);
  }
  for (const w of postCheck.warnings) {
    process.stderr.write(`Warning: ${w}\n`);
  }

  const deltaCaps = delta.isNone ? [] : [...delta.deltas.keys()];
  const now = new Date().toISOString();
  state.phase = "archived";
  state.archivedAt = now;
  state.updatedAt = now;
  state.capabilities = deltaCaps.length > 0 ? deltaCaps : state.capabilities || [];
  delete state.size;
  delete state.supersedes;
  state.archivePath = relArchivePath;
  writeJsonAtomic(statePath, state);

  fs.renameSync(activeDir, destDir);

  // Prepend structured entry to .go/DECISIONS.md (newest on top)
  ensureGoScaffold(goDir);
  const decisionsPath = path.join(goDir, "DECISIONS.md");
  const existing = fs.readFileSync(decisionsPath, "utf8");
  const capSummary = delta.isNone
    ? `none (${delta.reason})`
    : [...delta.deltas.entries()]
        .map(([cap, ops]) => `${cap} (${ops.map((o) => `${o.action} ${o.id}`).join(", ")})`)
        .join("; ");
  const metaBits = [
    `Review: \`${state.reviewStatus}\``,
    state.project ? `Project: \`${state.project}\`` : null,
    `Capabilities: \`${capSummary}\``,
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
    `${JSON.stringify(
      {
        archivedTo: destDir,
        archiveId: destName,
        decisionsUpdated: decisionsPath,
        specsUpdated,
        warnings: postCheck.warnings,
        state,
      },
      null,
      2
    )}\n`
  );
}

function cmdSpec(positional, flags) {
  const action = positional[0];
  const root = path.resolve(flags.root || process.cwd());

  if (action === "show") {
    const cap = positional[1];
    if (!cap) fail("Capability name is required: spec show <capability> [--with-lineage]");
    if (!SLUG_RE.test(cap)) {
      fail(`Invalid capability name "${cap}". Use lowercase kebab-case.`);
    }
    const specPath = path.join(root, ".go", "specs", `${cap}.md`);
    if (!fs.existsSync(specPath)) {
      fail(`Capability spec "${cap}" not found at ${specPath}.`);
    }
    const raw = fs.readFileSync(specPath, "utf8");
    const output = flags["with-lineage"] ? raw : stripLineageTags(raw);
    process.stdout.write(output.endsWith("\n") ? output : `${output}\n`);
    return;
  }

  if (action === "list") {
    const data = buildProbeData(root);
    if (data.specs.length === 0) {
      process.stdout.write("No capability specs defined yet.\n");
      return;
    }
    for (const group of data.specs) {
      process.stdout.write(`=== [${group.scope}] ===\n`);
      for (const c of group.capabilities) {
        process.stdout.write(`- \`${c.name}\` — ${c.summary}\n`);
      }
    }
    return;
  }

  if (action === "check") {
    const childProjects = detectChildProjects(root);
    const targets = [{ scope: "root", goDir: path.join(root, ".go") }];
    for (const proj of childProjects) {
      const childGo = path.join(proj.path, ".go");
      if (fs.existsSync(childGo)) {
        targets.push({ scope: `child:${proj.name}`, goDir: childGo });
      }
    }

    const allErrors = [];
    const allWarnings = [];
    const allCapabilities = [];

    for (const target of targets) {
      const res = validateSpecsInGoDir(target.goDir, { allowPending: false });
      const prefix = targets.length > 1 ? `[${target.scope}] ` : "";
      for (const e of res.errors) allErrors.push(`${prefix}${e}`);
      for (const w of res.warnings) {
        const msg = `${prefix}${w}`;
        allWarnings.push(msg);
        process.stderr.write(`Warning: ${msg}\n`);
      }
      for (const c of res.capabilities) {
        allCapabilities.push({ scope: target.scope, ...c });
      }
    }

    if (allErrors.length > 0) {
      fail(`Spec check failed:\n- ${allErrors.join("\n- ")}`, 4);
    }

    process.stdout.write(
      `${JSON.stringify(
        {
          ok: true,
          checked: allCapabilities.length,
          capabilities: allCapabilities,
          warnings: allWarnings,
        },
        null,
        2
      )}\n`
    );
    return;
  }

  fail(`Unknown spec action "${action || ""}". Use "show", "list", or "check".`);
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
  process.stdout.write(`go-cli.mjs — Zero-dependency state & capability-spec engine for the "go" workflow
  
Commands:
  probe [--root <dir>] [--table]         Single-call workspace, CodeGraph, memory, specs & active task probe
  status [--root <dir>] [--json]         Compact status table of active tasks & capability index
  init <topic> [options]                 Initialize .go/active/<topic> (kebab-case, <=10 words)
    --caps <a,b> --project <rel> --agent <name> --root <dir>
  update <topic> [options]               Update state.json atomically
    --phase <phase> --review pending|passed|skipped_by_user
    --caps <a,b> --done <n> --total <n> --project <rel> --agent <name> --root <dir>
  archive <topic> [options]              Validate SUMMARY.md + Capability Delta, stamp specs, move to archive/
    --force --root <dir>
  spec show <capability> [--with-lineage] [--root <dir>]
                                         Read capability spec (lineage stripped unless --with-lineage)
  spec list [--root <dir>]               List indexed capabilities without lineage
  spec check [--root <dir>]              Validate capability specs, INDEX.md consistency, IDs & lineage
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
    case "spec":
      cmdSpec(rest, flags);
      break;
    case "memory":
      cmdMemory(rest, flags);
      break;
    default:
      fail(`Unknown command "${cmd}". Run with --help.`);
  }
}

main();
