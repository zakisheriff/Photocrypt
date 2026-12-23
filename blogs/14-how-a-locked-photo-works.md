---
title: "Inside a Locked Photo: How the Original Is Encrypted in a PNG"
slug: "how-a-locked-photo-works"
date: "2026-12-23"
author: "Photocrypt Team"
tags: ["encryption", "web-crypto", "png", "engineering"]
url: "https://photocrypt.theatom.lk/blog/how-a-locked-photo-works"
---

# Inside a Locked Photo: How the Original Is Encrypted in a PNG

A locked photo is an ordinary PNG that holds the original twice, encrypted both times. The exact file sits in an extra part of the PNG. A smaller copy is in the 0s and 1s themselves, so it can survive apps that compress photos.

That is what lets you [share a private photo on any app](./16-share-private-photos-on-any-app.md). Here is how [Photocrypt](https://photocrypt.theatom.lk) builds one, all in your browser. Nothing is sent to us, and [we have no database](./17-no-database-no-uploads.md).

## 1. Draw the public picture

The photo is drawn onto a canvas with a longest side of 1,600 pixels, and each marked area is painted over with 0s and 1s.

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

## 5. Hide a copy in the 0s and 1s

Apps such as WhatsApp and Instagram usually rebuild a picture, and that throws the extra chunk away. So the visible area carries a copy too.

The area is a grid of squares, each 4 or 5 pixels wide. Every square that isn't covered by a digit has one of four dark shades, which stores two bits. The digits are drawn on top in white, and they follow a fixed pattern that helps the Unlock page find the grid, even in a screenshot.

What goes into the squares is a small WebP copy of the hidden part, encrypted with its own salt and key. Half of the space is used for error correction, so the copy still opens when compression changes some of the shades. If a face is too small to hold a useful copy, a strip of 0s and 1s is added beside the photo.

A photo that is hidden completely holds about 16 kB this way. That's enough for a clear picture, but not for the full original.

## What this design can't do

- **It can't survive everything.** A copy that is cropped, very small or heavily edited may not open. A compressed copy also comes back less sharp than the original.
- **It can't fix a weak password.** Someone with the file can try passwords for as long as they like. The dice gives a 4-digit code, which has only 10,000 combinations, so use a long password for anything that matters.
- **It doesn't hide that a photo is locked.** The chunk is easy to spot, and the downloaded file name ends in `-locked`.

You can read the code in [`locked-file.ts`](https://github.com/zakisheriff/Photocrypt/blob/main/src/lib/locked-file.ts) and [`picture-code.ts`](https://github.com/zakisheriff/Photocrypt/blob/main/src/lib/picture-code.ts). It uses the encryption built into your browser, not our own.
