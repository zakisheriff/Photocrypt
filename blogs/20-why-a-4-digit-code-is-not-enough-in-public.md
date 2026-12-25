---
title: "Why a 4-Digit Code Is Not Enough for Public Posts"
slug: "why-a-4-digit-code-is-not-enough-in-public"
date: "2026-12-25"
author: "Photocrypt Team"
tags: ["passwords", "security", "privacy", "guide"]
url: "https://photocrypt.theatom.lk/blog/why-a-4-digit-code-is-not-enough-in-public"
---

# Why a 4-Digit Code Is Not Enough for Public Posts

The dice button in [Photocrypt](https://photocrypt.theatom.lk) gives you a random 4-digit code. It is fast to type and easy to tell a friend, but it only has 10,000 possible combinations—from `0000` to `9999`.

## When 4 digits are fine

A 4-digit code works well when you send a photo privately to one person or a small group, and you share the code in a different app or in person. Even then, it is only meant for casual privacy, not secrets that someone would spend time trying to crack.

## Why public posts need a real password

When you post a locked photo on Instagram, Pinterest, or a public group, anyone can download the image and test passwords on their own computer for as long as they want.

Photocrypt slows down every guess by running your password through PBKDF2 with SHA-256 and 600,000 rounds before unlocking with AES-256-GCM. That makes each guess expensive, but 10,000 combinations is still small enough for a fast computer to work through.

## How to pick a better password

- **Use at least 12 characters**, or four or five unrelated words strung together.
- **Avoid reusing passwords** you use for email, banking, or social accounts.
- **Send the password separately** from the photo, so nobody who sees the post or message gets both at once.

Photocrypt never saves your password anywhere, so write it down or store it in a password manager before you share the file. For more on how the key is derived, see [Inside a Locked Photo](./14-how-a-locked-photo-works.md).
