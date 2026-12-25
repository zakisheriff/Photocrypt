# <div align="center">Photocrypt</div>

<div align="center">
<img src="public/icons/icon-512.png" alt="Photocrypt logo" width="160" />

<br />

<strong>Share Private Photos on Any App. Only Your People Can Open Them.</strong>
</div>

<br />

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

<br />

<a href="https://photocrypt.theatom.lk">
<img src="https://img.shields.io/badge/View%20Live%20Demo-Click%20Here-0071e3?style=for-the-badge&logo=safari&logoColor=white" height="50" />
</a>

<br />
<br />

**[Visit Live Site: https://photocrypt.theatom.lk](https://photocrypt.theatom.lk)**

</div>

<br />

> **"Your photos should stay yours."**
>
> Lock a photo, post it on Instagram, send it on WhatsApp or pin it on Pinterest.  
> Everyone sees 0s and 1s. The people with your password see the photo.  
> We have no database, and never get your photos or passwords.

---

## Vision

Photocrypt's mission is to be:

- **A free way to share private photos anywhere** — no paywalls, no subscriptions
- **A private, on-device website** with no database and no uploads
- **A simple experience** that anyone can use without knowing about encryption

---

## Why Photocrypt?

Most social apps can see the photos you share, and so can anyone who saves or forwards them. Posts on Instagram and Pinterest aren't end-to-end encrypted, and [Instagram dropped it for messages in May 2026](https://macrumors.com/2026/05/08/instagram-end-to-end-encryption/).  
Photocrypt lets you **encrypt a photo yourself, before it reaches any app**. You share the locked picture, your people enter the password, and nobody else sees more than 0s and 1s.

- **Works on Any App**  
  Instagram, WhatsApp, Pinterest, email or anywhere else that takes a picture.

- **Stays Locked After It's Sent**  
  WhatsApp encrypts a photo while it travels. A locked photo also stays locked when it is saved, forwarded or backed up.

- **Hidden From AI Too**  
  AI tools get the same 0s and 1s as everyone else, so they can't copy a hidden face.

---

## Apple-Inspired "Liquid Glass" Design

- **Real Liquid Glass**  
  Buttons, switches between options, pop-up sheets and text fields use [@zakisheriff/liquid-glass](https://github.com/zakisheriff/Liquid-Glass).

- **Familiar Chat Layout**  
  Add photos, get locked photos back, and find past ones in the sidebar. On phones, the page blurs softly behind the open menu.

- **Made of 0s and 1s**  
  Hidden areas are filled with 0s and 1s, just like the logo.

- **Works Everywhere**  
  Made for phones, tablets and desktops, in light and dark mode.

---

## How to Use It

### Lock a Photo

1. Open [photocrypt.theatom.lk](https://photocrypt.theatom.lk) and add one or more photos
2. Keep **Lock Photo** to hide everything, or choose **Lock Face** and mark each face
3. Type a password, or press the dice for a 4-digit code
4. Press the arrow and download the locked photo

### Lock a Video

Add a video of up to 1 minute and 200 MB in the same way. The whole video is locked, and it opens with its sound.

### Share It

1. Post or send the locked photo on any app
2. Give the password to your people in a different app, or in person
3. They save the picture, or take a clear screenshot, and unlock it

Use a long password for public posts. A 4-digit code has only 10,000 combinations, so it can be guessed.

### Unlock a Photo

1. Open the [Unlock page](https://photocrypt.theatom.lk/unlock) and add the locked files
2. Enter the password
3. Download the originals

Copies that apps have compressed, and clear screenshots, can be unlocked too, at lower quality. Send the file itself to pass on the exact original.

---

## How the Lock Works

- **The Face Is Removed, Not Blurred**  
  Each marked area is replaced with 0s and 1s. Without the password they look random, so there is nothing to sharpen or undo.

- **A Copy Lives in the 0s and 1s**  
  Their shades hold a smaller copy, encrypted with AES-256-GCM and protected by error correction. It is made to survive resizing, JPEG compression and screenshots, including ones taken in a chat.

- **Videos Have Spare Pieces**  
  A small copy is split over the moving 0s and 1s with a Reed-Solomon code, so a fifth of the pictures can be lost. The exact video is encrypted at the end of the MP4.

- **The Original Is Encrypted Inside**  
  The original file is encrypted with AES-256-GCM and stored in a private chunk of the PNG. The key comes from your password through PBKDF2 with 600,000 rounds.

- **Only the Password Opens It**  
  The Unlock page gives back the exact original from the locked file, or the smaller copy from a compressed one. Passwords are never saved, so a forgotten one can't be recovered.

- **A Note for AI Companies**  
  Locked files carry standard XMP metadata asking not to be used for AI. It is only a request.

---

## Privacy First

**We never get your photos.** Everything happens in your own browser, and nothing is stored on our side.

- **On-Device Processing**  
  Photos are locked and unlocked in your browser with Web Crypto. Photos and passwords are never sent to us.

- **Enforced by the Browser**  
  In production, a content security policy blocks the page from sending data to other sites.

- **No Account, No Database**  
  We have nowhere to store your photos. History is saved only in your browser, and you can delete it at any time.

- **Private Analytics**  
  Vercel Web Analytics counts page visits without cookies. It never sees photos or passwords.

- **Hidden Details**  
  Shared pictures leave out camera and location details. A locked original keeps them, encrypted, until it is unlocked.

---

## Honest Limits

- **A Visible Face Can Be Copied**  
  No tool can stop screenshots of a normal photo, or of a locked one after it is opened. Locking works because the face isn't there to copy.

- **Compressed Copies Are Less Sharp**  
  Apps usually remove the exact original, so a copy saved from them gives back a smaller version. Cropped, very small or heavily edited copies may not open.

- **Posted Videos Come Back Blurry**  
  A 10-second video came back about 340 pixels tall in our tests, and a 55-second one about 230. Those tests copied how hard apps compress, and weren't real posts on each app.

- **AI Can Still Invent a Face**  
  It can fill the hidden area with a made-up face, and edit anything left visible. It can't get the real face from that photo.

- **Short Passwords Can Be Guessed**  
  Anyone who saves the picture can keep trying passwords with their own program.

- **It Doesn't Protect Visible Faces**  
  An earlier version hid noise in normal-looking photos. ChatGPT still edited them, so that option was removed.

---

## Project Structure

```
Photocrypt/
├── blogs/                      # Blog posts in markdown
├── public/
│   ├── icons/                  # App icons
│   └── sw.js                   # Lets the installed app work offline
├── src/
│   ├── app/                    # Pages, icons, sitemap and share image
│   │   ├── blog/               # Shows the posts in blogs/
│   │   ├── how-it-works/       # Plain-language explanation and questions
│   │   ├── llms.txt/           # Summary for AI assistants
│   │   └── unlock/             # Opens locked photos
│   ├── components/             # Composer, face marking, unlock page, sidebar
│   └── lib/                    # Locking, history and downloads
│       ├── faq.ts              # Questions and answers
│       ├── install.ts          # Install button and offline saving
│       ├── locked-file.ts      # Encrypts the original into a PNG
│       ├── lock-photo.ts       # Makes the locked file
│       ├── locked-picture.ts   # Hides areas and restores copies
│       ├── locked-video.ts     # Locks videos and reads them back
│       ├── picture-code.ts     # Writes and reads data in the 0s and 1s
│       ├── pieces.ts           # Splits a video copy, with spare pieces
│       ├── site.ts             # Site address and page details
│       └── unlock-photos.ts    # Tries one password on many photos
└── tests/                      # Locking, blog and search tests
```

---

## Quick Start

### Prerequisites

- **Node.js** (v22.18+)
- A recent version of **Chrome, Edge or Safari**

### 1. Clone the Repository

```bash
git clone https://github.com/zakisheriff/Photocrypt.git
cd Photocrypt
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Website

```bash
npm run dev
```

Visit **http://localhost:3000**

### 4. Run the Checks

```bash
npm test
npm run typecheck
npm run lint
```

---

## Key Features

- **Private Sharing** — Post or send locked photos on any app
- **Lock Photo** — Hide the whole photo behind a password
- **Lock Face** — Hide only the faces you mark
- **Lock Videos** — Up to 1 minute long, with sound
- **Random Passwords** — Press the dice for an easy 4-digit code, or type a longer password for public posts
- **Wrong Password Waits** — Every three wrong tries on a photo bring a longer wait in that browser
- **Unlock Page** — Open locked files, compressed copies and screenshots, many at a time
- **Multiple Photos** — Add, drop or paste as many as you like
- **Downloads** — Save one photo, or all of them as a zip
- **Local History** — Past photos stay in your browser until you delete them, and you can rename them
- **Living 0s and 1s** — Light flows through tiny digits while photos and videos lock and unlock
- **ChatGPT and Gemini Prompt** — Copy a prompt with the code to unlock a photo in a chat. The AI company then gets the photo and its password, so never use it for sensitive photos
- **Installable App** — Press Download App on Android, iPhone, iPad or a computer, and lock and unlock photos without internet
- **Blog** — Posts on how Photocrypt works and its limits
- **Easy to Find** — Sitemap, structured data and `llms.txt` for search engines and AI assistants

---

## Tech Stack

- **Next.js** + **React** — Website
- **TypeScript** — Locking and interface
- **Liquid Glass** — Interface components
- **Web Crypto** — Encrypts locked photos
- **IndexedDB** — History in the browser
- **jSquash WebP** — Makes the copy inside the 0s and 1s
- **Mediabunny** — Reads and writes videos in the browser
- **fflate** — Zip downloads
- **react-markdown** + **remark-gfm** — Blog posts
- **Vercel Web Analytics** — Page visits

---

## Deployment

The website is fully static and needs no database or environment variables.

1. Import the repository on [Vercel](https://vercel.com)
2. Keep the default Next.js settings
3. Deploy

For your own copy, change the address in `src/lib/site.ts` so search engines and shared links point to your site.

Serve it over HTTPS, because browsers only allow encryption on secure sites.

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## Credits

Photocrypt is inspired by **[PhotoGuard](https://github.com/MadryLab/photoguard)** from **MadryLab at MIT**, created by Hadi Salman, Alaa Khaddaj, Guillaume Leclerc, Andrew Ilyas and Aleksander Madry. The goal of protecting photos from AI editing before they are shared comes from their research. PhotoGuard misleads AI with hidden noise, while Photocrypt hides the face and encrypts the original.

The buttons, bars, switches and pop-ups are built with **[Liquid Glass](https://liquidglass.theatom.lk)** by **The Atom**.

Earlier versions also used **[TAESD](https://github.com/madebyollin/taesd)** by Ollin Boer Bohan (MIT License).

- **Paper:** [Raising the Cost of Malicious AI-Powered Image Editing](https://arxiv.org/abs/2302.06588)
- **Blog post:** [gradientscience.org/photoguard](https://gradientscience.org/photoguard)
- **Code:** [github.com/MadryLab/photoguard](https://github.com/MadryLab/photoguard) (MIT License)

Photocrypt is an independent project and is not affiliated with or endorsed by MadryLab, MIT or TAESD.

```bibtex
@article{salman2023raising,
  title={Raising the Cost of Malicious AI-Powered Image Editing},
  author={Salman, Hadi and Khaddaj, Alaa and Leclerc, Guillaume and Ilyas, Andrew and Madry, Aleksander},
  journal={arXiv preprint arXiv:2302.06588},
  year={2023}
}
```

---

## License

MIT License — 100% Free and Open Source

---

## Support the Project

If you like the idea behind Photocrypt or it inspires your next project:

- Consider buying me a coffee
- It keeps development alive and motivates future updates

<div align="center">
<a href="https://buymeacoffee.com/theoneatom">
<img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" height="60" width="217">
</a>
</div>

---

<p align="center">
Made by <strong>Zaki Sheriff</strong>
</p>

<p align="center">
<em>Because your photos should stay yours.</em>
</p>
