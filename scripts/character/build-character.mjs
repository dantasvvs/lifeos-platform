/**
 * Builds the LIFEOS mascot ("Lumi") as a binary glTF.
 *
 *   node scripts/character/build-character.mjs
 *
 * Output: public/lumi/lumi.glb
 *
 * The model is original and made only from primitives, so it carries no
 * third-party license. Named nodes are animated at runtime by
 * src/components/tour/character.tsx:
 *   Lumi · Body · Head · Eyes · EyeL · EyeR · Antenna · AntennaTip
 *   ArmL · ArmR · Thruster · ChipSobre · ChipModulos · ChipContato
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

// GLTFExporter reads Blobs through FileReader, which Node does not ship.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => { this.result = buf; this.onloadend?.(); });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = `data:${blob.type || "application/octet-stream"};base64,${Buffer.from(buf).toString("base64")}`;
      this.onloadend?.();
    });
  }
};

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../../public/lumi/lumi.glb");

// ---- Materials -------------------------------------------------------------
const shell = new THREE.MeshStandardMaterial({ name: "Shell", color: 0xdfe3e0, roughness: 0.38, metalness: 0.05 });
const graphite = new THREE.MeshStandardMaterial({ name: "Graphite", color: 0x2b3033, roughness: 0.42, metalness: 0.55 });
const joint = new THREE.MeshStandardMaterial({ name: "Joint", color: 0x16191b, roughness: 0.55, metalness: 0.4 });
const visor = new THREE.MeshStandardMaterial({ name: "Visor", color: 0x07090a, roughness: 0.08, metalness: 0.35 });
const emerald = (name, intensity = 2.4) =>
  new THREE.MeshStandardMaterial({ name, color: 0x2fbf8a, emissive: 0x2fbf8a, emissiveIntensity: intensity, roughness: 0.3 });
const chipMat = (name, hex) =>
  new THREE.MeshStandardMaterial({ name, color: hex, emissive: hex, emissiveIntensity: 1.2, roughness: 0.25, metalness: 0.1 });

function mesh(name, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, material);
  m.name = name;
  m.position.set(...position);
  m.rotation.set(...rotation);
  return m;
}
function group(name, position = [0, 0, 0]) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(...position);
  return g;
}

// ---- Character -------------------------------------------------------------
const root = group("Lumi");

// Body: a soft capsule with a dark chest panel and three mode chips.
const body = group("Body", [0, 0.95, 0]);
body.add(mesh("Torso", new THREE.CapsuleGeometry(0.5, 0.42, 8, 28), shell));
body.add(mesh("Belt", new THREE.CylinderGeometry(0.505, 0.505, 0.07, 40), graphite, [0, -0.22, 0]));
const panel = mesh("ChestPanel", new RoundedBoxGeometry(0.5, 0.36, 0.1, 2, 0.05), visor, [0, 0.06, 0.49]);
body.add(panel);
const chips = [
  ["ChipSobre", 0x2fbf8a, -0.15],
  ["ChipModulos", 0xe0b15a, 0],
  ["ChipContato", 0x8fb3d9, 0.15],
];
for (const [name, hex, x] of chips) {
  body.add(mesh(name, new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24), chipMat(`${name}Mat`, hex), [x, 0.06, 0.55], [Math.PI / 2, 0, 0]));
}

// Thruster glow under the body: the character hovers instead of walking.
body.add(mesh("ThrusterRing", new THREE.TorusGeometry(0.2, 0.035, 12, 40), graphite, [0, -0.72, 0], [Math.PI / 2, 0, 0]));
body.add(mesh("Thruster", new THREE.CircleGeometry(0.17, 32), emerald("ThrusterGlow", 3), [0, -0.73, 0], [Math.PI / 2, 0, 0]));

// Arms hang from shoulder pivots so they can rotate naturally.
for (const side of [-1, 1]) {
  const arm = group(side < 0 ? "ArmL" : "ArmR", [0.56 * side, 0.22, 0]);
  arm.add(mesh(`Shoulder${side < 0 ? "L" : "R"}`, new THREE.SphereGeometry(0.1, 20, 16), joint));
  arm.add(mesh(`Upper${side < 0 ? "L" : "R"}`, new THREE.CapsuleGeometry(0.075, 0.3, 6, 16), graphite, [0.03 * side, -0.24, 0], [0, 0, 0.12 * side]));
  arm.add(mesh(`Hand${side < 0 ? "L" : "R"}`, new THREE.SphereGeometry(0.105, 20, 16), shell, [0.07 * side, -0.48, 0.02]));
  body.add(arm);
}
root.add(body);

// Head: rounded shell, glossy visor, two capsule eyes and an antenna.
const head = group("Head", [0, 1.92, 0]);
head.add(mesh("Neck", new THREE.CylinderGeometry(0.13, 0.16, 0.18, 24), joint, [0, -0.48, 0]));
head.add(mesh("Skull", new RoundedBoxGeometry(1.12, 0.84, 0.9, 4, 0.3), shell));
head.add(mesh("Visor", new RoundedBoxGeometry(0.9, 0.56, 0.2, 3, 0.16), visor, [0, -0.02, 0.38]));
for (const side of [-1, 1]) {
  head.add(mesh(`Ear${side < 0 ? "L" : "R"}`, new THREE.CylinderGeometry(0.13, 0.13, 0.1, 28), graphite, [0.58 * side, 0, 0], [0, 0, Math.PI / 2]));
  head.add(mesh(`EarLight${side < 0 ? "L" : "R"}`, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), emerald(`EarGlow${side < 0 ? "L" : "R"}`, 1.6), [0.64 * side, 0, 0], [0, 0, Math.PI / 2]));
}
const eyes = group("Eyes", [0, 0, 0.49]);
eyes.add(mesh("EyeL", new THREE.CapsuleGeometry(0.06, 0.1, 6, 16), emerald("EyeGlowL", 3.2), [-0.18, 0.02, 0]));
eyes.add(mesh("EyeR", new THREE.CapsuleGeometry(0.06, 0.1, 6, 16), emerald("EyeGlowR", 3.2), [0.18, 0.02, 0]));
head.add(eyes);
const antenna = group("Antenna", [0.18, 0.42, 0]);
antenna.add(mesh("AntennaStem", new THREE.CylinderGeometry(0.018, 0.022, 0.3, 12), joint, [0, 0.15, 0]));
antenna.add(mesh("AntennaTip", new THREE.SphereGeometry(0.055, 20, 16), emerald("AntennaGlow", 2.6), [0, 0.32, 0]));
head.add(antenna);
root.add(head);

// Every visible part casts and receives soft shadows. No textures are used,
// so texture coordinates are dropped to keep the file small.
root.traverse((o) => {
  if (!o.isMesh) return;
  o.castShadow = true;
  o.receiveShadow = true;
  o.geometry.deleteAttribute("uv");
  // Shared vertices are written once (RoundedBoxGeometry is not indexed).
  o.geometry = mergeVertices(o.geometry, 1e-4);
});

// ---- Export ----------------------------------------------------------------
const scene = new THREE.Scene();
scene.add(root);
new GLTFExporter().parse(
  scene,
  (glb) => {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, Buffer.from(glb));
    console.log(`wrote ${out} (${(glb.byteLength / 1024).toFixed(1)} KB)`);
  },
  (err) => { console.error(err); process.exit(1); },
  { binary: true },
);
