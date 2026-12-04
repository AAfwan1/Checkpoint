import MovieCatalog from "../../components/movies/MovieCatalog";

export const metadata = {
  title: "Movies & Showtimes | The Checkpoint Dhaka",
  description: "Explore current movies and book cinema tickets at The Checkpoint Dhaka.",
};

export default function Movie() {
  return (
    <main className="min-h-screen bg-[#030712] px-4 pb-10 pt-24 text-white md:px-8 md:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
            The Checkpoint Cinema
          </p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Now Showing</h1>
          <p className="mt-3 max-w-2xl text-slate-400">
            Explore movies, check showtimes and book your tickets.
          </p>
        </div>
        <MovieCatalog />
      </div>
    </main>
  );
}
