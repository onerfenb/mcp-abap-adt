/**
 * Shared helper — instantiate a raw `abap-adt-api` ADTClient using the
 * server's environment credentials. fr0ster's own AdtClient wrapper
 * (@mcp-abap-adt/adt-clients) does not yet expose ATC-run methods, so
 * the ATC handler family talks to the underlying SAP system directly.
 *
 * Connection state is intentionally separate from fr0ster's main
 * connection — ATC runs are short-lived stateful operations and don't
 * benefit from sharing fr0ster's CSRF/cookie pool.
 */
import { ADTClient } from 'abap-adt-api';

export function buildAtcAdtClient(): ADTClient {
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
