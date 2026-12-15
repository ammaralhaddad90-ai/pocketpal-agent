export type PocketAiDeviceProfile = {
  id: 'low-memory' | 'standard' | 'high-memory';
  totalMemoryBytes: number;
  contextTokens: number;
  batchSize: number;
  cpuThreads: number;
  gpuOffloadLayers: number;
  maxParallelRequests: number;
  rationale: string;
};

const GIB = 1024 * 1024 * 1024;

/**
 * Produces conservative starting settings from total physical RAM.
 * This is a heuristic only: free RAM, firmware, model size and native
 * runtime buffers must still be checked before loading a model.
 */
export function resolvePocketAiDeviceProfile(
  totalMemoryBytes: number,
  cpuCount: number,
): PocketAiDeviceProfile {
  const safeMemory = Number.isFinite(totalMemoryBytes)
    ? Math.max(0, totalMemoryBytes)
    : 0;
  const safeCpuCount = Number.isFinite(cpuCount)
    ? Math.max(1, Math.floor(cpuCount))
    : 1;

  if (safeMemory < 3 * GIB) {
    return {
      id: 'low-memory',
      totalMemoryBytes: safeMemory,
      contextTokens: 512,
      batchSize: 64,
      cpuThreads: Math.min(2, safeCpuCount),
      gpuOffloadLayers: 0,
      maxParallelRequests: 1,
      rationale: 'Very limited RAM: prioritize stability and a tiny model.',
    };
  }

  if (safeMemory < 6 * GIB) {
    return {
      id: 'low-memory',
      totalMemoryBytes: safeMemory,
      contextTokens: 1024,
      batchSize: 128,
      cpuThreads: Math.min(3, safeCpuCount),
      gpuOffloadLayers: 0,
      maxParallelRequests: 1,
      rationale: 'Constrained RAM: CPU inference and a short context.',
    };
  }

  if (safeMemory < 10 * GIB) {
    return {
      id: 'standard',
      totalMemoryBytes: safeMemory,
      contextTokens: 2048,
      batchSize: 256,
      cpuThreads: Math.min(4, safeCpuCount),
      gpuOffloadLayers: 0,
      maxParallelRequests: 1,
      rationale: 'Moderate RAM: use a measured model-specific configuration.',
    };
  }

  return {
    id: 'high-memory',
    totalMemoryBytes: safeMemory,
    contextTokens: 4096,
    batchSize: 512,
    cpuThreads: Math.min(6, safeCpuCount),
    gpuOffloadLayers: 0,
    maxParallelRequests: 1,
    rationale: 'Higher RAM: validate acceleration and model-specific settings.',
  };
}
