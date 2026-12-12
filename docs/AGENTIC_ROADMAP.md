# Agentic roadmap

This is the working checklist for PocketPal Agent.

- [x] Confirm the repository is a fork of a-ghorbani/pocketpal-ai.
- [x] Create feature/agentic-foundation from main.
- [x] Define high-autonomy policy and mandatory approval boundaries.
- [x] Document hybrid, multi-agent architecture.
- [ ] Inspect and integrate the existing AgentRunner and TalentRegistry.
- [ ] Implement secure OpenAI-compatible provider adapter.
- [ ] Add provider settings and explicit local/cloud routing.
- [ ] Implement persistent task coordinator and audit events.
- [ ] Add agent command center UI.
- [ ] Add isolated execution adapter and tool permission checks.
- [ ] Add tests and Android CI build.
- [ ] Produce and verify an installable Android APK.

## Acceptance criteria

1. Existing offline GGUF chat still works without credentials or network.
2. Cloud providers are opt-in and secrets are never stored in plain text.
3. High autonomy executes only approved reversible action categories.
4. External side effects always stop for explicit approval.
5. Tasks can be cancelled and their tool activity inspected.
6. No release or build is described as successful until CI or a device build confirms it.
