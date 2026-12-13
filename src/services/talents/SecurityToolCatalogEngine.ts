import {
  getSecurityTools,
  type SecurityToolCategory,
} from '../security/SecurityToolCatalog';
import type {TalentEngine, TalentResult, ToolDefinition} from './types';

const CATEGORIES: SecurityToolCategory[] = [
  'secrets',
  'dependencies',
  'static-analysis',
  'mobile',
  'web-dast',
  'template-scanning',
  'evm-contracts',
  'evm-fuzzing',
  'solana-programs',
];

/** Read-only discovery talent; it never launches scanners or contacts targets. */
export class SecurityToolCatalogEngine implements TalentEngine {
  readonly name = 'security_tool_catalog';

  async execute(args: Record<string, any>): Promise<TalentResult> {
    const requested = args.category;
    if (requested !== undefined && !CATEGORIES.includes(requested)) {
      return {
        type: 'error',
        summary:
          'Unknown security-tool category. Request the catalog without a category to see all options.',
        errorMessage: 'invalid_category',
      };
    }

    const tools = getSecurityTools(
      requested as SecurityToolCategory | undefined,
    );
    const summary = tools
      .map(tool =>
        [
          `${tool.name} (${tool.category})`,
          tool.description,
          `Repository: ${tool.repository}`,
          `License: ${tool.license}`,
          `Execution: ${tool.execution}`,
          `Safe default: ${tool.safeDefault}`,
        ].join('\n'),
      )
      .join('\n\n');

    return {
      type: 'text',
      summary: `Curated security tools for authorized assessment only. This catalog is informational; it does not run scans. Heavy scanners require a separately managed Linux runner.\n\n${summary}`,
      links: tools.map(tool => tool.repository),
    };
  }

  toToolDefinition(): ToolDefinition {
    return {
      type: 'function',
      function: {
        name: this.name,
        description:
          'List vetted open-source security tools by category. Read-only information only; does not run scans or interact with targets.',
        parameters: {
          type: 'object',
          properties: {
            category: {
              type: 'string',
              enum: CATEGORIES,
              description: 'Optional category filter.',
            },
          },
          additionalProperties: false,
        },
      },
    };
  }
}
