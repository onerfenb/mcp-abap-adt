#!/usr/bin/env node
// Launcher for mcp-abap-adt — ensures CWD is the server's own directory
// so .env loads cleanly, and forces SAP system type to on-premise (NS4).
const fs = require('node:fs');
const path = require('node:path');
process.chdir(__dirname);

// Also load .env into process.env. fr0ster's own --env-path flag feeds
// its auth-broker only; raw process.env stays untouched. Our local ATC
// handlers (handleCreateAtcRun et al.) instantiate abap-adt-api's
// ADTClient via process.env credentials, so we need .env mirrored here.
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const key = t.slice(0, eq).trim();
    let val = t.slice(eq + 1).trim().replace(/^["']+|["']+$/g, '');
    if (key && !(key in process.env)) process.env[key] = val;
  }
}

process.argv.splice(2, 0,
  '--system-type=onprem',
  '--env-path=' + envFile,
);
require('./bin/mcp-abap-adt.js');
