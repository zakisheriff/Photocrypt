---
title: "Multi-Scale Projected Gradient Descent: Protecting Photos Against Resizing"
slug: "multi-scale-projected-gradient-descent"
date: "2026-12-22"
author: "Photocrypt Team"
tags: ["pgd", "adversarial-ml", "robustness", "algorithm"]
url: "https://photocrypt.theatom.lk/blog/multi-scale-projected-gradient-descent"
---

# Multi-Scale Projected Gradient Descent: Protecting Photos Against Resizing

One of the easiest ways for an adversarial perturbation to lose its bite is **resizing**. Social media platforms and AI image editors routinely downscale photos before feeding them into an encoder.

If your protection only targets one exact pixel grid, shrinking the photo can wash away the effect.

## How `findNoise` Solves This

In `src/engine/protect.ts`, Photocrypt's `findNoise` function defends against resizing by optimizing across **two views** of the image:
1. The full working resolution (`{ width, height }`)
2. A smaller view scaled to `2/3` of the longest side (`SMALLER_VIEW = 2 / 3`), snapped to multiples of 8 via `workingSize`

Before the loop starts, Photocrypt computes the encoder's clean latent output (`original`) for both views. Then, on each optimization round, it alternates between them (`views[round % views.length]`).

## Inside Each PGD Round

On every round:
1. **Measure latent drift:** Resize `pixels + noise` to the active view's size, pass it through `encoder`, and compute the squared distance from `original`: `tf.sum(tf.square(tf.sub(seen, original)))`.
2. **Take a signed gradient step:** Differentiate with `tf.grad` and step uphill using `tf.sign(uphill)` multiplied by a decaying step size:
   ```ts
   const step = (limit / 6) * (1 - (0.85 * round) / rounds);
   ```
   Early rounds take larger steps to explore; later rounds take finer steps to settle.
3. **Clamp to valid bounds:** Every pixel's perturbation stays within `[-limit, +limit]` **and** never pushes a color channel below `0` (black) or above `1` (white).

## Keeping the Browser Responsive

Running dozens of GPU passes back-to-back without yielding can freeze a browser tab. Every 4 rounds (`ROUNDS_PER_PAUSE = 4`), Photocrypt reads a single `1×1` slice from the GPU (`await marker.data()`) so the GPU queue flushes, the UI thread breathes, and the progress bar reflects real completed work.
