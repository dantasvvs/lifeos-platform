/**
 * Builds the Tecnário mascot ("Lumi", version 2) as a binary glTF.
 *
 *   node scripts/character/build-character.mjs
 *
 * Output: public/lumi/lumi.glb
 *
 * The model is original and made only from primitives, so it carries no
 * third-party license. Named nodes are animated at runtime by
 * src/components/tour/character.tsx:
 *   Lumi · Body · Head · Eyes · EyeL · EyeR · Mouth · Scan · Antenna · AntennaTip
 *   ArmL · ArmR · ForearmL · ForearmR · Thruster · HoverRing
 *   ChestPanel · ChipSobre · ChipModulos · ChipContato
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
// Glazed ceramic shell, satin graphite trim and a glass face.
const shell = new THREE.MeshPhysicalMaterial({ name: "Shell", color: 0xeef0ec, roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12 });
const graphite = new THREE.MeshPhysicalMaterial({ name: "Graphite", color: 0x2a2f32, roughness: 0.36, metalness: 0.6, clearcoat: 0.6, clearcoatRoughness: 0.25 });
const joint = new THREE.MeshStandardMaterial({ name: "Joint", color: 0x15181a, roughness: 0.5, metalness: 0.45 });
const visor = new THREE.MeshPhysicalMaterial({ name: "Visor", color: 0x050708, roughness: 0.04, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02 });
const emerald = (name, intensity = 2.4) =>
  new THREE.MeshStandardMaterial({ name, color: 0x2fbf8a, emissive: 0x2fbf8a, emissiveIntensity: intensity, roughness: 0.3 });
const chipMat = (name, hex) =>
  new THREE.MeshStandardMaterial({ name, color: hex, emissive: hex, emissiveIntensity: 1.2, roughness: 0.25, metalness: 0.1 });

function mesh(name, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, material);
  m.name = name;
  m.position.set(...position);
  m.rotation.set(...rotation);
  m.scale.set(...scale);
  return m;
}
function group(name, position = [0, 0, 0]) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(...position);
  return g;
}

/** A smooth egg, wider below the middle, turned on a lathe. */
function eggGeometry(radius, height, segments = 48) {
  const pts = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI; // 0 = bottom, PI = top
    const y = -Math.cos(a) * height / 2;
    // Fuller below the equator, tapering toward the shoulders.
    const bulge = 1 + 0.08 * Math.cos(a);
    const r = Math.max(Math.sin(a) * radius * bulge, 0.0001);
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, segments);
}

// ---- Character -------------------------------------------------------------
const root = group("Lumi");

// Body: a glazed egg with a belt seam, a chest panel and three mode lights.
const body = group("Body", [0, 0.95, 0]);
body.add(mesh("Torso", eggGeometry(0.52, 1.18), shell));
body.add(mesh("Belt", new THREE.TorusGeometry(0.535, 0.022, 8, 64), graphite, [0, -0.2, 0], [Math.PI / 2, 0, 0]));
body.add(mesh("Collar", new THREE.TorusGeometry(0.2, 0.045, 10, 40), graphite, [0, 0.55, 0], [Math.PI / 2, 0, 0]));
const panel = mesh("ChestPanel", new RoundedBoxGeometry(0.48, 0.32, 0.16, 4, 0.07), visor, [0, 0.08, 0.45]);
body.add(panel);
const chips = [
  ["ChipSobre", 0x2fbf8a, -0.15],
  ["ChipModulos", 0xe0b15a, 0],
  ["ChipContato", 0x8fb3d9, 0.15],
];
for (const [name, hex, x] of chips) {
  body.add(mesh(name, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 32), chipMat(`${name}Mat`, hex), [x, 0.08, 0.53], [Math.PI / 2, 0, 0]));
}
// A small pack on the back, so the silhouette has depth when he turns.
body.add(mesh("Pack", new RoundedBoxGeometry(0.46, 0.5, 0.2, 4, 0.08), graphite, [0, 0.05, -0.45]));
body.add(mesh("PackLight", new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), emerald("PackGlow", 2), [0, 0.18, -0.56], [Math.PI / 2, 0, 0]));

// Under the body: a glow disc (Thruster) in a graphite cup.
body.add(mesh("ThrusterCup", new THREE.CylinderGeometry(0.2, 0.15, 0.08, 40), graphite, [0, -0.6, 0]));
body.add(mesh("Thruster", new THREE.CircleGeometry(0.14, 40), emerald("ThrusterGlow", 3), [0, -0.645, 0], [Math.PI / 2, 0, 0]));

// Arms: shoulder pivot > upper arm > elbow pivot (Forearm) > forearm and mitten hand.
for (const side of [-1, 1]) {
  const s = side < 0 ? "L" : "R";
  const arm = group(`Arm${s}`, [0.55 * side, 0.24, 0]);
  arm.add(mesh(`Shoulder${s}`, new THREE.SphereGeometry(0.11, 20, 14), graphite));
  arm.add(mesh(`Upper${s}`, new THREE.CapsuleGeometry(0.068, 0.16, 8, 20), shell, [0.025 * side, -0.16, 0], [0, 0, 0.1 * side]));
  const fore = group(`Forearm${s}`, [0.045 * side, -0.29, 0]);
  fore.add(mesh(`Elbow${s}`, new THREE.SphereGeometry(0.06, 20, 14), joint));
  fore.add(mesh(`Lower${s}`, new THREE.CapsuleGeometry(0.062, 0.12, 8, 20), graphite, [0, -0.11, 0]));
  fore.add(mesh(`Hand${s}`, new THREE.SphereGeometry(0.1, 20, 14), shell, [0, -0.25, 0.01], [0, 0, 0], [1, 0.92, 0.82]));
  fore.add(mesh(`Thumb${s}`, new THREE.SphereGeometry(0.04, 16, 12), shell, [-0.06 * side, -0.21, 0.06]));
  arm.add(fore);
  body.add(arm);
}
root.add(body);

// Hover ring: floats under the character, slightly tilted, glowing.
const ring = group("HoverRing", [0, 0.16, 0]);
ring.add(mesh("RingBand", new THREE.TorusGeometry(0.36, 0.022, 8, 64), emerald("RingGlow", 2.2), [0, 0, 0], [Math.PI / 2, 0, 0]));
ring.add(mesh("RingBase", new THREE.TorusGeometry(0.36, 0.04, 8, 64), graphite, [0, -0.025, 0], [Math.PI / 2, 0, 0]));
root.add(ring);

// Head: rounded shell, graphite bezel, glass face with eyes, mouth and a scan line.
const head = group("Head", [0, 1.95, 0]);
head.add(mesh("Neck", new THREE.CylinderGeometry(0.12, 0.15, 0.2, 32), joint, [0, -0.5, 0]));
head.add(mesh("Skull", new RoundedBoxGeometry(1.14, 0.86, 0.92, 6, 0.34), shell));
head.add(mesh("Bezel", new RoundedBoxGeometry(0.96, 0.62, 0.16, 4, 0.2), graphite, [0, -0.02, 0.38]));
head.add(mesh("Visor", new RoundedBoxGeometry(0.88, 0.54, 0.2, 5, 0.18), visor, [0, -0.02, 0.4]));
for (const side of [-1, 1]) {
  const s = side < 0 ? "L" : "R";
  head.add(mesh(`Ear${s}`, new THREE.CylinderGeometry(0.15, 0.15, 0.12, 40), graphite, [0.59 * side, 0, 0], [0, 0, Math.PI / 2]));
  head.add(mesh(`EarRing${s}`, new THREE.TorusGeometry(0.09, 0.015, 10, 32), emerald(`EarGlow${s}`, 1.8), [0.655 * side, 0, 0], [0, Math.PI / 2, 0]));
}
const eyes = group("Eyes", [0, 0.02, 0.51]);
eyes.add(mesh("EyeL", new THREE.CapsuleGeometry(0.058, 0.1, 8, 20), emerald("EyeGlowL", 3.2), [-0.18, 0.03, 0]));
eyes.add(mesh("EyeR", new THREE.CapsuleGeometry(0.058, 0.1, 8, 20), emerald("EyeGlowR", 3.2), [0.18, 0.03, 0]));
// Mouth: a half ring that reads as a smile; its height is scaled to change expression.
eyes.add(mesh("Mouth", new THREE.TorusGeometry(0.06, 0.013, 8, 28, Math.PI), emerald("MouthGlow", 2.6), [0, -0.13, 0], [0, 0, Math.PI]));
// Scan: a thin bar that sweeps the face while he "reads" something. Hidden at rest.
eyes.add(mesh("Scan", new RoundedBoxGeometry(0.7, 0.018, 0.01, 2, 0.008), emerald("ScanGlow", 3), [0, 0, 0.005], [0, 0, 0], [0.0001, 1, 1]));
head.add(eyes);
const antenna = group("Antenna", [0.2, 0.43, 0]);
antenna.add(mesh("AntennaBase", new THREE.CylinderGeometry(0.05, 0.06, 0.04, 20), graphite));
antenna.add(mesh("AntennaStem", new THREE.CylinderGeometry(0.014, 0.018, 0.3, 12), joint, [0, 0.16, 0]));
antenna.add(mesh("AntennaTip", new THREE.SphereGeometry(0.05, 24, 18), emerald("AntennaGlow", 2.6), [0, 0.34, 0]));
head.add(antenna);
root.add(head);

// Every visible part casts and receives soft shadows. No textures are used,
// so texture coordinates are dropped to keep the file small.
root.traverse((o) => {
  if (!o.isMesh) return;
  o.castShadow = true;
  o.receiveShadow = true;
  o.geometry.deleteAttribute("uv");
  o.geometry = mergeVertices(o.geometry, 1e-4);
  o.geometry.computeVertexNormals();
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
