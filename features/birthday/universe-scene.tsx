"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { DoubleSide, MathUtils, Vector3, BufferGeometry, Float32BufferAttribute, PointsMaterial, Points, SRGBColorSpace } from "three";
import type { Texture } from "three";
import { useTexture } from "@react-three/drei";
import type { Mesh } from "three";
import { universeMemories, type UniverseMemory } from "./universe-data";

type SceneProps = {
  progress: React.RefObject<number>;
  onSelect: (memory: UniverseMemory) => void;
  mobile: boolean;
  visible: boolean;
};

function CameraRig({ progress, mobile }: Pick<SceneProps, "progress" | "mobile">) {
  const { camera } = useThree();
  const target = useMemo(() => new Vector3(), []);
  const lookAt = useMemo(() => new Vector3(), []);
  const direction = useMemo(() => new Vector3(), []);
  useFrame(({ clock }, delta) => {
    const p = MathUtils.clamp(progress.current, 0, 1);
    const drift = mobile ? Math.sin(clock.elapsedTime * .27) * .05 : 0;
    // Deliberate pauses near the central portraits; long sight lines connect each room.
    const eased = p < .5 ? .5 * Math.pow(p * 2, 1.12) : .5 + .5 * Math.pow((p - .5) * 2, .9);
    const z = 14 - eased * 57;
    target.set(Math.sin(eased * Math.PI * 3.2) * (mobile ? .12 : .75) + drift, Math.sin(eased * Math.PI * 2.7) * .25, z);
    lookAt.set(Math.sin(eased * Math.PI * 3.2) * .36, 0, z - 12);
    const damping = 1 - Math.exp(-delta * 4.5);
    camera.position.lerp(target, damping);
    const current = direction;
    camera.getWorldDirection(current);
    const desired = lookAt.sub(camera.position).normalize();
    current.lerp(desired, damping).normalize();
    camera.lookAt(current.add(camera.position));
  });
  return null;
}

const prepareTexture = (texture: Texture) => { texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4; };

function MemoryPlane({ memory, onSelect, mobile }: { memory: UniverseMemory; onSelect: SceneProps["onSelect"]; mobile: boolean }) {
  const texture = useTexture(memory.texture, prepareTexture);
  const mesh = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  useEffect(() => () => { document.body.style.cursor = ""; texture.dispose(); useTexture.clear(memory.texture); }, [texture, memory.texture]);
  useFrame(({ clock }, delta) => {
    if (!mesh.current) return;
    const scale = hovered ? 1.045 : 1;
    const next = 1 - Math.exp(-delta * 6);
    mesh.current.scale.setScalar(MathUtils.lerp(mesh.current.scale.x, scale, next));
    mesh.current.position.y = Math.sin(clock.elapsedTime * .5 + memory.position[2] * .41) * .055;
  });
  const height = Math.min(memory.printHeight, (mobile ? 2.25 : 4.15) / memory.aspect);
  const width = height * memory.aspect;
  const x = mobile ? memory.position[0] * .32 : memory.position[0];
  const y = mobile ? memory.position[1] * .82 : memory.position[1];
  const handleSelect = (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); onSelect(memory); };
  return (
    <group position={[x, y, memory.position[2]]} rotation={memory.rotation}>
      <mesh ref={mesh} onClick={handleSelect} onPointerOver={(event) => { event.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }} onPointerOut={() => { setHovered(false); document.body.style.cursor = ""; }}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} side={DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Atmosphere() {
  const points = useMemo(() => {
    const values: number[] = [];
    for (let i = 0; i < 60; i++) {
      const angle = i * 2.399963;
      const radius = 3.5 + (i % 7) * 1.25;
      values.push(Math.cos(angle) * radius, Math.sin(angle) * radius * .55, 8 - i * 1.1);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(values, 3));
    const material = new PointsMaterial({ color: "#c4a477", size: .032, transparent: true, opacity: .48, sizeAttenuation: true, depthWrite: false });
    return new Points(geometry, material);
  }, []);
  useEffect(() => () => { points.geometry.dispose(); (points.material as PointsMaterial).dispose(); }, [points]);
  return <primitive object={points} />;
}

export default function UniverseScene(props: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 14], fov: props.mobile ? 65 : 55, near: .1, far: 110 }}
      dpr={props.mobile ? [1, 1.25] : [1, 1.4]}
      frameloop={props.visible ? "always" : "never"}
      gl={{ alpha: false, antialias: !props.mobile, powerPreference: "default" }}
      onCreated={({ gl }) => { gl.setClearColor("#160f14"); }}
    >
      <color attach="background" args={["#160f14"]} />
      <fog attach="fog" args={["#160f14", 15, 65]} />
      <CameraRig progress={props.progress} mobile={props.mobile} />
      <Atmosphere />
      {universeMemories.map((memory) => (
        <Suspense fallback={null} key={memory.id}>
          <MemoryPlane memory={memory} onSelect={props.onSelect} mobile={props.mobile} />
        </Suspense>
      ))}
    </Canvas>
  );
}
