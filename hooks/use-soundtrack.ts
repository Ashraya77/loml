"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Howl } from "howler";
import { useExperiencePreferences } from "@/store/experience-preferences";

export function useSoundtrack(src: string, finaleVolume?: number) {
  const sound = useRef<Howl | null>(null);
  const enabled = useExperiencePreferences(state => state.soundEnabled);
  const setEnabled = useExperiencePreferences(state => state.setSoundEnabled);
  const [quiet, setQuiet] = useState(false);
  const [failed, setFailed] = useState(false);
  const volume = finaleVolume ?? (quiet ? .18 : .33);

  useEffect(() => {
    if (!src) return;
    const letter = document.querySelector("[data-letter-section]");
    if (!letter) return;
    const observer = new IntersectionObserver(([entry]) => setQuiet(entry.isIntersecting));
    observer.observe(letter);
    return () => observer.disconnect();
  }, [src]);

  useEffect(() => {
    const track = sound.current;
    if (!track) return;
    track.fade(track.volume(), enabled ? volume : 0, enabled ? 1600 : 350);
    if (!enabled) {
      const timer = setTimeout(() => track.pause(), 380);
      return () => clearTimeout(timer);
    }
  }, [enabled, volume]);

  const toggle = useCallback(() => {
    if (!src || failed) return;
    if (!sound.current) {
      const fail = () => {
        setEnabled(false);
        setFailed(true);
      };
      sound.current = new Howl({ src: [src], loop: true, volume: 0, onloaderror: fail, onplayerror: fail });
    }
    if (!enabled && !sound.current.playing()) sound.current.play();
    setEnabled(!enabled);
  }, [src, failed, enabled, setEnabled]);

  useEffect(() => () => {
    sound.current?.unload();
    sound.current = null;
    setEnabled(false);
  }, [src, setEnabled]);

  return { enabled, toggle, failed };
}
