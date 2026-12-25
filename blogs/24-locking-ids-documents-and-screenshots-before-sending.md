---
title: "How to Lock IDs, Boarding Passes, and Sensitive Screenshots Before Sending"
slug: "locking-ids-documents-and-screenshots-before-sending"
date: "2026-12-25"
author: "Photocrypt Team"
tags: ["documents", "privacy", "security", "guide"]
url: "https://photocrypt.theatom.lk/blog/locking-ids-documents-and-screenshots-before-sending"
---

# How to Lock IDs, Boarding Passes, and Sensitive Screenshots Before Sending

Sending a photo of a passport, driver's license, boarding pass, or bank screenshot over email or chat often leaves an unencrypted copy sitting in someone's inbox or cloud backup forever.

Using **Lock Photo** in [Photocrypt](https://photocrypt.theatom.lk) encrypts the entire image before you attach it. Anyone looking at the chat history or email thread later sees only 0s and 1s unless they have the password.

## Best practices for sensitive documents

1. **Always use Lock Photo, not Lock Face.** Documents have barcodes, addresses, and reference numbers outside the face area, so lock the entire image.
2. **Use a strong password.** Do not use a 4-digit code for IDs or financial screenshots. Pick a long password and send it through a different channel—for example, SMS or a phone call if you emailed the file.
3. **Send the PNG as a file or document.** Chat apps compress normal photos, which strips out the full-resolution `pcRt` chunk. Sending the locked PNG as a document ensures the recipient unlocks the crisp, readable original.

## Why this helps even in encrypted chats

Apps like WhatsApp encrypt messages while they travel, but once the recipient saves the photo or backs up their chat history, the image is stored in plain view. A locked PNG stays encrypted in backups, Downloads folders, and forwarded messages until someone deliberately unlocks it on the [Unlock page](https://photocrypt.theatom.lk/unlock).
