import {
  getSecurityTool,
  getSecurityTools,
  SECURITY_TOOL_CATALOG,
} from '../SecurityToolCatalog';

describe('SecurityToolCatalog', () => {
  it('contains the core repository and application security tools', () => {
    expect(SECURITY_TOOL_CATALOG.map(tool => tool.id)).toEqual([
      'gitleaks',
      'trivy',
      'osv-scanner',
      'semgrep',
      'mobsf',
      'zap',
      'nuclei',
      'slither',
      'echidna',
      'medusa',
      'foundry',
      'trident',
    ]);
  });

  it('keeps repository scanners separate from external lab tools', () => {
    expect(
      getSecurityTools()
        .filter(tool => tool.execution === 'repository-ci')
        .map(tool => tool.id),
    ).toEqual(['gitleaks', 'trivy', 'osv-scanner', 'semgrep']);
    expect(
      getSecurityTools()
        .filter(tool => tool.execution === 'external-lab')
        .map(tool => tool.id),
    ).toEqual([
      'mobsf',
      'zap',
      'nuclei',
      'slither',
      'echidna',
      'medusa',
      'foundry',
      'trident',
    ]);
  });

  it('filters by category and returns undefined for unknown tools', () => {
    expect(getSecurityTools('dependencies').map(tool => tool.id)).toEqual([
      'trivy',
      'osv-scanner',
    ]);
    expect(getSecurityTool('mobsf')?.license).toBe('GPL-3.0');
    expect(getSecurityTool('slither')?.license).toBe('AGPL-3.0');
    expect(getSecurityTool('trident')?.license).toBe('MIT');
    expect(getSecurityTools('solana-programs').map(tool => tool.id)).toEqual([
      'trident',
    ]);
    expect(getSecurityTool('not-a-tool')).toBeUndefined();
  });

  it('documents a safe default for every catalog entry', () => {
    expect(
      SECURITY_TOOL_CATALOG.every(tool => tool.safeDefault.length > 0),
    ).toBe(true);
  });
});
