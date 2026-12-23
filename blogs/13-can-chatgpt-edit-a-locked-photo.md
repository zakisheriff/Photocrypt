---
title: "Can ChatGPT or Gemini Edit a Locked Photo?"
slug: "can-chatgpt-edit-a-locked-photo"
date: "2026-12-23"
author: "Photocrypt Team"
tags: ["ai-safety", "chatgpt", "gemini", "limitations"]
url: "https://photocrypt.theatom.lk/blog/can-chatgpt-edit-a-locked-photo"
---

# Can ChatGPT or Gemini Edit a Locked Photo?

They can edit the picture, but they can't get the hidden face from it. In a locked photo, the face has been replaced with 0s and 1s, and what they hold is encrypted, so there is no visible face for any AI to copy.

Photocrypt is mainly for [sharing photos privately](./16-share-private-photos-on-any-app.md). Keeping them from AI is one of the benefits, and it has limits that matter.

## What we learned from trying to hide noise

The first version of Photocrypt added faint noise to photos to confuse AI, an idea from MIT's [PhotoGuard](https://github.com/MadryLab/photoguard) research. The photo still looked normal to people.

We then gave those photos to ChatGPT and asked it to make the person smile. It did, each time, even with much stronger noise. We didn't test Gemini.

This kind of noise is built against a particular AI model whose inner workings are public. ChatGPT's and Gemini's aren't. There's a simpler problem too: if people can recognize the face, a capable AI usually can as well. So we [removed the noise](https://photocrypt.theatom.lk/how-it-works) and hid the face instead.

## What AI can and can't do with a locked photo

| Request | Possible? |
|---|---|
| Copy the hidden face from the locked photo | No, only an encrypted copy is there |
| Read the encrypted original without the password | No, unless the password is weak enough to guess |
| Invent a new face in the empty space | Yes, but it won't be based on the hidden one |
| Edit the background, clothes or anything else left visible | Yes |
| Use another photo of the same person | Yes, if one is available |

The last one is easy to forget. Locking a new photo doesn't protect older ones that are already online.

## Do screenshots get around it?

No. A screenshot of a locked photo shows the same 0s and 1s. It can be unlocked, but only with the password.

After someone unlocks the photo, though, they see a normal picture. They can screenshot it, share it or give it to an AI. No website can prevent that, so only share the password with people you trust.

## Does Photocrypt give photos to AI?

No. We [never get your photos](./17-no-database-no-uploads.md), and we have no database to keep them in. Everything happens in your browser.

## So when is it useful?

Lock a photo when you want to share or store it, but the face should only be seen by people you choose. If everyone should see your face, a lock can't help, because a face people can see is a face AI can use. We don't know of any tool that reliably prevents that.
