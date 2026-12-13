export type BenchmarkSample = {
  promptTokensPerSecond?: number;
  generationTokensPerSecond?: number;
  loadTimeMs?: number;
  peakMemoryMb?: number;
};

export type BenchmarkSummary = {
  sampleCount: number;
  medianPromptTokensPerSecond: number | null;
  medianGenerationTokensPerSecond: number | null;
  medianLoadTimeMs: number | null;
  medianPeakMemoryMb: number | null;
};

function median(values: number[]): number | null {
  const valid = values
    .filter(value => Number.isFinite(value) && value >= 0)
    .sort((a, b) => a - b);
  if (valid.length === 0) {
    return null;
  }
  const middle = Math.floor(valid.length / 2);
  return valid.length % 2 === 0
    ? (valid[middle - 1] + valid[middle]) / 2
    : valid[middle];
}

/** Summarize repeated measurements without allowing missing values to become zero. */
export function summarizeBenchmark(
  samples: BenchmarkSample[],
): BenchmarkSummary {
  return {
    sampleCount: samples.length,
    medianPromptTokensPerSecond: median(
      samples.map(sample => sample.promptTokensPerSecond ?? NaN),
    ),
    medianGenerationTokensPerSecond: median(
      samples.map(sample => sample.generationTokensPerSecond ?? NaN),
    ),
    medianLoadTimeMs: median(samples.map(sample => sample.loadTimeMs ?? NaN)),
    medianPeakMemoryMb: median(
      samples.map(sample => sample.peakMemoryMb ?? NaN),
    ),
  };
}
