---
title: "Why a 2.3 MB Model Changes Everything: Inside TAESD and Half-Precision Weights"
slug: "why-a-2-3mb-model-changes-everything"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["taesd", "machine-learning", "performance", "architecture"]
url: "https://photocrypt.theatom.lk/blog/why-a-2-3mb-model-changes-everything"
---

# Why a 2.3 MB Model Changes Everything: Inside TAESD and Half-Precision Weights

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

If you want an AI defense tool to run inside a browser tab on a laptop or phone, you cannot ask the user to download a 300 MB VAE — let alone a 4 GB diffusion checkpoint.

That constraint led us to **TAESD** (Tiny AutoEncoder for Stable Diffusion), created by Ollin Boer Bohan ([github.com/madebyollin/taesd](https://github.com/madebyollin/taesd)).

## What Is TAESD?

TAESD is a compact convolutional neural network trained to mimic the latent space of Stable Diffusion's VAE. Its encoder has about 1.2 million parameters, roughly 28 times fewer than the full VAE's encoder, yet it maps RGB images into the same 8× downsampled latent space that Stable Diffusion expects, with small differences.

In Photocrypt's encoder (`src/engine/encoder.ts`), the entire network is just 15 sequential stages:
- Five convolutions, three of which use stride 2 to halve the image size
- Ten residual blocks, each with three convolutions and a skip connection that adds the block input before a final ReLU

## Shrinking It Further with Half-Precision (`F16`)

To make the model as fast to load as a single high-resolution photograph, we preprocess the TAESD encoder weights using `scripts/convert_model.py`:

1. **NHWC Kernel Layout:** TensorFlow.js expects 4D convolution kernels in `[height, width, in_channels, out_channels]` order, whereas PyTorch stores them as `[out, in, height, width]`. We permute the tensors once at build time (`tensor.permute(2, 3, 1, 0).contiguous()`).
2. **16-Bit Floating Point (`F16`):** Every weight tensor is cast to half precision (`tensor.half()`).

The result is `public/models/taesd-encoder.safetensors` — **just 2.3 MB** (2.45 million bytes).

## Why This Matters for Users

A 2.3 MB model downloads in about a second on a 20 Mbps connection. The weights are only part of the memory used, so Photocrypt also searches at a smaller size on phones and when a device runs out of memory. Together, that's what makes on-device, zero-server photo protection practical for everyone.
