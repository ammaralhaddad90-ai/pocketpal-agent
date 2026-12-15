# Pocket AI Core

Pocket AI Core is the local-first runtime and optimization track for PocketPal Agent. It extends the existing PocketPal stack; it does not introduce a second Android application or a second inference runtime.

## First target: Huawei Y8s (JKM-LX1)

Known target constraints (to be confirmed on-device):

- Android 9 / API 28; project minSdk is 24.
- HiSilicon Kirin 710, ARM64 CPU, Mali-G51 GPU.
- Approximately 4 GB physical RAM; usable memory varies with firmware and background apps.
- CPU inference is the baseline. Do not assume Vulkan/OpenCL acceleration on this GPU.

## Architecture

1. **Inference:** reuse `llama.rn` / llama.cpp and GGUF. Avoid a parallel JNI inference implementation unless benchmarking proves the current bridge cannot meet requirements.
2. **Model selection:** begin with a small Qwen3 GGUF candidate (0.6B, Q4_K_M where a verified conversion is available). Model IDs, exact revision, license, and file checksum must be recorded before distribution.
3. **Memory safety:** use a low-memory device profile; keep context and batch sizes conservative; release model contexts when backgrounded or under memory pressure.
4. **Agent orchestration:** reuse the existing AgentRunner and TalentRegistry. The model proposes tool calls; policy validates them; deterministic tools perform exact work; results are fed back to the model.
5. **Persistent memory:** use the existing application database/repository patterns. Store user-approved facts and task state locally; support inspect, edit, and delete.
6. **Optional hybrid routing:** remote inference is opt-in, clearly indicated, and never required for offline chat.

## Initial low-memory profile

These are conservative starting values, not measured guarantees:

| Setting | Initial value |
| --- | ---: |
| Inference backend | CPU |
| Context | 1,024 tokens |
| Batch | 128 |
| CPU threads | 3 |
| GPU offload | 0 |
| Speculative decoding | Off |
| Parallel requests | 1 |

The profile must be calibrated using device measurements. Do not hard-code these settings globally; use device capability detection and allow a user override.

## Model acceptance checklist

- Confirm upstream model card, language coverage, architecture, tokenizer, and license.
- Confirm GGUF provenance and conversion recipe; do not treat a community quantization as an official upstream artifact.
- Record SHA-256 and exact repository revision.
- Verify prompt template and tool-call format with the app's llama.cpp version.
- Test Arabic and English prompts, short factual tasks, tool selection, and refusal boundaries.
- Measure peak resident memory, cold-load time, prompt processing speed, generation tokens/second, thermal behavior, and battery drain.
- Reject a model/profile that causes repeated Android process kills or leaves inadequate memory for the UI.

## Benchmark protocol

1. Reboot the phone and close avoidable background apps.
2. Record Android build, free RAM, battery level, and ambient/device temperature.
3. Run three cold loads and five warm generations with the same prompt set.
4. Record peak memory and latency; report median and range, not only the best run.
5. Repeat with context 1,024 and 2,048, and threads 2/3/4.
6. Test a 10-minute session for thermal throttling and memory growth.
7. Keep the app usable while inference runs; cancel must stop generation promptly.

## Phased delivery

- [ ] Verify current Android build and native llama.rn integration on API 28.
- [ ] Add a device profile selected from measured RAM/CPU information.
- [ ] Add a repeatable on-device benchmark screen/export.
- [ ] Validate a small GGUF model and document its exact source/checksum.
- [ ] Add bounded local memory retrieval.
- [ ] Add agent task checkpoints and verified tool outcomes.
- [ ] Evaluate optional speech/OCR models separately; they must not compete with the LLM for scarce RAM by default.

## Non-goals for the first milestone

- Training a foundation model on the phone.
- Always-on background inference.
- Automatic network upload of prompts, documents, or benchmark results.
- Unverified GPU acceleration.
- Loading multiple LLMs simultaneously.

## Definition of done for milestone 1

A user can load one documented small GGUF model, chat in airplane mode, cancel generation, and complete a repeatable benchmark without crashes on the target Android device. The release is not considered verified until a physical-device run is recorded.


## Implementation status

The first application-side implementation now includes:

- `src/services/pocketAiCore/deviceProfile.ts`: conservative RAM-tier profile selection.
- `src/services/pocketAiCore/benchmark.ts`: median-based benchmark summaries that preserve missing measurements as null.
- `src/screens/SettingsScreen/DeviceOptimizationCard.tsx`: reads total physical memory and processor count through react-native-device-info, then lets the user apply the selected CPU-only profile.
- Unit tests for profile boundaries, invalid hardware signals, benchmark medians, and missing data.
- `.github/workflows/pocket-ai-core.yml`: targeted test, TypeScript, and ESLint checks for the development branch and relevant pull requests.

These are software-level changes only. The profile is heuristic and does not establish that a particular GGUF model will fit. No physical-device run, APK build, or model download has been verified yet. The next engineering gate is a passing CI run, followed by an actual API 28 / ARM64 handset test before model selection is marked compatible.
