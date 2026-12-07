
import {
  FiArrowUpRight,
  FiClock,
  FiMapPin,
  FiUsers,
  FiShoppingBag,
} from "react-icons/fi";

import BookingLink from "./BookingLink";

const time = (v) => {
  if (!v) return "";

  const [h, m] = v.split(":");
  const n = Number(h);

  if (
    !Number.isInteger(n) ||
    n < 0 ||
    n > 23 ||
    !/^\d{2}$/.test(m || "") ||
    Number(m) > 59
  ) {
    return v;
  }

  return `${n % 12 || 12}:${m} ${n >= 12 ? "PM" : "AM"}`;
};

const date = (v) => {
  if (!v) {
    return {
      day: "--",
      month: "Date TBA",
      weekday: "",
      year: "",
    };
  }

  const d = new Date(`${v}T00:00:00+06:00`);

  if (Number.isNaN(d.getTime())) {
    return {
      day: "",
      month: v,
      weekday: "",
      year: "",
    };
  }

  return {
    day: d.toLocaleDateString("en-GB", {
      day: "2-digit",
      timeZone: "Asia/Dhaka",
    }),

    month: d.toLocaleDateString("en-GB", {
      month: "short",
      timeZone: "Asia/Dhaka",
    }),

    weekday: d.toLocaleDateString("en-GB", {
      weekday: "long",
      timeZone: "Asia/Dhaka",
    }),

    year: d.toLocaleDateString("en-GB", {
      year: "numeric",
      timeZone: "Asia/Dhaka",
    }),
  };
};

const money = (v) =>
  v == null || !Number.isFinite(Number(v))
    ? null
    : `৳${Number(v).toLocaleString("en-BD")}`;

export default function ShowtimeList({ showtimes = [] }) {
  const sorted = [...showtimes].sort((a, b) =>
    String(a.startsAt || "").localeCompare(String(b.startsAt || ""))
  );

  return (
    <div className="space-y-2">
      {sorted.map((s) => {
        const single = money(s.prices?.single?.total);
        const double = money(s.prices?.double?.total);
        const sale = s.status === "on_sale";
        const showDate = date(s.date);

        return (
          <article
            key={s.id}
            className="rounded-xl border border-white/10 bg-[#111d2c] p-3 transition hover:border-blue-500/30"
          >
            {/* Date and Status */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-12 min-w-12 flex-col items-center justify-center rounded-lg border border-blue-400/30 bg-blue-500/15 px-2">
                  <span className="text-xl font-black leading-none text-blue-300">
                    {showDate.day}
                  </span>

                  <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-blue-200">
                    {showDate.month}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-bold text-white">
                    {showDate.weekday || "Screening date"}
                  </p>

                  <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                    {showDate.year}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  sale
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-white/5 text-slate-500"
                }`}
              >
                {sale
                  ? "AVAILABLE"
                  : s.status?.replaceAll("_", " ") || "UNAVAILABLE"}
              </span>
            </div>

            {/* Showtime and Prices */}
            <div className="mt-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xl font-black text-white">
                  <FiClock
                    className="mr-1 inline text-blue-400"
                    size={16}
                  />
                  {s.time ? time(s.time) : "Time TBA"}
                </p>

                <p className="mt-1 text-[11px] text-slate-500">
                  <FiMapPin className="mr-1 inline" />
                  {s.hall || "Cinema Hall"}
                </p>
              </div>

              <div className="flex gap-2 text-right">
                {single && (
                  <div className="rounded-lg bg-blue-500/10 px-2.5 py-2">
                    <p className="text-[9px] text-blue-300">
                      Single
                    </p>

                    <p className="text-sm font-bold text-white">
                      {single}
                    </p>
                  </div>
                )}

                {double && (
                  <div className="rounded-lg bg-indigo-500/10 px-2.5 py-2">
                    <p className="text-[9px] text-indigo-300">
                      Double
                    </p>

                    <p className="text-sm font-bold text-white">
                      {double}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Available Seats */}
            {s.seatsAvailable != null && (
              <p className="mt-3 text-[10px] text-slate-500">
                <FiUsers className="mr-1 inline" />
                {s.seatsAvailable} seats available
              </p>
            )}

            {/* Booking Button */}
            {sale && s.bookingUrl && (
              <BookingLink
                href={s.bookingUrl}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500"
              >
                <FiShoppingBag />
                Book Now
                <FiArrowUpRight />
              </BookingLink>
            )}
          </article>
        );
      })}
    </div>
  );
}
