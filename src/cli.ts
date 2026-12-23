#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { diffSchemas, type JsonSchemaLike } from "./diff.js";
import { formatJson, formatMarkdown } from "./formatters.js";

const args = process.argv.slice(2);
const beforePath = args[0];
const afterPath = args[1];
const formatIdx = args.indexOf("--format");
const format = formatIdx >= 0 ? args[formatIdx + 1] : "markdown";

if (!beforePath || !afterPath) {
  console.error("Usage: schema-diff <before.json> <after.json> [--format markdown|json]");
  process.exit(2);
}

const before = JSON.parse(readFileSync(beforePath, "utf8")) as JsonSchemaLike;
const after = JSON.parse(readFileSync(afterPath, "utf8")) as JsonSchemaLike;
const report = diffSchemas(before, after);

console.log(format === "json" ? formatJson(report) : formatMarkdown(report));
process.exit(report.breakingCount > 0 ? 1 : 0);
