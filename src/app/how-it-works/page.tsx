import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { STRENGTH_ORDER, STRENGTHS } from "@/lib/strength";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "How it works",
  description: "How Photocrypt makes photos harder for AI to edit, and what it cannot do.",
};

export default function HowItWorksPage() {
  return (
    <article className={styles.page}>
      <Logo size={72} />
      <h1>People see your photo. AI sees something else.</h1>
      <p>
        AI photo editors can take a picture of you and place you somewhere you have never been.
        Photocrypt changes your photo very slightly before you share it, so those edits are harder
        to get right.
      </p>

      <h2>What happens to your photo</h2>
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

      <h2>Choosing a strength</h2>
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
        no database. Your history is saved only in this browser, and you can delete it from the menu
        at any time. Protected photos also leave out hidden details such as where they were taken.
      </p>

      <h2>What it can&apos;t do</h2>
      <ul>
        <li>
          It makes AI editing harder, not impossible. Someone determined may still get a result.
        </li>
        <li>
          <strong>It doesn&apos;t stop ChatGPT.</strong> It is made for Stable Diffusion and models that
          read photos the same way, so other AI tools may not be affected either.
        </li>
        <li>
          Heavy compression, screenshots, cropping and tools that clean up noise can weaken it.
        </li>
        <li>It doesn&apos;t hide your face or stop face recognition.</li>
        <li>It doesn&apos;t lock the photo. Anyone you send it to can still see it.</li>
        <li>It can&apos;t protect copies you have already shared.</li>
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
