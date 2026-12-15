"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "@/components/gallery/photograph";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SceneErrorBoundary, supportsWebGL, usePageVisible } from "./scene-support";
import { X } from "lucide-react";
import { birthdayEditorial } from "./fonts";
import { universeMemories, type UniverseMemory } from "./universe-data";
import { useReducedMotion } from "./use-reduced-motion";
import styles from "./universe-section.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const UniverseScene = dynamic(() => import("./universe-scene"), { ssr: false });

function PhotographicFallback({ select }: { select: (memory: UniverseMemory) => void }) {
  const picks = [universeMemories[0], universeMemories[4], universeMemories[13], universeMemories[6]];
  return <div className={styles.fallback} aria-label="Photographs from our little universe">
    {picks.map((memory, index) => <button type="button" onClick={() => select(memory)} key={memory.id} className={`${styles.fallbackPhoto} ${styles[`fallbackPhoto${index}`]}`}>
      <Image src={memory.src} alt={memory.alt} fill sizes="(max-width: 640px) 46vw, 27vw" />
    </button>)}
  </div>;
}

export function UniverseSection() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const pageVisible = usePageVisible();
  const [nearby, setNearby] = useState(false);
  const [visible, setVisible] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [mobile, setMobile] = useState(false);
  const [selected, setSelected] = useState<UniverseMemory | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setNearby(entry.isIntersecting);
    }, { rootMargin: "600px 0px" });
    observer.observe(node);
    const viewport = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    viewport.observe(node);
    const media = window.matchMedia("(max-width: 640px)");
    const resize = () => setMobile(media.matches);
    resize();
    media.addEventListener("change", resize);
    setWebgl(!reducedMotion && supportsWebGL());
    return () => {
      media.removeEventListener("change", resize);
      observer.disconnect();
      viewport.disconnect();
    };
  }, [reducedMotion]);

  useGSAP(() => {
    if (!section.current || reducedMotion || !webgl) return;
    const trigger = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => { progress.current = self.progress; },
    });
    const heading = section.current.querySelector("[data-universe-heading]");
    const intro = section.current.querySelector("[data-universe-intro]");
    const prompt = section.current.querySelector("[data-universe-prompt]");
    const veil = section.current.querySelector("[data-universe-veil]");
    gsap.timeline({ scrollTrigger: { trigger: section.current, start: "top bottom", end: "top 15%", scrub: .7 } })
      .fromTo([heading, intro], { y: 34, opacity: 0 }, { y: 0, opacity: 1, stagger: .12, ease: "power2.out" });
    gsap.timeline({ scrollTrigger: { trigger: section.current, start: "top -5%", end: "top -55%", scrub: .8 } })
      .to([heading, intro, prompt], { opacity: 0, y: -38, ease: "none" });
    gsap.to(veil, { opacity: .3, ease: "none", scrollTrigger: { trigger: section.current, start: "bottom 160%", end: "bottom bottom", scrub: .8 } });
    return () => { trigger.kill(); };
  }, { scope: section, dependencies: [reducedMotion, webgl], revertOnUpdate: true });

  // Switching from the long camera path to the still album moves every chapter below it.
  useEffect(() => {
    if (webgl !== false) return;
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [webgl]);

  const close = useCallback(() => setSelected(null), []);
  useEffect(() => {
    if (!selected) return;
    const previous = document.documentElement.style.overflow;
    const savedY = window.scrollY;
    document.documentElement.style.overflow = "hidden";
    const prevent = (event: Event) => event.preventDefault();
    const keydown = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    document.addEventListener("wheel", prevent, { passive: false, capture: true });
    document.addEventListener("touchmove", prevent, { passive: false, capture: true });
    document.addEventListener("keydown", keydown);
    return () => {
      document.documentElement.style.overflow = previous;
      document.removeEventListener("wheel", prevent, true);
      document.removeEventListener("touchmove", prevent, true);
      document.removeEventListener("keydown", keydown);
      window.scrollTo(0, savedY);
    };
  }, [selected, close]);

  const fallback = reducedMotion || webgl === false;
  return <section ref={section} className={`${styles.section} ${fallback ? styles.staticSection : ""} ${birthdayEditorial.variable}`} data-universe-section aria-label="Our Little Universe">
    <div className={styles.stage}>
      {fallback && <PhotographicFallback select={setSelected} />}
      {nearby && webgl && !reducedMotion && <div className={styles.canvas} aria-hidden="true">
        <SceneErrorBoundary onError={() => setWebgl(false)}>
          <UniverseScene progress={progress} onSelect={setSelected} mobile={mobile} visible={visible && pageVisible && !selected} />
        </SceneErrorBoundary>
      </div>}
      <div className={styles.vignette} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.copy} hidden={!!selected}>
        <p data-universe-intro className={styles.eyebrow}>The moments that made us</p>
        <h2 data-universe-heading>Our Little <br /><em>Universe</em></h2>
        <p data-universe-prompt className={styles.prompt}>Tap a photograph to read my note.</p>
      </div>
      <div data-universe-veil className={styles.exitVeil} aria-hidden="true" />
      <button className={styles.browse} onClick={() => setSelected(universeMemories[0])}>Read the notes</button>
      {selected && <dialog ref={node => { if (node && !node.open) node.showModal(); }} className={styles.memoryLayer} onCancel={close} aria-label={selected.title}>
        <button tabIndex={-1} className={styles.backdropButton} onClick={close} aria-label="Close memory" />
        <div className={styles.memoryCopy}>
          <button autoFocus className={styles.close} onClick={close} aria-label="Close memory"><X size={20} strokeWidth={1.4} /></button>
          <div className={styles.print}><Image src={selected.src} alt={selected.alt} fill sizes="(max-width:640px) 92vw, 680px" /></div>
          <h3 aria-live="polite">{selected.title}</h3>
          <p>{selected.caption}</p>
          <button className={styles.next} onClick={() => setSelected(universeMemories[(universeMemories.indexOf(selected) + 1) % universeMemories.length])}>Next photograph →</button>
        </div>
      </dialog>}
    </div>
  </section>;
}
