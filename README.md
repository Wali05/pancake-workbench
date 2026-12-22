# Pancake Play & Signal Workbench

An interactive concept prototype for exploring GTM signals, Plays, MCP calls and enrichment cost on one shared dataset.

All companies, people, prices and activity are fictional sample data in `src/`. The app makes no network calls and sends nothing. The data is frozen at 22 December 2026 so results are reproducible.

## Run it

Requires Node 22.12 or newer.

```sh
npm install
npm run dev       # development server
npm run build     # type-check and build to dist/
npm run preview   # serve the build
```

## Views

- **Signals**: CRM, product, billing and market signals in one feed. Filter by source, type, account, time range or free text. Selecting a signal opens the account's journey.
- **Play dry run**: pick a Play, read its conditions, and run it against the sample accounts. Each match lists its reasons and a suggested next action. Accounts that did not match show which conditions they missed.
- **MCP inspector**: JSON-RPC requests for Pancake's Remote MCP endpoint, with sample responses built from the same data. Only `workspace_get` is a documented tool name. The others are labelled illustrative, and all response fields are samples.
- **Data cost**: replays each agent's enrichment requests and counts what was bought once and what was reused. Turning agents on or off recalculates everything. Prices are sample values.

The **account journey** drawer opens from Signals and Play dry run. It follows people across companies, so a champion's touchpoints at their previous employer appear in the new account's timeline.

## Code map

- `src/data.ts`: accounts, contacts, events, and the journey builder
- `src/plays.ts`: Play conditions and the dry-run evaluator
- `src/enrichment.ts`: agents, lookup prices, and the reuse calculation
- `src/mcp.ts`: tool calls, requests and sample responses
- `src/views/`, `src/components/`: the interface
