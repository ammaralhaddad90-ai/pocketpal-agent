export type CryptoScanTarget =
  | {
      kind: 'web';
      url: string;
      authorizationConfirmed: boolean;
    }
  | {
      kind: 'evm-contract';
      chainId: number;
      address: string;
      authorizationConfirmed: boolean;
    }
  | {
      kind: 'solana-program';
      address: string;
      authorizationConfirmed: boolean;
    };

export type CryptoScanScopeResult =
  | {valid: true; normalizedTarget: CryptoScanTarget}
  | {valid: false; reason: string};

const EVM_ADDRESS = /^0x[a-fA-F0-9]{40}$/;
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

const isLocalHost = (hostname: string) =>
  hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';

export function validateCryptoScanTarget(
  target: CryptoScanTarget,
): CryptoScanScopeResult {
  if (target.authorizationConfirmed !== true) {
    return {
      valid: false,
      reason: 'Explicit ownership or authorization confirmation is required.',
    };
  }

  if (target.kind === 'web') {
    if (target.url.includes('*')) {
      return {valid: false, reason: 'Wildcard targets are not allowed.'};
    }
    try {
      const parsed = new URL(target.url);
      if (
        parsed.username ||
        parsed.password ||
        (parsed.protocol !== 'https:' &&
          !(parsed.protocol === 'http:' && isLocalHost(parsed.hostname)))
      ) {
        return {
          valid: false,
          reason: 'Use HTTPS; HTTP is allowed only for localhost test targets.',
        };
      }
      if (!parsed.hostname) {
        return {
          valid: false,
          reason: 'A fully qualified exact host is required.',
        };
      }
      return {
        valid: true,
        normalizedTarget: {...target, url: parsed.origin},
      };
    } catch {
      return {valid: false, reason: 'A valid absolute URL is required.'};
    }
  }

  if (target.kind === 'evm-contract') {
    if (!Number.isSafeInteger(target.chainId) || target.chainId <= 0) {
      return {valid: false, reason: 'A positive EVM chain ID is required.'};
    }
    if (!EVM_ADDRESS.test(target.address)) {
      return {
        valid: false,
        reason: 'A valid 20-byte EVM contract address is required.',
      };
    }
    return {
      valid: true,
      normalizedTarget: {...target, address: target.address.toLowerCase()},
    };
  }

  if (!SOLANA_ADDRESS.test(target.address)) {
    return {
      valid: false,
      reason: 'A valid Solana program address is required.',
    };
  }
  return {valid: true, normalizedTarget: target};
}
