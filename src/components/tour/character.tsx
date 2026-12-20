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
  armL: THREE.Object3D; armR: THREE.Object3D; foreL: THREE.Object3D; foreR: THREE.Object3D;
  thruster: THREE.Mesh; ring: THREE.Object3D | null; mouth: THREE.Mesh | null; scan: THREE.Mesh | null;
  chips: Record<Mode, THREE.Mesh>;
};

/** Target rotations for one arm: shoulder swing (z), shoulder forward (x), elbow bend (fz). */
type ArmPose = { z: number; x: number; fz: number };
const REST_L: ArmPose = { z: -0.06, x: 0, fz: 0.12 };
const REST_R: ArmPose = { z: 0.06, x: 0, fz: -0.12 };

const easeOut = (p: number) => 1 - (1 - p) ** 3;

export function Character({ signals, version, reducedMotion, panelSide, onSelectMode, onPoke, onReady }: Props) {
  const { scene: cached } = useGLTF(CHARACTER_URL, false);
  // Each Lumi on screen gets its own copy of the node tree (geometry is shared).
  // Using the cached scene directly breaks on client navigation: the page being
  // left unmounts it and takes it away from the page being opened.
  const scene = useMemo(() => cached.clone(true), [cached]);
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
      armL: get("ArmL"), armR: get("ArmR"),
      // Parts added in Lumi 2; optional so an older model still loads.
      foreL: scene.getObjectByName("ForearmL") ?? new THREE.Object3D(),
      foreR: scene.getObjectByName("ForearmR") ?? new THREE.Object3D(),
      thruster: get("Thruster") as THREE.Mesh,
      ring: scene.getObjectByName("HoverRing") ?? null,
      mouth: (scene.getObjectByName("Mouth") as THREE.Mesh | undefined) ?? null,
      scan: (scene.getObjectByName("Scan") as THREE.Mesh | undefined) ?? null,
      chips: Object.fromEntries(MODES.map((m) => [m, get(MODE_META[m].chip) as THREE.Mesh])) as Record<Mode, THREE.Mesh>,
    };
  }, [scene]);

  useEffect(() => { onReady(); }, [onReady]);
  useEffect(() => { invalidate(); }, [version, invalidate]);

  // Animation memory that should not trigger renders.
  const anim = useRef({ nextBlink: 2, blinkStart: -1, double: false, eyeColor: new THREE.Color(MODE_META.sobre.color), lastHover: false,
    armL: { ...REST_L }, armR: { ...REST_R }, mouth: 0.6, scan: 0, hop: 0,
  });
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
      (p.thruster.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.6 + Math.sin(t * 7) * 0.35;
      // The body leans a little toward where he looks.
      p.body.rotation.z = damp(p.body.rotation.z, -yaw * 0.06, 3, dt);
    }

    // ---- Moods drive a target pose; the arms ease toward it ------------------
    const sincePoke = t - s.pokeAt;
    const sinceMood = t - s.moodAt;
    const happy = s.mood === "happy" ? sinceMood : sincePoke;
    if (!still && happy < 0.7) lift += Math.sin(easeOut(happy / 0.7) * Math.PI) * 0.22;
    // "waving" greets in bursts: about 3.4 s of waving every 6.5 s.
    const greeting = s.mood === "waving" && sinceMood % 6.5 < 3.4;
    const waving = greeting || (s.mood === "happy" ? sinceMood < 1.8 : sincePoke < 1.4 && s.pokeCount % 2 === 0);
    const celebrating = s.mood === "celebrating";

    const L: ArmPose = { ...REST_L };
    const R: ArmPose = { ...REST_R };
    let mouth = 0.55; // smile height: 0 = flat line, 1 = wide smile
    if (waving) { R.z = 2.35; R.fz = 0.45; mouth = 1; }
    if (celebrating) { L.z = -2.45; L.fz = -0.55; R.z = 2.45; R.fz = 0.55; mouth = 1.2; }
    if (s.mood === "pointing") { R.z = 1.35; R.x = -0.35; R.fz = -0.08; mouth = 0.8; }
    if (s.mood === "thinking") { L.z = -0.3; L.x = -1.65; L.fz = 2.15; mouth = 0.12; }
    if (s.mood === "scanning") { L.z = -0.35; L.x = -0.7; L.fz = 1.1; R.z = 0.35; R.x = -0.7; R.fz = -1.1; mouth = 0.3; }
    if (s.mood === "confused") { R.z = 0.9; R.x = -0.6; R.fz = -1.9; mouth = 0.1; }
    if (s.mood === "listening") mouth = 0.4;

    const ka = still ? 1000 : 6;
    for (const [cur, target] of [[a.armL, L], [a.armR, R]] as const) {
      cur.z = damp(cur.z, target.z, ka, dt);
      cur.x = damp(cur.x, target.x, ka, dt);
      cur.fz = damp(cur.fz, target.fz, ka, dt);
    }
    // Small living motion on top of the pose.
    const sway = still ? 0 : Math.sin(t * 1.5 + 1.1) * 0.035;
    let waveL = 0, waveR = 0;
    if (!still && waving) waveR = Math.sin(t * 10) * 0.45;
    if (!still && celebrating) { waveL = Math.sin(t * 9) * 0.35; waveR = -Math.sin(t * 9) * 0.35; }
    p.armL.rotation.set(a.armL.x, 0, a.armL.z + sway);
    p.armR.rotation.set(a.armR.x, 0, a.armR.z - sway);
    p.foreL.rotation.z = a.armL.fz + waveL;
    p.foreR.rotation.z = a.armR.fz + waveR;

    if (!still && celebrating) lift += Math.abs(Math.sin(sinceMood * 4.2)) * 0.16;

    if (!still && s.pokeCount % 2 === 1 && sincePoke < 0.9) {
      // Odd pokes: a quick, slightly embarrassed head shake.
      p.head.rotation.y += Math.sin((sincePoke / 0.9) * Math.PI * 4) * 0.18 * (1 - sincePoke / 0.9);
    }
    p.root.position.y = damp(p.root.position.y, lift, still ? 1000 : 10, dt);

    // Hover ring: stays near the floor, breathes and turns slowly.
    if (p.ring) {
      p.ring.position.y = 0.16 + (still ? 0 : -lift * 0.35 + Math.sin(t * 1.5 + 1.6) * 0.012);
      p.ring.rotation.y = still ? 0 : t * 0.4;
      p.ring.rotation.x = damp(p.ring.rotation.x, pitch * 0.15, 3, dt);
      const s2 = 1 + (still ? 0 : Math.sin(t * 1.5) * 0.03);
      p.ring.scale.set(s2, 1, s2);
    }

    // Mouth and scan light.
    a.mouth = damp(a.mouth, mouth, still ? 1000 : 10, dt);
    if (p.mouth) {
      p.mouth.scale.y = Math.max(0.08, a.mouth);
      p.mouth.scale.x = 0.85 + a.mouth * 0.25;
    }
    a.scan = damp(a.scan, s.mood === "scanning" ? 1 : 0, still ? 1000 : 8, dt);
    if (p.scan) {
      p.scan.scale.x = Math.max(0.0001, a.scan);
      p.scan.position.y = still ? 0 : Math.sin(t * 3.2) * 0.17;
    }
    if (!still && s.mood === "scanning") {
      p.head.rotation.y += Math.sin(t * 1.6) * 0.12;
    }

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
    if ((s.mood === "happy" && sinceMood < 2.4) || greeting || celebrating) { eyeScaleY = Math.min(eyeScaleY, 0.38); eyeScaleX = 1.15; }
    if (s.mood === "scanning") eyeScaleY = Math.min(eyeScaleY, 0.55);
    if (s.mood === "confused") eyeScaleY = Math.min(eyeScaleY, 0.7);
    if (s.mood === "thinking") eyeScaleY = Math.min(eyeScaleY, 0.8);
    p.eyeL.scale.y = damp(p.eyeL.scale.y, eyeScaleY, still ? 1000 : 30, dt);
    p.eyeR.scale.y = p.eyeL.scale.y;
    p.eyeL.scale.x = damp(p.eyeL.scale.x, eyeScaleX, still ? 1000 : 12, dt);
    p.eyeR.scale.x = p.eyeL.scale.x;

    tmpColor.set(s.tint ?? MODE_META[s.mode].color);
    a.eyeColor.lerp(tmpColor, still ? 1 : 1 - Math.exp(-6 * dt));
    for (const eye of [p.eyeL, p.eyeR, ...(p.mouth ? [p.mouth] : [])]) {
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

  return <primitive object={scene} dispose={null} onPointerMove={onPointerMove} onPointerOut={onPointerOut} onClick={onClick} />;
}

useGLTF.preload(CHARACTER_URL, false);
