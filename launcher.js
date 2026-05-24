#!/usr/bin/env node
// Launcher for mcp-abap-adt — ensures CWD is the server's own directory
// so .env loads cleanly, and forces SAP system type to on-premise (NS4).
const path = require('node:path');
process.chdir(__dirname);
process.argv.splice(2, 0,
  '--system-type=onprem',
  '--env-path=' + path.join(__dirname, '.env'),
);
require('./bin/mcp-abap-adt.js');
