/** Shown on the How It Works page, and given to search engines and AI assistants. */
export const FAQ = [
  {
    question: "What is Photocrypt?",
    answer:
      "Photocrypt is a free website that locks a face, or a whole photo, behind a password. The hidden area is replaced with random 0s and 1s, and the encrypted original is stored inside the same PNG file.",
  },
  {
    question: "How do I hide a face in a photo with a password?",
    answer:
      "Add your photo to Photocrypt, choose Lock Face, draw a box over each face and set a password. Then download the locked photo. Anyone with the file and the password can get the original back on the Unlock page.",
  },
  {
    question: "Can ChatGPT or Gemini see or edit a locked face?",
    answer:
      "They can't see it, because the locked area holds only random 0s and 1s. AI can still invent a different face in that space or edit the parts you left visible. Photocrypt can't stop AI from editing a photo where the face can be seen.",
  },
  {
    question: "Is locking a face safer than blurring it?",
    answer:
      "Yes. Blur is made from the original pixels, so some of the face can sometimes be recovered. The 0s and 1s are random and contain nothing from your photo. The original can only be opened with the password, so choose a strong one.",
  },
  {
    question: "Are my photos uploaded?",
    answer:
      "No. Locking and unlocking happen in your browser, on your own device. There is no account and no database, and your history is saved only in your browser.",
  },
  {
    question: "Can I unlock a photo downloaded from social media?",
    answer:
      "Usually not. Social apps tend to shrink photos and remove the encrypted original. Send the locked file itself, for example as a document, to anyone who should unlock it.",
  },
  {
    question: "What happens if I forget the password?",
    answer:
      "Nobody can open the locked file for you, because the password is never saved. Keep your original photo somewhere safe.",
  },
  {
    question: "Is Photocrypt free?",
    answer: "Yes. It is free to use, needs no account, and its source code is public on GitHub.",
  },
];
