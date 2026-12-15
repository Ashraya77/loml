"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { BufferGeometry, DoubleSide, Float32BufferAttribute, MathUtils, Mesh, MeshBasicMaterial, Points, ShaderMaterial, SRGBColorSpace, Texture } from "three";
import { finalePhotos, type FinalePhoto } from "./finale-data";

type Props = { progress: React.RefObject<number>; mobile: boolean; onReady: () => void; running: boolean };
const smooth = (a: number, b: number, value: number) => {
  const x = MathUtils.clamp((value - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};

function Camera({ progress, mobile }: Pick<Props, "progress" | "mobile">) {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const p = progress.current;
    const approach = smooth(.43, .7, p);
    const settle = smooth(.9, 1, p);
    const targetZ = (mobile ? 17.6 : 17.2) - approach * 4.3 + settle * 1.2;
    const targetX = Math.sin(p * Math.PI * 1.4) * (mobile ? .15 : .35);
    const damping = 1 - Math.exp(-delta * 3.5);
    camera.position.set(MathUtils.lerp(camera.position.x, targetX, damping), camera.position.y, MathUtils.lerp(camera.position.z, targetZ, damping));
    camera.lookAt(0, .05, 0);
  });
  return null;
}

function PhotoWorld({ progress, mobile, onReady }: Pick<Props, "progress" | "mobile" | "onReady">) {
  const photos = finalePhotos;
  const paths = useMemo(() => [...new Set(photos.map((photo) => photo.src))], [photos]);
  const textures = useTexture(paths) as Texture[];
  const textureMap = useMemo(() => new Map(paths.map((path, index) => [path, textures[index]])), [paths, textures]);
  const refs = useRef<(Mesh | null)[]>([]);

  useEffect(() => {
    textures.forEach((texture) => { texture.colorSpace = SRGBColorSpace; texture.anisotropy = 2; });
    onReady();
    return () => {
      textures.forEach((texture) => texture.dispose());
      useTexture.clear(paths);
    };
  }, [textures, paths, onReady]);

  useFrame(({ clock }, delta) => {
    const p = progress.current;
    const gather = smooth(.08, .44, p);
    const emerge = smooth(.005, .14, p);
    const separate = smooth(.52, .72, p);
    const vanish = smooth(.88, .99, p);
    const damping = 1 - Math.exp(-delta * 5.5);
    photos.forEach((photo, index) => {
      const mesh = refs.current[index];
      if (!mesh) return;
      const spread = mobile ? .55 : 1;
      const wobble = Math.sin(clock.elapsedTime * .34 + index * .8) * .035;
      const x = MathUtils.lerp(photo.entry[0] * spread, photo.position[0] * spread, gather);
      const y = MathUtils.lerp(photo.entry[1] * spread, photo.position[1] * (mobile ? .62 : 1), gather);
      const z = MathUtils.lerp(photo.entry[2], photo.position[2], gather);
      mesh.position.x = MathUtils.lerp(mesh.position.x, x + photo.position[0] * .62 * separate + wobble, damping);
      mesh.position.y = MathUtils.lerp(mesh.position.y, y + photo.position[1] * .46 * separate, damping);
      mesh.position.z = MathUtils.lerp(mesh.position.z, z + (index % 4) * 1.3 * separate, damping);
      mesh.rotation.z = MathUtils.lerp(mesh.rotation.z, photo.rotation + Math.sin(index * 1.9) * .23 * separate, damping);
      mesh.rotation.y = MathUtils.lerp(mesh.rotation.y, Math.sin(index * 1.1) * .2 * (1 - gather), damping);
      const material = mesh.material as MeshBasicMaterial;
      material.opacity = MathUtils.lerp(material.opacity, emerge * (1 - separate * .83) * (1 - vanish), damping);
    });
  });

  return <>
    {photos.map((photo: FinalePhoto, index) => {
      const notchPhoto = index === 0;
      const size = (mobile ? .89 : 1.4) * (notchPhoto ? .72 : 1) / Math.max(1, photo.aspect / 1.18);
      return <mesh key={photo.id} ref={(node) => { refs.current[index] = node; }} position={photo.entry} scale={[size * photo.aspect, size, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={textureMap.get(photo.src)} side={DoubleSide} transparent opacity={0} toneMapped={false} depthWrite={false} />
      </mesh>;
    })}
  </>;
}

const vertexShader = `
attribute vec3 aDirection;
attribute vec3 aCenter;
attribute float aSpeed;
uniform float uTime;
uniform float uProgress;
varying float vAlpha;
void main() {
  float rise = smoothstep(0.72, 0.83, uProgress);
  float fade = 1.0 - smoothstep(0.91, 0.995, uProgress);
  float radius = max(0.0, uProgress - 0.73) * 14.0 * aSpeed;
  vec3 positionNow = aCenter + aDirection * radius;
  positionNow.y -= max(0.0, uProgress - 0.84) * 3.0;
  positionNow.x += sin(uTime * 1.2 + aSpeed * 15.0) * 0.035;
  vAlpha = rise * fade * (0.72 + 0.28 * sin(aSpeed * 40.0));
  vec4 mvPosition = modelViewMatrix * vec4(positionNow, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = clamp(95.0 / -mvPosition.z, 2.7, 8.0);
}`;
const fragmentShader = `
varying float vAlpha;
void main() {
  float circle = 1.0 - smoothstep(0.12, 0.5, length(gl_PointCoord - vec2(0.5)));
  gl_FragColor = vec4(0.98, 0.79, 0.49, circle * vAlpha);
}`;

function GoldenAtmosphere({ progress, mobile }: Pick<Props, "progress" | "mobile">) {
  const fireworks = useRef<Points>(null);
  const geometry = useMemo(() => {
    const count = mobile ? 120 : 260;
    const directions: number[] = [];
    const centers: number[] = [];
    const speeds: number[] = [];
    const positions: number[] = [];
    for (let index = 0; index < count; index++) {
      const angle = index * 2.399963;
      const vertical = ((index * 37) % 101) / 101 * 2 - 1;
      const radius = Math.sqrt(1 - vertical * vertical);
      directions.push(Math.cos(angle) * radius, vertical, Math.sin(angle) * radius);
      const burst = index % 3;
      centers.push(burst === 0 ? -3.5 : burst === 1 ? 3.2 : .2, burst === 2 ? 3.1 : 2.3 - burst * .5, -2);
      speeds.push(.65 + (index % 11) * .045);
      positions.push(0, 0, 0);
    }
    const result = new BufferGeometry();
    result.setAttribute("position", new Float32BufferAttribute(positions, 3));
    result.setAttribute("aDirection", new Float32BufferAttribute(directions, 3));
    result.setAttribute("aCenter", new Float32BufferAttribute(centers, 3));
    result.setAttribute("aSpeed", new Float32BufferAttribute(speeds, 1));
    return result;
  }, [mobile]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    const material = fireworks.current?.material as ShaderMaterial | undefined;
    if (material) {
      material.uniforms.uTime.value = clock.elapsedTime;
      material.uniforms.uProgress.value = progress.current;
    }
  });
  return <points ref={fireworks} geometry={geometry} frustumCulled={false}>
    <shaderMaterial transparent depthWrite={false} vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={{ uTime: { value: 0 }, uProgress: { value: 0 } }} />
  </points>;
}

export default function FinaleScene({ progress, mobile, onReady, running }: Props) {
  return <Canvas
    camera={{ position: [0, 0, mobile ? 17.6 : 17.2], fov: mobile ? 55 : 50, near: .1, far: 80 }}
    dpr={mobile ? [1, 1.2] : [1, 1.4]}
    frameloop={running ? "always" : "never"}
    gl={{ alpha: true, antialias: !mobile, powerPreference: "default" }}
    onCreated={({ gl }) => gl.setClearColor("#160f14", 0)}
  >
    <Camera progress={progress} mobile={mobile} />
    <GoldenAtmosphere progress={progress} mobile={mobile} />
    <PhotoWorld progress={progress} mobile={mobile} onReady={onReady} />
  </Canvas>;
}
