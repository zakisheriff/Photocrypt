---
title: "The Honest Limits of Photo Protection: What Photocrypt Can and Cannot Do"
slug: "the-honest-limits-of-photo-protection"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["security", "limitations", "transparency", "ai-safety"]
url: "https://photocrypt.theatom.lk/blog/the-honest-limits-of-photo-protection"
---

# The Honest Limits of Photo Protection: What Photocrypt Can and Cannot Do

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

Security tools earn trust by being honest about their threat model. Photocrypt is designed to **raise the cost** of unauthorized AI image editing — not to make it mathematically impossible.

Most of this post is about the **noise** option. Photocrypt can also lock a face or a whole photo behind a password, which is covered in section 4.

Here is what you should know before relying on any adversarial photo protection tool.

## 1. Harder, Not Impossible

Adversarial perturbations mislead the encoder that many AI editors rely on. They cannot guarantee that a determined actor with custom tools, heavy post-processing, or future models will never succeed.

## 2. Model Dependence

Photocrypt optimizes perturbations against **TAESD**, a compact encoder aligned with Stable Diffusion's latent space. Protection built against one family of encoders may be weaker against other architectures, proprietary closed-source editors, or future AI models.

**It does not stop ChatGPT.** When we asked ChatGPT to make the person in a protected photo smile, it did so normally.

## 3. Compression, Cropping, and Screenshots

While Photocrypt protects across multiple scales (`1×` and `2/3×` views) to better survive resizing, aggressive JPEG re-compression, heavy blurring, cropping, or taking a screenshot of a screenshot can weaken the perturbation.

## 4. Noise Hides Nothing, but a Lock Does

Noise does **not** encrypt, lock, or hide your photo. Anyone who can view the image can still see it, download it, and store it.

**Lock face** and **Lock photo** work differently. They replace the area with random 0s and 1s and keep the original encrypted inside the file. Downloads and screenshots of the locked photo don't contain the face, so ChatGPT, Gemini, or any other AI has no real face to edit.

The lock has limits too. Followers see the 0s and 1s as well, social apps usually strip the encrypted original, and anyone who unlocks the photo can screenshot it.

## 5. Noise Does Not Stop Face Recognition

It does not blur faces or stop face recognition. The noise targets the encoder used by image editors, not systems that identify people.

## 6. What We Have Tested So Far

On one test photo at `512 × 512`, the **Balanced** setting shifted Stable Diffusion's real encoder by a score of `0.28`, compared with `0.03` for the same amount of random noise. We have not yet tested complete Stable Diffusion edits.

## Why It Still Matters

Raising friction matters. Most malicious AI editing relies on fast, automated, off-the-shelf pipelines. By misleading the encoder step locally and for free, Photocrypt gives everyone an accessible layer of defense they didn't have before.
