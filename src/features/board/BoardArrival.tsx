"use client";

import { useLayoutEffect } from "react";
import { takeArrival } from "./arrival";
import { runBoardFlip } from "./flip-dom";

type Props = { locale: string };

/**
 * Lands the plates after a language switch: the shuffle started by the flag
 * is cancelled before paint and every plate flips onto the glyph of the new
 * language. Renders nothing; does nothing on a plain page load.
 */
export function BoardArrival({ locale }: Props) {
  useLayoutEffect(() => {
    const shuffle = takeArrival();
    if (!shuffle) return;
    shuffle.cancel();
    void runBoardFlip(document);
  }, [locale]);
  return null;
}
