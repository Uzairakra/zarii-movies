import { getMovieDetails, getMovieSources } from "@/lib/api";
import { VideoPlayer } from "@/components/VideoPlayer";
import { EpisodeSelector } from "@/components/EpisodeSelector";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface WatchPageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ season?: string; episode?: string }>;
}

export default async function WatchPage({ params, searchParams }: WatchPageProps) {
    const { id } = await params;
    const resolvedSearchParams = await searchParams;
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

    // Get season and episode from URL params or default to S01E01 for TV series
    const season = resolvedSearchParams?.season ? parseInt(resolvedSearchParams.season) : 1;
    const episode = resolvedSearchParams?.episode ? parseInt(resolvedSearchParams.episode) : 1;

    // Fetch sources - for TV series, include season/episode params
    const sources = isTVSeries
        ? await getMovieSources(id, season, episode)
        : await getMovieSources(id);

    return (
        <div className="min-h-screen pt-16 pb-20 bg-black">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Back Button */}
                <Link
                    href={`/movie/${id}`}
                    className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-6 group"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <span className="font-medium">Back to Info</span>
                </Link>

                {/* Movie Title */}
                <h1 className="text-3xl md:text-4xl font-bold mb-6">{movie.title}</h1>

                {/* Video Player Section */}
                <div className="mb-6">
                    {sources.length > 0 ? (
                        <VideoPlayer sources={sources} />
                    ) : (
                        <div className="aspect-video bg-secondary rounded-lg flex items-center justify-center">
                            <div className="text-center">
                                <p className="text-muted-foreground mb-2">Video source not available</p>
                                {isTVSeries && (
                                    <p className="text-sm text-muted-foreground">
                                        Try selecting a different episode or season.
                                    </p>
                                )}
                                {!isTVSeries && (
                                    <p className="text-sm text-muted-foreground">
                                        This content may not have streaming sources yet.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Episode Selector for TV Series - Right below video */}
                {isTVSeries && movie.seasons && movie.seasons.length > 0 && (
                    <EpisodeSelector
                        seasons={movie.seasons}
                        movieId={id}
                        currentSeason={season}
                        currentEpisode={episode}
                    />
                )}
            </div>
        </div>
    );
}
