import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Movie {
  id: string;
  title: string;
  description: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  rating: number;
  votes: string;
  duration: string | null;
  release_date: string | null;
  genres: string[];
  language: string;
  availability: "available" | "coming_soon" | "sold_out";
  ticket_price: number;
  created_at: string;
  updated_at: string;
}

export const useMovies = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMovies = async () => {
    try {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMovies(data as Movie[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch movies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();

    // Set up real-time subscription
    const channel = supabase
      .channel("movies-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "movies" },
        () => {
          fetchMovies();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const availableMovies = movies.filter((m) => m.availability === "available");
  const comingSoonMovies = movies.filter((m) => m.availability === "coming_soon");
  const topRatedMovies = [...movies]
    .filter((m) => m.rating > 0)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6);

  return {
    movies,
    availableMovies,
    comingSoonMovies,
    topRatedMovies,
    loading,
    error,
    refetch: fetchMovies,
  };
};
