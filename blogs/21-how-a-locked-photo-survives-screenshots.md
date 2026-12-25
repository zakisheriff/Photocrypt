---
title: "How a Locked Photo Survives Screenshots and Compression"
slug: "how-a-locked-photo-survives-screenshots"
date: "2026-12-25"
author: "Photocrypt Team"
tags: ["encryption", "compression", "screenshots", "engineering"]
url: "https://photocrypt.theatom.lk/blog/how-a-locked-photo-survives-screenshots"
---

# How a Locked Photo Survives Screenshots and Compression

When you post a photo on social media or send it in a chat app, the app almost always shrinks it, converts it to JPEG, and strips out extra file data. A normal hidden file attachment would vanish immediately. [Photocrypt](https://photocrypt.theatom.lk) keeps working because a second encrypted copy lives inside the visible 0s and 1s.

## Two layers in one picture

As explained in [Inside a Locked Photo](./14-how-a-locked-photo-works.md), every locked PNG carries:

1. **The exact original**, encrypted with AES-256-GCM and stored in a private `pcRt` chunk inside the PNG.
2. **A smaller WebP copy**, encrypted separately and encoded directly into the pixels of the 0s and 1s grid.

If you send the PNG as a file or document, the `pcRt` chunk stays intact and you get back the exact original. If an app compresses the photo—or someone takes a clear screenshot—the [Unlock page](https://photocrypt.theatom.lk/unlock) falls back to the pixels.

## Reading the 0s and 1s grid

The hidden area is built from tiny squares, each 4 or 5 pixels wide. Squares not covered by a digit are painted in one of four dark shades, storing two bits of data per square.

The white 0s and 1s drawn on top follow a fixed pattern rather than random noise. That pattern acts like a map, letting the Unlock page locate the grid and measure its scale even after a screenshot or resize.

## Error correction does the rest

JPEG compression slightly shifts pixel colors. To survive that, half of the space in the grid is reserved for error correction. Even when some squares are smudged by compression, the original bytes of the encrypted WebP copy can still be reconstructed.

The trade-off is detail: a compressed copy or screenshot comes back smaller and softer than the original file. Avoid cropping the 0s and 1s or covering them with stickers, and read [How to Share a Locked Photo](./15-how-to-share-a-locked-photo.md) for the best results on each app.
