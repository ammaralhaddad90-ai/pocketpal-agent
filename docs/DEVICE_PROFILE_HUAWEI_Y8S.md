# Huawei Y8s low-memory device profile

Target device: Huawei Y8s (JKM-LX1), Kirin 710, EMUI 9.1 / Android 9.1,
approximately 3.5–4 GB RAM as reported by the owner.

## Compatibility

- Android minimum SDK is 24, so Android 9.1 is above the declared minimum.
- The Android build includes the `arm64-v8a` ABI required by the device class.
- The app's Android inference path offers CPU execution. Do not assume OpenCL
  acceleration: the app's OpenCL path requires a compatible Adreno GPU and
  CPU features; Kirin 710 devices commonly use Mali graphics.
- The app uses llama.rn and GGUF models for on-device inference. Local inference
  does not require a model-provider API key, but it does require storage and
  sufficient free RAM.

## Recommended starting point

Use the Android low-memory profile in Settings:

- CPU backend, with GPU layers set to zero.
- Context: 1,024 tokens.
- Batch and physical batch: 128.
- CPU threads: 3.
- Speculative decoding disabled.

Reload the active model after applying the profile.

Start with a small GGUF model in Q4 quantization, preferably in the 0.5B–1B
parameter range. A 1.5B Q4 model may work on some 4 GB devices, but available
memory varies by firmware, background apps, model architecture, context size,
and runtime buffers. It is not guaranteed. Models around 3B or larger are not
recommended for this device as a dependable local-agent default.

## What remains online

Local model inference and local utility tools can work without API keys.
Web search, cloud models, account-backed services, and remote browser workflows
still need network access and may require the relevant provider's own login or
service access. A website's free chat UI is not a stable or guaranteed model API.

## Verification status

This profile is a conservative configuration, not a claim of device testing.
A release APK must be built successfully and installed on a physical JKM-LX1
before compatibility can be marked as verified. Runtime speed and memory
headroom must be measured on the actual handset.
