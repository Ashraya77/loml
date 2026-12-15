"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CSSProperties, TouchEvent } from "react";
import Image from "@/components/gallery/photograph";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { eyesCopy, eyesPhotos, type EyesPhoto } from "./eyes-data";
import { birthdayScript } from "./fonts";
import { useReducedMotion } from "./use-reduced-motion";
import styles from "./eyes-section.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function Photo({ photo, index, onOpen }: { photo: EyesPhoto; index: number; onOpen: (index: number) => void }) {
  return <button
    type="button"
    data-eyes-photo={photo.id}
    data-eyes-mask
    data-eyes-spotlight-photo={photo.placement === "spotlight" || undefined}
    data-depth={photo.depth}
    data-monochrome={photo.monochrome || undefined}
    className={`${styles.photo} ${styles[photo.placement]}`}
    style={{ "--aspect": String(photo.aspect) } as CSSProperties}
    onClick={() => onOpen(index)}
    aria-label={`View portrait ${index + 1}: ${photo.alt}`}
  >
    <span className={styles.imagePlane} data-eyes-plane>
      <Image src={photo.src} alt={photo.alt} fill sizes={photo.placement === "spotlight" ? "100vw" : "(max-width: 640px) 48vw, 32vw"} loading="lazy" className={styles.photoImage} />
    </span>
    <span className={styles.photoIndex} aria-hidden="true">{String(index + 1).padStart(2, "0")} / {eyesPhotos.length}</span>
  </button>;
}

function bounds(aspect: number) {
  const maxWidth = window.innerWidth * (window.innerWidth < 640 ? .91 : .82);
  const maxHeight = window.innerHeight * .82;
  const width = Math.min(maxWidth, maxHeight * aspect);
  const height = width / aspect;
  return { left: (window.innerWidth - width) / 2, top: (window.innerHeight - height) / 2, width, height };
}

function PortraitViewer({ index, onClose, onStep, reducedMotion }: { index: number; onClose: () => void; onStep: (delta: number) => void; reducedMotion: boolean }) {
  const photo = eyesPhotos[index];
  const frame = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  const origin = useRef<HTMLButtonElement | null>(null);
  const closing = useRef(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const savedScroll = useRef(0);
  const animations = useRef<gsap.core.Animation[]>([]);

  useEffect(() => {
    const active = animations.current;
    return () => {
      first.current = true;
      active.splice(0).forEach((animation) => animation.kill());
    };
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const source = document.querySelector<HTMLElement>(`[data-eyes-photo="${photo.id}"]`);
    const rect = source?.getBoundingClientRect();
    if (reducedMotion || !rect || !frame.current || !scrim.current || !controls.current) {
      if (source) gsap.set(source, { clearProps: "opacity" });
      origin.current?.focus({ preventScroll: true });
      onClose();
      return;
    }
    animations.current.splice(0).forEach(animation => animation.kill());
    const offscreen = rect.bottom <= 0 || rect.top >= innerHeight;
    const closingAnimation = gsap.timeline({ onComplete: () => {
      gsap.set(source, { clearProps: "opacity" });
      origin.current?.focus({ preventScroll: true });
      onClose();
    } })
      .to(controls.current, { opacity: 0, duration: .18 }, 0)
      .to(scrim.current, { opacity: 0, duration: .5 }, 0)
      .to(frame.current, offscreen ? { opacity: 0, scale: .96, duration: .3 } : { left: rect.left, top: rect.top, width: rect.width, height: rect.height, duration: .62, ease: "power3.inOut" }, 0);
    animations.current.push(closingAnimation);
  }, [photo.id, onClose, reducedMotion]);

  useEffect(() => {
    savedScroll.current = window.scrollY;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const prevent = (event: Event) => event.preventDefault();
    document.addEventListener("wheel", prevent, { passive: false, capture: true });
    document.addEventListener("touchmove", prevent, { passive: false, capture: true });
    return () => {
      document.documentElement.style.overflow = previous;
      document.removeEventListener("wheel", prevent, true);
      document.removeEventListener("touchmove", prevent, true);
      window.scrollTo(0, savedScroll.current);
    };
  }, []);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
      else if (event.key === "ArrowRight") { event.preventDefault(); onStep(1); }
      else if (event.key === "ArrowLeft") { event.preventDefault(); onStep(-1); }
      else if (event.key === "Tab") {
        const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("[role=dialog] button"));
        const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
        if (buttons.length) {
          event.preventDefault();
          buttons[(current + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
        }
      }
    };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [close, onStep]);

  useLayoutEffect(() => {
    if (!frame.current || !scrim.current || !controls.current) return;
    const source = document.querySelector<HTMLElement>(`[data-eyes-photo="${photo.id}"]`);
    if (first.current) {
      first.current = false;
      origin.current = source as HTMLButtonElement | null;
      const rect = source?.getBoundingClientRect();
      const initial = rect ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : bounds(photo.aspect);
      gsap.set(frame.current, initial);
      gsap.set(scrim.current, { opacity: reducedMotion ? 1 : 0 });
      gsap.set(controls.current, { opacity: reducedMotion ? 1 : 0 });
      if (source) gsap.set(source, { opacity: 0 });
      if (reducedMotion) gsap.set(frame.current, bounds(photo.aspect));
      else {
        const openingAnimation = gsap.timeline()
          .to(scrim.current, { opacity: 1, duration: .5 }, 0)
          .to(frame.current, { ...bounds(photo.aspect), duration: .82, ease: "power3.inOut" }, 0)
          .to(controls.current, { opacity: 1, duration: .35 }, .48);
        animations.current.push(openingAnimation);
      }
      closeButton.current?.focus();
    } else {
      animations.current = animations.current.filter(animation => animation.isActive());
      // The old source becomes visible as the new portrait takes its place.
      document.querySelectorAll<HTMLElement>("[data-eyes-photo]").forEach((element) => gsap.set(element, { clearProps: "opacity" }));
      if (source) gsap.set(source, { opacity: 0 });
      animations.current.push(gsap.to(frame.current, { ...bounds(photo.aspect), duration: reducedMotion ? 0 : .5, ease: "power3.inOut" }));
      const image = frame.current.querySelector("img");
      if (image && !reducedMotion) animations.current.push(gsap.fromTo(image, { opacity: 0 }, { opacity: 1, duration: .45, ease: "power2.out" }));
    }
  }, [photo.id, photo.aspect, reducedMotion]);

  useEffect(() => {
    const resize = () => {
      if (frame.current && !closing.current) gsap.set(frame.current, { ...bounds(photo.aspect), overwrite: true });
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [photo.aspect]);

  const touchBegin = (event: TouchEvent) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; };
  const touchEnd = (event: TouchEvent) => {
    if (!touchStart.current) return;
    const dx = event.changedTouches[0].clientX - touchStart.current.x;
    const dy = event.changedTouches[0].clientY - touchStart.current.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) onStep(dx < 0 ? 1 : -1);
    touchStart.current = null;
  };

  return createPortal(<div className={`${styles.viewer} ${birthdayScript.variable}`} role="dialog" aria-modal="true" aria-label={`Portrait ${index + 1} of ${eyesPhotos.length}`} onTouchStart={touchBegin} onTouchEnd={touchEnd}>
    <div ref={scrim} className={styles.viewerScrim} onClick={close} />
    <div ref={frame} className={styles.viewerFrame}>
      <Image key={photo.id} src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 91vw, 82vw" className={styles.viewerImage} />
    </div>
    <div ref={controls} className={styles.viewerControls}>
      <button ref={closeButton} type="button" onClick={close} className={styles.viewerClose} aria-label="Close portrait"><X size={22} strokeWidth={1.4} /></button>
      <div className={styles.viewerBottom}>
        <button type="button" onClick={() => onStep(-1)} aria-label="Previous portrait"><ChevronLeft size={26} strokeWidth={1.3} /></button>
        <div className={styles.viewerCaption}><span>{String(index + 1).padStart(2, "0")} / {eyesPhotos.length}</span>{photo.caption && <p>{photo.caption}</p>}</div>
        <button type="button" onClick={() => onStep(1)} aria-label="Next portrait"><ChevronRight size={26} strokeWidth={1.3} /></button>
      </div>
    </div>
  </div>, document.body);
}

export function EyesSection() {
  const root = useRef<HTMLElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  const step = useCallback((delta: number) => setSelectedIndex((index) => index === null ? null : (index + delta + eyesPhotos.length) % eyesPhotos.length), []);
  const close = useCallback(() => setSelectedIndex(null), []);

  useGSAP(() => {
    if (!root.current || reducedMotion) return;
    const section = root.current;
    const intro = section.querySelector<HTMLElement>("[data-eyes-intro]");
    const titleLines = gsap.utils.toArray<HTMLElement>("[data-eyes-title-line]", section);
    const photos = gsap.utils.toArray<HTMLElement>("[data-eyes-mask]", section);
    const spotlight = section.querySelector<HTMLElement>("[data-eyes-spotlight]");
    const spotlightPhoto = section.querySelector<HTMLElement>("[data-eyes-spotlight-photo]");
    const spotlightMessage = section.querySelector<HTMLElement>("[data-eyes-spotlight-message]");
    const spotlightAside = section.querySelector<HTMLElement>("[data-eyes-spotlight-aside]");
    if (!intro || !spotlight || !spotlightPhoto || !spotlightMessage || !spotlightAside) return;

    gsap.fromTo(titleLines, { yPercent: 110 }, { yPercent: 0, stagger: .16, ease: "power3.out", scrollTrigger: { trigger: intro, start: "top 75%", end: "top 12%", scrub: .7 } });
    photos.filter((photo) => !photo.hasAttribute("data-eyes-spotlight-photo")).forEach((photo, index) => {
      const even = index % 2 === 0;
      const vertical = index % 3 === 0;
      const initialClip = vertical ? "inset(100% 0 0 0)" : even ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)";
      gsap.fromTo(photo, { clipPath: initialClip, rotation: even ? -3 : 3 }, {
        clipPath: "inset(0% 0% 0% 0%)", rotation: 0, ease: "power2.inOut",
        scrollTrigger: { trigger: photo, start: "top 112%", end: photo.closest("[data-eyes-intro]") ? "top 62%" : "top 60%", scrub: .8 },
      });
      const plane = photo.querySelector<HTMLElement>("[data-eyes-plane]");
      if (plane) gsap.fromTo(plane, { yPercent: -1 * Number(photo.dataset.depth ?? .3) }, {
        yPercent: 1 * Number(photo.dataset.depth ?? .3), ease: "none",
        scrollTrigger: { trigger: photo, start: "top bottom", end: "bottom top", scrub: .9 },
      });
      if (photo.dataset.monochrome && plane) gsap.fromTo(plane, { filter: "grayscale(1)" }, {
        filter: "grayscale(0)", ease: "none",
        scrollTrigger: { trigger: photo, start: "top 72%", end: "top 30%", scrub: .6 },
      });
    });
    gsap.timeline({ scrollTrigger: { trigger: spotlight, start: "top top", end: "bottom bottom", scrub: .85 } })
      .fromTo(spotlightPhoto, { scale: .8, xPercent: -24, clipPath: "inset(0 32% 0 32%)" }, { scale: 1, xPercent: 0, clipPath: "inset(0 0% 0 0%)", duration: .55, ease: "power2.inOut" }, 0)
      .to(spotlightAside, { opacity: 0, y: -30, duration: .25, ease: "none" }, .14)
      .fromTo(spotlightMessage, { opacity: 0, y: 35 }, { opacity: 1, y: 0, duration: .24, ease: "power2.out" }, .48);
  }, { scope: root, dependencies: [reducedMotion], revertOnUpdate: true });

  return <section ref={root} className={styles.eyes} data-eyes-section aria-label="Through my eyes">
    <div className={styles.intro} data-eyes-intro>
      <div className={styles.introCopy}>
        <p className={styles.eyebrow}>{eyesCopy.eyebrow}</p>
        <h2><span className={styles.lineMask}><span data-eyes-title-line>If only you could</span></span><span className={styles.lineMask}><span data-eyes-title-line>see yourself</span></span><span className={styles.lineMask}><span data-eyes-title-line>the way I see you.</span></span></h2>
      </div>
      {eyesPhotos.slice(0, 3).map((photo, index) => <Photo key={photo.id} photo={photo} index={index} onOpen={setSelectedIndex} />)}
      <p className={styles.introNote}>tap a photo to look closer</p>
    </div>
    <div className={styles.spreadA} data-eyes-spread-a>
      <div className={styles.spreadLabel}><span>01</span><i /> Portraits of you</div>
      {eyesPhotos.slice(3, 8).map((photo, offset) => <Photo key={photo.id} photo={photo} index={offset + 3} onOpen={setSelectedIndex} />)}
      <p className={styles.spreadNote}>this one, too.</p>
    </div>
    <div className={styles.spotlight} data-eyes-spotlight>
      <div className={styles.spotlightStage}>
        <div className={styles.spotlightAside} data-eyes-spotlight-aside><span>09 / 14</span><p>There it is.</p></div>
        <div className={styles.spotlightPhoto} data-eyes-spotlight-photo>
          <Photo photo={eyesPhotos[8]} index={8} onOpen={setSelectedIndex} />
        </div>
        <p className={styles.spotlightMessage} data-eyes-spotlight-message>{eyesCopy.spotlight}</p>
      </div>
    </div>
    <div className={styles.spreadB} data-eyes-spread-b>
      <div className={styles.spreadBIntro}><p className={styles.eyebrow}>In every light</p><p>Still you.</p></div>
      {eyesPhotos.slice(9).map((photo, offset) => <Photo key={photo.id} photo={photo} index={offset + 9} onOpen={setSelectedIndex} />)}
      <p className={styles.endNote}>beautiful, always.</p>
    </div>
    {selectedIndex !== null && <PortraitViewer index={selectedIndex} onClose={close} onStep={step} reducedMotion={reducedMotion} />}
  </section>;
}
