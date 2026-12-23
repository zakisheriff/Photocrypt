---
title: "From MIT's PhotoGuard to the Browser: Bringing Adversarial Protection to Everyone"
slug: "from-photoguard-to-the-browser"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["photoguard", "research", "webgpu", "accessibility"]
url: "https://photocrypt.theatom.lk/blog/from-photoguard-to-the-browser"
---

# From MIT's PhotoGuard to the Browser: Bringing Adversarial Protection to Everyone

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

Photocrypt is directly inspired by **[PhotoGuard](https://github.com/MadryLab/photoguard)**, the groundbreaking 2023 research from **MadryLab at MIT** by Hadi Salman, Alaa Khaddaj, Guillaume Leclerc, Andrew Ilyas, and Aleksander Madry (*"Raising the Cost of Malicious AI-Powered Image Editing"*).

PhotoGuard proved a powerful idea: you can immunize images against unauthorized AI manipulation by optimizing imperceptible perturbations against the model's encoder or diffusion loop.

## The Adoption Gap

As impactful as the research was, running reference research code in practice has always had friction:

- Installing Python, PyTorch, CUDA or MPS drivers, and Hugging Face Diffusers
- Downloading multi-gigabyte model checkpoints
- Running Jupyter notebooks or CLI scripts just to protect a single portrait

For journalists, photographers, students, and everyday people who simply want to share a photo safely, a Python environment setup is a non-starter.

## Moving the Engine to the Browser

Photocrypt bridges that gap by re-engineering the encoder protection pipeline to run **directly in a web browser** using TypeScript and TensorFlow.js:

- **Zero installation:** Open [photocrypt.theatom.lk](https://photocrypt.theatom.lk) in a modern browser.
- **Zero uploads:** Your photo is processed on your own graphics chip (WebGPU or WebGL).
- **Lightweight footprint:** Instead of downloading gigabytes of weights, the browser fetches a compact `2.3 MB` half-precision encoder.

## Crediting the shoulders we stand on

Photocrypt is an independent open-source project and is not affiliated with or endorsed by MadryLab or MIT. We owe the core intuition — raising the cost of malicious edits through projected gradient descent — to their work and open-source MIT-licensed release.
