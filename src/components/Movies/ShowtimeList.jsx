
import {
  FiArrowUpRight,
  FiClock,
  FiCalendar,
  FiMapPin,
  FiUsers,
  FiShoppingBag,
} from "react-icons/fi";

import BookingLink from "./BookingLink";

function formatDate(date) {
  if (!date) return "";

  const parsed = new Date(`${date}T00:00:00+06:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dhaka",
  }).format(parsed);
}

function money(value) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return null;
  }

  return `৳${Number(value).toLocaleString("en-BD")}`;
}

export default function ShowtimeList({ showtimes = [] }) {
  const sorted = [...showtimes].sort((a, b) =>
    String(a.startsAt || "").localeCompare(String(b.startsAt || ""))
  );

  return (
    <div className="space-y-4">
      {sorted.map((showtime) => {
        const singlePrice = money(showtime.prices?.single?.total);
        const doublePrice = money(showtime.prices?.double?.total);
        const onSale = showtime.status === "on_sale";

        return (
          <div
            key={showtime.id}
            className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.025] transition duration-300 hover:border-blue-500/25 hover:bg-white/[0.04]"
          >
            {/* Showtime header */}
            <div className="flex items-start justify-between gap-3 p-4 pb-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-white">
                    <FiClock size={15} className="text-blue-400" />
                    {showtime.time || "Time TBA"}
                  </span>

                  {showtime.date && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <FiCalendar size={13} />
                      {formatDate(showtime.date)}
                    </span>
                  )}
                </div>

                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <FiMapPin size={13} />
                  {showtime.hall || "Cinema Hall"}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                  onSale
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                    : "border-white/10 bg-slate-700/50 text-slate-400"
                }`}
              >
                {onSale
                  ? "On Sale"
                  : showtime.status?.replaceAll("_", " ") || "Unavailable"}
              </span>
            </div>

            {/* Highlighted prices */}
            {(singlePrice || doublePrice) && (
              <div className="mx-4 mb-3 grid grid-cols-2 gap-3">
                {singlePrice && (
                  <div className="rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/15 to-blue-500/[0.04] p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-300">
                      <FiShoppingBag size={13} />
                      Single
                    </div>

                    <p className="mt-2 text-xl font-black tracking-tight text-white">
                      {singlePrice}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                      1 ticket
                    </p>
                  </div>
                )}

                {doublePrice && (
                  <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/15 to-indigo-500/[0.04] p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                      <FiUsers size={13} />
                      Double
                    </div>

                    <p className="mt-2 text-xl font-black tracking-tight text-white">
                      {doublePrice}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                      2 tickets
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Available seats */}
            {showtime.seatsAvailable !== null &&
              showtime.seatsAvailable !== undefined && (
                <div className="mx-4 mb-3 flex items-center gap-2 text-xs text-slate-400">
                  <FiUsers size={14} />
                  <span>
                    {showtime.seatsAvailable > 0
                      ? `${showtime.seatsAvailable} seats available`
                      : "No seats available"}
                  </span>
                </div>
              )}

            {/* Booking button */}
            {onSale && showtime.bookingUrl && (
              <div className="border-t border-white/[0.07] p-3">
                <BookingLink
                  href={showtime.bookingUrl}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-500/30 bg-blue-600/15 py-3 text-xs font-bold text-blue-300 transition-all hover:border-blue-500 hover:bg-blue-600 hover:text-white"
                >
                  <FiShoppingBag size={15} />
                  Book From Tickify
                  <FiArrowUpRight size={15} />
                </BookingLink>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
