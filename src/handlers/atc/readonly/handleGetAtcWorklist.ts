/**
 * GetAtcWorklist Handler — fetch the findings produced by a prior
 * `CreateAtcRun` call.
 */
import type { HandlerContext } from '../../../lib/handlers/interfaces';
import { return_error, return_response } from '../../../lib/utils';
import { buildAtcAdtClient } from './atcClient';

export const TOOL_DEFINITION = {
  name: 'GetAtcWorklist',
  available_in: ['onprem', 'legacy'] as const,
  description:
    '[ATC] Retrieve the findings of a previously created ATC run. runResultId comes from CreateAtcRun.',
  inputSchema: {
    type: 'object',
    properties: {
      runResultId: {
        type: 'string',
        description: 'runResultId returned by CreateAtcRun.',
      },
      timestamp: {
        type: 'number',
        description: 'Optional timestamp filter; default 0.',
      },
      usedObjectSet: {
        type: 'string',
        description: 'Optional object-set filter; default empty.',
      },
      includeExempted: {
        type: 'boolean',
        description: 'Include exempted findings; default false.',
      },
    },
    required: ['runResultId'],
  },
} as const;

interface GetAtcWorklistArgs {
  runResultId: string;
  timestamp?: number;
  usedObjectSet?: string;
  includeExempted?: boolean;
}

export async function handleGetAtcWorklist(
  _context: HandlerContext,
  args: GetAtcWorklistArgs,
) {
  try {
    if (!args.runResultId)
      return return_error(new Error('runResultId is required'));

    const adt = buildAtcAdtClient();
    const result = await adt.atcWorklists(
      args.runResultId,
      args.timestamp ?? 0,
      args.usedObjectSet ?? '',
      args.includeExempted,
    );

    return return_response({
      data: JSON.stringify(
        {
          status: 'success',
          runResultId: args.runResultId,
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
