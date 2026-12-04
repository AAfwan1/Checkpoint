
import {
  FiArrowUpRight,
  FiClock,
  FiFilm,
  FiGlobe,
  FiCalendar,
} from "react-icons/fi";

import ShowtimeList from "./ShowtimeList";
import BookingLink from "./BookingLink";

export default function MovieCard({ movie }) {
  const showtimes = movie.showtimes || [];

  const available = showtimes.filter(
    (showtime) => showtime.status === "on_sale"
  ).length;

  const image = movie.banner?.url || movie.poster?.url;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b1422] transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-2xl hover:shadow-blue-950/30">

      {/* Movie image */}
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-900">
        {image ? (
          <img
            src={image}
            alt={`${movie.title} movie artwork`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-slate-500">
            <FiFilm size={34} />
            <span className="text-xs">No image available</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1422] via-[#0b1422]/10 to-black/30" />

        {/* Genre */}
        <div className="absolute left-4 top-4">
          <span className="rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            {movie.genre || "Cinema"}
          </span>
        </div>

        {/* Rating */}
        {movie.rating && (
          <div className="absolute right-4 top-4 rounded-lg border border-white/10 bg-black/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
            {movie.rating}
          </div>
        )}

        {/* Movie title */}
        <div className="absolute bottom-4 left-5 right-5">
          <h3 className="line-clamp-2 text-2xl font-black tracking-tight text-white">
            {movie.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
            {movie.language && (
              <span className="inline-flex items-center gap-1.5">
                <FiGlobe size={13} />
                {movie.language}
              </span>
            )}

            {movie.runtimeMinutes && (
              <span className="inline-flex items-center gap-1.5">
                <FiClock size={13} />
                {movie.runtimeMinutes} min
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Movie details */}
      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-2 min-h-[48px] text-sm leading-6 text-slate-400">
          {movie.synopsis ||
            "Experience this movie at The Checkpoint Cinema."}
        </p>

        {/* Showtime information */}
        <div className="mb-5 mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Showtimes
            </p>

            <p className="mt-1 text-sm font-semibold text-white">
              {showtimes.length} {showtimes.length === 1 ? "showtime" : "showtimes"}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
              available
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                : "border-white/10 bg-slate-500/10 text-slate-400"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                available ? "bg-emerald-400" : "bg-slate-500"
              }`}
            />
            {available ? `${available} On Sale` : "Coming Soon"}
          </span>
        </div>

        {/* Showtimes */}
        <div className="mt-auto border-t border-white/[0.08] pt-4">
          {showtimes.length > 0 ? (
            <ShowtimeList showtimes={showtimes} />
          ) : movie.bookingUrl ? (
            <BookingLink
              href={movie.bookingUrl}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              <FiCalendar size={16} />
              View Movie & Book
              <FiArrowUpRight size={16} />
            </BookingLink>
          ) : (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] py-3.5 text-sm text-slate-500">
              <FiFilm size={16} />
              No showtimes available
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
