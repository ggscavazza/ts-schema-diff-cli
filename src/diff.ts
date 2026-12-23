export type ChangeSeverity = "BREAKING" | "NON_BREAKING";

export type ChangeKind =
  | "PROPERTY_REMOVED"
  | "PROPERTY_ADDED"
  | "REQUIRED_ADDED"
  | "TYPE_CHANGED"
  | "ENUM_VALUE_REMOVED"
  | "ENUM_VALUE_ADDED";

export interface SchemaChange {
  path: string;
  kind: ChangeKind;
  severity: ChangeSeverity;
  message: string;
}

export interface JsonSchemaLike {
  type?: string | string[];
  properties?: Record<string, JsonSchemaLike>;
  required?: string[];
  enum?: Array<string | number | boolean | null>;
  items?: JsonSchemaLike;
}

export interface DiffReport {
  breakingCount: number;
  nonBreakingCount: number;
  changes: SchemaChange[];
}

function normalizeType(schema: JsonSchemaLike): string {
  if (!schema.type) return "any";
  return Array.isArray(schema.type) ? [...schema.type].sort().join("|") : schema.type;
}

function walkSchema(
  before: JsonSchemaLike,
  after: JsonSchemaLike,
  path: string,
  changes: SchemaChange[],
): void {
  const beforeType = normalizeType(before);
  const afterType = normalizeType(after);
  if (beforeType !== afterType) {
    changes.push({
      path,
      kind: "TYPE_CHANGED",
      severity: "BREAKING",
      message: `Type changed from '${beforeType}' to '${afterType}'.`,
    });
  }

  const beforeRequired = new Set(before.required ?? []);
  const afterRequired = new Set(after.required ?? []);
  for (const field of afterRequired) {
    if (!beforeRequired.has(field)) {
      changes.push({
        path: `${path}.${field}`,
        kind: "REQUIRED_ADDED",
        severity: "BREAKING",
        message: `Field '${field}' became required.`,
      });
    }
  }

  if (before.enum || after.enum) {
    const beforeEnum = new Set((before.enum ?? []).map(String));
    const afterEnum = new Set((after.enum ?? []).map(String));
    for (const val of beforeEnum) {
      if (!afterEnum.has(val)) {
        changes.push({
          path,
          kind: "ENUM_VALUE_REMOVED",
          severity: "BREAKING",
          message: `Enum value '${val}' was removed.`,
        });
      }
    }
    for (const val of afterEnum) {
      if (!beforeEnum.has(val)) {
        changes.push({
          path,
          kind: "ENUM_VALUE_ADDED",
          severity: "NON_BREAKING",
          message: `Enum value '${val}' was added.`,
        });
      }
    }
  }

  const beforeProps = before.properties ?? {};
  const afterProps = after.properties ?? {};
  for (const key of Object.keys(beforeProps)) {
    const propPath = `${path}.${key}`;
    const prevProp = beforeProps[key];
    const nextProp = afterProps[key];
    if (!nextProp) {
      changes.push({
        path: propPath,
        kind: "PROPERTY_REMOVED",
        severity: "BREAKING",
        message: `Property '${key}' was removed.`,
      });
    } else if (prevProp) {
      walkSchema(prevProp, nextProp, propPath, changes);
    }
  }
  for (const key of Object.keys(afterProps)) {
    if (!(key in beforeProps)) {
      changes.push({
        path: `${path}.${key}`,
        kind: "PROPERTY_ADDED",
        severity: "NON_BREAKING",
        message: `Property '${key}' was added.`,
      });
    }
  }

  if (before.items && after.items) {
    walkSchema(before.items, after.items, `${path}[]`, changes);
  }
}

export function diffSchemas(before: JsonSchemaLike, after: JsonSchemaLike): DiffReport {
  const changes: SchemaChange[] = [];
  walkSchema(before, after, "$", changes);
  const breakingCount = changes.filter((c) => c.severity === "BREAKING").length;
  return {
    breakingCount,
    nonBreakingCount: changes.length - breakingCount,
    changes,
  };
}
