# Offline CLI (Termux)

This single-shot tool runs a local GGUF via llama.cpp’s `llama-completion`. It needs no account, API key, Node.js, or network access at inference time. It does not apply a chat template or install the Android app.

1. Install Bash in Termux and get the official [llama.cpp b13171 Android ARM64 archive](https://github.com/ggml-org/llama.cpp/releases/download/b13171/llama-b13171-bin-android-arm64.tar.gz) (not the Snapdragon or Ubuntu builds). This archive targets Android API 28 and includes a baseline ARMv8.0 CPU backend. Before extracting, verify its SHA-256: `805dbf9a1c6ad31f5bd074ec964f35fa180eabf68ab08b625819317829ceb1a7`. Keep its bundled libraries next to it. Unpack binaries to Termux’s private home, not shared Android storage, and verify that the executable can run `--version` before continuing.
2. Put a trusted small local GGUF and `scripts/pocket-ai-cli.sh` in your Termux home. Do not copy the Linux x64 binary from CI to your phone.
3. Run:

```bash
export POCKET_LLAMA_COMPLETION="$HOME/llama-b13171/llama-completion"
export LD_LIBRARY_PATH="$(dirname "$POCKET_LLAMA_COMPLETION")"
bash pocket-ai-cli.sh "$HOME/model.gguf" 'Once upon a time'
```

Adjust the executable path to match where you unpacked it. The defaults favor memory: CPU only, 1,024-token context, 128 batch and microbatch, two threads, and at most 96 new tokens. A CLI smoke test on Ubuntu verifies local generation with a tiny test fixture, not app quality or Android compatibility. The Huawei Y8s’s Android 9/ARM64 runtime compatibility and real model latency must be measured on the phone. Use a non-sensitive test prompt first.

The CLI passes the prompt as an argument, so avoid secrets in prompts: they may be visible in shell history or process inspection.
