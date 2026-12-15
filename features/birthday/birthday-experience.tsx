"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { birthdayOpeningCopy as copy } from "./content";
import { useReducedMotion } from "./use-reduced-motion";
import { WorldHero } from "./world-hero";
import { UniverseSection } from "./universe-section";
import { StorySection } from "./story-section";
import { EyesSection } from "./eyes-section";
import { ScrapbookSection } from "./scrapbook-section";
import { LetterSection } from "./letter-section";
import styles from "./birthday-experience.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const FinaleSection = dynamic(() => import("./finale-section").then(module => module.FinaleSection), { ssr: false });

type Phase = "ready" | "opening" | "opened";

export function BirthdayExperience() {
  const scene = useRef<HTMLElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const seal = useRef<HTMLButtonElement>(null);
  const opening = useRef(false);
  const [phase, setPhase] = useState<Phase>("ready");
  const reducedMotion = useReducedMotion();

  const { contextSafe } = useGSAP({ scope: scene });

  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !new URLSearchParams(window.location.search).has("preview")) return;
    const hero = scene.current?.querySelector<HTMLElement>("[data-world-hero]");
    if (!hero) return;
    opening.current = true;
    gsap.killTweensOf([hero, envelope.current, flap.current, letter.current, seal.current]);
    gsap.set(hero, { opacity: 1, clipPath: "circle(150% at 50% 50%)" });
    gsap.set(hero.querySelectorAll("[data-hero-photo], [data-hero-line], [data-hero-eyebrow], [data-hero-supporting], [data-hero-scroll]"), { opacity: 1, clearProps: "transform" });
    gsap.set(envelope.current, { opacity: 0 });
    setPhase("opened");
  }, []);

  useGSAP(() => {
    if (!scene.current) return;
    const lighting = scene.current.querySelector(`.${styles.lighting}`);
    const introduction = scene.current.querySelector(`.${styles.introduction}`);
    const inscription = scene.current.querySelector(`.${styles.inscription}`);
    const hint = scene.current.querySelector(`.${styles.hint}`);
    const particles = scene.current.querySelector(`.${styles.particles}`);

    if (reducedMotion) {
      gsap.set([lighting, introduction, inscription, hint, particles, envelope.current, seal.current], { opacity: 1, clearProps: "transform" });
      return;
    }

    gsap.set(envelope.current, { y: 96, scale: 0.9, rotationX: 10, opacity: 0 });
    gsap.set([lighting, introduction, inscription, hint, particles, seal.current], { opacity: 0 });
    gsap.set([introduction, hint], { y: 14 });

    gsap.timeline({ defaults: { ease: "power3.out" } })
      .to(lighting, { opacity: 1, duration: 1.65 }, 0)
      .to(particles, { opacity: 1, duration: 2.2 }, 0.3)
      .to(envelope.current, { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: 1.65, ease: "expo.out" }, 0.52)
      .to(introduction, { opacity: 1, y: 0, duration: 1 }, 0.95)
      .to(inscription, { opacity: 1, duration: 1.05 }, 1.65)
      .to(seal.current, { opacity: 1, duration: 0.8 }, 1.8)
      .to(hint, { opacity: 1, y: 0, duration: 0.85 }, 2.18).timeScale(1.45);
  }, { scope: scene, dependencies: [reducedMotion], revertOnUpdate: true });

  useGSAP(() => {
    if (phase !== "opened" || reducedMotion || !scene.current) return;
    const root = scene.current;
    const hero = root.querySelector<HTMLElement>("[data-world-hero]");
    const photos = gsap.utils.toArray<HTMLElement>("[data-hero-photo]", hero ?? undefined);
    const depthLayers = gsap.utils.toArray<HTMLElement>("[data-depth-layer]", hero ?? undefined);
    const floatLayers = gsap.utils.toArray<HTMLElement>("[data-float-layer]", hero ?? undefined);
    const backdrop = hero?.querySelector<HTMLElement>("[data-hero-backdrop]");
    const copyBlock = hero?.querySelector<HTMLElement>("[data-hero-copy]");
    const scrollCue = hero?.querySelector<HTMLElement>("[data-hero-scroll]");
    const exitVeil = hero?.querySelector<HTMLElement>("[data-hero-exit]");
    if (!hero || !backdrop || !copyBlock || !scrollCue || !exitVeil) return;

    const floating = floatLayers.map((layer, index) => gsap.to(layer, {
        y: index % 2 === 0 ? -3 : 3,
        rotation: index % 2 === 0 ? -.35 : .35,
        duration: 4.2 + index * 0.47,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
    }));
    let visible = true;
    const syncMotion = () => floating.forEach(tween => tween.paused(!visible || document.hidden));
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    });
    observer.observe(hero);
    document.addEventListener("visibilitychange", syncMotion);

    const compact = window.matchMedia("(max-width: 640px)").matches;
    gsap.timeline({
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true },
      defaults: { duration: 1 },
    })
      .to(copyBlock, { scale: 0.94, y: compact ? -55 : -100, opacity: 0, ease: "none", duration: 0.92 }, 0)
      .to(scrollCue, { opacity: 0, y: 25, ease: "none", duration: 0.4 }, 0)
      .to(photos, {
        x: (index) => (index % 2 ? 1 : -1) * (compact ? 35 + index * 13 : 80 + index * 28),
        y: (index) => (index % 3 - 1) * (compact ? 75 : 130),
        z: compact ? 90 : 180,
        scale: (index) => 1.18 + index * .05,
        ease: "none",
        stagger: 0.025,
      }, 0.05)
      .to(photos, { opacity: .38, ease: "none", duration: 0.35, stagger: 0.012 }, 0.72)
      .to(backdrop, { scale: compact ? 1.06 : 1.12, ease: "none" }, 0.08)
      .to(exitVeil, { opacity: .46, ease: "none", duration: 0.42 }, 0.76);

    const movers = depthLayers.map((layer) => ({
      depth: Number(layer.parentElement?.dataset.depth ?? 0.5),
      x: gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3.out" }),
      y: gsap.quickTo(layer, "y", { duration: 0.9, ease: "power3.out" }),
    }));
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      movers.forEach((mover) => { mover.x(x * 24 * mover.depth); mover.y(y * 18 * mover.depth); });
    };
    const reset = () => movers.forEach((mover) => { mover.x(0); mover.y(0); });
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    // All chapters mount together. Measure their triggers once after layout.
    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncMotion);
      cancelAnimationFrame(refreshFrame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
    };
  }, { scope: scene, dependencies: [phase, reducedMotion], revertOnUpdate: true });

  useGSAP(() => {
    if (reducedMotion || !scene.current || !envelope.current || !window.matchMedia("(pointer: fine)").matches) return;
    const root = scene.current;
    const xTo = gsap.quickTo(envelope.current, "rotationY", { duration: 0.8, ease: "power3.out" });
    const yTo = gsap.quickTo(envelope.current, "rotationX", { duration: 0.8, ease: "power3.out" });
    const move = (event: PointerEvent) => {
      if (opening.current) return;
      xTo(((event.clientX / window.innerWidth) - 0.5) * 9);
      yTo((0.5 - event.clientY / window.innerHeight) * 7);
    };
    const reset = () => { xTo(0); yTo(0); };
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", reset);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
    };
  }, { scope: scene, dependencies: [reducedMotion], revertOnUpdate: true });

  const openEnvelope = () => contextSafe(() => {
    const hero = scene.current?.querySelector<HTMLElement>("[data-world-hero]");
    const heroTitle = hero?.querySelector<HTMLElement>("[data-hero-title]");
    if (opening.current || !envelope.current || !flap.current || !letter.current || !seal.current || !hero) return;
    opening.current = true;
    setPhase("opening");

    if (reducedMotion) {
      gsap.set(hero, { opacity: 1, clipPath: "circle(150% at 50% 50%)" });
      setPhase("opened");
      requestAnimationFrame(() => heroTitle?.focus({ preventScroll: true }));
      return;
    }

    const hint = scene.current?.querySelector(`.${styles.hint}`);
    const backdrop = hero.querySelector<HTMLElement>("[data-hero-backdrop]");
    const photos = gsap.utils.toArray<HTMLElement>("[data-hero-photo]", hero);
    const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]", hero);
    const eyebrow = hero.querySelector<HTMLElement>("[data-hero-eyebrow]");
    const supporting = hero.querySelector<HTMLElement>("[data-hero-supporting]");
    const scrollCue = hero.querySelector<HTMLElement>("[data-hero-scroll]");
    gsap.set(backdrop, { scale: 1.12, filter: "blur(10px)" });
    gsap.set(photos, { opacity: 0, y: (index) => index % 2 ? 65 : -65, scale: 0.86, rotation: (index, target) => Number((target as HTMLElement).dataset.rotation) + (index % 2 ? 8 : -8) });
    gsap.set(lines, { yPercent: 115, opacity: 0 });
    gsap.set([eyebrow, supporting, scrollCue], { opacity: 0, y: 18 });
    gsap.timeline({ defaults: { ease: "power2.inOut" }, onComplete: () => {
      setPhase("opened");
      requestAnimationFrame(() => heroTitle?.focus({ preventScroll: true }));
    } })
      .to(hint ?? [], { opacity: 0, duration: 0.3 }, 0)
      .to(seal.current, { y: 30, x: 16, rotation: 23, scale: 1.18, opacity: 0, duration: 0.62, ease: "power3.in" }, 0.12)
      .to(flap.current, { rotationX: -178, duration: 1.35, ease: "power3.inOut" }, 0.48)
      .to(letter.current, { yPercent: -68, duration: 1.25, ease: "power3.out" }, 1.26)
      .to(envelope.current, { y: 34, scale: 1.06, duration: 1.1 }, 1.35)
      .to(letter.current, { yPercent: -94, scale: 2.35, opacity: 0, duration: 1.2, ease: "power3.in" }, 2.34)
      .to(hero, { opacity: 1, clipPath: "circle(150% at 50% 50%)", duration: 1.65, ease: "power3.inOut" }, 2.65)
      .to(backdrop, { scale: 1, filter: "blur(0px)", duration: 2.1, ease: "power2.out" }, 2.75)
      .to(envelope.current, { opacity: 0, duration: 0.65 }, 3.0)
      .to(photos, { opacity: 1, y: 0, scale: 1, rotation: (index, target) => Number((target as HTMLElement).dataset.rotation), duration: 1.3, ease: "power3.out", stagger: 0.14 }, 3.2)
      .to(eyebrow, { opacity: 1, y: 0, duration: 0.7 }, 3.6)
      .to(lines, { opacity: 1, yPercent: 0, duration: 1.1, ease: "power3.out", stagger: 0.18 }, 3.72)
      .to(supporting, { opacity: 1, y: 0, duration: 0.9 }, 4.55)
      .to(scrollCue, { opacity: 1, y: 0, duration: 0.8 }, 4.85).timeScale(1.38);
  })();

  return (
    <>
    <main ref={scene} className={styles.scene} data-phase={phase}>
      <div className={styles.lighting} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.particles} aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => <i key={index} />)}
      </div>

      <p className={styles.introduction} aria-hidden={phase === "opened"}>{copy.introduction}</p>

      <div className={styles.perspective} aria-hidden={phase === "opened"}>
        <div ref={envelope} className={styles.envelope}>
          <div className={styles.envelopeBack} />
          <div ref={letter} className={styles.letter}>
            <div className={styles.letterRule} />
            <span className={styles.letterMark}>✦</span>
            <div className={styles.letterRule} />
          </div>
          <div className={styles.pocket} />
          <div className={styles.leftFold} />
          <div className={styles.rightFold} />
          <div ref={flap} className={styles.flap} />
          <p className={styles.inscription}>{copy.inscription}</p>
          <button
            ref={seal}
            className={styles.seal}
            type="button"
            onClick={openEnvelope}
            onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); openEnvelope(); } }}
            disabled={phase !== "ready"}
            aria-label="Open the envelope"
          >
            <span className={styles.sealImage} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className={styles.hint} aria-hidden={phase === "opened"}>{copy.interactionHint}</p>

      <WorldHero active={phase === "opened"} />
    </main>
    {phase === "opened" && <UniverseSection />}
    {phase === "opened" && <StorySection />}
    {phase === "opened" && <EyesSection />}
    {phase === "opened" && <ScrapbookSection />}
    {phase === "opened" && <LetterSection />}
    {phase === "opened" && <FinaleSection />}
    </>
  );
}
