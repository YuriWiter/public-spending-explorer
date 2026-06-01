# Public Spending Explorer

A small React app that lets non-technical users explore Washington State vendor payment data by asking questions in plain English.

Built as a technical challenge for Golden Analytics.

## What it does

- Loads vendor payment records from the 2021-23 biennium
- Accepts natural-language questions or quick-action shortcuts
- Returns an executive summary, key findings, a chart, and a supporting table
- Logs each analysis to the browser console for audit purposes

No SQL, no BI tools, no spreadsheet skills required.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173

Production build:

```bash
npm run build
npm run preview
```

## Verify audit logging

Open DevTools → Console, run any analysis, and look for `[audit]` log groups. Each entry includes the user question, generated prompt, response summary, record count, and timing.

## Data source

The demo ships with embedded records sampled from `Vendor-Payments_2021-23` (Washington State vendor payments, biennium 2021-23). The source file in Downloads was a PDF; the embedded slice keeps the demo self-contained and offline.

To load a real `.xlsx` with the same column layout, call `loadFromXlsx(file)` from `spendingData.ts` (used internally; no upload UI in this PoC).

## How it's put together

```
src/
  App.tsx              main page + insight rendering
  types.ts             shared types
  data/                embedded payment records
  services/
    spendingData.ts    load + aggregate data (XLSX support included)
    analysis.ts        intent matching + response generation
    auditLog.ts        console audit trail
  components/          search bar, charts, tables, etc.
  utils/format.ts      currency/number formatting
```

The "AI" layer is rule-based for this PoC: regex intent matching plus templated summaries built from real aggregations. That keeps the demo offline and predictable. Swapping in OpenAI later would mean replacing `analyzeQuestion()` while keeping the same response shape.

Data loads from an embedded JSON slice by default. `loadFromXlsx()` in `spendingData.ts` handles real Excel uploads when needed.

## Trade-offs

**Embedded data instead of a backend.** Faster to ship and demo. A production version would query a database/API and paginate results.

**Client-side aggregation.** Fine for ~150 records in the demo. Would move to a backend for full datasets.

**Rule-based analysis instead of an LLM.** No API keys, no hallucinations, fully auditable. Less flexible on free-form questions.

## Production changes

If this were real software, I'd add:

- Auth and role-based access
- A real API + database (Postgres)
- Server-side aggregation and caching
- Persistent audit logs (not just `console.log`)
- Rate limiting and monitoring

## AI usage log

These are the main places I used AI while building this:

### 1. Intent regex patterns

Asked for regex ideas to map free-text questions to six analysis types (top vendors, trends, year comparison, etc.). Used the pattern list, dropped a redundant seventh intent, and kept priority order so specific matches win over generic ones.

### 2. Executive summary tone

Asked for a 3-sentence council-member briefing using sample numbers. Kept the structure (total → category → top vendor → trend) but wired numbers from live data instead of hard-coded values. Removed prescriptive language like "recommend an audit."

### 3. XLSX column mapping

Asked how to map messy Excel headers (`Bien`, `FY`, `Subobj`, etc.) to typed fields. Used the normalization approach (`lowercase + strip spaces`) with a lookup table. Skipped adding Zod validation for the PoC.

## Stack

React, TypeScript, Vite, Tailwind CSS, Recharts, XLSX
