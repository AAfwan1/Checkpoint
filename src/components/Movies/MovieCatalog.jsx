
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiClock,
  FiFilm,
  FiSearch,
  FiShoppingBag,
  FiRefreshCw,
} from "react-icons/fi";

import { useMovies } from "../../hooks/useMovies";
import MovieCard from "./MovieCard";
import BookingLink from "./BookingLink";

export default function MovieCatalog() {
  const { movies = [], loading, error, refresh } = useMovies();

  const [activeSlide, setActiveSlide] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");

  const slides = useMemo(
    () =>
      movies.filter(
        (movie) => movie.banner?.url || movie.poster?.url
      ),
    [movies]
  );

  const genres = useMemo(
    () => [
      "All",
      ...new Set(
        movies.map((movie) => movie.genre).filter(Boolean)
      ),
    ],
    [movies]
  );

  const filteredMovies = useMemo(() => {
    const query = search.trim().toLowerCase();

    return movies.filter((movie) => {
      const matchesSearch =
        !query ||
        movie.title?.toLowerCase().includes(query) ||
        movie.genre?.toLowerCase().includes(query) ||
        movie.language?.toLowerCase().includes(query);

      const matchesGenre =
        selectedGenre === "All" ||
        movie.genre === selectedGenre;

      return matchesSearch && matchesGenre;
    });
  }, [movies, search, selectedGenre]);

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
    <div className="space-y-14">
      {/* Featured movie slider */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#07101D]">
        {featured ? (
          <>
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

            <div className="relative grid min-h-[460px] items-center gap-10 px-6 py-14 sm:px-10 md:grid-cols-[1fr_220px] md:px-14">
              <div className="max-w-2xl">
                <div className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                  <FiFilm size={17} />
                  Featured Movie
                </div>

                <h2 className="text-4xl font-black leading-tight text-white sm:text-5xl md:text-6xl">
                  {featured.title}
                </h2>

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

                <p className="mt-6 line-clamp-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                  {featured.synopsis ||
                    "Discover this movie at The Checkpoint Cinema."}
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  {bookingUrl ? (
                    <BookingLink
                      href={bookingUrl}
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

              <div className="hidden justify-center md:flex">
                <img
                  src={featured.poster?.url || featured.banner?.url}
                  alt={featured.title}
                  className="aspect-[2/3] w-full max-w-[210px] rounded-2xl border border-white/20 object-cover shadow-2xl shadow-black/50"
                />
              </div>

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
      </section>

      {/* Movie catalog */}
      <section id="all-movies" className="scroll-mt-28">
        <div className="mb-7 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Cinema Collection
            </p>

            <h2 className="mt-2 text-3xl font-bold text-white">
              Now Showing
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Find your movie and explore available showtimes.
            </p>
          </div>

          <div className="relative w-full md:max-w-xs">
            <FiSearch
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search movies..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
            />
          </div>
        </div>

        {genres.length > 1 && (
          <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
            {genres.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenre(genre)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${
                  selectedGenre === genre
                    ? "border-blue-500 bg-blue-600 text-white"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
            <span>Unable to load movies. Please try again.</span>

            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-2 underline"
            >
              <FiRefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[420px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]"
              />
            ))}
          </div>
        ) : filteredMovies.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
            <FiSearch className="mx-auto text-3xl text-slate-500" />

            <h3 className="mt-4 text-lg font-semibold text-white">
              No matching movies
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Try another search or select a different genre.
            </p>
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="rounded-3xl border border-blue-500/20 bg-gradient-to-r from-blue-950/60 to-[#07101D] px-6 py-10 text-center sm:px-10">
        <FiCalendar className="mx-auto text-3xl text-blue-400" />

        <h2 className="mt-4 text-2xl font-bold text-white">
          Your Next Movie Night Starts Here
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-400">
          Explore the latest screenings and book your cinema experience at The Checkpoint.
        </p>
      </section>
    </div>
  );
}
