'use client';

import Link from "next/link";
import Image from "next/image";
import { Play, Film } from "lucide-react";
import { Movie } from "@/lib/api";
import { useState } from "react";

interface MovieCardProps {
    movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
    const [imageError, setImageError] = useState(false);

    // Ensure we have a valid image URL, otherwise use a placeholder
    const imageUrl = movie.image || movie.cover?.url || '';
    const hasValidImage = imageUrl && imageUrl !== '' && !imageError;

    return (
        <Link href={`/movie/${movie.id}`} className="group relative block aspect-[2/3] rounded-lg overflow-hidden bg-secondary">
            {hasValidImage ? (
                <Image
                    src={imageUrl}
                    alt={movie.title || 'Movie poster'}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-110"
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                    onError={() => setImageError(true)}
                    unoptimized
                />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                    <Film className="w-12 h-12 text-gray-600 mb-2" />
                    <span className="text-gray-500 text-xs font-medium">No Poster</span>
                </div>
            )}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center transform scale-0 group-hover:scale-100 transition-transform duration-300 delay-100">
                    <Play className="w-6 h-6 text-white fill-white" />
                </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <h3 className="text-white font-semibold truncate">{movie.title}</h3>
                <div className="flex items-center gap-2 text-xs text-gray-300 mt-1">
                    <span>{movie.year}</span>
                    <span>•</span>
                    <span className="capitalize">{movie.type}</span>
                </div>
            </div>
        </Link>
    );
}
