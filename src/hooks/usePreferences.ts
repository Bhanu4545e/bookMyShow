import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface UserPreference {
  id: string;
  user_id: string;
  movie_id: string;
  liked: boolean;
  watchlist: boolean;
}

export const usePreferences = () => {
  const [preferences, setPreferences] = useState<UserPreference[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchPreferences = async () => {
    if (!user) {
      setPreferences([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", user.id);

      if (error) throw error;
      setPreferences(data as UserPreference[]);
    } catch (err) {
      console.error("Failed to fetch preferences:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreferences();
  }, [user]);

  const toggleLike = async (movieId: string) => {
    if (!user) return;

    const existing = preferences.find((p) => p.movie_id === movieId);

    try {
      if (existing) {
        const { error } = await supabase
          .from("user_preferences")
          .update({ liked: !existing.liked })
          .eq("id", existing.id);

        if (error) throw error;
        setPreferences(
          preferences.map((p) =>
            p.id === existing.id ? { ...p, liked: !p.liked } : p
          )
        );
      } else {
        const { data, error } = await supabase
          .from("user_preferences")
          .insert({
            user_id: user.id,
            movie_id: movieId,
            liked: true,
            watchlist: false,
          })
          .select()
          .single();

        if (error) throw error;
        setPreferences([...preferences, data as UserPreference]);
      }
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const isLiked = (movieId: string) => {
    return preferences.find((p) => p.movie_id === movieId)?.liked ?? false;
  };

  return {
    preferences,
    loading,
    toggleLike,
    isLiked,
    refetch: fetchPreferences,
  };
};
