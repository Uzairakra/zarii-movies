import { getHomepage } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";

export const dynamic = 'force-dynamic';

export default async function SeriesPage() {
    // Get homepage data which has multiple content categories
    const homepageData = await getHomepage();

    // Aggregate all series from all categories and filter for TV series only
    const allSeries: any[] = [];

    if (homepageData && typeof homepageData === 'object') {
        Object.values(homepageData).forEach((categoryMovies) => {
            if (Array.isArray(categoryMovies)) {
                categoryMovies.forEach((movie) => {
                    // Filter for series (subjectType === 2 or type === 'series')
                    if (movie && (movie.id || movie.subjectId) &&
                        (movie.subjectType === 2 || movie.type === 'series')) {
                        allSeries.push(movie);
                    }
                });
            }
        });
    }

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
            <h1 className="text-4xl font-bold mb-8">TV Series</h1>
            <p className="text-muted-foreground mb-6">
                Showing {allSeries.length} {allSeries.length === 1 ? 'series' : 'series'}
            </p>

            {allSeries.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {allSeries.map((item: any) => (
                        <MovieCard key={item.id || item.subjectId} movie={item} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 text-muted-foreground">
                    <p>No TV series available at the moment.</p>
                </div>
            )}
        </div>
    );
}
