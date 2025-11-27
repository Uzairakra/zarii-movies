import Image from "next/image";
import Link from "next/link";
import { Play, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Movie } from "@/lib/api";

interface HeroSectionProps {
    movie: Movie;
}

export function HeroSection({ movie }: HeroSectionProps) {
    if (!movie) {
        return (
            <div className="relative h-[80vh] w-full overflow-hidden bg-gradient-to-b from-secondary to-background flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Welcome to MovieBox</h1>
                    <p className="text-gray-400">Your ultimate destination for movies and TV series</p>
                </div>
            </div>
        );
    }

    // Validate image URL
    const imageUrl = movie.image || movie.cover?.url;
    const hasValidImage = imageUrl && imageUrl !== '';

    return (
        <div className="relative h-[70vh] sm:h-[80vh] w-full overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0">
                {hasValidImage ? (
                    <Image
                        src={imageUrl}
                        alt={`${movie.title} - Featured movie poster`}
                        fill
                        className="object-cover"
                        priority
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-b from-secondary to-background" />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
            </div>

            {/* Content */}
            <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
                <div className="max-w-2xl space-y-4 sm:space-y-6 pt-16 sm:pt-20">
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium border border-primary/20 backdrop-blur-sm">
                        Featured
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tighter leading-tight">
                        {movie.title}
                    </h1>
                    <p className="text-base sm:text-lg text-gray-300 line-clamp-3 max-w-xl">
                        {movie.description || "Experience the latest blockbuster in stunning quality. Watch now on MovieBox."}
                    </p>

                    <div className="flex flex-wrap gap-3 sm:gap-4 pt-2 sm:pt-4">
                        <Button size="lg" className="gap-2 text-sm sm:text-base font-semibold min-h-[44px] px-6 sm:px-8" asChild>
                            <Link href={`/movie/${movie.id}`}>
                                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" /> Watch Now
                            </Link>
                        </Button>
                        <Button size="lg" variant="outline" className="gap-2 text-sm sm:text-base bg-white/5 border-white/10 hover:bg-white/10 min-h-[44px] px-6 sm:px-8" asChild>
                            <Link href={`/movie/${movie.id}`}>
                                <Info className="w-4 h-4 sm:w-5 sm:h-5" /> More Info
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
