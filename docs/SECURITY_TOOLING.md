# PocketPal Agent — Security Tooling

## What is included

PocketPal Agent now has a curated, typed security-tool catalog and a repository
security workflow. The Android app does **not** bundle Kali/Linux executables:
mobile apps are not a suitable or safe place to host Nmap, Metasploit, sqlmap,
or other host-level security toolchains. Tools that need a Linux host run in
GitHub Actions or in a separately managed assessment lab.

## Selected open-source projects

| Tool | Purpose | License | Integration |
|---|---|---|---|
| [Gitleaks](https://github.com/gitleaks/gitleaks) | Detect committed secrets | MIT | Repository CI |
| [Trivy](https://github.com/aquasecurity/trivy) | Dependency, filesystem and configuration checks | Apache-2.0 | Repository CI |
| [OSV-Scanner](https://github.com/google/osv-scanner) | Dependency vulnerability advisories | Apache-2.0 | Repository CI |
| [Semgrep](https://github.com/semgrep/semgrep) | Static source analysis | LGPL-2.1 | Repository CI |
| [MobSF](https://github.com/MobSF/Mobile-Security-Framework-MobSF) | Android/iOS package analysis | GPL-3.0 | External lab |
| [ZAP](https://github.com/zaproxy/zaproxy) | Web/API proxy and DAST | Apache-2.0 | External lab |
| [Nuclei](https://github.com/projectdiscovery/nuclei) | Template-based vulnerability checks | MIT | External lab |

The catalog is deliberately layered: Gitleaks, Trivy, OSV-Scanner and Semgrep
can inspect this repository in CI. MobSF analyzes built mobile packages. ZAP
and Nuclei assess a running web/API service and must be run from a controlled
lab or approved environment.

## CI workflow

The `.github/workflows/security.yml` workflow can run on pull requests,
pushes to main, and manual dispatch. It runs repository-scoped checks only.
It does not scan arbitrary public IPs, discover third-party assets, exploit
services, or attempt credential validation.

Initial security results are uploaded as artifacts and do not block the
existing Android/iOS build pipeline until the project has a reviewed baseline.
After reviewing findings, maintainers can change the workflow to enforce
severity thresholds.

## Authorized assessment boundary

- Only test systems you own or have explicit written authorization to assess.
- Record the exact hostname/IP, app build, test window, and permitted techniques
  before running any external-lab tool.
- Start with passive or low-impact checks. Active scans, fuzzing, exploitation,
  credential testing, and destructive checks are not unattended actions.
- Never run a scan against a target supplied by untrusted model output.
- Do not place API keys, signing keys, production credentials, or customer data
  in prompts, test fixtures, CI logs, or reports.
- Treat scanner findings as hypotheses until manually validated.

## Reproducing checks locally

Install the tools from their official repositories and run them against this
checkout. For mobile-package analysis, build a debug APK and submit that APK
to a private MobSF instance. For web testing, use a disposable local test
service and ZAP's baseline/passive mode before considering active rules.

## Limitations

This change adds the tool catalog and repository CI integration. It does not
install a remote pentest server, configure cloud credentials, launch scans on
third-party systems, or claim that a penetration test has passed. External
lab integrations need an explicit target-scope approval screen and a secured
runner service before execution can be enabled in the app.
