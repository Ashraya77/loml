"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import Image from "@/components/gallery/photograph";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { keepsakes, scrapbookCopy, type Keepsake } from "./scrapbook-data";
import { useReducedMotion } from "./use-reduced-motion";
import styles from "./scrapbook-section.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type DragState = { startX: number; startY: number; x: number; y: number; lastX: number; lastY: number; lastTime: number; vx: number; vy: number; moved: boolean };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function KeepsakeObject({ item, index, reducedMotion }: { item: Keepsake; index: number; reducedMotion: boolean }) {
  const [open, setOpen] = useState(false);
  const element = useRef<HTMLButtonElement>(null);
  const drag = useRef<DragState | null>(null);
  const suppressClickUntil = useRef(0);
  const movable = item.kind === "photo" || item.kind === "contact";
  useEffect(() => {
    const node = element.current;
    return () => { if (node) gsap.killTweensOf(node); };
  }, []);

  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (!movable || event.pointerType === "touch" || event.button !== 0 || !element.current) return;
    const node = element.current;
    node.setPointerCapture(event.pointerId);
    gsap.killTweensOf(node);
    const x = Number(gsap.getProperty(node, "x")) || 0;
    const y = Number(gsap.getProperty(node, "y")) || 0;
    drag.current = { startX: event.clientX, startY: event.clientY, x, y, lastX: event.clientX, lastY: event.clientY, lastTime: performance.now(), vx: 0, vy: 0, moved: false };
  };
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current || !element.current) return;
    const state = drag.current;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) state.moved = true;
    if (!state.moved) return;
    const now = performance.now();
    const dt = Math.max(16, now - state.lastTime);
    state.vx = (event.clientX - state.lastX) / dt;
    state.vy = (event.clientY - state.lastY) / dt;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    state.lastTime = now;
    element.current.classList.add(styles.dragging);
    gsap.set(element.current, { x: clamp(state.x + dx, -95, 95), y: clamp(state.y + dy, -80, 80), rotation: item.rotation + clamp(dx * .045, -9, 9) });
  };
  const up = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current || !element.current) return;
    const state = drag.current;
    const node = element.current;
    if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId);
    drag.current = null;
    node.classList.remove(styles.dragging);
    if (!state.moved) return;
    suppressClickUntil.current = performance.now() + 350;
    const x = Number(gsap.getProperty(node, "x")) || 0;
    const y = Number(gsap.getProperty(node, "y")) || 0;
    gsap.to(node, {
      x: clamp(x + state.vx * 45, -95, 95),
      y: clamp(y + state.vy * 45, -80, 80),
      rotation: item.rotation + clamp(state.vx * 5, -8, 8),
      duration: reducedMotion ? 0 : .65,
      ease: "power3.out",
    });
  };
  const activate = () => {
    if (performance.now() < suppressClickUntil.current) return;
    setOpen((value) => !value);
  };

  return <button
    ref={element}
    type="button"
    data-keepsake
    data-rotation={item.rotation}
    className={`${styles.object} ${styles[`object${index}`]} ${styles[item.kind]} ${open ? styles.open : ""}`}
    style={{ "--angle": `${item.rotation}deg` } as CSSProperties}
    onClick={activate}
    onPointerDown={down}
    onPointerMove={move}
    onPointerUp={up}
    onPointerCancel={up}
    aria-label={`${item.label}. ${open ? item.message + " Close" : "Discover"} message`}
    aria-expanded={open}
  >
    {(item.kind === "polaroid" || item.kind === "photo") && <span className={styles.polaroidInner}>
      <span className={styles.polaroidFront}>
        {item.src && <span className={styles.photoWindow}><Image src={item.src} alt={item.alt ?? ""} fill sizes="(max-width: 640px) 55vw, 25vw" loading="lazy" /></span>}
        <span className={styles.polaroidLabel}>turn me over</span>
      </span>
      <span className={styles.polaroidBack}><span className={styles.paperMark}>✦</span><span>{item.message}</span><span className={styles.backLine} /></span>
    </span>}
    {item.kind === "note" && <span className={styles.notePaper}>
      <span className={styles.foldFace}><span className={styles.foldRule} />open this little note<span className={styles.foldRule} /></span>
      <span className={styles.noteBody}>{item.message}</span>
    </span>}
    {item.kind === "envelope" && <span className={styles.miniEnvelope}>
      <span className={styles.envelopeBack} />
      <span className={styles.miniLetter}><span>for you</span><span>{item.message}</span></span>
      <span className={styles.envelopePocket} />
      <span className={styles.envelopeFlap} />
      <span className={styles.envelopeSeal} />
    </span>}
    {item.kind === "contact" && <span className={styles.contactSheet}>
      <span className={styles.contactTitle}>a little study of you <i>✦</i></span>
      <span className={styles.contactPhotos}>{item.photos?.map((photo) => <span className={styles.contactFrame} key={photo.src}><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 26vw, 10vw" loading="lazy" /></span>)}</span>
      <span className={styles.contactMessage}>{open ? item.message : "tap to read"}</span>
    </span>}
    {item.kind === "secret" && <span className={styles.secretPaper}>
      <span className={styles.secretFlower}><Image src="/birthday/botanical/sunflower.svg" alt="" fill sizes="(max-width: 640px) 32vw, 13vw" /></span>
      <span className={styles.secretText}>{open ? item.message : "look beneath the flower"}</span>
    </span>}
  </button>;
}

export function ScrapbookSection() {
  const root = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    if (!root.current || reducedMotion) return;
    const section = root.current;
    const lines = gsap.utils.toArray<HTMLElement>("[data-scrapbook-line]", section);
    const items = gsap.utils.toArray<HTMLElement>("[data-keepsake]", section);
    gsap.fromTo(lines, { yPercent: 110 }, { yPercent: 0, stagger: .17, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 78%", end: "top 18%", scrub: .7 } });
    items.forEach((item, index) => {
      const angle = Number(item.dataset.rotation) || 0;
      gsap.fromTo(item, { y: index % 2 ? 52 : -42, rotation: angle + (index % 2 ? 5 : -5), opacity: 0 }, {
        y: 0, rotation: angle, opacity: 1, duration: .72, ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 92%", toggleActions: "play none none none", once: true },
      });
    });
  }, { scope: root, dependencies: [reducedMotion], revertOnUpdate: true });

  return <section ref={root} className={styles.scrapbook} data-scrapbook-section aria-label="Little Things I Love About You">
    <header className={styles.intro}>
      <p className={styles.eyebrow}>{scrapbookCopy.eyebrow}</p>
      <h2><span className={styles.lineMask}><span data-scrapbook-line>What I love</span></span><span className={styles.lineMask}><span data-scrapbook-line>about you.</span></span></h2>
      <p className={styles.hint}>{scrapbookCopy.hint}</p>
      <div className={styles.introFlower} aria-hidden="true"><Image src="/birthday/botanical/sunflower.svg" alt="" fill sizes="220px" /></div>
    </header>
    <div className={styles.field}>
      <div className={styles.fieldRule} aria-hidden="true" />
      {keepsakes.map((item, index) => <KeepsakeObject key={item.id} item={item} index={index} reducedMotion={reducedMotion} />)}
    </div>
    <div className={styles.transition} aria-hidden="true"><span /></div>
  </section>;
}
