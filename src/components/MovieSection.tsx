import { ChevronRight } from "lucide-react";
import MovieCard from "./MovieCard";
import { Movie } from "@/hooks/useMovies";

interface MovieSectionProps {
  title: string;
  subtitle?: string;
  movies: Movie[];
}

const MovieSection = ({ title, subtitle, movies }: MovieSectionProps) => {
  if (movies.length === 0) return null;

  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">{title}</h2>
            {subtitle && (
              <p className="text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <a
            href="#"
            className="flex items-center gap-1 text-primary font-medium hover:underline text-sm"
          >
            See All
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {/* Movies Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default MovieSection;
