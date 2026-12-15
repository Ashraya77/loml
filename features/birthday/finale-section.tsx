"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import dynamic from "next/dynamic";
import Image from "@/components/gallery/photograph";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SceneErrorBoundary, supportsWebGL, usePageVisible } from "./scene-support";
import { Volume2, VolumeX } from "lucide-react";
import { useSoundtrack } from "@/hooks/use-soundtrack";
import { finaleContent as copy, finalePhotos, outerCount } from "./finale-data";
import { useReducedMotion } from "./use-reduced-motion";
import styles from "./finale-section.module.css";

gsap.registerPlugin(useGSAP);
const FinaleScene = dynamic(() => import("./finale-scene"), { ssr: false });
type Phase = "idle" | "anticipation" | "heart" | "reveal" | "celebration" | "ending" | "reduced";

const soundtrackLevels: Record<Phase, number | undefined> = {
  idle: undefined, anticipation: .12, heart: .3, reveal: .46,
  celebration: .46, ending: .24, reduced: .24,
};

function HeartFallback() {
  return <div className={styles.heartFallback} aria-hidden="true">
    {finalePhotos.slice(0, outerCount).map((photo) => <span key={photo.id} className={styles.heartPrint} style={{
      left: `${50 + photo.position[0] * 8.7}%`,
      top: `${48 - photo.position[1] * 8.7}%`,
      "--heart-angle": `${photo.rotation}rad`,
      aspectRatio: photo.aspect,
    } as CSSProperties}><Image src={photo.src} alt="" fill sizes="(max-width: 640px) 72px, 110px" unoptimized loading="eager" /></span>)}
  </div>;
}

export function FinaleSection() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  const reliveButton = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const savedScroll = useRef(0);
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [webgl, setWebgl] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [mobile, setMobile] = useState(false);
  const visible = usePageVisible();
  const reducedMotion = useReducedMotion();
  const isEnding = phase === "ending" || phase === "reduced";
  const volume = soundtrackLevels[phase];
  const { enabled, toggle, failed } = useSoundtrack(copy.music.src, volume);
  const markSceneReady = useCallback(() => setSceneReady(true), []);

  useEffect(() => {
    const start = () => {
      if (busy.current) return;
      busy.current = true;
      setMobile(window.matchMedia("(max-width: 640px)").matches);
      setWebgl(!reducedMotion && supportsWebGL());
      progress.current = 0;
      setSceneReady(false);
      setPhase(reducedMotion ? "reduced" : "anticipation");
      setActive(true);
    };
    window.addEventListener("birthday:finale-requested", start);
    // The letter can be activated while this client chunk is still arriving.
    if (document.querySelector('[data-finale-trigger][aria-pressed="true"]')) start();
    return () => window.removeEventListener("birthday:finale-requested", start);
  }, [reducedMotion]);

  useEffect(() => {
    if (!active) return;
    savedScroll.current = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    const previous = { htmlOverflow: html.style.overflow, bodyOverflow: body.style.overflow, position: body.style.position, top: body.style.top, width: body.style.width };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${savedScroll.current}px`;
    body.style.width = "100%";
    const prevent = (event: Event) => event.preventDefault();
    document.addEventListener("wheel", prevent, { passive: false, capture: true });
    document.addEventListener("touchmove", prevent, { passive: false, capture: true });
    return () => {
      document.removeEventListener("wheel", prevent, true);
      document.removeEventListener("touchmove", prevent, true);
      html.style.overflow = previous.htmlOverflow;
      body.style.overflow = previous.bodyOverflow;
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.width = previous.width;
      window.scrollTo(0, savedScroll.current);
    };
  }, [active]);

  useGSAP(() => {
    if (!active) return;
    if (reducedMotion) { setPhase("reduced"); return; }
    const sequence = gsap.timeline();
    timeline.current = sequence;
    sequence.timeScale(1.08)
      .to(progress, { current: .1, duration: 1.65, ease: "sine.inOut" }, 0)
      .call(() => setPhase("heart"), [], 1.65)
      .to(progress, { current: .46, duration: 4.8, ease: "power2.inOut" }, 1.65)
      .call(() => setPhase("reveal"), [], 6.6)
      .to(progress, { current: .76, duration: 3.1, ease: "power2.inOut" }, 6.45)
      .call(() => setPhase("celebration"), [], 9.55)
      .to(progress, { current: .93, duration: 3.1, ease: "sine.inOut" }, 9.55)
      .call(() => setPhase("ending"), [], 12.65);
    return () => { sequence.kill(); timeline.current = null; };
  }, { scope: root, dependencies: [active, reducedMotion], revertOnUpdate: true });

  useEffect(() => {
    timeline.current?.paused(!visible);
  }, [visible, active]);

  const skip = useCallback(() => {
    if (!active) return;
    timeline.current?.kill();
    progress.current = 1;
    setPhase("reduced");
  }, [active]);
  useEffect(() => {
    if (!active) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isEnding) skip();
      if (event.key === "Tab" && root.current) {
        const controls = [...root.current.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
        if (!controls.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [active, skip, isEnding]);
  useEffect(() => {
    if (!active) return;
    if (phase === "anticipation") skipButton.current?.focus();
    if (phase === "ending" || phase === "reduced") reliveButton.current?.focus();
  }, [active, phase]);

  const relive = () => {
    timeline.current?.kill();
    setActive(false);
    setPhase("idle");
    setSceneReady(false);
    progress.current = 0;
    busy.current = false;
    window.dispatchEvent(new Event("birthday:finale-reset"));
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.querySelector<HTMLElement>("[data-hero-title]")?.focus({ preventScroll: true });
    });
  };
  const soundControl = copy.music.src && !failed ? (
    <button className={styles.sound} type="button" onClick={toggle} aria-pressed={enabled} aria-label={enabled ? "Mute music" : "Play music"}>
      {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
    </button>
  ) : null;
  const showHeart = (!webgl && phase === "anticipation") || phase === "heart" || phase === "reveal" || phase === "celebration";
  const showReveal = phase !== "reduced";

  const endingPhoto = phase === "reduced" ? copy.portrait : copy.endingPhoto;
  return <>
    {!active && soundControl}
    <section ref={root} className={`${styles.finale} ${active ? styles.active : ""}`} data-finale-section data-paused={!visible} data-phase={phase} role="dialog" aria-modal={active} aria-label="The birthday finale" aria-hidden={!active}>
    {active && <>
      <div className={styles.lightRays} aria-hidden="true" />
      <div className={styles.atmosphere} aria-hidden="true">{Array.from({ length: mobile ? 24 : 42 }, (_, index) => <i key={index} style={{ "--i": index } as CSSProperties} />)}</div>
      {showHeart && (!webgl || !sceneReady || reducedMotion) && <HeartFallback />}
      {webgl && !reducedMotion && !isEnding && <SceneErrorBoundary onError={() => setWebgl(false)}><div className={`${styles.canvas} ${sceneReady ? styles.canvasReady : ""}`} aria-hidden="true"><FinaleScene progress={progress} mobile={mobile} onReady={markSceneReady} running={visible} /></div></SceneErrorBoundary>}
      {showReveal && <div className={styles.reveal}>
        <div className={styles.portrait}><Image src={copy.portrait.src} alt={copy.portrait.alt} fill sizes="(max-width: 640px) 76vw, 32vw" loading="eager" /></div>
        <div className={styles.revealCopy}><span className={styles.revealEyebrow}>for you, always</span><h2>{copy.heading}<br /><em>{copy.headingSecond}</em></h2><p>{copy.message}</p></div>
      </div>}
      {phase === "celebration" && <div className={styles.petals} aria-hidden="true">{Array.from({ length: mobile ? 7 : 11 }, (_, index) => <i key={index} style={{ "--i": index } as CSSProperties} />)}</div>}
      {isEnding && <div className={styles.ending}>
        <Image src={endingPhoto.src} alt={endingPhoto.alt} fill sizes="100vw" className={styles.endingPhoto} loading="eager" />
        <div className={styles.endingShade} />
        <div className={styles.endingCopy}>
          {phase === "reduced" && <p className={styles.reducedBirthday}>{copy.heading} {copy.headingSecond}<br /><span>{copy.message}</span></p>}
          <p className={styles.endingMessage}>{copy.ending}</p>
          <p className={styles.endingSignature}>{copy.signature}</p>
          <button ref={reliveButton} type="button" className={styles.relive} onClick={relive}>{copy.replay}<span aria-hidden="true">↗</span></button>
        </div>
      </div>}
      <div className={styles.controls}>
        {!isEnding && <button ref={skipButton} type="button" onClick={skip} aria-label="Skip finale animation">Skip animation</button>}
        {soundControl}
      </div>
      <div className={styles.grain} aria-hidden="true" />
    </>}
    </section>
  </>;
}
