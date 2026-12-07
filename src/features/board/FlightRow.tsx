import { Link } from "@/i18n/navigation";
import { FlapText } from "./FlapText";

export type FlightStatus = "departing" | "scheduled" | "arrived";

type Props = {
  href: string;
  number: string;
  name: string;
  duration?: string;
  status: FlightStatus;
  statusLabel: string;
  locale: string;
};

const STATUS_TONE: Record<FlightStatus, "amber" | "flap" | "done"> = {
  departing: "amber",
  scheduled: "flap",
  arrived: "done",
};

/**
 * One departure: the whole row is the link to the lesson. The number, time and
 * status are stamped plates (one plate each, as on the sketch); the name is
 * set letter by letter on wide screens and as one strip on narrow ones. The
 * accessible name is the visible text in reading order.
 */
export function FlightRow({
  href,
  number,
  name,
  duration,
  status,
  statusLabel,
  locale,
}: Props) {
  const tone = STATUS_TONE[status];
  return (
    <li className="flight-row" data-status={status}>
      <Link href={href} className="flight-row__link">
        <span className="flight-row__cell flight-row__cell--number">
          <span className="flap-strip flap-strip--number">{number}</span>
        </span>
        <span className="flight-row__cell flight-row__cell--name">
          <span className="flight-row__plates">
            <FlapText text={name} locale={locale} size="md" />
          </span>
          <span className="flight-row__strip flap-strip">
            <span aria-hidden="true">{name}</span>
            <span className="sr-only">{name}</span>
          </span>
        </span>
        <span className="flight-row__cell flight-row__cell--time">
          {duration ? (
            <span className="flap-strip flap-strip--time">{duration}</span>
          ) : null}
        </span>
        <span className="flight-row__cell flight-row__cell--status">
          <span className="flap-strip flap-strip--status" data-tone={tone}>
            {statusLabel}
          </span>
        </span>
      </Link>
    </li>
  );
}
