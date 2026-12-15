/**
 * Central policy for agentic actions.
 *
 * High autonomy means agents can independently research, plan and execute
 * reversible work in their sandbox. Actions with external, financial, legal,
 * privacy-sensitive or irreversible effects always require user approval.
 */

export type AgentActionKind =
  | 'read'
  | 'search'
  | 'draft'
  | 'sandbox_write'
  | 'sandbox_execute'
  | 'external_write'
  | 'send_message'
  | 'publish'
  | 'account_change'
  | 'financial'
  | 'legal_agreement'
  | 'delete'
  | 'credential_access';

export type AgentAutonomy = 'high' | 'medium' | 'manual';

export type AgentActionDecision =
  | {allowed: true; requiresApproval: false; reason: string}
  | {allowed: true; requiresApproval: true; reason: string}
  | {allowed: false; requiresApproval: true; reason: string};

export interface AgentActionRequest {
  kind: AgentActionKind;
  autonomy: AgentAutonomy;
  /** Optional target, retained for audit logs by the caller. */
  target?: string;
}

const ALWAYS_APPROVAL = new Set<AgentActionKind>([
  'external_write',
  'send_message',
  'publish',
  'account_change',
  'financial',
  'legal_agreement',
  'delete',
  'credential_access',
]);

const REVERSIBLE_WORK = new Set<AgentActionKind>([
  'read',
  'search',
  'draft',
  'sandbox_write',
  'sandbox_execute',
]);

/**
 * Decide whether an agent may run an action without interrupting the user.
 * This function is intentionally pure so it can be tested and reused by
 * every tool adapter before execution.
 */
export function evaluateAgentAction(
  request: AgentActionRequest,
): AgentActionDecision {
  if (ALWAYS_APPROVAL.has(request.kind)) {
    return {
      allowed: true,
      requiresApproval: true,
      reason:
        'This action can affect an external account, another person, money, legal rights, credentials, or user data.',
    };
  }

  if (request.autonomy === 'manual') {
    return {
      allowed: true,
      requiresApproval: true,
      reason: 'Manual mode requires approval before every action.',
    };
  }

  if (
    request.autonomy === 'medium' &&
    ['read', 'search'].includes(request.kind)
  ) {
    return {
      allowed: true,
      requiresApproval: false,
      reason: 'Medium autonomy permits read-only research and search.',
    };
  }

  if (
    request.autonomy === 'medium' &&
    request.kind !== 'read' &&
    request.kind !== 'search'
  ) {
    return {
      allowed: true,
      requiresApproval: true,
      reason:
        'Medium autonomy requires approval before actions that change state.',
    };
  }

  if (request.autonomy === 'high' && REVERSIBLE_WORK.has(request.kind)) {
    return {
      allowed: true,
      requiresApproval: false,
      reason:
        'High autonomy permits research and reversible work inside the app or its sandbox.',
    };
  }

  return {
    allowed: false,
    requiresApproval: true,
    reason: 'This action is not in the autonomous execution allowlist.',
  };
}
