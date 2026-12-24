// JSONL object filter.
//
// Reads the single /input/<id>.in file and writes /output/<id>.out with
// every line that is exactly one JSON object, byte for byte as read, each
// followed by one LF. Lines end at LF only, so a CR before an LF stays
// part of its line and goes back out with it. A last line with no LF is
// still a line. An empty input still gets an empty output file.

const fs = require("node:fs");
const path = require("node:path");

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const LF = Buffer.from([0x0a]);

// JSON white space inside one line: space, tab, CR. (LF ends the line,
// so it never appears inside one.)
function isSpace(byte) {
  return byte === 0x20 || byte === 0x09 || byte === 0x0d;
}

// A line can only be an object when its first non-space byte is "{" and
// its last is "}". That cheap check drops arrays, strings, numbers,
// literals, blank lines and most junk without paying for a parse. Lines
// that pass it still go through JSON.parse, which takes exactly what
// the RFC 8259 grammar takes: duplicate keys, "__proto__", 1e400 and
// escaped lone surrogates pass; 01, +1, raw control characters in
// strings, bad escapes and trailing commas or text fail.
function isObjectLine(line) {
  let first = 0;
  let last = line.length - 1;
  while (first <= last && isSpace(line[first])) first++;
  while (last >= first && isSpace(line[last])) last--;
  if (first > last || line[first] !== 0x7b || line[last] !== 0x7d) {
    return false;
  }
  let value;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch {
    return false;
  }
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function main() {
  // The grader puts one <id>.in file in /input. Take regular files
  // only, so a stray directory with a .in name cannot be picked and
  // crash the read.
  const names = fs
    .readdirSync(inputDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".in"))
    .map((entry) => entry.name)
    .sort();
  if (names.length === 0) {
    throw new Error("no .in file in " + inputDir);
  }
  const name = names[0];
  const id = name.slice(0, -".in".length);
  const data = fs.readFileSync(path.join(inputDir, name));

  // Walk the buffer once, slicing each line out by its LF. Slices share
  // the input buffer, so passing lines keep their exact bytes (spacing,
  // CR, unicode, number forms, key order) with no re-encoding.
  const parts = [];
  let total = 0;
  let start = 0;
  while (start < data.length) {
    let end = data.indexOf(0x0a, start);
    if (end === -1) end = data.length;
    const line = data.subarray(start, end);
    if (isObjectLine(line)) {
      parts.push(line, LF);
      total += line.length + 1;
    }
    start = end + 1;
  }

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + ".out"), Buffer.concat(parts, total));
}

main();
