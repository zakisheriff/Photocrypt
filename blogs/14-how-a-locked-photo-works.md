---
title: "Inside a Locked Photo: How the Original Is Encrypted in a PNG"
slug: "how-a-locked-photo-works"
date: "2026-12-23"
author: "Photocrypt Team"
tags: ["encryption", "web-crypto", "png", "engineering"]
url: "https://photocrypt.theatom.lk/blog/how-a-locked-photo-works"
---

# Inside a Locked Photo: How the Original Is Encrypted in a PNG

A locked photo is an ordinary PNG with one extra part. Any app can show the picture with its 0s and 1s. The original file sits inside the same PNG, encrypted, and only the password opens it.

Here is how [Photocrypt](https://photocrypt.theatom.lk) builds one, all in your browser.

## 1. Draw the public picture

The photo is drawn onto a canvas, with its longest side limited to 1,600 pixels. Each marked area is filled with a dark color and then covered with random 0s and 1s from `crypto.getRandomValues`.

Box edges are rounded outward to whole pixels, so no thin line of the face is left at the border. Drawing a fresh picture also leaves out camera and location details.

## 2. Turn the password into a key

Passwords are too predictable to use as keys directly. Photocrypt runs yours through PBKDF2 with SHA-256, 600,000 rounds and a random 16-byte salt.

```ts
crypto.subtle.deriveKey(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations: 600_000 },
  password,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt", "decrypt"],
);
```

The rounds make every guess slow for an attacker. The salt means the same password gives a different key for every photo, so guesses can't be prepared in advance.

## 3. Encrypt the original

The original file, along with its name and type, is encrypted with AES-256-GCM. GCM also detects changes. If the password is wrong, or a single byte of the encrypted part was altered, unlocking fails instead of returning a damaged photo.

## 4. Store it inside the PNG

A PNG file is a list of labeled parts called chunks. Photocrypt adds its own, named `pcRt`, just before the end of the file:

| Part | Size |
|---|---|
| Format version | 1 byte |
| Number of PBKDF2 rounds | 4 bytes |
| Salt | 16 bytes |
| Nonce, a number used once per photo | 12 bytes |
| Encrypted name, type and original file | The rest |

Image viewers skip chunks they don't recognize, so the photo opens normally. The first four parts aren't secret, but they are covered by the same tamper check.

A second chunk holds standard XMP metadata asking not to be used for AI training. That's only a request. The encryption is what protects the photo.

## What this design can't do

- **It can't survive recompression.** When an app converts the picture to a smaller JPEG, the extra chunk is gone. The face stays hidden, but that copy can't be unlocked.
- **It can't fix a weak password.** Someone with the file can try passwords for as long as they like. A suggested password has 16 random characters, which is far too many combinations to try.
- **It doesn't hide that a photo is locked.** The chunk is easy to spot, and the downloaded file name ends in `-locked`.

You can read the code in [`locked-file.ts`](https://github.com/zakisheriff/Photocrypt/blob/main/src/lib/locked-file.ts) and [`lock-photo.ts`](https://github.com/zakisheriff/Photocrypt/blob/main/src/lib/lock-photo.ts). It uses the encryption built into your browser, not our own.
