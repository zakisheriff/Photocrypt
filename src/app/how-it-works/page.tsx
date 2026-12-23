import Link from "next/link";
import { LinkButton } from "@/components/link-button";
import { Logo } from "@/components/logo";
import { StructuredData } from "@/components/structured-data";
import { FAQ } from "@/lib/faq";
import { pageMetadata } from "@/lib/site";
import { howItWorksData } from "@/lib/structured-data";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  path: "/how-it-works",
  title: "How It Works",
  description:
    "How Photocrypt hides faces and photos behind a password with AES-256 encryption in your browser, and what it cannot do.",
});

export default function HowItWorksPage() {
  return (
    <article className={styles.page}>
      <StructuredData data={howItWorksData()} />
      <header className={styles.top}>
        <Logo size={72} />
        <h1>AI can&apos;t copy a face it never gets.</h1>
      </header>
      <p>
        Deepfakes start with a clear photo of someone. Photocrypt takes the face, or the whole photo,
        out of the picture you share and locks the original behind a password.
      </p>

      <h2>Locking a photo</h2>
      <ol>
        <li>You draw a box over each face, or choose to hide the whole photo, and set a password.</li>
        <li>
          Photocrypt replaces that area with 0s and 1s. Their shades hold a smaller copy of your photo,
          encrypted with AES-256, so without the password there is nothing to sharpen or undo.
        </li>
        <li>
          The exact original is encrypted too and stored inside the same PNG file. The password is never
          saved in the file or in your browser.
        </li>
        <li>
          Anyone with the password can open it on the <Link href="/unlock">Unlock page</Link>. The locked
          file gives back the exact original, including details such as where it was taken.
        </li>
      </ol>
      <p>
        The file also carries a standard note asking AI companies not to use the photo. That is only a
        request. The lock is what protects you.
      </p>

      <h2>Posting on social media</h2>
      <p>
        If someone downloads or screenshots your locked photo, they get the 0s and 1s, not your face.
        Your followers see the same thing. Apps usually shrink photos and remove the exact original,
        but a compressed copy or a clear screenshot can still be unlocked from the 0s and 1s. It comes
        back smaller and less sharp. Cropping or heavy editing can stop it from working.
      </p>

      <h2>What locking can&apos;t do</h2>
      <ul>
        <li>
          <strong>A face people can see can be copied.</strong> No tool can stop screenshots of a normal
          photo, or of a locked one after it is opened. Share the password only with people you trust.
        </li>
        <li>With Lock face, everything outside the boxes stays visible and can still be edited.</li>
        <li>AI can invent a new face in the empty space. It just can&apos;t get yours from this photo.</li>
        <li>It can&apos;t protect other photos of you that are already online.</li>
        <li>A short password can be guessed. The dice gives an easy 4-digit code, so type a longer one for photos you post in public.</li>
        <li>If you forget the password, nobody can open the locked file for you.</li>
      </ul>

      <h2>Your photos stay with you</h2>
      <p>
        All the work happens in your browser, on your own device. There is no account, no upload and
        no database. Your history, including the originals, is saved only in this browser, and you can
        delete it from the menu at any time. We count page visits with Vercel Web Analytics, which
        doesn&apos;t use cookies and never sees your photos or passwords.
      </p>

      <h2 id="questions">Questions and answers</h2>
      {FAQ.map(({ question, answer }) => (
        <section key={question}>
          <h3>{question}</h3>
          <p>{answer}</p>
        </section>
      ))}

      <h2>Where the idea comes from</h2>
      <p>
        Photocrypt was inspired by <a href="https://github.com/MadryLab/photoguard">PhotoGuard</a>,
        research by Hadi Salman, Alaa Khaddaj, Guillaume Leclerc, Andrew Ilyas and Aleksander Madry at
        MIT. You can read <a href="https://arxiv.org/abs/2302.06588">their paper</a>. PhotoGuard hides
        noise in photos to mislead AI. We tried that first, but ChatGPT still edited the photos, so
        Photocrypt locks them instead. It is a separate project and isn&apos;t affiliated with them.
      </p>

      <div className={styles.start}>
        <LinkButton href="/" variant="filled">
          Lock a Photo
        </LinkButton>
      </div>
    </article>
  );
}
