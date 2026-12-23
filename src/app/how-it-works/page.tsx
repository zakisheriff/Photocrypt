import Link from "next/link";
import { LockBar } from "@/components/lock-bar";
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
    "How Photocrypt locks photos with AES-256 encryption in your browser so you can share them privately on any app, and what it cannot do.",
});

export default function HowItWorksPage() {
  return (
    <article className={styles.page}>
      <StructuredData data={howItWorksData()} />
      <header className={styles.top}>
        <Logo size={72} />
        <h1>Share photos anywhere. Only your people can open them.</h1>
      </header>
      <p>
        Lock a photo with a password, then post it on Instagram, send it on WhatsApp, pin it on
        Pinterest or share it any other way. Everyone sees 0s and 1s. The people you give the password
        to see your photo.
      </p>

      <h2>Sharing a private photo</h2>
      <ol>
        <li>Lock the photo here and download it.</li>
        <li>Post it or send it on any app, like a normal picture.</li>
        <li>Give your people the password in a different app, or in person.</li>
        <li>
          They save the picture, or take a clear screenshot, and open it on the{" "}
          <Link href="/unlock">Unlock page</Link>.
        </li>
      </ol>
      <p>
        The photo is encrypted on your device and opened on theirs, so the app in between only carries
        the locked picture. Even in chats that are already encrypted, such as WhatsApp, it stays locked
        after it is saved or forwarded.
      </p>

      <h2>We never get your photos</h2>
      <ul>
        <li>
          <strong>No database.</strong> We have nowhere to store your photos or passwords.
        </li>
        <li>
          <strong>No uploads.</strong> Locking and unlocking happen in your browser, on your own device.
        </li>
        <li>
          <strong>No account.</strong> We never ask for your name or email.
        </li>
        <li>
          <strong>Your history is yours.</strong> It includes your originals, is saved only in this
          browser, and you can delete it from the menu at any time.
        </li>
      </ul>
      <p>
        The only thing we count is page visits, with Vercel Web Analytics. It doesn&apos;t use cookies
        and never sees your photos or passwords.{" "}
        <Link href="/blog/no-database-no-uploads">See how to check this yourself</Link>.
      </p>

      <h2>How the lock works</h2>
      <ol>
        <li>You choose to hide the whole photo, or draw a box over each face, and set a password.</li>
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

      <h2>What apps do to your photo</h2>
      <p>
        Anyone who downloads or screenshots your locked photo gets the 0s and 1s, not the hidden part.
        Apps usually shrink photos and remove the exact original,
        but a compressed copy or a clear screenshot can still be unlocked from the 0s and 1s. It comes
        back smaller and less sharp. Cropping or heavy editing can stop it from working.
      </p>

      <h2>Locking a video</h2>
      <p>
        Videos of up to 1 minute work the same way. The exact original is encrypted inside the file, and
        a smaller copy is spread over the moving 0s and 1s, with spare pieces in case an app damages
        some. After posting, the copy comes back much blurrier than your video, and shorter videos come
        back clearer. The whole video is locked, because faces move.{" "}
        <Link href="/blog/lock-a-video-with-a-password">Read more about locked videos</Link>.
      </p>

      <h2>What locking can&apos;t do</h2>
      <ul>
        <li>
          <strong>A photo people can see can be copied.</strong> No tool can stop screenshots of a normal
          photo, or of a locked one after it is opened. Share the password only with people you trust.
        </li>
        <li>With Lock face, everything outside the boxes stays visible and can still be edited.</li>
        <li>
          AI tools can&apos;t get the hidden part from this photo, but they can invent something in its
          place.
        </li>
        <li>It can&apos;t protect other photos of you that are already online.</li>
        <li>A short password can be guessed. The dice gives an easy 4-digit code, so type a longer one for photos you post in public.</li>
        <li>If you forget the password, nobody can open the locked file for you.</li>
      </ul>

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

      <LockBar />
    </article>
  );
}
