import type { Shuffle } from "./flip-dom";

/*
 * Hand-off between the language flag (which starts the shuffle and navigates)
 * and the board that mounts for the new language (which lands the plates).
 * Module state is enough: both sides live in the same client bundle and the
 * navigation is a soft one.
 */
let pending: Shuffle | null = null;

export function markArrival(shuffle: Shuffle): void {
  pending?.cancel();
  pending = shuffle;
}

/** Returns the shuffle to cancel, or null when the page was not reached by the flag. */
export function takeArrival(): Shuffle | null {
  const current = pending;
  pending = null;
  return current;
}
