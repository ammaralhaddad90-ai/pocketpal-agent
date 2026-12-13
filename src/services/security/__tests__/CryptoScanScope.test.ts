import {validateCryptoScanTarget} from '../CryptoScanScope';

describe('CryptoScanScope', () => {
  it('requires explicit authorization before accepting any target', () => {
    expect(
      validateCryptoScanTarget({
        kind: 'web',
        url: 'https://example.com',
        authorizationConfirmed: false,
      }).valid,
    ).toBe(false);
  });

  it('rejects wildcard web targets and non-HTTPS remote URLs', () => {
    expect(
      validateCryptoScanTarget({
        kind: 'web',
        url: 'https://*.example.com',
        authorizationConfirmed: true,
      }).valid,
    ).toBe(false);
    expect(
      validateCryptoScanTarget({
        kind: 'web',
        url: 'http://example.com',
        authorizationConfirmed: true,
      }).valid,
    ).toBe(false);
  });

  it('allows exact HTTPS hosts and localhost HTTP test targets', () => {
    expect(
      validateCryptoScanTarget({
        kind: 'web',
        url: 'https://example.com/path',
        authorizationConfirmed: true,
      }),
    ).toMatchObject({
      valid: true,
      normalizedTarget: {url: 'https://example.com'},
    });
    expect(
      validateCryptoScanTarget({
        kind: 'web',
        url: 'http://localhost:8080/test',
        authorizationConfirmed: true,
      }).valid,
    ).toBe(true);
  });

  it('validates EVM chain IDs and contract addresses', () => {
    expect(
      validateCryptoScanTarget({
        kind: 'evm-contract',
        chainId: 1,
        address: '0x0000000000000000000000000000000000000001',
        authorizationConfirmed: true,
      }).valid,
    ).toBe(true);
    expect(
      validateCryptoScanTarget({
        kind: 'evm-contract',
        chainId: 0,
        address: '0x0000000000000000000000000000000000000001',
        authorizationConfirmed: true,
      }).valid,
    ).toBe(false);
  });

  it('validates Solana program addresses', () => {
    expect(
      validateCryptoScanTarget({
        kind: 'solana-program',
        address: '11111111111111111111111111111111',
        authorizationConfirmed: true,
      }).valid,
    ).toBe(true);
  });
});
