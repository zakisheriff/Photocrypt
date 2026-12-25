---
title: "How Your Browser Enforces Our No-Upload Promise"
slug: "how-browser-security-enforces-our-no-upload-promise"
date: "2026-12-25"
author: "Photocrypt Team"
tags: ["security", "csp", "privacy", "open-source"]
url: "https://photocrypt.theatom.lk/blog/how-browser-security-enforces-our-no-upload-promise"
---

# How Your Browser Enforces Our No-Upload Promise

Saying "we don't upload your photos" is easy. Making your browser enforce it is better. In production, [Photocrypt](https://photocrypt.theatom.lk) sends security headers that tell your browser to block outbound data transfers at the network level.

## Content Security Policy

In [`next.config.ts`](https://github.com/zakisheriff/Photocrypt/blob/main/next.config.ts), Photocrypt sets a strict `Content-Security-Policy` header:

```text
default-src 'self';
connect-src 'self';
img-src 'self' blob: data:;
media-src 'self' blob:;
object-src 'none';
frame-ancestors 'none';
```

The key rule is `connect-src 'self'`. Even if code on the page tried to send a photo or password to an external server, your browser would refuse to make the connection. `frame-ancestors 'none'` also prevents other websites from embedding Photocrypt inside a hidden frame.

## No referrers and no MIME sniffing

Alongside the Content Security Policy, production responses include:

- **`Referrer-Policy: no-referrer`** so clicking links out of the site does not leak where you came from.
- **`X-Content-Type-Options: nosniff`** so browsers never guess file types differently from what is declared.

## Verify it yourself

You can check these headers in your browser's Developer Tools under the **Network** tab, or read [`next.config.ts`](https://github.com/zakisheriff/Photocrypt/blob/main/next.config.ts) on GitHub. Combined with [no database](./17-no-database-no-uploads.md) and Web Crypto encryption, your photos stay on your device by design.
