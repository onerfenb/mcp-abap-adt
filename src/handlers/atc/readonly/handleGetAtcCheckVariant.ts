/**
 * GetAtcCheckVariant Handler — read the configuration of a single ATC
 * check variant (which checks are active, severities, etc.).
 */
import type { HandlerContext } from '../../../lib/handlers/interfaces';
import { return_error, return_response } from '../../../lib/utils';
import { buildAtcAdtClient } from './atcClient';

export const TOOL_DEFINITION = {
  name: 'GetAtcCheckVariant',
  available_in: ['onprem', 'legacy'] as const,
  description:
    '[ATC] Retrieve configuration of an ATC check variant (which checks fire, severities). Useful for verifying that a Clean Core variant is properly configured before running it.',
  inputSchema: {
    type: 'object',
    properties: {
      variant: {
        type: 'string',
        description: 'ATC variant name (e.g., STANDARD, ZZNDBS_CLEAN_CORE).',
      },
    },
    required: ['variant'],
  },
} as const;

interface GetAtcCheckVariantArgs {
  variant: string;
}

export async function handleGetAtcCheckVariant(
  _context: HandlerContext,
  args: GetAtcCheckVariantArgs,
) {
  try {
    if (!args.variant) return return_error(new Error('variant is required'));

    const adt = buildAtcAdtClient();
    const result = await adt.atcCheckVariant(args.variant);

    return return_response({
      data: JSON.stringify(
        {
          status: 'success',
          variant: args.variant,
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
