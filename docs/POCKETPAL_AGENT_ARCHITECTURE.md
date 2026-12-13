# PocketPal Agent

PocketPal Agent is an Android-first, hybrid extension of PocketPal AI. It keeps local GGUF inference and the existing Talent/AgentRunner architecture while adding optional cloud models and a supervised multi-agent task layer.

## Product principles

- **Local-first:** existing on-device chat and GGUF inference continue to work without an account or cloud connection.
- **Hybrid by choice:** remote providers are opt-in, separately configured, and clearly identified in the UI. Never silently upload chat history or files.
- **Provider-neutral:** use a common chat-completion adapter for OpenAI-compatible endpoints, with provider-specific configuration kept outside UI components.
- **Agentic, not uncontrolled:** agents can plan, research, draft, and run reversible tasks in an isolated workspace. External side effects require explicit user approval.
- **Auditable:** each task records its plan, tool calls, results, errors, and approval decisions.
- **Mobile-aware:** background work must respect Android lifecycle, battery, memory, and network constraints.

## Target architecture

```
Chat / Agent Command Center
          |
Task Coordinator (plan, schedule, retry, cancel)
          |
Agent roles: Manager | Researcher | Developer | Reviewer
          |
Policy Gate + Approval Queue + Audit Log
          |
Tool adapters: existing Talents | Cloud providers | Sandboxed execution
          |
Local llama.cpp / remote OpenAI-compatible APIs
```

## Delivery phases

### Phase 1 — Foundation
- Establish an isolated development branch.
- Add a central autonomy policy with a default high-autonomy allowlist.
- Document provider privacy, task lifecycle, and approval boundaries.
- Preserve upstream PocketPal behavior.

### Phase 2 — Hybrid model gateway
- Add provider configuration and a common streaming interface.
- Store credentials using the existing secure keychain facilities.
- Support OpenAI-compatible endpoints first; do not bundle API keys.
- Add connection testing, model selection, and per-conversation routing.
- Make cloud use explicit and show which provider receives each request.

### Phase 3 — Agent task runtime
- Add persistent task states: queued, planning, running, waiting_for_approval, completed, failed, cancelled.
- Add task cancellation, bounded retries, timeouts, and execution budgets.
- Reuse the existing TalentRegistry and AgentRunner rather than creating a competing tool system.
- Keep sandbox execution separate from the Android host and deny arbitrary host shell access.

### Phase 4 — Command center and verification
- Add task list, agent activity, approvals, logs, and provider status screens.
- Add unit tests for policy decisions, task transitions, and provider adapters.
- Run lint, typecheck, Jest, and Android build in CI; report only checks that actually ran.

## Autonomy policy

High autonomy allows read/search/draft and reversible sandbox work without interruption. It does not grant blanket authority.

Always require approval before:
- sending messages or publishing content;
- purchases, transfers, paid subscriptions, or other financial activity;
- accepting legal agreements or contracts;
- account/security setting changes;
- deleting user data or remote resources;
- accessing, exporting, or disclosing credentials or sensitive data.

Unknown action types are denied by default. Tool adapters must call the policy gate immediately before execution, not only when creating a plan.

## Privacy and secrets

- Never commit API keys, tokens, personal data, or provider credentials.
- Store secrets with the existing secure storage integration.
- Redact secrets from task logs and error messages.
- Cloud routing must be opt-in and visible.
- Do not send local documents, model prompts, or conversation history to a cloud provider unless the user has enabled that behavior.

## Upstream compatibility

Keep upstream changes isolated and small. Follow the repository's existing patterns, update only the English locale directly, and run the documented quality gates before proposing a pull request.
