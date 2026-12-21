export const MODES = ["sobre", "modulos", "contato"] as const;
export type Mode = (typeof MODES)[number];

export const MODE_META: Record<Mode, { label: string; hint: string; color: string; chip: string }> = {
  sobre: { label: "O Tecnário", hint: "A proposta e como funciona", color: "#2fbf8a", chip: "ChipSobre" },
  modulos: { label: "Módulos", hint: "O que cada módulo faz", color: "#e0b15a", chip: "ChipModulos" },
  contato: { label: "Contato", hint: "Fale com a equipe", color: "#8fb3d9", chip: "ChipContato" },
};

/** What the character is doing, beyond following the cursor. */
export type Mood =
  | "idle" | "listening" | "thinking" | "happy" | "confused" | "waving"
  /** Reads something: a light sweeps the face. */
  | "scanning"
  /** Both arms up, a little hop. */
  | "celebrating"
  /** Right arm out to the side, toward the content next to him. */
  | "pointing";

/**
 * Mutable state shared by the page and the 3D scene. The scene reads it every
 * frame, so changing it never re-renders React.
 */
export interface CharacterSignals {
  mode: Mode;
  modeAt: number;
  hoverMode: Mode | null;
  mood: Mood;
  moodAt: number;
  /** "panel" makes the character look at the content instead of the cursor. */
  gaze: "pointer" | "panel";
  /** Last keystroke in the contact form, for a small "listening" pulse. */
  typedAt: number;
  /** Last poke (click or tap on the character). */
  pokeAt: number;
  pokeCount: number;
  /** Eye color override (hex); null uses the color of the current mode. */
  tint: string | null;
  /** Cursor in the stage's frame: -1..1 on both axes, y up. */
  pointer: { x: number; y: number; movedAt: number };
}

export function createSignals(mode: Mode): CharacterSignals {
  const now = typeof performance !== "undefined" ? performance.now() / 1000 : 0;
  return {
    mode, modeAt: now, hoverMode: null, mood: "idle", moodAt: now, gaze: "pointer",
    typedAt: 0, pokeAt: -10, pokeCount: 0, tint: null, pointer: { x: 0, y: 0, movedAt: 0 },
  };
}

export function nowSeconds() {
  return performance.now() / 1000;
}
