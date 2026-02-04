import { Star, Heart } from "lucide-react";
import { useState } from "react";

interface MovieCardProps {
  title: string;
  poster: string;
  rating: number;
  votes: string;
  genres: string[];
  language: string;
}

const MovieCard = ({ title, poster, rating, votes, genres, language }: MovieCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="group relative cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-card">
        <img
          src={poster}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Like Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsLiked(!isLiked);
          }}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
            isLiked
              ? "bg-primary text-primary-foreground"
              : "bg-background/60 backdrop-blur-sm text-foreground hover:bg-background/80"
          }`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
        </button>

        {/* Rating Badge */}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg px-3 py-2">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-foreground font-semibold text-sm">{rating}/10</span>
            <span className="text-muted-foreground text-xs">{votes} Votes</span>
          </div>
        </div>

        {/* Book Now Overlay */}
        <div
          className={`absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm transition-opacity duration-300 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <button className="px-6 py-2 bg-primary text-primary-foreground font-semibold rounded-lg transform transition-transform duration-300 hover:scale-105">
            Book Now
          </button>
        </div>
      </div>

      {/* Movie Info */}
      <div className="mt-4 space-y-2">
        <h3 className="text-foreground font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-1">
          {genres.join(" • ")}
        </p>
        <p className="text-muted-foreground/70 text-xs">{language}</p>
      </div>
    </div>
  );
};

export default MovieCard;
