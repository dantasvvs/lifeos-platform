"use client";
/*
  The character is animated by mutating three.js objects inside useFrame, the
  way React Three Fiber is meant to be used: per-frame values never go through
  React state. The immutability rule cannot tell scene objects from props, so
  it is turned off for this file only.
*/
/* eslint-disable react-hooks/immutability */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MODE_META, MODES, nowSeconds, type CharacterSignals, type Mode } from "./signals";

export const CHARACTER_URL = "/lumi/lumi.glb";

const { damp, clamp } = THREE.MathUtils;
const CHIP_TO_MODE = Object.fromEntries(MODES.map((m) => [MODE_META[m].chip, m])) as Record<string, Mode>;

interface Props {
  signals: React.RefObject<CharacterSignals>;
  /** Bumped by the page whenever signals change, so on-demand rendering repaints. */
  version: number;
  reducedMotion: boolean;
  /** Where the content panel is, relative to the character. */
  panelSide: "right" | "below";
  onSelectMode: (mode: Mode) => void;
  onPoke: () => void;
  onReady: () => void;
}

type Parts = {
  root: THREE.Object3D; body: THREE.Object3D; head: THREE.Object3D; eyes: THREE.Object3D;
  eyeL: THREE.Mesh; eyeR: THREE.Mesh; antenna: THREE.Object3D; antennaTip: THREE.Mesh;
  armL: THREE.Object3D; armR: THREE.Object3D; thruster: THREE.Mesh;
  chips: Record<Mode, THREE.Mesh>;
};

const easeOut = (p: number) => 1 - (1 - p) ** 3;

export function Character({ signals, version, reducedMotion, panelSide, onSelectMode, onPoke, onReady }: Props) {
  const { scene } = useGLTF(CHARACTER_URL, false);
  const invalidate = useThree((s) => s.invalidate);

  const parts = useMemo<Parts>(() => {
    const get = (name: string) => {
      const o = scene.getObjectByName(name);
      if (!o) throw new Error(`Character node missing: ${name}`);
      return o;
    };
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; }
    });
    // Each eye gets its own material so mode colors can be blended.
    const eyeL = get("EyeL") as THREE.Mesh;
    const eyeR = get("EyeR") as THREE.Mesh;
    eyeL.material = (eyeL.material as THREE.MeshStandardMaterial).clone();
    eyeR.material = (eyeR.material as THREE.MeshStandardMaterial).clone();
    return {
      root: get("Lumi"), body: get("Body"), head: get("Head"), eyes: get("Eyes"), eyeL, eyeR,
      antenna: get("Antenna"), antennaTip: get("AntennaTip") as THREE.Mesh,
      armL: get("ArmL"), armR: get("ArmR"), thruster: get("Thruster") as THREE.Mesh,
      chips: Object.fromEntries(MODES.map((m) => [m, get(MODE_META[m].chip) as THREE.Mesh])) as Record<Mode, THREE.Mesh>,
    };
  }, [scene]);

  useEffect(() => { onReady(); }, [onReady]);
  useEffect(() => { invalidate(); }, [version, invalidate]);

  // Animation memory that should not trigger renders.
  const anim = useRef({ nextBlink: 2, blinkStart: -1, double: false, eyeColor: new THREE.Color(MODE_META.sobre.color), lastHover: false, raise: 0 });
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, rawDt) => {
    const s = signals.current;
    if (!s) return;
    const dt = Math.min(rawDt, 1 / 20);
    const t = nowSeconds();
    const p = parts;
    const a = anim.current;
    const still = reducedMotion;

    // ---- Where to look ----------------------------------------------------
    let yaw = 0, pitch = 0, tilt = 0;
    const idleFor = t - s.pointer.movedAt;
    if (s.gaze === "panel") {
      if (panelSide === "right") { yaw = 0.55; pitch = -0.06; } else { yaw = 0.05; pitch = -0.32; }
    } else if (s.hoverMode) {
      // Glance down at the chip being pointed at.
      yaw = (MODES.indexOf(s.hoverMode) - 1) * 0.18;
      pitch = -0.38;
    } else if (!still && idleFor > 5) {
      // Nobody is moving the cursor: look around slowly.
      yaw = Math.sin(t * 0.32) * 0.38;
      pitch = Math.sin(t * 0.23) * 0.09;
    } else {
      yaw = clamp(s.pointer.x * 0.75, -0.8, 0.8);
      pitch = clamp(s.pointer.y * 0.38, -0.36, 0.32);
    }

    if (s.mood === "thinking") { yaw = -0.25; pitch = 0.22; tilt = 0.08; }
    if (s.mood === "confused") tilt = -0.2;
    if (s.mood === "listening") tilt = 0.1;

    // A short nod when the mode changes.
    const sinceMode = t - s.modeAt;
    if (!still && sinceMode < 0.55) pitch -= Math.sin((sinceMode / 0.55) * Math.PI) * 0.18;

    const k = still ? 1000 : 7;
    p.head.rotation.y = damp(p.head.rotation.y, yaw, k, dt);
    p.head.rotation.x = damp(p.head.rotation.x, -pitch, k, dt);
    p.head.rotation.z = damp(p.head.rotation.z, tilt, still ? 1000 : 4, dt);
    // Eyes lead the head a little; the body follows it a little.
    p.eyes.position.x = damp(p.eyes.position.x, yaw * 0.07, still ? 1000 : 12, dt);
    p.eyes.position.y = damp(p.eyes.position.y, pitch * 0.06, still ? 1000 : 12, dt);
    p.body.rotation.y = damp(p.body.rotation.y, yaw * 0.22, still ? 1000 : 3, dt);

    // ---- Idle life ----------------------------------------------------------
    let lift = 0;
    if (!still) {
      lift = Math.sin(t * 1.5) * 0.045;
      p.body.scale.y = 1 + Math.sin(t * 1.5 + 0.6) * 0.008;
      p.antenna.rotation.z = Math.sin(t * 2.1) * 0.07 - p.head.rotation.y * 0.12;
      p.armL.rotation.z = -0.06 + Math.sin(t * 1.5 + 1.1) * 0.035;
      p.armR.rotation.z = 0.06 - Math.sin(t * 1.5 + 1.3) * 0.035;
      (p.thruster.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.6 + Math.sin(t * 7) * 0.35;
    }

    // ---- Reactions -------------------------------------------------------------
    const sincePoke = t - s.pokeAt;
    const happy = s.mood === "happy" ? t - s.moodAt : sincePoke;
    if (!still && happy < 0.7) lift += Math.sin(easeOut(happy / 0.7) * Math.PI) * 0.22;
    // "waving" greets in bursts: about 3.4 s of waving every 6.5 s.
    const greeting = s.mood === "waving" && (t - s.moodAt) % 6.5 < 3.4;
    const waving = !still && (greeting || (s.mood === "happy" ? t - s.moodAt < 1.8 : sincePoke < 1.4 && s.pokeCount % 2 === 0));
    if (still && s.mood === "waving") {
      // Reduced motion: a raised hand instead of a moving one.
      p.armR.rotation.z = 2.35;
    } else {
      // How far the arm is raised (0 to 1) lives across frames; the idle sway above
      // resets the rotation every frame, so the wave is blended on top of it.
      a.raise = damp(a.raise, waving ? 1 : 0, waving ? 7 : 4, dt);
      const up = 2.35 + Math.sin(t * 11) * 0.28 * a.raise;
      p.armR.rotation.z += (up - p.armR.rotation.z) * a.raise;
    }
    if (!still && s.pokeCount % 2 === 1 && sincePoke < 0.9) {
      // Odd pokes: a quick, slightly embarrassed head shake.
      p.head.rotation.y += Math.sin((sincePoke / 0.9) * Math.PI * 4) * 0.18 * (1 - sincePoke / 0.9);
    }
    p.root.position.y = damp(p.root.position.y, lift, still ? 1000 : 10, dt);

    // ---- Eyes: blink, mood shape and mode color ----------------------------------
    let eyeScaleY = 1;
    let eyeScaleX = 1;
    if (!still) {
      if (t > a.nextBlink && a.blinkStart < 0) { a.blinkStart = t; a.double = Math.random() < 0.18; }
      if (a.blinkStart >= 0) {
        const bt = t - a.blinkStart;
        const len = a.double ? 0.42 : 0.16;
        if (bt < len) {
          const local = a.double ? (bt % 0.21) / 0.21 : bt / 0.16;
          eyeScaleY = 1 - Math.sin(local * Math.PI) * 0.9;
        } else {
          a.blinkStart = -1;
          a.nextBlink = t + 2.4 + Math.random() * 3.6;
        }
      }
    }
    if ((s.mood === "happy" && t - s.moodAt < 2.4) || greeting) { eyeScaleY = Math.min(eyeScaleY, 0.38); eyeScaleX = 1.15; }
    if (s.mood === "confused") eyeScaleY = Math.min(eyeScaleY, 0.7);
    if (s.mood === "thinking") eyeScaleY = Math.min(eyeScaleY, 0.8);
    p.eyeL.scale.y = damp(p.eyeL.scale.y, eyeScaleY, still ? 1000 : 30, dt);
    p.eyeR.scale.y = p.eyeL.scale.y;
    p.eyeL.scale.x = damp(p.eyeL.scale.x, eyeScaleX, still ? 1000 : 12, dt);
    p.eyeR.scale.x = p.eyeL.scale.x;

    tmpColor.set(MODE_META[s.mode].color);
    a.eyeColor.lerp(tmpColor, still ? 1 : 1 - Math.exp(-6 * dt));
    for (const eye of [p.eyeL, p.eyeR]) {
      const m = eye.material as THREE.MeshStandardMaterial;
      m.color.copy(a.eyeColor);
      m.emissive.copy(a.eyeColor);
    }

    // Antenna: brighter while listening, typing or thinking.
    const tipMat = p.antennaTip.material as THREE.MeshStandardMaterial;
    const typing = t - s.typedAt < 0.25;
    let tip = 2.4;
    if (s.mood === "listening") tip = 3 + (typing ? 2.5 : 0);
    if (s.mood === "thinking") tip = 2.6 + (still ? 1.4 : Math.sin(t * 14) * 1.4 + 1.4);
    tipMat.emissiveIntensity = damp(tipMat.emissiveIntensity, tip, still ? 1000 : 14, dt);

    // Chips: the active mode glows, the hovered one brightens.
    for (const m of MODES) {
      const chip = p.chips[m];
      const mat = chip.material as THREE.MeshStandardMaterial;
      const target = m === s.mode ? 3.4 : m === s.hoverMode ? 2.2 : 0.55;
      mat.emissiveIntensity = damp(mat.emissiveIntensity, target, still ? 1000 : 10, dt);
      const sc = m === s.hoverMode ? 1.25 : m === s.mode ? 1.12 : 1;
      chip.scale.setScalar(damp(chip.scale.x, sc, still ? 1000 : 12, dt));
    }
  });

  /*
    The chest panel works as one three-part control: the left, middle and right
    thirds pick a mode, so the target is the whole panel and not only the small
    light on it.
  */
  const local = useMemo(() => new THREE.Vector3(), []);
  const modeUnder = (e: ThreeEvent<PointerEvent | MouseEvent>): Mode | null => {
    const name = e.object.name;
    if (name !== "ChestPanel" && !(name in CHIP_TO_MODE)) return null;
    parts.body.worldToLocal(local.copy(e.point));
    return local.x < -0.075 ? "sobre" : local.x > 0.075 ? "contato" : "modulos";
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const s = signals.current;
    if (!s) return;
    const mode = modeUnder(e);
    document.body.style.cursor = "pointer";
    if (s.hoverMode !== mode) { s.hoverMode = mode; invalidate(); }
  };
  const onPointerOut = () => {
    if (signals.current) signals.current.hoverMode = null;
    document.body.style.cursor = "";
    invalidate();
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const mode = modeUnder(e);
    if (mode) onSelectMode(mode);
    else onPoke();
  };

  useEffect(() => () => { document.body.style.cursor = ""; }, []);

  return <primitive object={scene} onPointerMove={onPointerMove} onPointerOut={onPointerOut} onClick={onClick} />;
}

useGLTF.preload(CHARACTER_URL, false);
