# <div align="center">Photocrypt</div>

<div align="center">
<strong>Free, Open-Source Photo Protection Against AI Image Editing</strong>
</div>

<br />

<div align="center">

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-2.x-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![Status](https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

<br />

**[View on GitHub: https://github.com/zakisheriff/Photocrypt](https://github.com/zakisheriff/Photocrypt)**

</div>

<br />

> **"Your photos should stay yours."**
>
> Photocrypt isn't a filter or a watermark; it's a layer of protection hidden inside the photo itself.  
> It adds tiny pixel changes that are hard for people to notice, but that mislead AI models trying to edit the image.

> 🚧 **Photocrypt is in early development.** There is no working release yet. This README describes the design and what is planned.

---

## 🌟 Vision

Photocrypt's mission is to be:

- **A completely free protection tool** — no paywalls, no subscriptions
- **A private, on-device app** where photos never need to be uploaded
- **A simple experience** that anyone can use without knowing how AI works

---

## ✨ Why Photocrypt?

Anyone can take a photo from the internet and use AI to place the person in it somewhere they have never been.  
Photocrypt aims to make that harder by **protecting a photo before it is shared**, so AI edits of it come out unrealistic or unrelated to the original.

---

## 🎨 Apple-Inspired "Liquid Glass" Design

Planned for the app interface, after the protection engine works:

- **Minimalist Aesthetics**  
  Add a photo, choose a strength, save the protected copy.

- **Before and After View**  
  Compare the original and protected photo side by side.

- **System Fonts**  
  Native typography for a clean, familiar feel.

---

## 🤖 How the Protection Works

- **AI Models See Photos Differently**  
  Models like Stable Diffusion first use an encoder to compress a photo into a small set of numbers called a latent, then edit from that.

- **Misleading the Encoder**  
  Photocrypt will adjust the pixels step by step until the encoder reads the photo as something close to blank. This technique is called projected gradient descent (PGD).

- **Keeping the Photo Natural**  
  Every pixel change stays under a strict limit, so the photo still looks normal to people.

- **Built for Real Sharing**  
  The goal is protection that better survives JPEG compression and resizing, by including them in the process.

---

## 🔐 Privacy First

- **On-Device Processing**  
  Photos are designed to be processed on your own computer.

- **No Account**  
  No sign-up needed to protect a photo.

- **Originals Stay Untouched**  
  Photocrypt will save a new protected copy and never overwrite the original.

---

## ⚠️ Honest Limits

- **Harder, Not Impossible**  
  Protection raises the effort needed to edit a photo with AI. It cannot guarantee that nobody will succeed.

- **Model Dependent**  
  Protection built against one AI model may be weaker against others, including future ones.

- **Can Be Weakened**  
  Heavy compression, screenshots, cropping or deliberate removal attempts may reduce the effect.

- **Not Encryption**  
  Despite the name, Photocrypt does not lock or hide a photo. Anyone who has it can still view it.

---

## 📁 Project Structure

Current files:

```
Photocrypt/
├── README.md     # Project overview
├── AGENTS.md     # Instructions for coding agents
└── CLAUDE.md     # Instructions for Claude
```

The structure will be updated here as the app is built.

---

## 🚀 Quick Start

There is nothing to install or run yet. Setup steps will be added with the first working version.

### Expected Prerequisites

- **Python** (v3.10+)
- **A supported GPU** — Apple Silicon or NVIDIA recommended

### Clone the Repository

```bash
git clone https://github.com/zakisheriff/Photocrypt.git
cd Photocrypt
```

---

## 🎯 Planned Features

### Protection Engine

⬜ **Encoder Protection** — Mislead the image encoder with tiny pixel changes  
⬜ **Adjustable Strength** — Balance protection against visible noise  
⬜ **Compression Resistance** — Better survive JPEG and resizing  
⬜ **Original Resolution** — Avoid shrinking photos to 512×512  
⬜ **Multiple Models** — Protect against more than one AI encoder  

### App Experience

⬜ **Apple Silicon Support** — Run on a Mac without an NVIDIA GPU  
⬜ **Before and After Preview** — See exactly what changed  
⬜ **Protection Test** — Compare AI edits of the original and protected photo  

---

## 🔧 Planned Tech Stack

- **Python** — Core language
- **PyTorch** — Calculates the pixel changes, with Apple MPS and NVIDIA CUDA support
- **Hugging Face Diffusers** — Loads the AI image encoder
- **Pillow** — Reads and saves photos

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 🙏 Credits

Photocrypt is inspired by **[PhotoGuard](https://github.com/MadryLab/photoguard)** from **MadryLab at MIT**, created by Hadi Salman, Alaa Khaddaj, Guillaume Leclerc, Andrew Ilyas and Aleksander Madry. The core idea of protecting photos by misleading AI image models comes from their research.

- **Paper:** [Raising the Cost of Malicious AI-Powered Image Editing](https://arxiv.org/abs/2302.06588)
- **Blog post:** [gradientscience.org/photoguard](https://gradientscience.org/photoguard)
- **Code:** [github.com/MadryLab/photoguard](https://github.com/MadryLab/photoguard) (MIT License)

Photocrypt is an independent project and is not affiliated with or endorsed by MadryLab or MIT.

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
