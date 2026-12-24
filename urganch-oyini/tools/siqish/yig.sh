#!/bin/bash
# src/astc.wasm ni qayta yig'ish. Kerak: clang va lld (wasm32)
set -e; cd "$(dirname "$0")"
clang --target=wasm32 -O3 -ffast-math -msimd128 -nostdlib -Wall -Wextra -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=16384 -o ../../src/astc.wasm astc.c
ls -la ../../src/astc.wasm
