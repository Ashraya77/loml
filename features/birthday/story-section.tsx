"use client";

import { useRef } from "react";
import Image from "@/components/gallery/photograph";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storyChapters } from "./story-data";
import { useReducedMotion } from "./use-reduced-motion";
import styles from "./story-section.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function StorySection() {
  const root = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [beginning, little, adventures, choosing] = storyChapters;

  useGSAP(() => {
    if (!root.current || reducedMotion) return;
    const section = root.current;
    const openingImage = section.querySelector<HTMLElement>("[data-story-opening-image]");
    const openingCopy = section.querySelector<HTMLElement>("[data-story-opening-copy]");
    const opening = section.querySelector<HTMLElement>("[data-story-opening]");
    const littleSection = section.querySelector<HTMLElement>("[data-story-little]");
    const littlePhotos = gsap.utils.toArray<HTMLElement>("[data-story-little-photo]", littleSection ?? undefined);
    const track = section.querySelector<HTMLElement>("[data-story-track]");
    const strip = section.querySelector<HTMLElement>("[data-story-strip]");
    const portrait = section.querySelector<HTMLElement>("[data-story-portrait]");
    const closingLines = gsap.utils.toArray<HTMLElement>("[data-story-closing-line]", section);
    if (!opening || !openingImage || !openingCopy || !littleSection || !strip || !track || !portrait) return;

    gsap.fromTo(openingImage, { clipPath: "inset(12% 0 0 0)", scale: 1.12 }, {
      clipPath: "inset(0% 0 0 0)", scale: 1,
      ease: "power2.inOut",
      scrollTrigger: { trigger: opening, start: "top 85%", end: "top top", scrub: .75 },
    });
    gsap.fromTo(openingCopy, { y: 55, opacity: 0 }, {
      y: 0, opacity: 1, ease: "power2.out",
      scrollTrigger: { trigger: opening, start: "top 80%", end: "top 24%", scrub: .7 },
    });
    gsap.to(openingImage, { yPercent: 4, ease: "none", scrollTrigger: { trigger: opening, start: "top top", end: "bottom top", scrub: .8 } });

    littlePhotos.forEach((photo, index) => {
      const direction = index % 2 ? 1 : -1;
      gsap.fromTo(photo, { x: direction * 36, rotation: direction * 8, clipPath: "inset(12% 8% 12% 8%)" }, {
        x: 0, rotation: 0, clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out",
        scrollTrigger: { trigger: littleSection, start: "top 82%", end: "top 15%", scrub: .8 },
      });
    });
    gsap.to(track, {
      x: () => -Math.max(0, track.scrollWidth - window.innerWidth),
      ease: "none",
      scrollTrigger: { trigger: strip, start: "top top", end: "bottom bottom", scrub: .35, invalidateOnRefresh: true },
    });
    gsap.fromTo(portrait, { clipPath: "inset(0 100% 0 0)", scale: 1.08 }, {
      clipPath: "inset(0 0% 0 0)", scale: 1,
      ease: "power2.inOut",
      scrollTrigger: { trigger: portrait, start: "top 90%", end: "top 15%", scrub: .8 },
    });
    gsap.fromTo(closingLines, { yPercent: 110 }, {
      yPercent: 0, stagger: .18, ease: "power3.out",
      scrollTrigger: { trigger: portrait, start: "top 55%", end: "top -25%", scrub: .8 },
    });
  }, { scope: root, dependencies: [reducedMotion], revertOnUpdate: true });

  return <section ref={root} className={styles.story} data-story-section aria-label="The Story of Us">
    <div className={styles.transition} aria-hidden="true" />
    <article className={styles.beginning} data-story-opening>
      <div className={styles.beginningImage} data-story-opening-image>
        {beginning.photos.map((photo, index) => (
          <Image key={photo.id} src={photo.src} alt={photo.alt}
            width={photo.width} height={photo.height}
            sizes={index === 0 ? "(max-width: 700px) 59vw, 33vw" : "(max-width: 700px) 29vw, 16vw"} />
        ))}
      </div>
      <div className={styles.beginningCopy} data-story-opening-copy>
        <p className={styles.chapterNumber}>Chapter {beginning.number} <span /> The Story of Us</p>
        <h2>{beginning.title}</h2>
        <p>{beginning.message}</p>
      </div>
    </article>

    <article className={styles.little} data-story-little>
      <div className={styles.paper} aria-hidden="true" />
      <div className={styles.littleIntro}>
        <p className={styles.chapterNumber}>Chapter {little.number} <span /> The Story of Us</p>
        <h2>{little.title}</h2>
        <p>{little.message}</p>
      </div>
      <div className={styles.littleField}>
        {little.photos.map((photo, index) => <figure key={photo.src} className={`${styles.littlePhoto} ${styles[`littlePhoto${index}`]}`} data-story-little-photo>
          <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 53vw, 27vw" className={styles.cover} />
          {photo.note && <figcaption>{photo.note}</figcaption>}
        </figure>)}
      </div>
      <p className={styles.handNote}>that’s us.</p>
    </article>

    <article className={styles.adventures} data-story-strip>
      <div className={styles.stripStage}>
        <div className={styles.stripIntro}>
          <p className={styles.chapterNumber}>Chapter {adventures.number} <span /> The Story of Us</p>
          <h2>{adventures.title}</h2>
          <p>{adventures.message}</p>
        </div>
        <div className={styles.filmTrack} data-story-track>
          {adventures.photos.map((photo, index) => <figure key={photo.src} className={styles.filmFrame} style={{ aspectRatio: photo.aspect }}>
            <div className={styles.filmImage}><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 76vw, 45vw" className={styles.cover} /></div>
            <figcaption><span>0{index + 1} / 04</span><i /> <span>{photo.note}</span></figcaption>
          </figure>)}
        </div>
        <div className={styles.filmRule} aria-hidden="true" />
      </div>
    </article>

    <article className={styles.choosing} data-story-choosing>
      <div className={styles.choosingPortrait} data-story-portrait>
        <Image src={choosing.photos[0].src} alt={choosing.photos[0].alt} fill sizes="(max-width: 640px) 100vw, 55vw" className={styles.cover} />
      </div>
      <div className={styles.choosingWash} aria-hidden="true" />
      <div className={styles.choosingCopy}>
        <p className={styles.chapterNumber}>Chapter {choosing.number} <span /> The Story of Us</p>
        <h2>{choosing.title}</h2>
        <div className={styles.closingMessage}>{choosing.message.split(" ").reduce<string[]>((lines, word) => {
          if (!lines.length || lines[lines.length - 1].length + word.length > 23) lines.push(word);
          else lines[lines.length - 1] += ` ${word}`;
          return lines;
        }, []).map((line) => <span className={styles.lineMask} key={line}><span data-story-closing-line>{line}</span></span>)}</div>
        <p className={styles.signature}>Always, us.</p>
      </div>
    </article>
  </section>;
}
