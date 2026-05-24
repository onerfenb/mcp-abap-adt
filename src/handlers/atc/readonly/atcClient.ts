/**
 * Shared helper — instantiate a raw `abap-adt-api` ADTClient using the
 * server's environment credentials. fr0ster's own AdtClient wrapper
 * (@mcp-abap-adt/adt-clients) does not yet expose ATC-run methods, so
 * the ATC handler family talks to the underlying SAP system directly.
 *
 * Connection state is intentionally separate from fr0ster's main
 * connection — ATC runs are short-lived stateful operations and don't
 * benefit from sharing fr0ster's CSRF/cookie pool.
 *
 * Credentials are sourced (in priority order):
 *   1. process.env (set by the host or launcher)
 *   2. .env colocated with the server entry — fr0ster's own --env-path
 *      flag only feeds its auth-broker; raw process.env stays untouched,
 *      so we parse the file lazily on first call.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { ADTClient } from 'abap-adt-api';

let envFileLoaded = false;

function loadEnvFile(): void {
  if (envFileLoaded) return;
  envFileLoaded = true;

  // Look upward from this file (compiled to dist/handlers/atc/readonly/)
  // for the project root .env. Walk a couple of levels just in case the
  // packaging layout changes.
  const candidates = [
    path.resolve(__dirname, '../../../../.env'), // src tree
    path.resolve(__dirname, '../../../../../.env'), // dist tree
    path.resolve(process.cwd(), '.env'),
  ];
  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      val = val.replace(/^["']+|["']+$/g, '');
      if (key && !(key in process.env)) process.env[key] = val;
    }
    break;
  }
}

export function buildAtcAdtClient(): ADTClient {
  loadEnvFile();

  const baseUrl = process.env.SAP_URL;
  const username = process.env.SAP_USERNAME ?? process.env.SAP_USER;
  const password = process.env.SAP_PASSWORD;
  const client = process.env.SAP_CLIENT;
  const language = process.env.SAP_LANGUAGE;

  if (!baseUrl) throw new Error('SAP_URL is missing in environment');
  if (!username)
    throw new Error('SAP_USERNAME (or SAP_USER) is missing in environment');
  if (!password) throw new Error('SAP_PASSWORD is missing in environment');

  // Self-signed certs are common on corporate SAP systems; honour
  // the user's NODE_TLS_REJECT_UNAUTHORIZED preference (loaded from .env).
  return new ADTClient(baseUrl, username, password, client, language);
}
