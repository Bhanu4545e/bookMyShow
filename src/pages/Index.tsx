import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import MovieSection from "@/components/MovieSection";
import Footer from "@/components/Footer";
import { nowShowingMovies, upcomingMovies, topRatedMovies } from "@/data/movies";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <MovieSection
          title="Now Showing"
          subtitle="Currently in theaters near you"
          movies={nowShowingMovies}
        />
        <MovieSection
          title="Coming Soon"
          subtitle="Upcoming movies to look forward to"
          movies={upcomingMovies}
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
