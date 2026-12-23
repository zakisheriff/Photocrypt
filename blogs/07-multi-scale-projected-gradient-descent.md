---
title: "Multi-Scale Projected Gradient Descent: Protecting Photos Against Resizing"
slug: "multi-scale-projected-gradient-descent"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["pgd", "adversarial-ml", "robustness", "algorithm"]
url: "https://photocrypt.theatom.lk/blog/multi-scale-projected-gradient-descent"
---

# Multi-Scale Projected Gradient Descent: Protecting Photos Against Resizing

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

One of the easiest ways for an adversarial perturbation to lose its bite is **resizing**. Social media platforms and AI image editors routinely downscale photos before feeding them into an encoder.

If your protection only targets one exact pixel grid, shrinking the photo can wash away the effect.

## How `findNoise` Solves This

In `src/engine/find-noise.ts`, Photocrypt's `findNoise` function defends against resizing by optimizing across **two views** of the image:
1. The full working size, up to 768 pixels on the longest side (512 on phones)
2. A smaller view scaled to `2/3` of the longest side (`SMALLER_VIEW = 2 / 3`), snapped to multiples of 8 via `workingSize`

Before the loop starts, Photocrypt computes the encoder's clean latent output (`original`) for both views. Then, on each optimization round, it alternates between them (`views[round % views.length]`).

## Inside Each PGD Round

On every round:
1. **Measure latent drift:** Pass `pixels + noise` through the active view, which shrinks it first if needed, and compare the encoder's output with `original`: `tf.sub(seen.output, original)`.
2. **Take a signed gradient step:** Send that difference back through the encoder with our [hand-written backward pass](./06-writing-an-exact-backward-pass.md), then step in the direction of `tf.sign(awayFromOriginal)`, multiplied by each pixel's own limit and a decaying step size:
   ```ts
   const step = (1 / 6) * (1 - (0.85 * round) / rounds);
   ```
   Early rounds take larger steps to explore; later rounds take finer steps to settle.
3. **Clamp to valid bounds:** Every pixel has its own limit, lower in smooth areas, and brightness and color changes are each held to half of it. The result also never pushes a color channel below `0` (black) or above `1` (white).

## Keeping the Browser Responsive

The engine runs in a background worker, so the page stays usable while it works. Every 4 rounds (`ROUNDS_PER_PAUSE = 4`), Photocrypt also reads a single value back from the GPU (`await marker.data()`). That waits for the queued work to finish, so the progress shown is real.
