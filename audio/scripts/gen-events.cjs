#!/usr/bin/env node
// Writes audio/events.json from the event table in src/events.ts (via the built library).
// Usage: npm run events   (builds first)
const fs = require('fs');
const path = require('path');
(async () => {
  const lib = await import(path.resolve(__dirname, '../dist/otr-audio.js'));
  const table = lib.eventTable();
  const out = path.resolve(__dirname, '../events.json');
  fs.writeFileSync(out, JSON.stringify(table, null, 1) + '\n');
  console.log(`wrote ${table.events.length} events to events.json`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
