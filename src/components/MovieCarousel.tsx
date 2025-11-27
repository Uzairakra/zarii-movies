import { Movie } from "@/lib/api";
import { MovieCard } from "./MovieCard";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

interface MovieCarouselProps {
    title: string;
    movies: Movie[];
    viewAllLink?: string;
}

export function MovieCarousel({ title, movies, viewAllLink }: MovieCarouselProps) {
    // Ensure movies is an array before trying to map
    if (!movies || !Array.isArray(movies) || movies.length === 0) return null;

    // Filter out movies without valid IDs
    const validMovies = movies.filter(movie => movie && (movie.id || movie.subjectId));

    if (validMovies.length === 0) return null;

    return (
        <section className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
                {viewAllLink && (
                    <Link href={viewAllLink} className="flex items-center text-sm text-primary hover:text-primary/80 transition-colors">
                        View All <ChevronRight className="w-4 h-4 ml-1" />
                    </Link>
                )}
            </div>

            <div className="relative">
                <div className="flex overflow-x-auto pb-6 px-4 sm:px-6 lg:px-8 gap-4 scrollbar-hide snap-x">
                    {validMovies.map((movie, index) => (
                        <div key={movie.id || movie.subjectId || `movie-${index}`} className="flex-none w-[160px] sm:w-[200px] snap-start">
                            <MovieCard movie={movie} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
