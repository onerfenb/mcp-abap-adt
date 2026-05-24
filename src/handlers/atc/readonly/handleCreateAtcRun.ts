/**
 * CreateAtcRun Handler — kicks off an ATC variant against a single
 * ABAP object (program, class, package, etc.).
 *
 * Wraps `abap-adt-api`'s `createAtcRun` because fr0ster's own
 * @mcp-abap-adt/adt-clients does not yet expose ATC-run execution.
 *
 * The run is server-side; this call returns a `runResultId` that the
 * caller hands to `GetAtcWorklist` to fetch the findings.
 */
import type { HandlerContext } from '../../../lib/handlers/interfaces';
import { return_error, return_response } from '../../../lib/utils';
import { buildAtcAdtClient } from './atcClient';

export const TOOL_DEFINITION = {
  name: 'CreateAtcRun',
  available_in: ['onprem', 'legacy'] as const,
  description:
    '[ATC] Trigger an ATC check variant against a single ABAP object. Returns the runResultId — pass it to GetAtcWorklist to fetch findings. Variant must already exist in SAP (e.g. STANDARD, ZZNDBS_CLEAN_CORE).',
  inputSchema: {
    type: 'object',
    properties: {
      variant: {
        type: 'string',
        description:
          'ATC check variant name (e.g., "STANDARD" or a Z-variant like "ZZNDBS_CLEAN_CORE").',
      },
      mainUrl: {
        type: 'string',
        description:
          'ADT URI of the target object (e.g., /sap/bc/adt/programs/programs/ztest_clean_core).',
      },
      maxResults: {
        type: 'number',
        description:
          'Optional cap on findings returned. Default: server default.',
      },
    },
    required: ['variant', 'mainUrl'],
  },
} as const;

interface CreateAtcRunArgs {
  variant: string;
  mainUrl: string;
  maxResults?: number;
}

export async function handleCreateAtcRun(
  _context: HandlerContext,
  args: CreateAtcRunArgs,
) {
  try {
    if (!args.variant) return return_error(new Error('variant is required'));
    if (!args.mainUrl) return return_error(new Error('mainUrl is required'));

    const adt = buildAtcAdtClient();
    const result = await adt.createAtcRun(
      args.variant,
      args.mainUrl,
      args.maxResults,
    );

    return return_response({
      data: JSON.stringify(
        {
          status: 'success',
          variant: args.variant,
          mainUrl: args.mainUrl,
          result,
        },
        null,
        2,
      ),
    } as any);
  } catch (error: unknown) {
    return return_error(
      error instanceof Error ? error : new Error(String(error)),
    );
  }
}
