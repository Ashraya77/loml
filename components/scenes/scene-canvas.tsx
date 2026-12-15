"use client";

import type { ReactNode } from "react";
import { Canvas } from "@react-three/fiber";

export default function SceneCanvas({ children }: { children: ReactNode }) {
  return <Canvas dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: "low-power" }}>{children}</Canvas>;
}
