"use client";
import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { Character } from "./character";
import type { CharacterSignals, Mode } from "./signals";

export interface SceneProps {
  signals: React.RefObject<CharacterSignals>;
  version: number;
  active: boolean;
  reducedMotion: boolean;
  panelSide: "right" | "below";
  onSelectMode: (mode: Mode) => void;
  onPoke: () => void;
  onReady: () => void;
  /** Called when the browser takes the WebGL context away. */
  onLost?: () => void;
}

/**
 * Studio set for the character: one warm key light with soft shadows, a cool
 * fill, an emerald rim from behind and a small light-box environment for
 * reflections (built in the scene, so nothing is downloaded).
 */
export default function Scene({ signals, version, active, reducedMotion, panelSide, onSelectMode, onPoke, onReady, onLost }: SceneProps) {
  const [low, setLow] = useState(false);
  const frameloop = !active ? "never" : reducedMotion ? "demand" : "always";

  return (
    <Canvas
      shadows="percentage"
      frameloop={frameloop}
      dpr={low ? 1 : [1, 1.75]}
      camera={{ position: [0, 1.45, 7.6], fov: 30, near: 0.1, far: 50 }}
      gl={{ antialias: !low, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, 1.25, 0);
        gl.domElement.addEventListener("webglcontextlost", () => onLost?.(), { once: true });
      }}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setLow(true)} />

      <hemisphereLight args={["#e4ebe7", "#0b0c0d", 0.45]} />
      <directionalLight
        position={[3.2, 5.5, 4]}
        intensity={2.4}
        color="#fff4e6"
        castShadow
        shadow-mapSize={low ? [512, 512] : [1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
        shadow-camera-left={-2}
        shadow-camera-right={2}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-0.5}
      />
      <directionalLight position={[-4, 2, 2]} intensity={0.45} color="#bcd2ff" />
      <spotLight position={[-2.5, 3.5, -3.5]} intensity={28} angle={0.7} penumbra={1} color="#2fbf8a" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, 2]} scale={[6, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1.5, 1]} scale={[2, 4, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.8} color="#2fbf8a" position={[4, 1, -2]} scale={[2, 3, 1]} rotation-y={-Math.PI / 2} />
      </Environment>

      <Suspense fallback={null}>
        <Character
          signals={signals}
          version={version}
          reducedMotion={reducedMotion}
          panelSide={panelSide}
          onSelectMode={onSelectMode}
          onPoke={onPoke}
          onReady={onReady}
        />
      </Suspense>

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.6}
        scale={5}
        blur={2.8}
        far={2.4}
        resolution={low ? 256 : 512}
        frames={reducedMotion || low ? 1 : Infinity}
        color="#000000"
      />
    </Canvas>
  );
}
