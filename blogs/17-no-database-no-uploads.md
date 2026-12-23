---
title: "We Have No Database: Why Photocrypt Can't See Your Photos"
slug: "no-database-no-uploads"
date: "2026-12-23"
author: "Photocrypt Team"
tags: ["privacy", "on-device", "security", "open-source"]
url: "https://photocrypt.theatom.lk/blog/no-database-no-uploads"
---

# We Have No Database: Why Photocrypt Can't See Your Photos

[Photocrypt](https://photocrypt.theatom.lk) has no database. Your photos and passwords are never sent to us, so we can't see them, store them, lose them or hand them to anyone. Everything happens in your own browser.

## What happens on your device

Everything that touches your photo:

- Opening the photo
- Hiding a face or the whole picture
- Turning your password into a key and encrypting the photo
- Unlocking it again
- Making the file you download

Our website only sends your browser the page and its code. Your browser does the work.

## What we have

| Your data | Do we get it? | Where it is |
|---|---|---|
| Your photos | No | On your device |
| Your passwords | No | Never saved, not even in your browser |
| Your history | No | Only in your browser, until you delete it |
| Your name or email | No | There is no account, so we never ask |
| Page visits | Yes, as anonymous counts | Vercel Web Analytics, without cookies |

The history includes your original photos, so you can download them again. If other people use your device, open the menu and clear it when you're done.

## You don't have to take our word for it

- **Turn off the internet.** Lock one photo so everything has loaded. Then disconnect and lock another. It still works, because our server isn't involved.
- **Watch the network.** Your browser's developer tools show every request a page makes. You won't find your photo in any of them.
- **Read the code.** All of it is [public on GitHub](https://github.com/zakisheriff/Photocrypt).

The site also gives your browser a rule, called a content security policy, that blocks the page from sending data to other sites.

## What this means for you

- **We can't recover a password.** We never had it, so keep it somewhere safe.
- **We can't restore your history.** If you clear your browser's data, it's gone. Keep your original photos too.
- **What you share is up to you.** When you post a locked photo, that app stores the locked picture. [Here is how to share one privately](./16-share-private-photos-on-any-app.md), and why a long password matters in public.
