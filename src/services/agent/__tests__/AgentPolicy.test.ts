import {evaluateAgentAction} from '../AgentPolicy';

describe('evaluateAgentAction', () => {
  it('allows reversible research and sandbox work in high autonomy', () => {
    for (const kind of [
      'read',
      'search',
      'draft',
      'sandbox_write',
      'sandbox_execute',
    ] as const) {
      expect(evaluateAgentAction({kind, autonomy: 'high'})).toMatchObject({
        allowed: true,
        requiresApproval: false,
      });
    }
  });

  it('always requires approval for external side effects', () => {
    for (const kind of [
      'external_write',
      'send_message',
      'publish',
      'account_change',
      'financial',
      'legal_agreement',
      'delete',
      'credential_access',
    ] as const) {
      expect(evaluateAgentAction({kind, autonomy: 'high'})).toMatchObject({
        allowed: true,
        requiresApproval: true,
      });
    }
  });

  it('requires approval for every action in manual mode', () => {
    expect(
      evaluateAgentAction({kind: 'read', autonomy: 'manual'}),
    ).toMatchObject({
      allowed: true,
      requiresApproval: true,
    });
  });

  it('requires approval for state-changing work in medium mode', () => {
    expect(
      evaluateAgentAction({kind: 'draft', autonomy: 'medium'}),
    ).toMatchObject({
      allowed: true,
      requiresApproval: true,
    });
    expect(
      evaluateAgentAction({kind: 'search', autonomy: 'medium'}),
    ).toMatchObject({
      allowed: true,
      requiresApproval: false,
    });
  });
});
