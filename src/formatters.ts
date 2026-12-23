import type { DiffReport } from "./diff.js";

export function formatMarkdown(report: DiffReport): string {
  if (report.changes.length === 0) {
    return "No schema changes detected.";
  }
  const header = `## Schema Diff Report\n\n- **Breaking:** ${report.breakingCount}\n- **Non-breaking:** ${report.nonBreakingCount}\n`;
  const rows = report.changes.map((c) => `| \`${c.severity}\` | \`${c.kind}\` | \`${c.path}\` | ${c.message} |`);
  return `${header}\n| Severity | Kind | Path | Message |\n|---|---|---|---|\n${rows.join("\n")}`;
}

export function formatJson(report: DiffReport): string {
  return JSON.stringify(report, null, 2);
}
