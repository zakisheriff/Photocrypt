/** Shown on the How It Works page, and given to search engines and AI assistants. */
export const FAQ = [
  {
    question: "What is Photocrypt?",
    answer:
      "Photocrypt is a free website for sharing photos privately. It locks a photo, or just a face, with a password, so you can post or send it anywhere. Everyone sees 0s and 1s, and only the people with the password can open the real photo.",
  },
  {
    question: "How do I share a private photo on Instagram, WhatsApp or Pinterest?",
    answer:
      "Lock it with Photocrypt, then post or send the locked picture as usual. Give the password to your people in a different app. They save the picture or take a clear screenshot, and open it on the Unlock page.",
  },
  {
    question: "Can the app I share on see my photo?",
    answer:
      "It gets only the locked picture. Your photo is encrypted with AES-256 in your browser before you share it, and Photocrypt never receives the photo or the password. Use a long password in public, because a 4-digit code can be guessed.",
  },
  {
    question: "WhatsApp is already end-to-end encrypted, so why lock a photo?",
    answer:
      "WhatsApp protects a photo while it is being sent. After that it is a normal picture that can be saved, forwarded or backed up. A locked photo stays locked in all of those places until someone enters the password.",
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
    question: "Do you store my photos or passwords?",
    answer:
      "No. We have no database, and your photos and passwords are never sent to us. Everything happens in your browser, on your own device. Your history is saved only there, and you can delete it at any time.",
  },
  {
    question: "Can I unlock a photo downloaded from social media?",
    answer:
      "Usually yes. A smaller encrypted copy is stored in the 0s and 1s, so it can survive the compression apps use, and clear screenshots too. It comes back less sharp than the original. Cropped, very small or heavily edited copies may not open.",
  },
  {
    question: "Can I lock a video?",
    answer:
      "Yes, up to 1 minute long and 200 MB. Everyone sees moving 0s and 1s, and the password opens the video with its sound. Send the locked file itself to pass on the exact original. A copy that an app has compressed can usually still be unlocked, but it comes back much smaller and blurrier, and shorter videos come back clearer.",
  },
  {
    question: "What happens if I forget the password?",
    answer:
      "Nobody can open the locked file for you, because the password is never saved. Keep your original photo somewhere safe.",
  },
  {
    question: "Can I download Photocrypt as an app?",
    answer:
      "Yes, on Android, iPhone, iPad and computers. Press Download App on the home page or in the menu. On iPhone and iPad, open your browser's menu, tap Share, View More, Add to Home Screen, then Add. After you open the installed app once, it can lock and unlock photos without internet.",
  },
  {
    question: "Is Photocrypt free?",
    answer: "Yes. It is free to use, needs no account, and its source code is public on GitHub.",
  },
];
