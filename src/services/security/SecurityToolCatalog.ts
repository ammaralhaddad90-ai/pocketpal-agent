/**
 * Curated security-tool catalog for authorized assessment workflows.
 *
 * PocketPal is a React Native app, not a Linux security distro. These tools
 * run in CI or on a separately managed, authorized assessment host; they are
 * not bundled into the Android APK.
 */
export type SecurityToolCategory =
  | 'secrets'
  | 'dependencies'
  | 'static-analysis'
  | 'mobile'
  | 'web-dast'
  | 'template-scanning';

export type SecurityTool = {
  id: string;
  name: string;
  category: SecurityToolCategory;
  repository: string;
  license: string;
  description: string;
  execution: 'repository-ci' | 'external-lab';
  safeDefault: string;
};

export const SECURITY_TOOL_CATALOG: readonly SecurityTool[] = [
  {
    id: 'gitleaks',
    name: 'Gitleaks',
    category: 'secrets',
    repository: 'https://github.com/gitleaks/gitleaks',
    license: 'MIT',
    description: 'Detects accidentally committed credentials and tokens.',
    execution: 'repository-ci',
    safeDefault:
      'Scan the current repository; never print secret values in logs.',
  },
  {
    id: 'trivy',
    name: 'Trivy',
    category: 'dependencies',
    repository: 'https://github.com/aquasecurity/trivy',
    license: 'Apache-2.0',
    description:
      'Finds dependency vulnerabilities, misconfigurations and exposed secrets.',
    execution: 'repository-ci',
    safeDefault: 'Filesystem and dependency scans; no remote target probing.',
  },
  {
    id: 'osv-scanner',
    name: 'OSV-Scanner',
    category: 'dependencies',
    repository: 'https://github.com/google/osv-scanner',
    license: 'Apache-2.0',
    description:
      'Checks dependency manifests and lockfiles against OSV advisories.',
    execution: 'repository-ci',
    safeDefault: 'Scan checked-in manifests and lockfiles.',
  },
  {
    id: 'semgrep',
    name: 'Semgrep',
    category: 'static-analysis',
    repository: 'https://github.com/semgrep/semgrep',
    license: 'LGPL-2.1',
    description: 'Pattern-based static analysis for application source code.',
    execution: 'repository-ci',
    safeDefault: 'Static source analysis only.',
  },
  {
    id: 'mobsf',
    name: 'MobSF',
    category: 'mobile',
    repository: 'https://github.com/MobSF/Mobile-Security-Framework-MobSF',
    license: 'GPL-3.0',
    description:
      'Static and dynamic security analysis for Android and iOS packages.',
    execution: 'external-lab',
    safeDefault: 'Analyze APKs/ipas that you own or are authorized to assess.',
  },
  {
    id: 'zap',
    name: 'ZAP',
    category: 'web-dast',
    repository: 'https://github.com/zaproxy/zaproxy',
    license: 'Apache-2.0',
    description: 'Web application proxy and vulnerability scanner.',
    execution: 'external-lab',
    safeDefault:
      'Passive scan or baseline scan against a local test instance first.',
  },
  {
    id: 'nuclei',
    name: 'Nuclei',
    category: 'template-scanning',
    repository: 'https://github.com/projectdiscovery/nuclei',
    license: 'MIT',
    description:
      'Template-driven checks for known vulnerabilities and misconfigurations.',
    execution: 'external-lab',
    safeDefault:
      'Use approved, low-impact templates against explicitly authorized targets.',
  },
] as const;

export function getSecurityTools(
  category?: SecurityToolCategory,
): readonly SecurityTool[] {
  return category
    ? SECURITY_TOOL_CATALOG.filter(tool => tool.category === category)
    : SECURITY_TOOL_CATALOG;
}

export function getSecurityTool(id: string): SecurityTool | undefined {
  return SECURITY_TOOL_CATALOG.find(tool => tool.id === id);
}
