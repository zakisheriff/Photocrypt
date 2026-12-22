---
title: "The Honest Limits of Photo Protection: What Photocrypt Can and Cannot Do"
slug: "the-honest-limits-of-photo-protection"
date: "2026-12-22"
author: "Photocrypt Team"
tags: ["security", "limitations", "transparency", "ai-safety"]
url: "https://photocrypt.theatom.lk/blog/the-honest-limits-of-photo-protection"
---

# The Honest Limits of Photo Protection: What Photocrypt Can and Cannot Do

Security tools earn trust by being honest about their threat model. Photocrypt is designed to **raise the cost** of unauthorized AI image editing — not to make it mathematically impossible.

Here is what you should know before relying on any adversarial photo protection tool.

## 1. Harder, Not Impossible

Adversarial perturbations disrupt automated, out-of-the-box AI editing workflows. They cannot guarantee that a determined actor with custom tools, heavy post-processing, or future models will never succeed.

## 2. Model Dependence

Photocrypt optimizes perturbations against **TAESD**, a compact encoder aligned with Stable Diffusion's latent space. Protection built against one family of encoders may be weaker against other architectures, proprietary closed-source editors, or future AI models.

## 3. Compression, Cropping, and Screenshots

While Photocrypt protects across multiple scales (`1×` and `2/3×` views) to better survive resizing, aggressive JPEG re-compression, heavy blurring, cropping, or taking a screenshot of a screenshot can weaken the perturbation.

## 4. Photocrypt Is Not Encryption

Despite the name, Photocrypt does **not** encrypt, lock, or hide your photo. Anyone who can view the image on the internet can still see it, download it, and store it. What changes is how reliably an AI encoder can interpret and edit it.

## Why It Still Matters

Raising friction matters. Most malicious AI editing relies on fast, automated, off-the-shelf pipelines. By disrupting the encoder step locally and for free, Photocrypt gives everyone an accessible layer of defense they didn't have before.
