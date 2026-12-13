import {SecurityToolCatalogEngine} from '../SecurityToolCatalogEngine';

describe('SecurityToolCatalogEngine', () => {
  it('returns repository-backed security tools without running them', async () => {
    const engine = new SecurityToolCatalogEngine();
    const result = await engine.execute({});
    expect(result.type).toBe('text');
    if (result.type === 'text') {
      expect(result.summary).toContain('Gitleaks');
      expect(result.summary).toContain('MobSF');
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
