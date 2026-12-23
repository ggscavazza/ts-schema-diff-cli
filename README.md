<div align="center">

# `ts-schema-diff-cli` — OpenAPI / JSON Schema Breaking-Change Auditor

**Zero-dependency strict TypeScript CLI for catching breaking schema changes in CI pipelines**

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)](./.github/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7%20(strict)-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

</div>

---

## 🇺🇸 English
Detects `PROPERTY_REMOVED`, `REQUIRED_ADDED`, `TYPE_CHANGED`, and `ENUM_VALUE_REMOVED` as **BREAKING** (exit code `1`), while reporting `PROPERTY_ADDED` and `ENUM_VALUE_ADDED` as **NON_BREAKING**.

```bash
npm install && npm run typecheck && npm test && npm run build
node dist/cli.js before.json after.json --format markdown
node dist/cli.js before.json after.json --format json
```

---

## 🇵🇹/🇧🇷 Português
Auditor CLI em TypeScript estrito (zero dependências de runtime) que detecta **breaking changes** em contratos JSON Schema / OpenAPI dentro de pipelines de CI (retorna exit code `1` se houver quebra de compatibilidade).

```bash
npm install && npm run typecheck && npm test && npm run build
node dist/cli.js before.json after.json --format markdown
```
