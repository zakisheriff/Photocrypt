---
title: "How Photocrypt Strips GPS and Camera Metadata From Your Photos"
slug: "stripping-gps-and-camera-metadata-automatically"
date: "2026-12-25"
author: "Photocrypt Team"
tags: ["privacy", "metadata", "exif", "security"]
url: "https://photocrypt.theatom.lk/blog/stripping-gps-and-camera-metadata-automatically"
---

# How Photocrypt Strips GPS and Camera Metadata From Your Photos

Photos taken on a phone usually carry hidden EXIF metadata: exact GPS coordinates, the date and time, and the camera or phone model. Even if you hide a face, leaking where and when a photo was taken can give away just as much.

## Why the public image has no EXIF data

When [Photocrypt](https://photocrypt.theatom.lk) locks a photo, it draws the public image onto a fresh browser canvas with a longest side of 1,600 pixels and paints 0s and 1s over the marked areas.

Encoding a brand-new PNG from that canvas leaves behind all original EXIF, GPS, and camera tags. Anyone who inspects the public locked PNG sees only the dimensions and the 0s and 1s—not where you live or what phone you used.

## What happens to the original file

The exact original file—including its original bytes—is encrypted inside the private `pcRt` chunk using AES-256-GCM. Only someone with the password can decrypt and download that original file on the [Unlock page](https://photocrypt.theatom.lk/unlock).

## About the AI opt-out metadata

Locked PNGs also include a small standard XMP metadata chunk asking AI companies not to use the image for training. That tag is only a polite request; some crawlers respect it and others ignore it.

The real protection is the encryption itself. Because the hidden pixels are replaced with 0s and 1s rather than blurred, AI tools cannot see or reconstruct the original face even if they ignore the XMP tag. See [Can ChatGPT or Gemini Edit a Locked Photo?](./13-can-chatgpt-edit-a-locked-photo.md) for more.
