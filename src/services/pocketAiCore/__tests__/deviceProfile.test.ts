import {resolvePocketAiDeviceProfile} from '../deviceProfile';

const GiB = 1024 * 1024 * 1024;

describe('resolvePocketAiDeviceProfile', () => {
  it('selects conservative CPU settings for a 4 GB phone', () => {
    expect(resolvePocketAiDeviceProfile(4 * GiB, 8)).toMatchObject({
      id: 'low-memory',
      contextTokens: 1024,
      batchSize: 128,
      cpuThreads: 3,
      gpuOffloadLayers: 0,
      maxParallelRequests: 1,
    });
  });

  it('reduces context and threads for very constrained devices', () => {
    expect(resolvePocketAiDeviceProfile(2 * GiB, 4)).toMatchObject({
      id: 'low-memory',
      contextTokens: 512,
      batchSize: 64,
      cpuThreads: 2,
    });
  });

  it('caps CPU threads and scales settings for larger devices', () => {
    expect(resolvePocketAiDeviceProfile(12 * GiB, 12)).toMatchObject({
      id: 'high-memory',
      contextTokens: 4096,
      cpuThreads: 6,
    });
  });

  it('handles invalid hardware signals safely', () => {
    expect(resolvePocketAiDeviceProfile(NaN, 0)).toMatchObject({
      id: 'low-memory',
      contextTokens: 512,
      cpuThreads: 1,
      gpuOffloadLayers: 0,
    });
  });
});
