---
title: "Why Photocrypt Can Wrap a Locked Photo in a PDF"
slug: "why-photocrypt-can-hide-a-locked-photo-inside-a-pdf"
date: "2026-12-25"
author: "Photocrypt Team"
tags: ["pdf", "encryption", "engineering", "sharing"]
url: "https://photocrypt.theatom.lk/blog/why-photocrypt-can-hide-a-locked-photo-inside-a-pdf"
---

# Why Photocrypt Can Wrap a Locked Photo in a PDF

Many websites, AI chat tools, and messaging platforms automatically shrink and re-encode any PNG or JPEG you upload. That compression discards the private `pcRt` chunk holding the full-resolution original, leaving only the smaller copy inside the 0s and 1s.

PDF files are treated differently. Most tools leave the internal bytes of a PDF untouched instead of recompressing them.

## How the PDF wrapper works

In [`pdf.ts`](https://github.com/zakisheriff/Photocrypt/blob/main/src/lib/pdf.ts), Photocrypt builds a minimal PDF-1.7 document in pure TypeScript with two things inside:

1. **A single visible page** showing a JPEG preview of the locked photo (with the 0s and 1s).
2. **An embedded file attachment** (`locked.png`) containing the complete, untouched locked PNG bytes.

When you open the PDF in a viewer, it looks like a normal one-page image. When you pass that same PDF to a platform that preserves PDF attachments, the full-quality locked PNG travels inside unharmed.

## Why it stays fast and private

Building the PDF takes only a few dozen lines of code with no external PDF library. Just like [locking a photo](./14-how-a-locked-photo-works.md), everything runs locally in your browser—no server ever sees the JPEG preview or the embedded `locked.png`.
