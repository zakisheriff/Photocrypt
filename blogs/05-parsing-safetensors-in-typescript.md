---
title: "Parsing Safetensors and IEEE 754 Half-Floats in Pure TypeScript"
slug: "parsing-safetensors-in-typescript"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["typescript", "safetensors", "engineering", "browser"]
url: "https://photocrypt.theatom.lk/blog/parsing-safetensors-in-typescript"
---

# Parsing Safetensors and IEEE 754 Half-Floats in Pure TypeScript

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

To keep Photocrypt lean and dependency-free on the model-loading side, we didn't want to bundle a heavy Python-bridge or ONNX runtime just to read model weights. Instead, we wrote a minimal `.safetensors` loader in pure TypeScript.

## The `.safetensors` Binary Format

The Safetensors format is remarkably clean:
1. **Bytes `0..7`:** An unsigned 64-bit little-endian integer (`headerLength`) telling you how long the JSON header is.
2. **Bytes `8..8 + headerLength`:** UTF-8 JSON mapping each tensor name to its `dtype`, `shape`, and `[from, to]` byte offsets.
3. **Remaining bytes:** Raw contiguous tensor buffers starting at `8 + headerLength`.

In `src/engine/safetensors.ts`, reading this takes fewer than 30 lines of TypeScript using `DataView.getBigUint64(0, true)` and `TextDecoder`.

## Expanding 16-Bit Floats (`F16`) to `Float32Array`

Because our converted TAESD weights are stored in `F16` (`dtype === "F16"`) to keep the download at 2.3 MB, JavaScript doesn't have a built-in `Float16Array` everywhere we need it for TensorFlow.js `tensor4d` / `tensor1d` creation.

So `src/engine/half-float.ts` decodes each 16-bit IEEE 754 half-float directly into a `Float32Array`:
- Bit `15` (`0x8000`): sign
- Bits `10..14` (`0x1f`): 5-bit exponent (with bias `15`, handling subnormals at `exponent === 0` and `Infinity`/`NaN` at `exponent === 31`)
- Bits `0..9` (`0x3ff`): 10-bit fraction

## Zero Magic, Full Transparency

Every byte of the model file is parsed deterministically in the browser with no `eval`, no pickle deserialization risks (unlike legacy `.pt` / `.ckpt` files), and full type safety.
