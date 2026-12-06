import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const CLI = path.resolve(import.meta.dirname, "../skills/go/scripts/go-cli.mjs");

function runCli(args, cwd) {
  return execFileSync(process.execPath, [CLI, ...args], {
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

test("probe detects empty workspace", () => {
  const dir = makeTempDir();
  try {
    const out = JSON.parse(runCli(["probe", "--root", dir], dir));
    assert.equal(out.isEmpty, true);
    assert.equal(out.isMultiProject, false);
    assert.deepEqual(out.activeTasks, []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("init validates topic slug and word limit (<= 10 words)", () => {
  const dir = makeTempDir();
  try {
    const badCase = runCliFail(["init", "Bad_Topic", "--root", dir], dir);
    assert.equal(badCase.status, 1);

    const tooLong = runCliFail(
      ["init", "one-two-three-four-five-six-seven-eight-nine-ten-eleven", "--root", dir],
      dir
    );
    assert.equal(tooLong.status, 1);

    const ok = JSON.parse(
      runCli(["init", "add-oauth-login", "--size", "M", "--root", dir], dir)
    );
    assert.equal(ok.state.topic, "add-oauth-login");
    assert.equal(ok.state.phase, "brainstorming");
    assert.equal(ok.state.reviewStatus, "pending");
    assert.ok(fs.existsSync(path.join(dir, ".go", "MEMORY.md")));
    assert.ok(fs.existsSync(path.join(dir, ".go", "DECISIONS.md")));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("archive enforces review & SUMMARY.md and prepends newest lineage first", () => {
  const dir = makeTempDir();
  try {
    // First task: A
    runCli(["init", "auth-v1", "--size", "S", "--root", dir], dir);
    const pendingErr = runCliFail(["archive", "auth-v1", "--root", dir], dir);
    assert.equal(pendingErr.status, 2);

    runCli(
      ["update", "auth-v1", "--phase", "pending_archive", "--review", "passed", "--root", dir],
      dir
    );
    const missingSummary = runCliFail(["archive", "auth-v1", "--root", dir], dir);
    assert.equal(missingSummary.status, 3);

    fs.writeFileSync(
      path.join(dir, ".go", "active", "auth-v1", "SUMMARY.md"),
      `# Summary\n\n## Background\nInitial auth v1.\n\n## Approach\nSession cookies.\n\n## Conclusion\nImplemented basic cookie auth.\n`,
      "utf8"
    );
    const arch1 = JSON.parse(runCli(["archive", "auth-v1", "--root", dir], dir));
    assert.equal(arch1.state.phase, "archived");
    assert.ok(fs.existsSync(arch1.archivedTo));

    // Second task: A1 superseding A
    runCli(
      ["init", "auth-v1-refresh", "--size", "M", "--supersedes", "auth-v1", "--root", dir],
      dir
    );
    runCli(
      [
        "update",
        "auth-v1-refresh",
        "--phase",
        "pending_archive",
        "--review",
        "skipped_by_user",
        "--root",
        dir,
      ],
      dir
    );
    fs.writeFileSync(
      path.join(dir, ".go", "active", "auth-v1-refresh", "SUMMARY.md"),
      `# Summary\n\n## Background\nEvolving auth-v1 to support refresh tokens.\n\n## Approach\nRotating refresh token on top of auth-v1.\n\n## Conclusion\nAdded refresh rotation; supersedes auth-v1.\n`,
      "utf8"
    );
    runCli(["archive", "auth-v1-refresh", "--root", dir], dir);

    const decisions = fs.readFileSync(path.join(dir, ".go", "DECISIONS.md"), "utf8");
    const idxA1 = decisions.indexOf("auth-v1-refresh");
    const idxA = decisions.indexOf("| auth-v1\n");
    assert.ok(idxA1 !== -1 && idxA !== -1);
    assert.ok(idxA1 < idxA, "Newer iteration A1 must appear before A in DECISIONS.md");
    assert.ok(decisions.includes("Supersedes: `auth-v1`"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("multi-project workspace probe & hierarchical memory work together", () => {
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

    runCli(["init", "fix-api-timeout", "--size", "S", "--root", repoA], repoA);

    const parentProbe = JSON.parse(runCli(["probe", "--root", parent], parent));
    assert.equal(parentProbe.isMultiProject, true);
    assert.equal(parentProbe.projects.length, 2);
    assert.equal(parentProbe.activeTasks.length, 1);
    assert.equal(parentProbe.activeTasks[0].scope, "child:service-a");

    // Child workspace sees parent MEMORY.md hierarchically
    const childMem = runCli(["memory", "show", "--root", repoA], repoA);
    assert.ok(childMem.includes("[parent-1]"));
    assert.ok(childMem.includes("`sa`: `./service-a` (API)"));
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});
