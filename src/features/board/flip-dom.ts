import { FLAP_ALPHABET, MAX_TOTAL_MS, STAGGER_MS, STEP_MS } from "./flip";

const HALF_FLIP_MS = STEP_MS * 2;
const FLIP_KEYFRAMES = [
  { transform: "rotateX(0deg)" },
  { transform: "rotateX(-88deg)" },
  { transform: "rotateX(0deg)" },
];
const FLIP_TIMING = { duration: HALF_FLIP_MS, easing: "cubic-bezier(0.4, 0, 0.6, 1)" };

function randomGlyph(): string {
  const index = Math.floor(Math.random() * FLAP_ALPHABET.length);
  return FLAP_ALPHABET[index] ?? " ";
}

/** Letter plates draw their glyph from data-char; the language flag carries its code as text. */
function finalGlyph(plate: HTMLElement): string {
  if (plate.classList.contains("flap--link")) return plate.dataset.flapRow ?? "";
  return plate.dataset.char ?? plate.textContent ?? "";
}

function writeGlyph(plate: HTMLElement, glyph: string): void {
  if (plate.dataset.char !== undefined) plate.dataset.char = glyph;
  else plate.textContent = glyph;
}

function letterPlates(root: Document): HTMLElement[] {
  return [
    ...root.querySelectorAll<HTMLElement>(".flap[data-char]:not([data-space='true'])"),
  ];
}

/** Stamped plates (number, time, status) turn over as a whole; their text never changes. */
function stampPlates(root: Document): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(".flight-row .flap-strip")];
}

function flipOne(
  plate: HTMLElement,
  delayMs: number,
  glyphs: readonly string[],
  isCancelled: () => boolean,
): Promise<void> {
  return new Promise((resolve) => {
    let step = 0;
    const tick = () => {
      if (isCancelled()) return resolve();
      const glyph = glyphs[step];
      if (glyph !== undefined) writeGlyph(plate, glyph);
      const animation = plate.animate(FLIP_KEYFRAMES, FLIP_TIMING);
      animation.onfinish = () => {
        step += 1;
        if (step < glyphs.length) tick();
        else resolve();
      };
    };
    window.setTimeout(tick, delayMs);
  });
}

function staggerFor(count: number): number {
  return Math.min(STAGGER_MS, (MAX_TOTAL_MS - HALF_FLIP_MS * 5) / Math.max(1, count));
}

export type Shuffle = { cancel(): void };

/**
 * First half of the language switch: every letter plate on the page starts
 * turning through random glyphs, left to right, and keeps going until the new
 * page arrives and cancels it. The flag plates stay readable.
 */
export function startBoardShuffle(root: Document): Shuffle {
  let cancelled = false;
  const isCancelled = () => cancelled;
  const plates = letterPlates(root);
  const stagger = staggerFor(plates.length);
  plates.forEach((plate, index) => {
    const glyphs = Array.from({ length: 24 }, randomGlyph);
    void flipOne(plate, Math.round(index * stagger), glyphs, isCancelled);
  });
  return {
    cancel() {
      cancelled = true;
    },
  };
}

/**
 * Second half, and the whole flip when nothing preceded it: every letter plate
 * steps through a few random glyphs and lands on the glyph the page now
 * carries in data-char, so the words of the new language assemble in place.
 * Stamped plates turn over once. Bounded by MAX_TOTAL_MS (WCAG 2.2.2).
 */
export async function runBoardFlip(root: Document): Promise<void> {
  const letters = letterPlates(root);
  const stamps = stampPlates(root);
  const stagger = staggerFor(letters.length);
  const never = () => false;
  await Promise.all([
    ...letters.map((plate, index) => {
      const steps = 2 + Math.floor(Math.random() * 3);
      const glyphs = [...Array.from({ length: steps }, randomGlyph), finalGlyph(plate)];
      return flipOne(plate, Math.round(index * stagger), glyphs, never);
    }),
    ...stamps.map((plate, index) =>
      flipOne(plate, Math.round(index * STAGGER_MS * 4), [], never),
    ),
  ]);
}
