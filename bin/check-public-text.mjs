#!/usr/bin/env node
// Checks commit messages, the pull request title and description, and any files given as arguments for private
// project and person names, and fails when it finds one. Never prints the matched text.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { listedNames, privateLines } from "./private-names.mjs";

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
  let event;
  try {
    event = JSON.parse(readFileSync(eventPath, "utf8"));
  } catch {
    // The parser's own message quotes the text it failed on.
    console.log("FAIL the event file named by GITHUB_EVENT_PATH is not readable JSON");
    process.exit(1);
  }
  const pr = event?.pull_request;
  if (pr) {
    others.push({ where: "pull request title", text: pr.title ?? "" });
    others.push({ where: "pull request description", text: pr.body ?? "" });
  }
}
for (const file of process.argv.slice(2)) others.push({ where: file, text: readFileSync(file, "utf8") });

const findings = [...commits, ...others].flatMap(({ where, text }) =>
  privateLines(text).map((line) => ({ where, line })),
);

for (const f of findings) console.log(`FAIL ${f.where} line ${f.line} names a private project or person`);
console.log(
  `${commits.length} commit messages and ${others.length} other texts checked against ` +
    `${listedNames.builtIn} built-in names and ${listedNames.fromEnvironment} from KEEL_PRIVATE_NAMES`,
);
console.log(`${findings.length} problems`);
process.exit(findings.length ? 1 : 0);
