---
title: "How to Unlock Multiple Locked Photos at Once"
slug: "unlocking-multiple-locked-photos-at-once"
date: "2026-12-25"
author: "Photocrypt Team"
tags: ["guide", "unlock", "batch", "privacy"]
url: "https://photocrypt.theatom.lk/blog/unlocking-multiple-locked-photos-at-once"
---

# How to Unlock Multiple Locked Photos at Once

If someone sends you ten locked photos from a trip or event using the same password, you do not need to unlock them one by one. The [Unlock page](https://photocrypt.theatom.lk/unlock) lets you add a whole batch of locked files together.

## Unlock a batch in three steps

1. Open [photocrypt.theatom.lk/unlock](https://photocrypt.theatom.lk/unlock) and select all the locked PNGs, compressed copies, or screenshots you want to open.
2. Enter the password once.
3. Press unlock and download the revealed photos.

## Mixing originals and compressed copies

Each file in a batch is checked independently. If some files were sent as original PNG documents and others were saved from a chat app or screenshot:

- **Original locked PNGs** decrypt from their `pcRt` chunk and return the exact original file name, format, and resolution.
- **Compressed copies or screenshots** decode from the 0s and 1s grid and return the smaller WebP copy.

You do not need to sort them beforehand—Photocrypt tries the exact chunk first and automatically falls back to the 0s and 1s when needed.

## What if one file uses a different password?

Files that match the password you entered unlock right away. Any file in the batch that uses a different password stays locked so you can try its own password next. Just like locking, all decryption happens in your browser using Web Crypto with [no uploads](./17-no-database-no-uploads.md).
