# <div align="center">Photocrypt</div>

<div align="center">
<img src="public/icons/icon-512.png" alt="Photocrypt logo" width="160" />

<br />

<strong>Free, Open-Source Photo Protection Against AI Image Editing</strong>
</div>

<br />

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.22-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

<br />

**[View on GitHub: https://github.com/zakisheriff/Photocrypt](https://github.com/zakisheriff/Photocrypt)**

</div>

<br />

> **"Your photos should stay yours."**
>
> Photocrypt isn't a filter or a watermark; it's a layer of protection hidden inside the photo itself.  
> It adds tiny pixel changes that are hard for people to notice, but that mislead AI models trying to edit the image.

---

## 🌟 Vision

Photocrypt's mission is to be:

- **A completely free protection tool** — no paywalls, no subscriptions
- **A private, on-device website** where photos are never uploaded
- **A simple experience** that anyone can use without knowing how AI works

---

## ✨ Why Photocrypt?

Anyone can take a photo from the internet and use AI to place the person in it somewhere they have never been.  
Photocrypt makes that harder by **protecting a photo before it is shared**, so an AI model that reads it starts from the wrong information.

---

## 🎨 Apple-Inspired "Liquid Glass" Design

- **Real Liquid Glass**  
  Buttons, the photo composer, sheets and compare controls use [@zakisheriff/liquid-glass](https://github.com/zakisheriff/Liquid-Glass).

- **Familiar Chat Layout**  
  Add photos, get protected photos back, and find past ones in the sidebar.

- **Binary Sweep**  
  While a photo is being protected, 0s and 1s sweep across it, just like the logo.

- **Works Everywhere**  
  Made for phones, tablets and desktops, in light and dark mode.

---

## 🤖 How the Protection Works

- **AI Models See Photos Differently**  
  Models like Stable Diffusion first use an encoder to compress a photo into a small set of numbers called a latent, then edit from that.

- **Misleading the Encoder**  
  Photocrypt runs [TAESD](https://github.com/madebyollin/taesd), a small copy of that encoder, in your browser. Over 40 rounds it nudges the pixels so the encoder reads the photo wrongly. This technique is called projected gradient descent (PGD).

- **Keeping the Photo Natural**  
  Noise hides in busy areas such as hair and fabric. Smooth areas such as skin and sky get about a fifth as much, so they stay clean.

- **Built for Real Sharing**  
  Noise is optimized at two sizes at once, because editors shrink photos before using AI. It is then applied at the photo's full resolution.

### Early Results

We compared protected photos with the original using Stable Diffusion's real encoder, which Photocrypt does not use while protecting. Higher means the encoder was misled more.

| Photo sent to the encoder | At 512px | At 768px |
|---|---|---|
| Random noise, same amount as Balanced | 0.03 | 0.08 |
| **Photocrypt, Balanced** | **0.28** | **0.30** |
| **Photocrypt, Strong** | **0.39** | **0.41** |

This is one test photo, measured on the encoder only. Complete Stable Diffusion edits have not been tested yet. In a manual test, ChatGPT edited a protected photo normally.

---

## 🔐 Privacy First

- **On-Device Processing**  
  Photos are processed in your browser with WebGPU or WebGL. They are never uploaded.

- **Enforced by the Browser**  
  In production, a content security policy blocks the page from sending data to other sites.

- **No Account, No Database**  
  History is saved only in your browser, and you can delete it at any time.

- **Hidden Details Removed**  
  Protected photos leave out camera and location details.

---

## ⚠️ Honest Limits

- **Harder, Not Impossible**  
  Protection raises the effort needed to edit a photo with AI. It cannot guarantee that nobody will succeed.

- **Model Dependent**  
  Photocrypt targets Stable Diffusion and models that read photos the same way. **It does not stop ChatGPT**, and other AI tools may not be affected either.

- **Can Be Weakened**  
  Heavy compression, screenshots, cropping or deliberate removal attempts may reduce the effect.

- **Not Face Hiding**  
  It does not hide faces or stop face recognition.

- **Not Encryption**  
  Despite the name, Photocrypt does not lock or hide a photo. Anyone who has it can still view it.

---

## 📁 Project Structure

```
Photocrypt/
├── blogs/                      # Blog posts in markdown
├── public/
│   ├── icons/                  # App icons
│   └── models/                 # TAESD encoder, 2.5 MB
├── scripts/
│   └── convert_model.py        # Shrinks the encoder for the browser
├── src/
│   ├── app/                    # Pages, favicon and web app manifest
│   │   ├── blog/               # Shows the posts in blogs/
│   │   └── how-it-works/       # Plain-language explanation
│   ├── components/             # Composer, photo cards, compare view, sidebar
│   ├── engine/                 # Protection engine
│   │   ├── encoder.ts          # Encoder with an exact backward pass
│   │   ├── find-noise.ts       # Searches for the noise
│   │   ├── hiding-room.ts      # Keeps noise off smooth areas
│   │   └── apply-noise.ts      # Adds it at full resolution
│   ├── lib/                    # History, downloads and photo queue
│   └── worker/                 # Runs the engine in the background
└── tests/                      # Engine and helper tests
```

---

## 🚀 Quick Start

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

Visit **http://localhost:3000** 🎉

### 4. Run the Checks

```bash
npm test
npm run typecheck
npm run lint
```

---

## 🎯 Key Features

✅ **Multiple Photos** — Add, drop or paste as many as you like  
✅ **Three Strengths** — Light, Balanced and Strong  
✅ **Compare View** — Drag between the original and protected photo  
✅ **Show Noise** — See exactly what was added  
✅ **Downloads** — Save one photo, or all of them as a zip  
✅ **Local History** — Search past photos by file name  
✅ **Original Resolution** — Up to 16 megapixels  
✅ **Blog** — Posts on how Photocrypt works and its limits  

### Planned

⬜ **More AI Models** — Protect against more than one encoder  
⬜ **Editing Tests** — Measure the effect on complete AI edits  

---

## 🔧 Tech Stack

- **Next.js** + **React** — Website
- **TypeScript** — Protection engine and interface
- **TensorFlow.js** — Runs the encoder on the graphics chip
- **Liquid Glass** — Interface components
- **IndexedDB** — History in the browser
- **fflate** — Zip downloads

---

## 🌐 Deployment

The website is fully static and needs no database or environment variables.

1. Import the repository on [Vercel](https://vercel.com)
2. Keep the default Next.js settings
3. Deploy

Serve it over HTTPS, because browsers only offer WebGPU, the faster option, on secure sites.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 🙏 Credits

Photocrypt is inspired by **[PhotoGuard](https://github.com/MadryLab/photoguard)** from **MadryLab at MIT**, created by Hadi Salman, Alaa Khaddaj, Guillaume Leclerc, Andrew Ilyas and Aleksander Madry. The core idea of protecting photos by misleading AI image models comes from their research.

The encoder that runs in the browser is **[TAESD](https://github.com/madebyollin/taesd)** by Ollin Boer Bohan (MIT License).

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

## 📄 License

MIT License — 100% Free and Open Source

---

## ☕️ Support the Project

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
