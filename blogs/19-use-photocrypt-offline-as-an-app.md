---
title: "How to Install Photocrypt and Use It Offline"
slug: "use-photocrypt-offline-as-an-app"
date: "2026-12-25"
author: "Photocrypt Team"
tags: ["offline", "pwa", "privacy", "guide"]
url: "https://photocrypt.theatom.lk/blog/use-photocrypt-offline-as-an-app"
---

# How to Install Photocrypt and Use It Offline

You can install [Photocrypt](https://photocrypt.theatom.lk) on your phone or computer and lock or unlock photos with no internet connection at all. Because [we have no database](./17-no-database-no-uploads.md), nothing needs to reach a server once the app is saved on your device.

## Install it on your device

Photocrypt works as an app straight from your browser:

- **Chrome, Edge or Android:** Open [photocrypt.theatom.lk](https://photocrypt.theatom.lk) and tap **Install** when your browser offers it, or open the browser menu and choose **Install app** or **Add to Home screen**.
- **iPhone or iPad (Safari):** Tap the **Share** button, then choose **Add to Home Screen**.
- **Mac (Safari):** Open **File** in the menu bar and choose **Add to Dock**.

## How offline mode works

When you open the installed app while online, Photocrypt saves its pages and tools on your device using a service worker. That includes the code that draws the 0s and 1s, encodes smaller copies in WebP, and locks or unlocks videos.

Once those files are cached, you can turn on Airplane Mode and still:

- Lock full photos or hide faces with **Lock Face**
- Lock videos of up to 1 minute and 200 MB
- Unlock any locked photo or video on the [Unlock page](https://photocrypt.theatom.lk/unlock)

## Keeping it up to date

Each time you open the app with an internet connection, your browser checks for a new version in the background. When an update arrives, you get the latest fixes without losing your local history.
