---
title: "Keeping Photos Natural: Strength Limits, Bilinear Upsampling, and Safari Canvas Limits"
slug: "keeping-photos-natural-and-full-resolution"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["image-processing", "ux", "safari", "resolution"]
url: "https://photocrypt.theatom.lk/blog/keeping-photos-natural-and-full-resolution"
---

# Keeping Photos Natural: Strength Limits, Bilinear Upsampling, and Safari Canvas Limits

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

A photo protection tool is only useful if you're still happy to share the protected photo. That means balancing three practical constraints: **visual quality**, **full-resolution output**, and **real-world browser limits**.

## Three Strength Presets

In `src/lib/strength.ts`, Photocrypt gives you three clear presets, where `limit` is the most noise added to any RGB channel, out of `255`:

- **Light (`limit: 5`)** — Hardest to notice, least protection
- **Balanced (`limit: 8`, default)** — Very hard to notice
- **Strong (`limit: 14`)** — Slight texture up close, most protection

JPEG photos are saved again as JPEG at 95% quality, which can shift some pixels slightly past these limits. PNG and WebP photos are saved as PNG, which adds no extra changes.

## Hiding Noise Where Eyes Miss It

Our first version used the same limit for every pixel. That left visible swirls on skin and plain walls, where the eye notices even tiny changes.

Now `findHidingRoom` (`src/engine/hiding-room.ts`) measures how busy the photo is around each pixel:

- **Busy areas** such as hair and fabric can use the full limit.
- **Smooth areas** such as skin and sky get about a fifth of it.
- **The smooth side of an edge** counts as smooth, so outlines don't get a halo.

Brightness and color changes are also limited separately, because lines drawn in brightness are the easiest to see. The trade-off is real: less noise also means the encoder is misled less than before.

## Preserving Original Resolution (and Transparency)

Many AI tools shrink every photo down to `512 × 512` and discard the original dimensions. Photocrypt takes a different approach:

1. The PGD optimization runs at a manageable working size whose sides are snapped to multiples of `8` (`GRID = 8`, `MIN_SIDE = 64` in `src/engine/sizes.ts`), because the TAESD encoder downsamples by 8×.
2. Once the optimal `noise` tensor is found, `applyNoise` (`src/engine/apply-noise.ts`) **bilinearly stretches** that noise back to the photo's full resolution and adds it directly to the original RGB pixels in place — **preserving the alpha (transparency) channel untouched**.

## Respecting iPhone Safari's Canvas Limit

Mobile browsers have strict memory ceilings. In particular, Safari on iPhone cannot draw canvases with more pixels than `4096 × 4096`, about 16.8 megapixels. `limitPixels` (`MAX_PIXELS = 4096 * 4096`) automatically scales down only ultra-huge images that exceed what browsers can safely render, while leaving normal photos at their full native resolution.
