import { Star, Heart } from "lucide-react";
import { useState } from "react";
import { Movie } from "@/hooks/useMovies";
import { usePreferences } from "@/hooks/usePreferences";
import { useAuth } from "@/contexts/AuthContext";
import BookingModal from "./BookingModal";

interface MovieCardProps {
  movie: Movie;
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const { user } = useAuth();
  const { isLiked, toggleLike } = usePreferences();
  
  const liked = isLiked(movie.id);
  const isAvailable = movie.availability === "available";

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (user) {
      toggleLike(movie.id);
    }
  };

  const handleBookNow = () => {
    if (isAvailable) {
      setShowBooking(true);
    }
  };

  return (
    <>
      <div
        className="group relative cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Poster Container */}
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-card">
          <img
            src={movie.poster_url || "/placeholder.svg"}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />

          {/* Availability Badge */}
          {movie.availability !== "available" && (
            <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-secondary/90 backdrop-blur-sm text-xs font-medium text-foreground">
              {movie.availability === "coming_soon" ? "Coming Soon" : "Sold Out"}
            </div>
          )}

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Like Button */}
          {user && (
            <button
              onClick={handleLike}
              className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                liked
                  ? "bg-primary text-primary-foreground"
                  : "bg-background/60 backdrop-blur-sm text-foreground hover:bg-background/80"
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
            </button>
          )}

          {/* Rating Badge */}
          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg px-3 py-2">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="text-foreground font-semibold text-sm">
                {movie.rating > 0 ? `${movie.rating}/10` : "N/A"}
              </span>
              <span className="text-muted-foreground text-xs">{movie.votes}</span>
            </div>
          </div>

          {/* Book Now Overlay */}
          {isAvailable && (
            <div
              className={`absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm transition-opacity duration-300 ${
                isHovered ? "opacity-100" : "opacity-0"
              }`}
            >
              <button 
                onClick={handleBookNow}
                className="px-6 py-2 bg-primary text-primary-foreground font-semibold rounded-lg transform transition-transform duration-300 hover:scale-105"
              >
                Book Now
              </button>
            </div>
          )}
        </div>

        {/* Movie Info */}
        <div className="mt-4 space-y-2">
          <h3 className="text-foreground font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-1">
            {movie.genres.join(" • ")}
          </p>
          <p className="text-muted-foreground/70 text-xs">{movie.language}</p>
        </div>
      </div>

      <BookingModal
        movie={movie}
        isOpen={showBooking}
        onClose={() => setShowBooking(false)}
      />
    </>
  );
};

export default MovieCard;
