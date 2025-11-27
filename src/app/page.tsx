import { HeroSection } from "@/components/HeroSection";
import { MovieCarousel } from "@/components/MovieCarousel";
import { getHomepage, getTrending } from "@/lib/api";

// Force dynamic rendering to avoid build-time API calls
export const dynamic = 'force-dynamic';

export default async function Home() {
  const trendingMovies = await getTrending();
  const homepageData = await getHomepage();

  // Use the first trending movie for the hero, or fallback
  const heroMovie = trendingMovies?.[0];

  // Check if we have any data at all
  const hasData = (trendingMovies && trendingMovies.length > 0) ||
    (homepageData && Object.keys(homepageData).length > 0);

  return (
    <div className="min-h-screen pb-20">
      {heroMovie && <HeroSection movie={heroMovie} />}

      {!hasData && (
        <div className="flex items-center justify-center min-h-[60vh] text-center px-4">
          <div>
            <h2 className="text-3xl font-bold mb-4">Welcome to MovieBox</h2>
            <p className="text-muted-foreground mb-8">Loading content...</p>
          </div>
        </div>
      )}

      <div className={`relative z-10 ${heroMovie ? '-mt-20' : 'pt-20'} space-y-4`}>
        {trendingMovies && Array.isArray(trendingMovies) && trendingMovies.length > 0 && (
          <MovieCarousel title="Trending Now 🔥" movies={trendingMovies} viewAllLink="/trending" />
        )}

        {/* Render carousels from homepage data */}
        {homepageData && Object.entries(homepageData).map(([category, movies]) => {
          // Only render if movies is an array with items
          if (Array.isArray(movies) && movies.length > 0) {
            return (
              <MovieCarousel
                key={category}
                title={category}
                movies={movies}
              />
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}
