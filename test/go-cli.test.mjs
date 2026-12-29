import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const CLI = path.resolve(import.meta.dirname, "../skills/go/scripts/go-cli.mjs");

function runCli(args, cwd) {
  return execFileSync(process.execPath, [CLI, ...args], {
    cwd,
    encoding: "utf8",
  });
}

function runCliFull(args, cwd) {
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd,
    encoding: "utf8",
  });
}

function runCliFail(args, cwd) {
  try {
    runCli(args, cwd);
    assert.fail(`Expected command to fail: ${args.join(" ")}`);
  } catch (err) {
    return { status: err.status, stderr: err.stderr?.toString() || "" };
  }
}

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "go-workflow-test-"));
}

test("probe detects empty workspace with empty specs and no decisions dump", () => {
  const dir = makeTempDir();
  try {
    const out = JSON.parse(runCli(["probe", "--root", dir], dir));
    assert.equal(out.isEmpty, true);
    assert.equal(out.isMultiProject, false);
    assert.deepEqual(out.activeTasks, []);
    assert.deepEqual(out.specs, []);
    assert.equal("decisions" in out, false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("init validates topic slug, scaffolds specs/INDEX.md, and rejects removed --size / --supersedes", () => {
  const dir = makeTempDir();
  try {
    const badCase = runCliFail(["init", "Bad_Topic", "--root", dir], dir);
    assert.equal(badCase.status, 1);

    const tooLong = runCliFail(
      ["init", "one-two-three-four-five-six-seven-eight-nine-ten-eleven", "--root", dir],
      dir
    );
    assert.equal(tooLong.status, 1);

    const removedSize = runCliFail(
      ["init", "add-oauth-login", "--size", "M", "--root", dir],
      dir
    );
    assert.equal(removedSize.status, 1);
    assert.match(removedSize.stderr, /--size has been removed/);

    const removedSupersedes = runCliFail(
      ["init", "add-oauth-login", "--supersedes", "old-auth", "--root", dir],
      dir
    );
    assert.equal(removedSupersedes.status, 1);
    assert.match(removedSupersedes.stderr, /--supersedes has been removed/);

    const ok = JSON.parse(
      runCli(["init", "add-oauth-login", "--caps", "user-auth", "--root", dir], dir)
    );
    assert.equal(ok.state.topic, "add-oauth-login");
    assert.equal(ok.state.phase, "brainstorming");
    assert.equal(ok.state.reviewStatus, "pending");
    assert.deepEqual(ok.state.capabilities, ["user-auth"]);
    assert.equal("size" in ok.state, false);
    assert.equal("supersedes" in ok.state, false);
    assert.ok(fs.existsSync(path.join(dir, ".go", "MEMORY.md")));
    assert.ok(fs.existsSync(path.join(dir, ".go", "DECISIONS.md")));
    assert.ok(fs.existsSync(path.join(dir, ".go", "specs", "INDEX.md")));

    const rejectUpdateSize = runCliFail(
      ["update", "add-oauth-login", "--size", "S", "--root", dir],
      dir
    );
    assert.equal(rejectUpdateSize.status, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("probe and status surface overlapping capabilities across concurrent active flows and omit Size column", () => {
  const dir = makeTempDir();
  try {
    runCli(["init", "booking-date-picker", "--caps", "booking-form", "--root", dir], dir);
    runCli(["init", "booking-card-edit", "--root", dir], dir);
    runCli(
      [
        "update",
        "booking-card-edit",
        "--phase",
        "awaiting_approval",
        "--caps",
        "booking-form,shared-card",
        "--root",
        dir,
      ],
      dir
    );

    const probe = JSON.parse(runCli(["probe", "--root", dir], dir));
    assert.equal(probe.activeTasks.length, 2);
    const t1 = probe.activeTasks.find((t) => t.topic === "booking-date-picker");
    const t2 = probe.activeTasks.find((t) => t.topic === "booking-card-edit");
    assert.match(t1.attention, /Capability overlap: booking-form \(also in booking-card-edit\)/);
    assert.match(t2.attention, /Capability overlap: booking-form \(also in booking-date-picker\)/);

    const table = runCli(["status", "--root", dir], dir);
    assert.ok(!table.includes("| Size |"));
    assert.ok(table.includes("Capability overlap: booking-form"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("spec check validates INDEX consistency, unique IDs, lineage tags, no Previously leaks, and >60L warning", () => {
  const dir = makeTempDir();
  try {
    const specsDir = path.join(dir, ".go", "specs");
    fs.mkdirSync(specsDir, { recursive: true });

    // 1. Missing from INDEX.md
    fs.writeFileSync(
      path.join(specsDir, "INDEX.md"),
      `# Capability Index\n`,
      "utf8"
    );
    fs.writeFileSync(
      path.join(specsDir, "booking-form.md"),
      `# Capability: booking-form\n> 用户创建与编辑预约\n\n## Requirements\n- **R1 日期选择**：日期选择框 <!-- by: 2026-12-29-init -->\n`,
      "utf8"
    );
    const missingIdx = runCliFail(["spec", "check", "--root", dir], dir);
    assert.equal(missingIdx.status, 4);
    assert.match(missingIdx.stderr, /missing from specs\/INDEX\.md/);

    // Fix INDEX.md, test duplicate ID + missing by + pending + Previously
    fs.writeFileSync(
      path.join(specsDir, "INDEX.md"),
      `# Capability Index\n\n- \`booking-form\` — 用户创建与编辑预约 <!-- by: 2026-12-29-init -->\n`,
      "utf8"
    );

    fs.writeFileSync(
      path.join(specsDir, "booking-form.md"),
      [
        "# Capability: booking-form",
        "> 用户创建与编辑预约",
        "",
        "## Requirements",
        "- **R1 日期选择**：日期选择框 <!-- by: 2026-12-29-init -->",
        "- **R1 重复编号**：重复 <!-- by: 2026-12-29-init -->",
        "- **R2 缺少来源**：卡片式编辑",
        "- **R3 残留待定**：自动保存 <!-- by: pending -->",
        "- **R4 历史残留**：新文案（Previously: 旧文案） <!-- by: 2026-12-29-init -->",
        "",
      ].join("\n"),
      "utf8"
    );
    const badSpec = runCliFail(["spec", "check", "--root", dir], dir);
    assert.equal(badSpec.status, 4);
    assert.match(badSpec.stderr, /duplicate item ID "R1"/);
    assert.match(badSpec.stderr, /item R2 is missing/);
    assert.match(badSpec.stderr, /item R3 still has unstamped/);
    assert.match(badSpec.stderr, /contains "\(Previously: \.\.\.\)"/);

    // Valid spec > 60 lines produces warning on stderr but exits 0
    const manyOutOfScope = Array.from({ length: 55 }, (_, i) => `- 非目标项 ${i + 1}`);
    fs.writeFileSync(
      path.join(specsDir, "booking-form.md"),
      [
        "# Capability: booking-form",
        "> 用户创建与编辑预约",
        "",
        "## Requirements",
        "- **R1 日期选择**：日期选择框，仅可选今天起 90 天 <!-- by: 2026-12-29-date-picker -->",
        "",
        "## Constraints & Decisions",
        "- **C1** [Irreversible] 日期按 UTC 存储 <!-- by: 2026-12-01-booking-form -->",
        "",
        "## Out of Scope",
        ...manyOutOfScope,
        "",
      ].join("\n"),
      "utf8"
    );

    const checkOk = runCliFull(["spec", "check", "--root", dir], dir);
    assert.equal(checkOk.status, 0);
    const parsedCheck = JSON.parse(checkOk.stdout);
    assert.equal(parsedCheck.ok, true);
    assert.equal(parsedCheck.checked, 1);
    assert.equal(parsedCheck.warnings.length, 1);
    assert.match(checkOk.stderr, /Warning: specs\/booking-form\.md has \d+ lines/);

    // spec show strips lineage by default and keeps it with --with-lineage
    const cleanShow = runCli(["spec", "show", "booking-form", "--root", dir], dir);
    assert.ok(!cleanShow.includes("by:"));
    assert.ok(!cleanShow.includes("2026-12-29-date-picker"));
    assert.ok(cleanShow.includes("- **R1 日期选择**：日期选择框，仅可选今天起 90 天"));

    const lineageShow = runCli(
      ["spec", "show", "booking-form", "--with-lineage", "--root", dir],
      dir
    );
    assert.ok(lineageShow.includes("<!-- by: 2026-12-29-date-picker -->"));
    assert.ok(lineageShow.includes("<!-- by: 2026-12-01-booking-form -->"));

    // probe strips lineage from INDEX summary too
    const probe = JSON.parse(runCli(["probe", "--root", dir], dir));
    assert.equal(probe.specs.length, 1);
    assert.deepEqual(probe.specs[0].capabilities, [
      { name: "booking-form", summary: "用户创建与编辑预约" },
    ]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("archive validates Capability Delta, stamps pending lineage, evolves specs, and supports explicit none", () => {
  const dir = makeTempDir();
  try {
    // Flow 1: Create initial booking-form capability
    runCli(["init", "booking-form-init", "--caps", "booking-form", "--root", dir], dir);
    assert.equal(runCliFail(["archive", "booking-form-init", "--root", dir], dir).status, 2);

    runCli(
      [
        "update",
        "booking-form-init",
        "--phase",
        "pending_archive",
        "--review",
        "passed",
        "--root",
        dir,
      ],
      dir
    );
    assert.equal(runCliFail(["archive", "booking-form-init", "--root", dir], dir).status, 3);

    const active1 = path.join(dir, ".go", "active", "booking-form-init");
    fs.writeFileSync(
      path.join(active1, "SUMMARY.md"),
      `# Summary\n\n## Background\nInitial booking form.\n\n## Approach\nList selector and flat form.\n\n## Conclusion\nShipped initial booking form.\n`,
      "utf8"
    );

    // Missing design.md / Capability Delta -> exit 4
    const noDesign = runCliFail(["archive", "booking-form-init", "--root", dir], dir);
    assert.equal(noDesign.status, 4);

    fs.writeFileSync(
      path.join(active1, "design.md"),
      `# Design\n\n## Goal\nInit.\n`,
      "utf8"
    );
    const noDelta = runCliFail(["archive", "booking-form-init", "--root", dir], dir);
    assert.equal(noDelta.status, 4);
    assert.match(noDelta.stderr, /Missing or empty "## Capability Delta"/);

    // Delta declared, but .go/specs/ not updated yet -> exit 4
    fs.writeFileSync(
      path.join(active1, "design.md"),
      [
        "# Design: Booking Form",
        "",
        "## Capability Delta",
        "### booking-form",
        "- ADDED R1 日期选择：日期下拉列表",
        "- ADDED R2 编辑形态：平铺表单编辑",
        "- ADDED C1 [Irreversible] 日期按 UTC 存储",
        "",
      ].join("\n"),
      "utf8"
    );
    const unmerged = runCliFail(["archive", "booking-form-init", "--root", dir], dir);
    assert.equal(unmerged.status, 4);
    assert.match(unmerged.stderr, /does not exist/);

    // Merge specs with pending tags
    fs.writeFileSync(
      path.join(dir, ".go", "specs", "INDEX.md"),
      `# Capability Index\n\n- \`booking-form\` — 用户创建与编辑预约\n`,
      "utf8"
    );
    fs.writeFileSync(
      path.join(dir, ".go", "specs", "booking-form.md"),
      [
        "# Capability: booking-form",
        "> 用户创建与编辑预约",
        "",
        "## Requirements",
        "- **R1 日期选择**：日期下拉列表 <!-- by: pending -->",
        "- **R2 编辑形态**：平铺表单编辑 <!-- by: pending -->",
        "",
        "## Constraints & Decisions",
        "- **C1** [Irreversible] 日期按 UTC 存储 <!-- by: pending -->",
        "",
      ].join("\n"),
      "utf8"
    );

    const arch1 = JSON.parse(runCli(["archive", "booking-form-init", "--root", dir], dir));
    assert.equal(arch1.state.phase, "archived");
    assert.deepEqual(arch1.specsUpdated, ["booking-form"]);
    assert.ok(arch1.archiveId.endsWith("-booking-form-init"));

    // Flow 2: Evolve booking-form (MODIFIED R1, REMOVED R2, ADDED R3)
    runCli(["init", "date-picker-and-card", "--caps", "booking-form", "--root", dir], dir);
    runCli(
      [
        "update",
        "date-picker-and-card",
        "--phase",
        "pending_archive",
        "--review",
        "passed",
        "--root",
        dir,
      ],
      dir
    );
    const active2 = path.join(dir, ".go", "active", "date-picker-and-card");
    fs.writeFileSync(
      path.join(active2, "SUMMARY.md"),
      `# Summary\n\n## Background\nReplace date list and flat edit.\n\n## Approach\nDate picker + card editor.\n\n## Conclusion\nUpdated R1, removed R2, added R3.\n`,
      "utf8"
    );
    fs.writeFileSync(
      path.join(active2, "design.md"),
      [
        "# Design",
        "",
        "## Capability Delta",
        "### booking-form",
        "- MODIFIED R1 日期选择：日期选择框，仅可选今天起 90 天（Previously: 日期下拉列表）",
        "- REMOVED R2（Reason: 平铺编辑被卡片替代）",
        "- ADDED R3 卡片编辑：卡片式内联保存",
        "",
      ].join("\n"),
      "utf8"
    );

    fs.writeFileSync(
      path.join(dir, ".go", "specs", "booking-form.md"),
      [
        "# Capability: booking-form",
        "> 用户创建与编辑预约",
        "",
        "## Requirements",
        "- **R1 日期选择**：日期选择框，仅可选今天起 90 天 <!-- by: pending -->",
        "- **R3 卡片编辑**：卡片式内联保存 <!-- by: pending -->",
        "",
        "## Constraints & Decisions",
        `- **C1** [Irreversible] 日期按 UTC 存储 <!-- by: ${arch1.archiveId} -->`,
        "",
      ].join("\n"),
      "utf8"
    );

    const arch2 = JSON.parse(runCli(["archive", "date-picker-and-card", "--root", dir], dir));
    assert.ok(arch2.archiveId.endsWith("-date-picker-and-card"));

    // Verify default spec show hides all lineage while reflecting latest state only
    const shown = runCli(["spec", "show", "booking-form", "--root", dir], dir);
    assert.ok(shown.includes("R1 日期选择"));
    assert.ok(shown.includes("日期选择框，仅可选今天起 90 天"));
    assert.ok(!shown.includes("R2"));
    assert.ok(shown.includes("R3 卡片编辑"));
    assert.ok(!shown.includes("by:"));

    // Verify --with-lineage preserves per-item provenance across both flows
    const withLineage = runCli(
      ["spec", "show", "booking-form", "--with-lineage", "--root", dir],
      dir
    );
    assert.ok(withLineage.includes(`R1 日期选择**：日期选择框，仅可选今天起 90 天 <!-- by: ${arch2.archiveId} -->`));
    assert.ok(withLineage.includes(`C1** [Irreversible] 日期按 UTC 存储 <!-- by: ${arch1.archiveId} -->`));

    // Flow 3: /go-new refactor with explicit "none — <reason>"
    runCli(["init", "internal-store-refactor", "--root", dir], dir);
    runCli(
      [
        "update",
        "internal-store-refactor",
        "--phase",
        "pending_archive",
        "--review",
        "skipped_by_user",
        "--root",
        dir,
      ],
      dir
    );
    const active3 = path.join(dir, ".go", "active", "internal-store-refactor");
    fs.writeFileSync(
      path.join(active3, "SUMMARY.md"),
      `# Summary\n\n## Background\nRefactor internal store.\n\n## Approach\nExtract helper.\n\n## Conclusion\nZero behavior change.\n`,
      "utf8"
    );
    fs.writeFileSync(
      path.join(active3, "design.md"),
      `# Design\n\n## Capability Delta\nnone\n`,
      "utf8"
    );
    assert.equal(runCliFail(["archive", "internal-store-refactor", "--root", dir], dir).status, 4);

    fs.writeFileSync(
      path.join(active3, "design.md"),
      `# Design\n\n## Capability Delta\nnone — internal store refactor with no capability contract change\n`,
      "utf8"
    );
    const arch3 = JSON.parse(runCli(["archive", "internal-store-refactor", "--root", dir], dir));
    assert.deepEqual(arch3.specsUpdated, []);

    const decisions = fs.readFileSync(path.join(dir, ".go", "DECISIONS.md"), "utf8");
    const idx3 = decisions.indexOf("internal-store-refactor");
    const idx2 = decisions.indexOf("date-picker-and-card");
    const idx1 = decisions.indexOf("booking-form-init");
    assert.ok(idx3 < idx2 && idx2 < idx1);
    assert.ok(!decisions.includes("Supersedes:"));
    assert.ok(decisions.includes("Capabilities: `booking-form (MODIFIED R1, REMOVED R2, ADDED R3)`"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("multi-project workspace probe, per-project specs, & hierarchical memory work together", () => {
  const parent = makeTempDir();
  try {
    const repoA = path.join(parent, "service-a");
    const repoB = path.join(parent, "web-b");
    fs.mkdirSync(repoA);
    fs.mkdirSync(repoB);
    fs.writeFileSync(path.join(repoA, "package.json"), "{}");
    fs.writeFileSync(path.join(repoB, "package.json"), "{}");

    runCli(
      [
        "memory",
        "add",
        "--section",
        "Project Aliases & Terms",
        "--text",
        "`sa`: `./service-a` (API)",
        "--root",
        parent,
      ],
      parent
    );
    // Duplicate add is idempotent
    runCli(
      [
        "memory",
        "add",
        "--section",
        "Project Aliases & Terms",
        "--text",
        "`sa`: `./service-a` (API)",
        "--root",
        parent,
      ],
      parent
    );

    runCli(["init", "fix-api-timeout", "--caps", "api-gateway", "--root", repoA], repoA);
    fs.writeFileSync(
      path.join(repoA, ".go", "specs", "INDEX.md"),
      `# Capability Index\n\n- \`api-gateway\` — HTTP timeout & retry budget\n`,
      "utf8"
    );
    fs.writeFileSync(
      path.join(repoA, ".go", "specs", "api-gateway.md"),
      `# Capability: api-gateway\n> HTTP timeout & retry budget\n\n## Requirements\n- **R1 Timeout**：Upstream timeout is 5s <!-- by: 2026-12-01-gateway -->\n`,
      "utf8"
    );

    const parentProbe = JSON.parse(runCli(["probe", "--root", parent], parent));
    assert.equal(parentProbe.isMultiProject, true);
    assert.equal(parentProbe.projects.length, 2);
    assert.equal(parentProbe.activeTasks.length, 1);
    assert.equal(parentProbe.activeTasks[0].scope, "child:service-a");
    assert.equal(parentProbe.specs.length, 1);
    assert.equal(parentProbe.specs[0].scope, "child:service-a");
    assert.equal(parentProbe.specs[0].capabilities[0].name, "api-gateway");

    const parentSpecCheck = JSON.parse(runCli(["spec", "check", "--root", parent], parent));
    assert.equal(parentSpecCheck.ok, true);
    assert.equal(parentSpecCheck.checked, 1);

    // Child workspace sees parent MEMORY.md hierarchically
    const childMem = runCli(["memory", "show", "--root", repoA], repoA);
    assert.ok(childMem.includes("[parent-1]"));
    assert.ok(childMem.includes("`sa`: `./service-a` (API)"));
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});
