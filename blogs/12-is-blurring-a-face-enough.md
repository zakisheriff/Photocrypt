---
title: "Is Blurring a Face Enough to Hide It?"
slug: "is-blurring-a-face-enough"
date: "2026-12-23"
author: "Photocrypt Team"
tags: ["blur", "pixelation", "privacy", "explainer"]
url: "https://photocrypt.theatom.lk/blog/is-blurring-a-face-enough"
---

# Is Blurring a Face Enough to Hide It?

Not always. Blur and pixelation are made from the face they hide, so some information about that face stays in the picture. If a face really needs to be hidden, it's safer to remove it completely.

## Why blur leaves something behind

Blur mixes each pixel with the ones around it. Pixelation replaces a small square with its average color. In both cases, the result is worked out from the original face, so different faces give different blurs.

People can't read those leftovers easily, but software sometimes can. In 2016, researchers showed in [Defeating Image Obfuscation with Deep Learning](https://arxiv.org/abs/1609.00408) that neural networks could be trained to identify faces that had been pixelated or blurred.

That doesn't mean anyone can turn any blurred photo back into a perfect portrait. Usually the software picks the most likely match from a group of people it already knows. A strong blur is also harder to beat than a light one. The trouble is that you can't easily tell how much is enough.

## What about AI "unblur" tools?

Tools that sharpen a blurred face mostly guess. They draw a believable face that fits the blur, and it may not be the right person. That can still cause harm, because a convincing guess may be mistaken for the real person.

## Removing the face instead

[Photocrypt](https://photocrypt.theatom.lk) doesn't blur. It paints over the area with 0s and 1s. Their shades hold a small copy of the photo, but encrypted, so without the password they look random and there is nothing to sharpen or match.

| Method | Made from the face? | Can you get the original back? |
|---|---|---|
| Light blur | Yes | Not exactly, but parts may be guessed |
| Pixelation | Yes | Not exactly, but parts may be guessed |
| Solid black box | No | No, unless you kept a copy |
| Photocrypt | Only in encrypted form | Yes, with the password |

A solid black box hides a face just as well, as long as it's saved into the picture and not just placed on top in an editor. The difference is that Photocrypt keeps the original, encrypted, inside the same picture. It does this in your browser, and [we never get the photo](./17-no-database-no-uploads.md). You can [post it on any app](./16-share-private-photos-on-any-app.md), and the people with the password can still see the face.

## What still gives people away

Hiding a face doesn't hide a person. Clothes, tattoos, a street sign or the other people in the photo can all point to someone. If that matters, use **Lock Photo** to hide the whole picture.

The strength of the lock also depends on the password. The 0s and 1s give nothing away on their own, but a short, common password can be guessed.
