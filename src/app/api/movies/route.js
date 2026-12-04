import { NextResponse } from "next/server";

export const runtime = "nodejs";

const API_URL =
  process.env.TICKIFY_API_URL ||
  "https://checkpoint.tickify.live/api/public/v1/movies";

const TICKIFY_ORIGIN = "https://checkpoint.tickify.live";

function safeTickifyUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.origin !== TICKIFY_ORIGIN) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function normalizeMovie(movie) {
  if (!movie || typeof movie !== "object") return null;

  return {
    id: String(movie.id ?? ""),
    slug: String(movie.slug ?? ""),
    title: String(movie.title ?? "Untitled movie"),
    synopsis: String(movie.synopsis ?? ""),
    rating: String(movie.rating ?? ""),
    language: String(movie.language ?? ""),
    genre: String(movie.genre ?? ""),
    runtimeMinutes: Number(movie.runtimeMinutes) || null,
    trailerUrl: movie.trailerUrl || null,
    poster: {
      url: safeTickifyUrl(movie.poster?.url),
      width: Number(movie.poster?.width) || null,
      height: Number(movie.poster?.height) || null,
    },
    banner: {
      url: safeTickifyUrl(movie.banner?.url),
      width: Number(movie.banner?.width) || null,
      height: Number(movie.banner?.height) || null,
    },
    bookingUrl: safeTickifyUrl(movie.bookingUrl),
    showtimes: Array.isArray(movie.showtimes)
      ? movie.showtimes.map((showtime) => ({
          id: String(showtime.id ?? ""),
          startsAt: showtime.startsAt ?? null,
          date: showtime.date ?? "",
          time: showtime.time ?? "",
          hall: showtime.hall ?? "",
          status: showtime.status ?? "",
          seatsAvailable:
            Number.isFinite(Number(showtime.seatsAvailable))
              ? Number(showtime.seatsAvailable)
              : null,
          prices: showtime.prices ?? null,
          bookingUrl: safeTickifyUrl(showtime.bookingUrl),
        }))
      : [],
  };
}

export async function GET() {
  const apiKey = process.env.TICKIFY_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { success: false, message: "Movie service is not configured." },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-API-Key": apiKey,
      },
      next: { revalidate: 120 },
    });

    if (!response.ok) {
      console.error("Tickify API returned status:", response.status);
      return NextResponse.json(
        { success: false, message: "Unable to load movies right now." },
        { status: 502 }
      );
    }

    const payload = await response.json();

    if (!payload || !Array.isArray(payload.movies)) {
      console.error("Tickify API returned an unexpected response shape.");
      return NextResponse.json(
        { success: false, message: "Movie data is temporarily unavailable." },
        { status: 502 }
      );
    }

    const movies = payload.movies.map(normalizeMovie).filter(Boolean);

    return NextResponse.json({
      success: true,
      version: payload.version ?? null,
      venue: payload.venue ?? "The Checkpoint",
      timezone: payload.timezone ?? "Asia/Dhaka",
      currency: payload.currency ?? "BDT",
      generatedAt: payload.generatedAt ?? null,
      movies,
    });
  } catch (error) {
    console.error("Tickify movie fetch failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to connect to the movie service." },
      { status: 502 }
    );
  }
}
