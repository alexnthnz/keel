#!/usr/bin/env node
// Checks commit messages, the pull request title and description, and any files given as arguments for private
// project and person names, so they fail CI before they reach a public history. Never prints the matched text.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { privateLines } from "./private-names.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });

if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
  console.log("FAIL this clone is shallow, so older commit messages are missing. Fetch the full history and run again.");
  process.exit(1);
}

const commits = git("log", "-z", "--format=%H%n%B")
  .split("\0")
  .filter(Boolean)
  .map((entry) => {
    const [id, ...rest] = entry.split("\n");
    return { where: `commit ${id.slice(0, 7)}`, text: rest.join("\n") };
  });

const others = [];
const eventPath = process.env.GITHUB_EVENT_PATH;
if (eventPath) {
  const pr = JSON.parse(readFileSync(eventPath, "utf8")).pull_request;
  if (pr) {
    others.push({ where: "pull request title", text: pr.title ?? "" });
    others.push({ where: "pull request description", text: pr.body ?? "" });
  }
}
for (const file of process.argv.slice(2)) others.push({ where: file, text: readFileSync(file, "utf8") });

const findings = [...commits, ...others].flatMap(({ where, text }) =>
  privateLines(text.replace(/\r\n?/g, "\n")).map((line) => ({ where, line })),
);

for (const f of findings) console.log(`FAIL ${f.where} line ${f.line} names a private project or person`);
console.log(`${commits.length} commit messages and ${others.length} other texts checked`);
console.log(`${findings.length} problems`);
process.exit(findings.length ? 1 : 0);
