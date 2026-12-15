"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const SceneCanvas = dynamic(() => import("./scene-canvas"), { ssr: false });

let webglSupported: boolean | undefined;

function supportsWebGL() {
  if (webglSupported !== undefined) return webglSupported;
  try {
    const canvas = document.createElement("canvas");
    webglSupported = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    webglSupported = false;
  }
  return webglSupported;
}

const noSubscription = () => () => {};

export function SceneBoundary({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const available = useSyncExternalStore(noSubscription, supportsWebGL, () => false);

  if (reducedMotion || !available) return fallback;
  return <SceneCanvas>{children}</SceneCanvas>;
}
