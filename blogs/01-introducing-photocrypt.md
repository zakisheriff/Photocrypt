---
title: "Introducing Photocrypt: Free, Open-Source Photo Protection in Your Browser"
slug: "introducing-photocrypt"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["announcement", "privacy", "ai-safety", "open-source"]
url: "https://photocrypt.theatom.lk/blog/introducing-photocrypt"
---

# Introducing Photocrypt: Free, Open-Source Photo Protection in Your Browser

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

> **"Your photos should stay yours."**

Anyone can download a photo from social media and use modern AI image-editing tools to place the person in it somewhere they have never been, alter their appearance, or repurpose their likeness without consent.

**Photocrypt** ([photocrypt.theatom.lk](https://photocrypt.theatom.lk)) is a free, open-source web application designed to raise the cost of malicious AI image editing — **without ever uploading your photos to a server**.

## Not a Filter. Not a Watermark.

Visible watermarks can be cropped or painted out, and heavy filters ruin the photo you actually wanted to share.

Photocrypt works differently. It adds a layer of faint, mathematically crafted pixel changes directly into the image. To human eyes, the protected photo looks almost the same, although the Strong setting can leave slight texture up close. To an AI image encoder, the subtle changes push its internal representation off course — so an AI edit starts from the wrong information. It targets Stable Diffusion and similar models, and does not stop ChatGPT. For that, Photocrypt can lock a face or a whole photo behind a password instead.

## Built Around Three Principles

1. **100% Free & Open Source**  
   Photocrypt is released under the MIT License at [github.com/zakisheriff/Photocrypt](https://github.com/zakisheriff/Photocrypt). There are no paywalls, no subscriptions, and no watermarks.

2. **Private, On-Device Processing**  
   Your photos never leave your device. Using TensorFlow.js (with WebGPU or WebGL), Photocrypt runs the entire protection engine locally inside your browser tab. No account is required, and your original photo is never overwritten.

3. **Simple for Everyone**  
   You don't need to know Python, PyTorch, or machine learning to protect a photo. Pick an image, choose a protection strength (**Light**, **Balanced**, or **Strong**), and save the protected copy.

## What's Next

Photocrypt is actively evolving. In this blog series, we'll walk through the research that inspired it, how AI encoders read images, why we shrunk the model to just **2.3 MB** for the browser, and the honest limits of adversarial photo protection.

Try it or follow development at [photocrypt.theatom.lk](https://photocrypt.theatom.lk) and [github.com/zakisheriff/Photocrypt](https://github.com/zakisheriff/Photocrypt).
