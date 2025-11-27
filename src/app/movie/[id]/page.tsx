import { getMovieDetails } from "@/lib/api";
import { MovieCarousel } from "@/components/MovieCarousel";
import Image from "next/image";
import Link from "next/link";
import { Star, Calendar, Film, Play } from "lucide-react";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface MoviePageProps {
    params: Promise<{ id: string }>;
}

export default async function MoviePage({ params }: MoviePageProps) {
    const { id } = await params;
    const movie = await getMovieDetails(id);

    if (!movie) {
        return (
            <div className="min-h-screen pt-24 flex items-center justify-center">
                <h1 className="text-2xl font-bold">Movie not found</h1>
            </div>
        );
    }

    // Determine if this is a TV series
    const isTVSeries = movie.subjectType === 2;

    return (
        <div className="min-h-screen pt-16 pb-20">
            {/* Movie Info */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">
                    {/* Poster */}
                    <div className="relative aspect-[2/3] rounded-lg overflow-hidden">
                        {movie.image ? (
                            <Image
                                src={movie.image}
                                alt={movie.title || 'Movie poster'}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-secondary flex items-center justify-center">
                                <span className="text-muted-foreground">No poster</span>
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div className="space-y-6">
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{movie.title}</h1>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                            {movie.rating && (
                                <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                    <span>{movie.rating}</span>
                                </div>
                            )}
                            {movie.year && (
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    <span>{movie.year}</span>
                                </div>
                            )}
                            <div className="flex items-center gap-1">
                                <Film className="w-4 h-4" />
                                <span className="capitalize">{isTVSeries ? 'TV Series' : 'Movie'}</span>
                            </div>
                        </div>

                        {/* Seasons Info for TV Series */}
                        {isTVSeries && movie.seasons && (
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <span>{movie.seasons.length} {movie.seasons.length === 1 ? 'Season' : 'Seasons'}</span>
                            </div>
                        )}

                        {/* Watch Button */}
                        <Link
                            href={`/movie/${id}/watch`}
                            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white font-bold text-lg rounded-xl shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-all duration-300 transform hover:scale-105"
                        >
                            <Play className="w-6 h-6 fill-white" />
                            Watch Now
                        </Link>

                        {movie.description && (
                            <p className="text-lg text-gray-300 leading-relaxed">
                                {movie.description}
                            </p>
                        )}

                        {/* Cast */}
                        {movie.cast && movie.cast.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold mb-2">Cast</h3>
                                <div className="flex flex-wrap gap-2">
                                    {movie.cast.slice(0, 10).map((actor: string, index: number) => (
                                        <span key={index} className="px-3 py-1 rounded-full bg-secondary text-sm">
                                            {actor}
                                        </span>
                                    ))}
                                    {movie.cast.length > 10 && (
                                        <span className="px-3 py-1 rounded-full bg-secondary text-sm text-muted-foreground">
                                            +{movie.cast.length - 10} more
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Similar Movies (if available) */}
            {movie.recommendations && movie.recommendations.length > 0 && (
                <div className="mt-12">
                    <MovieCarousel title="You May Also Like" movies={movie.recommendations} />
                </div>
            )}
        </div>
    );
}
