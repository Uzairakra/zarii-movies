import { getHomepage } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";

export const dynamic = 'force-dynamic';

export default async function MoviesPage() {
    // Get homepage data which has multiple movie categories
    const homepageData = await getHomepage();

    // Aggregate all movies from all categories and filter for movies only
    const allMovies: any[] = [];

    if (homepageData && typeof homepageData === 'object') {
        Object.values(homepageData).forEach((categoryMovies) => {
            if (Array.isArray(categoryMovies)) {
                categoryMovies.forEach((movie) => {
                    // Filter for movies (subjectType === 1 or type === 'movie')
                    if (movie && (movie.id || movie.subjectId) &&
                        (movie.subjectType === 1 || movie.type === 'movie')) {
                        allMovies.push(movie);
                    }
                });
            }
        });
    }

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
            <h1 className="text-4xl font-bold mb-8">Movies</h1>
            <p className="text-muted-foreground mb-6">
                Showing {allMovies.length} {allMovies.length === 1 ? 'movie' : 'movies'}
            </p>

            {allMovies.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {allMovies.map((movie: any) => (
                        <MovieCard key={movie.id || movie.subjectId} movie={movie} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 text-muted-foreground">
                    <p>No movies available at the moment.</p>
                </div>
            )}
        </div>
    );
}
