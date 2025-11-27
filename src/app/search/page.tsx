import { searchMovies } from "@/lib/api";
import { MovieCard } from "@/components/MovieCard";
import { Search } from "lucide-react";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
    const { q } = await searchParams;
    const query = q || "";
    console.log(`[SearchPage] Query param: "${query}"`);

    const results = query ? await searchMovies(query) : [];
    console.log(`[SearchPage] Results count: ${results.length}`);

    return (
        <div className="min-h-screen pt-24 pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Search Header */}
                <div className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">
                        {query ? `Search Results for "${query}"` : "Search Movies"}
                    </h1>
                    <p className="text-muted-foreground">
                        {query && results.length > 0 && `Found ${results.length} results`}
                        {query && results.length === 0 && "No results found"}
                        {!query && "Enter a search term to find movies and TV series"}
                    </p>
                </div>

                {/* Results Grid */}
                {results.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        {results.map((movie) => (
                            <MovieCard key={movie.id} movie={movie} />
                        ))}
                    </div>
                ) : query ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <Search className="w-16 h-16 text-muted-foreground mb-4" />
                        <h2 className="text-2xl font-semibold mb-2">No results found</h2>
                        <p className="text-muted-foreground max-w-md">
                            We couldn't find any movies or TV series matching "{query}".
                            Try searching with different keywords.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <Search className="w-16 h-16 text-muted-foreground mb-4" />
                        <h2 className="text-2xl font-semibold mb-2">Start Searching</h2>
                        <p className="text-muted-foreground max-w-md">
                            Use the search bar above to find your favorite movies and TV series.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
