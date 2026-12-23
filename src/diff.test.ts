import { describe, expect, it } from "vitest";
import { diffSchemas, type JsonSchemaLike } from "./diff.js";

describe("diffSchemas", () => {
  it("reports zero changes for identical schemas", () => {
    const schema: JsonSchemaLike = {
      type: "object",
      required: ["id"],
      properties: { id: { type: "string" } },
    };
    const report = diffSchemas(schema, schema);
    expect(report.breakingCount).toBe(0);
    expect(report.nonBreakingCount).toBe(0);
  });

  it("detects removed properties, newly required fields, and type changes as BREAKING", () => {
    const before: JsonSchemaLike = {
      type: "object",
      required: ["id"],
      properties: {
        id: { type: "string" },
        legacyCode: { type: "string" },
        amount: { type: "number" },
      },
    };
    const after: JsonSchemaLike = {
      type: "object",
      required: ["id", "email"],
      properties: {
        id: { type: "string" },
        amount: { type: "string" },
        email: { type: "string" },
      },
    };

    const report = diffSchemas(before, after);
    expect(report.breakingCount).toBe(3);
    expect(report.changes.map((c) => c.kind)).toContain("PROPERTY_REMOVED");
    expect(report.changes.map((c) => c.kind)).toContain("REQUIRED_ADDED");
    expect(report.changes.map((c) => c.kind)).toContain("TYPE_CHANGED");
    expect(report.changes.map((c) => c.kind)).toContain("PROPERTY_ADDED");
  });

  it("detects removed enum values as breaking and added enum values as non-breaking", () => {
    const before: JsonSchemaLike = { type: "string", enum: ["OPEN", "CLOSED"] };
    const after: JsonSchemaLike = { type: "string", enum: ["OPEN", "PENDING"] };

    const report = diffSchemas(before, after);
    expect(report.breakingCount).toBe(1);
    expect(report.nonBreakingCount).toBe(1);
    expect(report.changes[0]?.kind).toBe("ENUM_VALUE_REMOVED");
    expect(report.changes[1]?.kind).toBe("ENUM_VALUE_ADDED");
  });
});
