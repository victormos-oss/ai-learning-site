"use client";

import { useTranslations } from "next-intl";
import { lessonStatus, type LessonStatus } from "./selectors";
import { useProgress } from "./store";

type Props = { lessonKey: string; className?: string };

/* The same plate as on the board: cream at rest, worn cream before a start, amber when done. */
const TONE: Record<LessonStatus, string> = {
  completed: "bg-amber text-amber-ink",
  started: "bg-flap text-flap-ink",
  new: "bg-flap-done text-flap-done-ink",
};

/**
 * The board's status plate as a small stamp with the lesson status as text.
 * On the server and before hydration it shows "not started", then updates
 * without moving the layout.
 */
export function LessonStatusBadge({ lessonKey, className = "" }: Props) {
  const t = useTranslations("progress");
  const { state } = useProgress();
  const status = lessonStatus(state, lessonKey);

  return (
    <span
      data-status={status}
      className={`inline-block rounded-flap px-1.5 py-px align-middle font-board text-xs font-bold tracking-wider uppercase shadow-[0_2px_0_var(--flap-slit)] ${TONE[status]} ${className}`}
    >
      {t(`status.${status}`)}
    </span>
  );
}
