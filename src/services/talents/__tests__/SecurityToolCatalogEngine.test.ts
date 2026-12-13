import {SecurityToolCatalogEngine} from '../SecurityToolCatalogEngine';

describe('SecurityToolCatalogEngine', () => {
  it('returns repository-backed security tools without running them', async () => {
    const engine = new SecurityToolCatalogEngine();
    const result = await engine.execute({});
    expect(result.type).toBe('text');
    if (result.type === 'text') {
      expect(result.summary).toContain('Gitleaks');
      expect(result.summary).toContain('MobSF');
      expect(result.summary).toContain('Slither');
      expect(result.summary).toContain('Trident');
      expect(result.summary).toContain('does not run scans');
      expect(result.links).toContain(
        'https://github.com/projectdiscovery/nuclei',
      );
    }
  });

  it('supports a category filter', async () => {
    const engine = new SecurityToolCatalogEngine();
    const result = await engine.execute({category: 'mobile'});
    expect(result.type).toBe('text');
    if (result.type === 'text') {
      expect(result.summary).toContain('MobSF');
      expect(result.summary).not.toContain('Gitleaks');
    }
  });

  it('supports EVM and Solana scanner categories', async () => {
    const engine = new SecurityToolCatalogEngine();
    const evm = await engine.execute({category: 'evm-contracts'});
    const solana = await engine.execute({category: 'solana-programs'});
    expect(evm.type).toBe('text');
    expect(solana.type).toBe('text');
    if (evm.type === 'text') {
      expect(evm.summary).toContain('Slither');
      expect(evm.summary).toContain('Foundry');
    }
    if (solana.type === 'text') {
      expect(solana.summary).toContain('Trident');
    }
  });

  it('rejects unknown categories', async () => {
    const result = await new SecurityToolCatalogEngine().execute({
      category: 'exploit',
    });
    expect(result.type).toBe('error');
  });

  it('exposes a read-only tool schema', () => {
    const schema = new SecurityToolCatalogEngine().toToolDefinition();
    expect(schema.function.name).toBe('security_tool_catalog');
    expect(schema.function.description).toContain('does not run scans');
  });
});
