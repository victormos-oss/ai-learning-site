"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/i18n/routing";
import { markArrival } from "./arrival";
import { startBoardShuffle } from "./flip-dom";

/**
 * The language switch: three plates. Clicking one sets every letter plate on
 * the page turning, navigates, and the board of the new language lands the
 * plates on its own words (see BoardArrival). Without JavaScript or with
 * reduced motion it is a plain link.
 */
export function LanguageFlag() {
  const t = useTranslations("landing");
  const current = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState<Locale | null>(null);

  useEffect(() => {
    busy.current = false;
  }, [current]);

  const onSelect = (locale: Locale) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (locale === current || busy.current) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return; // let the link navigate
    event.preventDefault();
    busy.current = true;
    setPending(locale);
    const hasBoard = document.querySelector(".flap[data-char]") !== null;
    if (hasBoard) markArrival(startBoardShuffle(document));
    router.replace(pathname, { locale });
  };

  return (
    <nav aria-label={t("language")}>
      <ul className="flex items-center gap-1.5">
        {LOCALES.map((locale) => {
          const isCurrent = locale === current;
          const isPending = pending === locale && pending !== current;
          const tone = isCurrent || isPending ? "amber" : "flap";
          return (
            <li key={locale}>
              <Link
                href={pathname}
                locale={locale}
                lang={locale}
                hrefLang={locale}
                aria-current={isCurrent ? "true" : undefined}
                aria-label={`${locale.toUpperCase()}: ${LOCALE_LABELS[locale]}`}
                onClick={onSelect(locale)}
                className="flap flap--link"
                data-tone={tone}
                data-flap-row={locale}
              >
                {locale}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
