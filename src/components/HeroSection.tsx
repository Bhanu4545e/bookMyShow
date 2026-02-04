import { Play, Star, Clock, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Movie } from "@/hooks/useMovies";
import BookingModal from "./BookingModal";

interface HeroSectionProps {
  movies: Movie[];
}

const HeroSection = ({ movies }: HeroSectionProps) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showBooking, setShowBooking] = useState(false);

  const featuredMovies = movies.filter((m) => m.availability === "available").slice(0, 3);

  useEffect(() => {
    if (featuredMovies.length === 0) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredMovies.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [featuredMovies.length]);

  if (featuredMovies.length === 0) {
    return (
      <section className="h-[60vh] min-h-[400px] flex items-center justify-center bg-secondary/20">
        <p className="text-muted-foreground">Loading featured movies...</p>
      </section>
    );
  }

  const movie = featuredMovies[currentSlide];

  return (
    <>
      <section className="relative h-[85vh] min-h-[600px] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          {featuredMovies.map((m, index) => (
            <div
              key={m.id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? "opacity-100" : "opacity-0"
              }`}
            >
              <img
                src={m.backdrop_url || m.poster_url || ""}
                alt={m.title}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50" />
        </div>

        {/* Content */}
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl pt-20">
            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-4">
              {movie.genres.map((genre) => (
                <span
                  key={genre}
                  className="px-3 py-1 text-xs font-medium bg-primary/20 text-primary rounded-full border border-primary/30"
                >
                  {genre}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4 leading-tight">
              {movie.title}
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-muted-foreground mb-6 font-light line-clamp-2">
              {movie.description}
            </p>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-6 mb-8 text-sm">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                <span className="text-foreground font-semibold">{movie.rating}/10</span>
              </div>
              {movie.duration && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{movie.duration}</span>
                </div>
              )}
              {movie.release_date && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{movie.release_date}</span>
                </div>
              )}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button 
                size="lg" 
                className="gap-2 text-base px-8"
                onClick={() => setShowBooking(true)}
              >
                <Play className="w-5 h-5 fill-current" />
                Book Tickets
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8 border-muted-foreground/30 hover:bg-secondary">
                Watch Trailer
              </Button>
            </div>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {featuredMovies.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "w-8 bg-primary"
                  : "bg-muted-foreground/50 hover:bg-muted-foreground"
              }`}
            />
          ))}
        </div>
      </section>

      <BookingModal
        movie={movie}
        isOpen={showBooking}
        onClose={() => setShowBooking(false)}
      />
    </>
  );
};

export default HeroSection;
