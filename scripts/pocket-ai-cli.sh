#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: bash scripts/pocket-ai-cli.sh MODEL.gguf 'PROMPT'
Run a short, offline CPU-only text completion (not interactive chat).
POCKET_LLAMA_COMPLETION can point to the llama-completion executable.
EOF
}

die() { printf 'pocket-ai-cli: %s\n' "$1" >&2; exit 2; }

if [[ $# == 1 && ( $1 == --help || $1 == -h ) ]]; then usage; exit 0; fi
if [[ $# != 2 ]]; then usage >&2; exit 2; fi

model=$1
prompt=$2
[[ $model == *.gguf && -f $model && -r $model && -s $model ]] ||
  die 'provide a nonempty readable local .gguf file'
[[ $model == /* ]] || model="$PWD/$model"
[[ $prompt =~ [^[:space:]] ]] || die 'prompt must not be blank'

runner=llama-completion
if [[ -n ${POCKET_LLAMA_COMPLETION:-} ]]; then runner=$POCKET_LLAMA_COMPLETION; fi
runner_path=$(type -P -- "$runner") || die 'llama-completion not found; install the llama.cpp binary or set POCKET_LLAMA_COMPLETION'
[[ -x $runner_path ]] || die 'llama-completion is not executable'

# Prevent inherited llama.cpp environment flags from selecting a remote model.
for name in "${!LLAMA_ARG_@}"; do unset "$name"; done

exec "$runner_path" --model "$model" --prompt "$prompt" \
  --ctx-size 1024 --batch-size 128 --ubatch-size 128 --threads 2 \
  --gpu-layers 0 --n-predict 96 --no-warmup --no-display-prompt \
  --no-conversation </dev/null
