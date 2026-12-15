"use client";

import { useEffect, useRef, useState } from "react";
import Image from "@/components/gallery/photograph";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { letterContent as copy } from "./letter-data";
import { useReducedMotion } from "./use-reduced-motion";
import styles from "./letter-section.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function LetterSection() {
  const root = useRef<HTMLElement>(null);
  const [invited, setInvited] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const reset = () => setInvited(false);
    window.addEventListener("birthday:finale-reset", reset);
    return () => window.removeEventListener("birthday:finale-reset", reset);
  }, []);

  useGSAP(() => {
    if (!root.current || reducedMotion) return;
    const section = root.current;
    const paper = section.querySelector<HTMLElement>("[data-letter-paper]");
    const fold = section.querySelector<HTMLElement>("[data-letter-fold]");
    const writing = section.querySelector<HTMLElement>("[data-letter-writing]");
    if (!paper || !fold || !writing) return;

    gsap.set(paper, { y: 72, scale: .88, rotationX: 8, transformPerspective: 1200, transformOrigin: "50% 10%" });
    gsap.set(fold, { rotationX: 0, autoAlpha: 1, transformOrigin: "50% 0%" });
    gsap.set(writing, { opacity: 0 });
    gsap.timeline({ scrollTrigger: { trigger: paper, start: "top 80%", once: true } })
      .to(paper, { y: 0, scale: 1, rotationX: 0, duration: 1.05, ease: "power3.out" }, 0)
      .to(fold, { rotationX: -177, duration: .95, ease: "power2.inOut" }, .2)
      .to(fold, { autoAlpha: 0, duration: .2 }, .97)
      .to(writing, { opacity: 1, duration: .75, ease: "power2.out" }, .55);

  }, { scope: root, dependencies: [reducedMotion], revertOnUpdate: true });

  const requestFinale = () => {
    if (invited) return;
    setInvited(true);
    window.dispatchEvent(new CustomEvent("birthday:finale-requested"));
  };

  return <section ref={root} className={styles.letterSection} data-letter-section aria-label="A Letter to You">
    <div className={styles.threshold}><span>{copy.eyebrow}</span></div>
    <div className={styles.stage}>
      <figure className={`${styles.photograph} ${styles.photographFirst}`}>
        <Image src={copy.photographs[0].src} alt={copy.photographs[0].alt} fill sizes="(max-width: 700px) 48vw, 22vw" loading="lazy" />
      </figure>
      <article className={styles.paper} data-letter-paper aria-label="Personal letter">
        <div className={styles.paperFold} data-letter-fold aria-hidden="true"><span /></div>
        <div className={styles.paperGrain} aria-hidden="true" />
        <div className={styles.writing} data-letter-writing>
          <p className={styles.salutation}>{copy.salutation}</p>
          <div className={styles.paragraphs}>{copy.paragraphs.map((paragraph) => <p key={paragraph} data-letter-paragraph>{paragraph}</p>)}</div>
          <p className={styles.signature}>{copy.signature}</p>
        </div>
      </article>
      <figure className={`${styles.photograph} ${styles.photographSecond}`}>
        <Image src={copy.photographs[1].src} alt={copy.photographs[1].alt} fill sizes="(max-width: 700px) 58vw, 25vw" loading="lazy" />
      </figure>
      <div className={styles.flower} aria-hidden="true"><Image src="/birthday/botanical/sunflower.svg" alt="" fill sizes="(max-width: 700px) 140px, 230px" loading="lazy" /></div>
      <div className={styles.postscript}>
        <p>{copy.finalHint}</p>
        <button type="button" onClick={requestFinale} aria-pressed={invited} data-finale-trigger>
          <span>{copy.finalAction}</span><span aria-hidden="true">↗</span>
        </button>
        <span className={styles.status} role="status">{invited ? copy.finalPending : ""}</span>
      </div>
    </div>
  </section>;
}
