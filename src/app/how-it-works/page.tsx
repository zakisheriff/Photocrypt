import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { STRENGTH_ORDER, STRENGTHS } from "@/lib/strength";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "How it works",
  description: "How Photocrypt locks faces and photos behind a password, and what it cannot do.",
};

export default function HowItWorksPage() {
  return (
    <article className={styles.page}>
      <Logo size={72} />
      <h1>AI can&apos;t copy a face it never gets.</h1>
      <p>
        Deepfakes start with a clear photo of someone. Photocrypt takes the face, or the whole photo,
        out of the picture you share and locks the original behind a password.
      </p>

      <h2>Locking a photo</h2>
      <ol>
        <li>You draw a box over each face, or choose to hide the whole photo, and set a password.</li>
        <li>
          Photocrypt replaces that area with random 0s and 1s. They aren&apos;t made from your photo, so
          unlike blur, there is nothing in them to sharpen or undo.
        </li>
        <li>
          Your original is encrypted with AES-256 and stored inside the same PNG file. The password is
          never saved in the file or in your browser.
        </li>
        <li>
          Anyone with the file and the password can open the <Link href="/unlock">Unlock page</Link>{" "}
          and get back the exact original, including details such as where it was taken.
        </li>
      </ol>
      <p>
        The file also carries a standard note asking AI companies not to use the photo. That is only a
        request. The lock is what protects you.
      </p>

      <h2>Posting on social media</h2>
      <p>
        If someone downloads or screenshots your locked photo, they get the 0s and 1s, not your face.
        Your followers see the same thing. Social apps usually shrink photos and remove the locked
        original, so send the file itself as a document to anyone who should unlock it.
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
        <li>A weak password can be guessed. Use the suggested one if you can.</li>
        <li>If you forget the password, nobody can open the locked file for you.</li>
      </ul>

      <h2>Adding noise instead</h2>
      <p>
        Add noise keeps the photo looking almost normal and only targets Stable Diffusion and similar
        AI editors. <strong>It doesn&apos;t stop ChatGPT or Gemini.</strong> Use a lock if you need the
        face to be safe.
      </p>

      <h2>How noise works</h2>
      <ol>
        <li>
          Many AI editors don&apos;t work on your photo directly. They first turn it into a short
          summary made of numbers, and edit from that.
        </li>
        <li>
          Photocrypt runs a small copy of the part of Stable Diffusion that writes this summary. It
          checks how each pixel affects the result.
        </li>
        <li>
          It nudges the pixels 40 times, each time pushing the summary further from the truth, and
          hides most of the change in busy areas such as hair and fabric.
        </li>
        <li>
          You get back a photo at its original size that looks almost the same to people. An AI model
          that reads it this way starts from the wrong information. Photos above 16 megapixels are
          reduced to that size.
        </li>
      </ol>

      <h2>Choosing a noise strength</h2>
      <ul>
        {STRENGTH_ORDER.map((strength) => (
          <li key={strength}>
            <strong>{STRENGTHS[strength].label}</strong> changes each color by up to about{" "}
            {STRENGTHS[strength].limit} out of 255. {STRENGTHS[strength].description}.
          </li>
        ))}
      </ul>
      <p>
        Smooth areas such as skin and sky get about a fifth of that, because noise is easiest to spot
        there. Use Compare to check.
      </p>

      <h2>Your photos stay with you</h2>
      <p>
        All the work happens in your browser, on your own device. There is no account, no upload and
        no database. Your history, including the originals, is saved only in this browser, and you can
        delete it from the menu at any time.
      </p>

      <h2>What noise can&apos;t do</h2>
      <ul>
        <li>
          It makes AI editing harder, not impossible. Someone determined may still get a result.
        </li>
        <li>
          It is made for Stable Diffusion and models that
          read photos the same way, so other AI tools may not be affected either.
        </li>
        <li>
          Heavy compression, screenshots, cropping and tools that clean up noise can weaken it.
        </li>
        <li>It doesn&apos;t hide your face or stop face recognition.</li>
      </ul>

      <h2>Where the idea comes from</h2>
      <p>
        Photocrypt builds on <a href="https://github.com/MadryLab/photoguard">PhotoGuard</a>, research
        by Hadi Salman, Alaa Khaddaj, Guillaume Leclerc, Andrew Ilyas and Aleksander Madry at MIT. You
        can read <a href="https://arxiv.org/abs/2302.06588">their paper</a>. The small model that runs
        in your browser is <a href="https://github.com/madebyollin/taesd">TAESD</a> by Ollin Boer
        Bohan. Photocrypt is a separate project and isn&apos;t affiliated with either.
      </p>

      <Link href="/" className={styles.start}>
        Protect a photo
      </Link>
    </article>
  );
}
