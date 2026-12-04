import { createHash } from "node:crypto";

// A private project or person name is listed by the SHA-256 of its lowercase form,
// so this public file can catch the word without spelling it. A maintainer can add
// more names without publishing even their hashes through KEEL_PRIVATE_NAMES.
const sha256 = (word) => createHash("sha256").update(word).digest("hex");
const hashes = new Set([
  "bc0dec996a6ee53daa272fb8f3d31302d73dae4cc6498f51b278a3affa36faf8",
  "4135aa9dc1b842a653dea846903ddb95bfb8c5a10c504a7fa16e10bc31d1fdf0",
]);
const builtIn = hashes.size;
const extra = (process.env.KEEL_PRIVATE_NAMES ?? "").toLowerCase().split(/[\s,]+/).filter(Boolean);
// Text is matched one word at a time, so an entry that is not one word would never match.
const unusable = extra.findIndex((name) => !/^[a-z0-9]+$/.test(name));
if (unusable >= 0) {
  throw new Error(`KEEL_PRIVATE_NAMES entry ${unusable + 1} is not one word of letters and digits, so it can never match`);
}
for (const name of extra) hashes.add(sha256(name));

export const listedNames = { builtIn, fromEnvironment: extra.length };

const digests = new Map();
function isPrivateWord(word) {
  if (!digests.has(word)) digests.set(word, hashes.has(sha256(word)));
  return digests.get(word);
}

export const hasPrivateName = (text) => (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).some(isPrivateWord);

export const privateLines = (text) =>
  text.split("\n").flatMap((line, i) => (hasPrivateName(line) ? [i + 1] : []));
