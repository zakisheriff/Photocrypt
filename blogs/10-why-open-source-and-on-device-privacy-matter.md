---
title: "Why Open-Source and On-Device Privacy Matter for AI Defense Tools"
slug: "why-open-source-and-on-device-privacy-matter"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["open-source", "privacy", "community", "contributing"]
url: "https://photocrypt.theatom.lk/blog/why-open-source-and-on-device-privacy-matter"
---

# Why Open-Source and On-Device Privacy Matter for AI Defense Tools

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

There is an obvious irony in many "AI photo protection" services: to protect your private photos from unauthorized AI use, they ask you to **upload your unprotected photos to their cloud servers** — often behind a paywall or an account wall.

Photocrypt was built to reject that trade-off.

## You Shouldn't Have to Trust a Server

When a protection tool runs entirely on-device in your browser:
- **There is no upload to intercept or log.** Your photos and history are stored only in your own browser, and you can delete them at any time.
- **There is no account or tracking.** You don't need to hand over an email address to protect a family portrait.
- **There is no server bill.** Because your browser provides the compute (via WebGPU or WebGL), Photocrypt can stay **100% free** without subscriptions or usage caps.

## Why Open Source Is Essential

If a tool claims to protect your privacy, you should be able to verify how it works. Every line of Photocrypt — from the `.safetensors` parser and hand-written encoder gradients to the PGD loop and noise application — is open source under the **MIT License** at [github.com/zakisheriff/Photocrypt](https://github.com/zakisheriff/Photocrypt).

## Join Us

Whether you're a researcher exploring stronger multi-model defenses, a TypeScript engineer optimizing WebGPU kernels, or a designer refining the experience, contributions are welcome.

- **Try Photocrypt:** [photocrypt.theatom.lk](https://photocrypt.theatom.lk)
- **Source & Issues:** [github.com/zakisheriff/Photocrypt](https://github.com/zakisheriff/Photocrypt)
