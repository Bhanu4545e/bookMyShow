import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import MovieSection from "@/components/MovieSection";
import Footer from "@/components/Footer";
import { useMovies } from "@/hooks/useMovies";
import { Loader2 } from "lucide-react";

const Index = () => {
  const { availableMovies, comingSoonMovies, topRatedMovies, loading, error } = useMovies();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection movies={availableMovies} />
        <MovieSection
          title="Now Showing"
          subtitle="Currently in theaters near you"
          movies={availableMovies}
        />
        <MovieSection
          title="Coming Soon"
          subtitle="Upcoming movies to look forward to"
          movies={comingSoonMovies}
        />
        <MovieSection
          title="Top Rated"
          subtitle="Critically acclaimed masterpieces"
          movies={topRatedMovies}
        />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
