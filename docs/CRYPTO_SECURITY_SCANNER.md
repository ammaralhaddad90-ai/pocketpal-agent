# Crypto Security Scanner integration

## Scope

The PocketPal UI is the control plane. The Huawei Y8s / React Native process does
not execute Linux security scanners. Heavy tools are catalogued for a future
isolated Linux runner; this change does not download binaries, start scans, or
contact remote targets.

The supported assessment families are EVM contracts, Solana programs, web
applications/APIs, and repository/dependency review. Target registration must
include an explicit ownership/authorization confirmation and an exact target.
Wildcard web targets are rejected. Remote web targets must use HTTPS; HTTP is
accepted only for localhost test services.

## Curated tools and compatibility

| Project | Role | License reported by GitHub | Integration decision |
| --- | --- | --- | --- |
| [Slither](https://github.com/crytic/slither) | Solidity/Vyper static analysis | AGPL-3.0 | External Linux runner; do not bundle into APK |
| [Echidna](https://github.com/crytic/echidna) | EVM property-based fuzzing | AGPL-3.0 | External Linux runner; local fork/test chain only |
| [Medusa](https://github.com/crytic/medusa) | Parallel EVM fuzzing | AGPL-3.0 | External Linux runner; local fork/test chain only |
| [Foundry](https://github.com/foundry-rs/foundry) | Solidity build, unit/fuzz/invariant tests | Apache-2.0 | External Linux runner; keep transaction broadcast disabled |
| [Trident](https://github.com/Ackee-Blockchain/trident) | Solana program fuzzing | MIT | External Linux runner with local validator |
| [Nuclei](https://github.com/projectdiscovery/nuclei) | Web/API/infrastructure checks | MIT | External Linux runner; reviewed low-impact templates and exact authorized host |
| [OWASP ZAP](https://github.com/zaproxy/zaproxy) | Web application testing | Apache-2.0 | External Linux runner; passive/baseline profile first |

Repository activity and star counts are time-sensitive; the GitHub repository
metadata was checked on 2026-12-13. At that check, Slither had about 6.4k stars,
Echidna 3.2k, Foundry 10.8k, Nuclei 33.7k, Trident 410, and Medusa 504.
Popularity is a discovery signal, not a security or quality guarantee.

Aderyn was excluded from the initial runner shortlist because its GitHub
repository was marked archived during review. Mythril was not included because
its repository metadata could not be reliably resolved during this pass.

AGPL-3.0 tools are not copied into or linked into the Android application.
They are separate host-side processes; any redistribution or service deployment
must receive a license review. Apache-2.0 and MIT are permissive, but copyright
and license notices must still be preserved. This is engineering guidance, not
legal advice.

## Important limits

- Token risk / rug-pull / honeypot analysis is not yet implemented as a verdict
  engine. It needs read-only chain data adapters and chain-specific heuristics;
  static analyzers alone cannot establish token safety.
- The catalog and scope validator are integrated; the isolated runner,
  scan-job lifecycle, report storage, and real tool invocation are future work.
- No wallet keys, seed phrases, signatures, transaction broadcasts, exploit
  payloads, or production state changes are part of this integration.
- Every scan must be limited to source code, contracts, domains, and services
  owned by the user or covered by explicit written authorization.
