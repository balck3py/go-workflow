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
  return fs.mkdtempSync(path.join(os.tmpdir(), "go-workflow-v2-test-"));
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

test("init validates topic slug, word limit, and tracks (feature/bugfix/quick)", () => {
  const dir = makeTempDir();
  try {
    assert.equal(runCliFail(["init", "Bad_Topic", "--root", dir], dir).status, 1);
    assert.equal(
      runCliFail(
        ["init", "one-two-three-four-five-six-seven-eight-nine-ten-eleven", "--root", dir],
        dir
      ).status,
      1
    );
    assert.equal(
      runCliFail(["init", "valid-topic", "--track", "invalid", "--root", dir], dir).status,
      1
    );

    const quick = JSON.parse(
      runCli(["init", "tweak-header", "--track", "quick", "--root", dir], dir)
    );
    assert.equal(quick.state.schemaVersion, 2);
    assert.equal(quick.state.track, "quick");
    assert.equal(quick.state.size, "S");
    assert.equal(quick.state.phase, "awaiting_approval");
    assert.equal(quick.state.verifyStatus, "pending");

    const bug = JSON.parse(
      runCli(["init", "fix-cache-race", "--track", "bugfix", "--size", "M", "--root", dir], dir)
    );
    assert.equal(bug.state.track, "bugfix");
    assert.equal(bug.state.phase, "discovering");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("archive enforces verifyStatus, reviewStatus, SUMMARY.md, sanitization, and A1 -> A lineage", () => {
  const dir = makeTempDir();
  try {
    runCli(["init", "auth-v1", "--track", "feature", "--size", "S", "--root", dir], dir);

    // Blocked while verifyStatus is pending
    assert.equal(runCliFail(["archive", "auth-v1", "--root", dir], dir).status, 2);

    // Mark verify passed, still blocked while reviewStatus is pending
    runCli(["update", "auth-v1", "--verify", "passed", "--root", dir], dir);
    assert.equal(runCliFail(["archive", "auth-v1", "--root", dir], dir).status, 2);

    // Mark review passed, blocked while SUMMARY.md is missing
    runCli(
      ["update", "auth-v1", "--phase", "pending_archive", "--review", "passed", "--root", dir],
      dir
    );
    assert.equal(runCliFail(["archive", "auth-v1", "--root", dir], dir).status, 3);

    // Secret in SUMMARY.md is deterministically blocked (exit code 4)
    const summaryPath = path.join(dir, ".go", "active", "auth-v1", "SUMMARY.md");
    fs.writeFileSync(
      summaryPath,
      `# Summary\n\n## Background\nInitial auth.\n\n## Approach\nToken ghp_abcdefghijklmnopqrstuvwxyz123456.\n\n## Conclusion\nDone.\n`,
      "utf8"
    );
    assert.equal(runCliFail(["archive", "auth-v1", "--root", dir], dir).status, 4);

    // Redacted SUMMARY.md succeeds
    fs.writeFileSync(
      summaryPath,
      `# Summary\n\n## Background\nInitial auth v1.\n\n## Approach\nSession cookies [Irreversible].\n\n## Conclusion\nImplemented basic cookie auth.\n`,
      "utf8"
    );
    const arch1 = JSON.parse(runCli(["archive", "auth-v1", "--root", dir], dir));
    assert.equal(arch1.state.phase, "archived");
    assert.ok(fs.existsSync(arch1.archivedTo));

    // Second task A1 superseding A
    runCli(
      ["init", "auth-v1-refresh", "--track", "feature", "--supersedes", "auth-v1", "--root", dir],
      dir
    );
    runCli(
      [
        "update",
        "auth-v1-refresh",
        "--phase",
        "pending_archive",
        "--verify",
        "passed",
        "--review",
        "skipped_by_user",
        "--root",
        dir,
      ],
      dir
    );
    fs.writeFileSync(
      path.join(dir, ".go", "active", "auth-v1-refresh", "SUMMARY.md"),
      `# Summary\n\n## Background\nEvolving auth-v1 with refresh rotation.\n\n## Approach\nRotating refresh tokens on top of auth-v1.\n\n## Conclusion\nAdded refresh rotation; supersedes auth-v1.\n`,
      "utf8"
    );
    runCli(["archive", "auth-v1-refresh", "--root", dir], dir);

    const decisions = fs.readFileSync(path.join(dir, ".go", "DECISIONS.md"), "utf8");
    const idxA1 = decisions.indexOf("auth-v1-refresh");
    const idxA = decisions.indexOf("| auth-v1\n");
    assert.ok(idxA1 !== -1 && idxA !== -1);
    assert.ok(idxA1 < idxA, "Newer iteration A1 must appear before A in DECISIONS.md");
    assert.ok(decisions.includes("Supersedes: `auth-v1`"));
    assert.ok(decisions.includes("`[Irreversible]`"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("handoff records deadEnds & nextStep and blocks secrets deterministically", () => {
  const dir = makeTempDir();
  try {
    runCli(["init", "migrate-queue", "--track", "bugfix", "--root", dir], dir);
    const secretErr = runCliFail(
      ["handoff", "migrate-queue", "--next", "use sk-abcdefghijklmnopqrstuvwxyz123456", "--root", dir],
      dir
    );
    assert.equal(secretErr.status, 4);

    const h1 = JSON.parse(
      runCli(
        [
          "handoff",
          "migrate-queue",
          "--next",
          "Finish consumer retry backoff in worker.ts",
          "--dead-end",
          "Redis streams consumer group reset broke pending acks",
          "--agent",
          "antigravity",
          "--root",
          dir,
        ],
        dir
      )
    );
    assert.equal(h1.handoff.nextStep, "Finish consumer retry backoff in worker.ts");
    assert.deepEqual(h1.deadEnds, ["Redis streams consumer group reset broke pending acks"]);

    // Duplicate dead-end is idempotent
    const h2 = JSON.parse(
      runCli(
        [
          "handoff",
          "migrate-queue",
          "--dead-end",
          "Redis streams consumer group reset broke pending acks",
          "--root",
          dir,
        ],
        dir
      )
    );
    assert.equal(h2.deadEnds.length, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("debt scanner lists shortcut: comments and ignores .go/ and node_modules/", () => {
  const dir = makeTempDir();
  try {
    fs.mkdirSync(path.join(dir, "src"), { recursive: true });
    fs.mkdirSync(path.join(dir, "node_modules", "pkg"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "src", "cache.ts"),
      `export const size = 100;\n// shortcut: fixed LRU size, make configurable when tenant count > 50\n`,
      "utf8"
    );
    fs.writeFileSync(
      path.join(dir, "node_modules", "pkg", "ignored.js"),
      `// shortcut: should never appear\n`,
      "utf8"
    );

    const items = JSON.parse(runCli(["debt", "--json", "--root", dir], dir));
    assert.equal(items.length, 1);
    assert.equal(items[0].file, "src/cache.ts");
    assert.equal(items[0].line, 2);
    assert.match(items[0].note, /fixed LRU size/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("multi-project workspace probe, hierarchical memory, and memory secret guard work together", () => {
  const parent = makeTempDir();
  try {
    const repoA = path.join(parent, "service-a");
    const repoB = path.join(parent, "web-b");
    fs.mkdirSync(repoA);
    fs.mkdirSync(repoB);
    fs.writeFileSync(path.join(repoA, "package.json"), "{}");
    fs.writeFileSync(path.join(repoB, "package.json"), "{}");

    // Secret in memory add is rejected (exit code 4)
    assert.equal(
      runCliFail(
        ["memory", "add", "--text", "DB is postgres://admin:supersecret123@db.internal/app", "--root", parent],
        parent
      ).status,
      4
    );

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

    runCli(["init", "fix-api-timeout", "--track", "bugfix", "--size", "S", "--root", repoA], repoA);

    const parentProbe = JSON.parse(runCli(["probe", "--root", parent], parent));
    assert.equal(parentProbe.isMultiProject, true);
    assert.equal(parentProbe.projects.length, 2);
    assert.equal(parentProbe.activeTasks.length, 1);
    assert.equal(parentProbe.activeTasks[0].scope, "child:service-a");
    assert.equal(parentProbe.activeTasks[0].track, "bugfix");

    const childMem = runCli(["memory", "show", "--root", repoA], repoA);
    assert.ok(childMem.includes("[parent-1]"));
    assert.ok(childMem.includes("`sa`: `./service-a` (API)"));
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});
