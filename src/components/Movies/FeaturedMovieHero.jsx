
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiClock,
  FiFilm,
  FiShoppingBag,
  FiRefreshCw,
} from "react-icons/fi";

import { useMovies } from "../../hooks/useMovies";
import BookingLink from "./BookingLink";

export default function FeaturedMovieHero() {
  const { movies = [], loading, refresh } = useMovies();

  const [activeSlide, setActiveSlide] = useState(0);

  const slides = useMemo(
    () =>
      movies.filter(
        (movie) => movie.banner?.url || movie.poster?.url
      ),
    [movies]
  );

  const featured = slides[activeSlide];

  useEffect(() => {
    setActiveSlide(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;

    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const changeSlide = (direction) => {
    if (!slides.length) return;

    setActiveSlide(
      (current) =>
        (current + direction + slides.length) % slides.length
    );
  };

  const bookingUrl =
    featured?.showtimes?.find(
      (showtime) =>
        showtime.status === "on_sale" &&
        showtime.bookingUrl
    )?.bookingUrl || featured?.bookingUrl;

  return (
    <section className="px-4 pt-24 md:px-8 bg-[#030712] text-white">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-white/10 bg-[#07101D]">

        {featured ? (
          <>
            {/* Background image */}
            <div className="absolute inset-0">
              <img
                key={featured.id}
                src={featured.banner?.url || featured.poster?.url}
                alt={featured.title}
                className="h-full w-full object-cover opacity-30 transition-opacity duration-700"
              />

              <div className="absolute inset-0 bg-gradient-to-r from-[#030712] via-[#030712]/90 to-[#030712]/30" />

              <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-transparent to-transparent" />
            </div>

            {/* Hero content */}
            <div className="relative grid min-h-[460px] items-center gap-10 px-6 py-14 sm:px-10 md:grid-cols-[1fr_220px] md:px-14">

              <div className="max-w-2xl">

                <div className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                  <FiFilm size={17} />
                  Featured Movie
                </div>

                <h2 className="text-4xl font-black leading-tight text-white sm:text-5xl md:text-6xl">
                  {featured.title}
                </h2>

                {/* Movie information */}
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300">
                  {featured.genre && (
                    <span>{featured.genre}</span>
                  )}

                  {featured.rating && (
                    <span>{featured.rating}</span>
                  )}

                  {featured.language && (
                    <span>{featured.language}</span>
                  )}

                  {featured.runtimeMinutes && (
                    <span className="inline-flex items-center gap-1.5">
                      <FiClock size={15} />
                      {featured.runtimeMinutes} min
                    </span>
                  )}
                </div>

                {/* Synopsis */}
                <p className="mt-6 line-clamp-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                  {featured.synopsis ||
                    "Discover this movie at The Checkpoint Cinema."}
                </p>

                {/* Booking button */}
                <div className="mt-9 flex flex-wrap items-center gap-4">
                  {bookingUrl ? (
                    <BookingLink
                      href="https://checkpoint.tickify.live/"
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500"
                    >
                      <FiShoppingBag size={17} />
                      Book Tickets
                    </BookingLink>
                  ) : (
                    <span className="rounded-xl bg-white/10 px-5 py-3 text-sm text-slate-300">
                      Booking unavailable
                    </span>
                  )}
                </div>
              </div>

              {/* Movie poster */}
              <div className="hidden justify-center md:flex">
                <img
                  src={featured.poster?.url || featured.banner?.url}
                  alt={featured.title}
                  className="aspect-[2/3] w-full max-w-[210px] rounded-2xl border border-white/20 object-cover shadow-2xl shadow-black/50"
                />
              </div>

              {/* Slider controls */}
              {slides.length > 1 && (
                <div className="absolute bottom-6 right-6 flex items-center gap-3">

                  <button
                    type="button"
                    onClick={() => changeSlide(-1)}
                    aria-label="Previous movie"
                    className="rounded-full border border-white/20 bg-black/40 p-3 text-white transition hover:bg-white/15"
                  >
                    <FiArrowLeft size={18} />
                  </button>

                  <span className="min-w-12 text-center text-xs font-medium text-white">
                    {activeSlide + 1} / {slides.length}
                  </span>

                  <button
                    type="button"
                    onClick={() => changeSlide(1)}
                    aria-label="Next movie"
                    className="rounded-full border border-white/20 bg-black/40 p-3 text-white transition hover:bg-white/15"
                  >
                    <FiArrowRight size={18} />
                  </button>

                </div>
              )}
            </div>
          </>
        ) : (
          /* Empty / loading state */
          <div className="flex min-h-[360px] flex-col items-center justify-center px-6 py-16 text-center">

            <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-5 text-blue-400">
              <FiFilm size={36} />
            </div>

            <h2 className="text-3xl font-bold text-white">
              {loading ? "Discovering Movies" : "No Movies Available"}
            </h2>

            <p className="mt-3 max-w-md text-sm leading-7 text-slate-400">
              {loading
                ? "We're loading the latest movies and showtimes. Please wait."
                : "There are no movies to display right now. Check back soon for upcoming screenings."}
            </p>

            {!loading && (
              <button
                type="button"
                onClick={refresh}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                <FiRefreshCw size={16} />
                Try Again
              </button>
            )}

          </div>
        )}

      </div>
    </section>
  );
}
