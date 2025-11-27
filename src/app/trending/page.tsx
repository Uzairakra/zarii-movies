import { getTrending } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";

export const dynamic = 'force-dynamic';

export default async function TrendingPage() {
    const trendingMovies = await getTrending();

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
            <h1 className="text-4xl font-bold mb-8">Trending Now 🔥</h1>
            <p className="text-muted-foreground mb-6">
                Showing {trendingMovies.length} trending {trendingMovies.length === 1 ? 'item' : 'items'}
            </p>

            {trendingMovies && trendingMovies.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {trendingMovies.map((movie: any) => (
                        <MovieCard key={movie.id || movie.subjectId} movie={movie} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 text-muted-foreground">
                    <p>No trending content available at the moment.</p>
                </div>
            )}
        </div>
    );
}
