import {summarizeBenchmark} from '../benchmark';

describe('summarizeBenchmark', () => {
  it('uses medians so one unusually fast run does not skew results', () => {
    expect(
      summarizeBenchmark([
        {generationTokensPerSecond: 2},
        {generationTokensPerSecond: 3},
        {generationTokensPerSecond: 100},
      ]),
    ).toMatchObject({
      sampleCount: 3,
      medianGenerationTokensPerSecond: 3,
      medianPromptTokensPerSecond: null,
    });
  });

  it('returns null for metrics that were not measured', () => {
    expect(summarizeBenchmark([])).toEqual({
      sampleCount: 0,
      medianPromptTokensPerSecond: null,
      medianGenerationTokensPerSecond: null,
      medianLoadTimeMs: null,
      medianPeakMemoryMb: null,
    });
  });
});
