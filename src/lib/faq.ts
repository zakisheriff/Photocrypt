/** Shown on the How It Works page, and given to search engines and AI assistants. */
export const FAQ = [
  {
    question: "What is Photocrypt?",
    answer:
      "Photocrypt is a free website that locks a face, or a whole photo, behind a password. The hidden area is replaced with 0s and 1s that hold an encrypted copy, and the exact original is stored, also encrypted, inside the same PNG file.",
  },
  {
    question: "How do I hide a face in a photo with a password?",
    answer:
      "Add your photo to Photocrypt, choose Lock Face, draw a box over each face and set a password. Then download the locked photo. Anyone with the file and the password can get the original back on the Unlock page.",
  },
  {
    question: "Can ChatGPT or Gemini see or edit a locked face?",
    answer:
      "They can't see it, because the locked area shows only 0s and 1s, and what they hold is encrypted. AI can still invent a different face in that space or edit the parts you left visible. Photocrypt can't stop AI from editing a photo where the face can be seen.",
  },
  {
    question: "Is locking a face safer than blurring it?",
    answer:
      "Yes. Blur is made from the original pixels, so some of the face can sometimes be recovered. The 0s and 1s hold only an encrypted copy, which looks random without the password. A short password can be guessed, so use a longer one for photos you post in public.",
  },
  {
    question: "Are my photos uploaded?",
    answer:
      "No. Locking and unlocking happen in your browser, on your own device. There is no account and no database, and your history is saved only in your browser.",
  },
  {
    question: "Can I unlock a photo downloaded from social media?",
    answer:
      "Usually yes. A smaller encrypted copy is stored in the 0s and 1s, so it can survive the compression apps use, and clear screenshots too. It comes back less sharp than the original. Cropped, very small or heavily edited copies may not open.",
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
