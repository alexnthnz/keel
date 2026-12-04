import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const bin = dirname(fileURLToPath(import.meta.url));
const script = join(bin, "check-public-text.mjs");
const WORD = "zorblat";

process.env.KEEL_PRIVATE_NAMES = WORD;
const { hasPrivateName, privateLines } = await import("./private-names.mjs");

test("the listed word is caught in any case and next to punctuation", () => {
  for (const text of ["zorblat", "Zorblat", "ZORBLAT", "(zorblat),", "fix: zorblat's page", "needs-zorblat"]) {
    assert.equal(hasPrivateName(text), true, text.replace(WORD, "<word>"));
  }
});

test("a longer word that only starts with it, and a neutral sentence, pass", () => {
  for (const text of ["zorblatish", "zorblats", "zorblat2", "ZorblatApp"]) assert.equal(hasPrivateName(text), false, text);
  assert.equal(hasPrivateName("A neutral sentence about hooks."), false);
});

test("privateLines returns 1-based line numbers", () => {
  assert.deepEqual(privateLines(`one\ntwo ${WORD}\nthree\nZORBLAT four\n`), [2, 4]);
  assert.deepEqual(privateLines("nothing here"), []);
});

const run = (args, cwd, env = {}) =>
  spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, KEEL_PRIVATE_NAMES: WORD, GITHUB_EVENT_PATH: "", ...env },
  });
const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const out = (r) => r.stdout + r.stderr;

function makeRepo(message) {
  const dir = mkdtempSync(join(tmpdir(), "keel-public-text-"));
  git(dir, "init", "-q");
  git(dir, "config", "user.name", "Tester");
  git(dir, "config", "user.email", "tester@example.com");
  git(dir, "config", "commit.gpgsign", "false");
  git(dir, "commit", "-q", "--allow-empty", "-m", message);
  return { dir, id: git(dir, "rev-parse", "HEAD").slice(0, 7) };
}

const eventFile = (dir, pull_request) => {
  const file = join(dir, "event.json");
  writeFileSync(file, JSON.stringify({ pull_request }));
  return file;
};

test("a clean commit and a clean event file pass", () => {
  const { dir } = makeRepo("feat: add a thing");
  const event = eventFile(dir, { title: "feat: add a thing", body: "Plain text." });
  const r = run([], dir, { GITHUB_EVENT_PATH: event });
  assert.equal(r.status, 0, out(r));
  assert.match(out(r), /1 commit messages and 2 other texts checked .* and 1 from KEEL_PRIVATE_NAMES\n0 problems/);
});

test("an event without a pull request, and an empty name variable, pass and say what was checked", () => {
  const { dir } = makeRepo("feat: add a thing");
  for (const pullRequest of [undefined, null]) {
    const r = run([], dir, { GITHUB_EVENT_PATH: eventFile(dir, pullRequest), KEEL_PRIVATE_NAMES: "" });
    assert.equal(r.status, 0, out(r));
    assert.match(out(r), /1 commit messages and 0 other texts checked .* and 0 from KEEL_PRIVATE_NAMES/);
  }
});

test("the word in an older commit fails and names that commit alone", () => {
  const { dir, id } = makeRepo(`feat: first\n\nsee ${WORD} here`);
  git(dir, "commit", "-q", "--allow-empty", "-m", "feat: second", "-m", "clean body");
  const r = run([], dir);
  assert.equal(r.status, 1);
  assert.deepEqual(out(r).match(/^FAIL .*$/gm), [`FAIL commit ${id} line 3 names a private project or person`]);
  assert.match(out(r), /2 commit messages/);
});

test("an event file that is not JSON fails without echoing its text", () => {
  const { dir } = makeRepo("feat: add a thing");
  const file = join(dir, "event.json");
  writeFileSync(file, `{"pull_request":{"title":${WORD} oops`);
  const r = run([], dir, { GITHUB_EVENT_PATH: file });
  assert.equal(r.status, 1);
  assert.ok(!out(r).toLowerCase().includes(WORD));
});

test("a listed entry that is not one word fails loudly without echoing it", () => {
  const { dir } = makeRepo("feat: add a thing");
  const r = run([], dir, { KEEL_PRIVATE_NAMES: `${WORD} foo-bar` });
  assert.notEqual(r.status, 0);
  assert.match(out(r), /KEEL_PRIVATE_NAMES entry 2 /);
  assert.ok(!out(r).includes("foo-bar"));
});

test("a commit message with the word fails, naming the commit and line but not the word", () => {
  const { dir, id } = makeRepo(`feat: add a thing\n\nbody line\nsee ${WORD} here`);
  const r = run([], dir);
  assert.equal(r.status, 1);
  assert.match(out(r), new RegExp(`FAIL commit ${id} line 4 `));
  assert.ok(!out(r).toLowerCase().includes(WORD));
});

test("a pull request title or description with the word fails without echoing it", () => {
  const { dir } = makeRepo("feat: add a thing");
  const title = run([], dir, { GITHUB_EVENT_PATH: eventFile(dir, { title: `Fix ${WORD}`, body: "ok" }) });
  assert.equal(title.status, 1);
  assert.match(out(title), /FAIL pull request title line 1 /);
  assert.ok(!out(title).toLowerCase().includes(WORD));

  const body = run([], dir, { GITHUB_EVENT_PATH: eventFile(dir, { title: "ok", body: `a\nb\r\nc ${WORD}` }) });
  assert.equal(body.status, 1);
  assert.match(out(body), /FAIL pull request description line 3 /);
  assert.ok(!out(body).toLowerCase().includes(WORD));
});

test("a null pull request body passes", () => {
  const { dir } = makeRepo("feat: add a thing");
  const r = run([], dir, { GITHUB_EVENT_PATH: eventFile(dir, { title: "ok", body: null }) });
  assert.equal(r.status, 0, out(r));
});

test("a draft file given as an argument is checked and named", () => {
  const { dir } = makeRepo("feat: add a thing");
  const draft = join(dir, "draft.md");
  writeFileSync(draft, `Title\n\n${WORD}\n`);
  const r = run([draft], dir);
  assert.equal(r.status, 1);
  assert.ok(out(r).includes(`FAIL ${draft} line 3 `));
  assert.ok(!out(r).toLowerCase().includes(WORD));
});

test("a shallow clone fails with a clear message", () => {
  const { dir } = makeRepo("feat: first");
  git(dir, "commit", "-q", "--allow-empty", "-m", "feat: second");
  const clone = mkdtempSync(join(tmpdir(), "keel-public-text-clone-"));
  git(clone, "clone", "-q", "--depth", "1", `file://${resolve(dir)}`, "c");
  const r = run([], join(clone, "c"));
  assert.equal(r.status, 1);
  assert.match(out(r), /shallow/);
});
