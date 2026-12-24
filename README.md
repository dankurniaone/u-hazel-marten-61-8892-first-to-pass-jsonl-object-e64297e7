# u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/dankurniaone/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/dankurniaone/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Bounty: https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7

A JSON Lines filter in plain Node.js. It reads the one `/input/<id>.in`
file, keeps the lines that are exactly one JSON object, and writes them
to `/output/<id>.out` byte for byte as read, each with one LF after it.
Arrays, strings, numbers, literals, malformed JSON and blank lines drop
out and leave nothing behind.

Lines end at LF only. A CR before an LF stays part of its line and goes
back out with it, and a last line with no LF still counts. The whole
input is walked once as a buffer, so passing lines keep their spacing,
number forms, escapes and key order. A quick brace check drops most
non-objects before parsing, and `JSON.parse` judges the rest, which
matches the RFC 8259 grammar: duplicate keys and `1e400` pass, `01`,
`+1` and trailing commas fail.

## Run it

```sh
node main.ts
```

It takes no arguments. `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` can
point it at other folders for local testing; they default to `/input`
and `/output`.

Checked against the four public examples byte for byte, plus hand-picked
edges (CRLF, unicode, 999-deep nesting, a 1 MB line, empty input) and
300 fuzzed inputs compared with a naive reference.
