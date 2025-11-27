'use client';

import { Season } from "@/lib/api";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Tv, PlayCircle, Check } from "lucide-react";

interface EpisodeSelectorProps {
    seasons: Season[];
    movieId: string;
    currentSeason?: number;
    currentEpisode?: number;
}

export function EpisodeSelector({
    seasons,
    movieId,
    currentSeason = 1,
    currentEpisode = 1
}: EpisodeSelectorProps) {
    const router = useRouter();
    const [selectedSeason, setSelectedSeason] = useState(currentSeason);
    const [selectedEpisode, setSelectedEpisode] = useState(currentEpisode);

    const handleSeasonChange = (season: number) => {
        setSelectedSeason(season);
        // Don't auto-navigate - wait for user to select episode
        // Only reset the selected episode in state to episode 1 for the new season
        setSelectedEpisode(1);
    };

    const handleEpisodeClick = (episode: number) => {
        setSelectedEpisode(episode);
        router.push(`/movie/${movieId}/watch?season=${selectedSeason}&episode=${episode}`);
    };

    const currentSeasonData = seasons.find(s => s.se === selectedSeason);
    const maxEpisodes = currentSeasonData?.maxEp || 1;

    return (
        <div className="mb-8">
            {/* Main Container */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/95 via-gray-800/90 to-gray-900/95 backdrop-blur-xl border border-white/10 shadow-2xl">
                {/* Subtle gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 pointer-events-none"></div>

                <div className="relative p-6 sm:p-8">
                    {/* Season Selector Header */}
                    <div className="mb-6">
                        <label htmlFor="season-select" className="flex items-center gap-2.5 text-xs font-bold text-gray-300 uppercase tracking-widest mb-4">
                            <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
                                <Tv className="w-3.5 h-3.5 text-primary" />
                            </div>
                            Select Season
                        </label>
                        <div className="relative group max-w-xs">
                            <select
                                id="season-select"
                                value={selectedSeason}
                                onChange={(e) => handleSeasonChange(Number(e.target.value))}
                                className="w-full appearance-none pl-5 pr-12 py-4 bg-black/40 border-2 border-white/10 rounded-xl text-white font-bold text-base cursor-pointer transition-all duration-300 hover:bg-black/60 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/20 focus:outline-none focus:bg-black/60 focus:border-primary focus:ring-4 focus:ring-primary/30"
                                style={{
                                    backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.6))'
                                }}
                            >
                                {seasons.map((season) => (
                                    <option key={season.se} value={season.se} className="bg-gray-900">
                                        Season {season.se}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-primary transition-all duration-300 group-hover:scale-110" />
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-6"></div>

                    {/* Episodes Grid */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <label className="flex items-center gap-2.5 text-xs font-bold text-gray-300 uppercase tracking-widest">
                                <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
                                    <PlayCircle className="w-3.5 h-3.5 text-primary" />
                                </div>
                                Select Episode
                            </label>
                            <div className="text-xs text-gray-400 font-medium">
                                {maxEpisodes} {maxEpisodes === 1 ? 'Episode' : 'Episodes'}
                            </div>
                        </div>

                        {/* Episode Buttons Grid */}
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                            {Array.from({ length: maxEpisodes }, (_, i) => i + 1).map((ep) => {
                                const isActive = ep === selectedEpisode;
                                return (
                                    <button
                                        key={ep}
                                        onClick={() => handleEpisodeClick(ep)}
                                        className={`
                                            relative group overflow-hidden rounded-xl py-4 px-3 font-bold text-sm
                                            transition-all duration-500 ease-out
                                            ${isActive
                                                ? 'bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-white shadow-xl shadow-primary/40 scale-105 border-2 border-primary/60'
                                                : 'bg-gradient-to-br from-gray-800/50 to-gray-900/50 text-gray-400 border-2 border-gray-700/30 hover:border-primary/60 hover:text-white hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1'
                                            }
                                        `}
                                    >
                                        {/* Animated background gradient on hover */}
                                        {!isActive && (
                                            <>
                                                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/30 group-hover:via-primary/20 group-hover:to-primary/10 transition-all duration-500"></div>
                                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                                                </div>
                                            </>
                                        )}

                                        {/* Episode number */}
                                        <div className="relative flex items-center justify-center gap-1.5 transition-transform duration-300 group-hover:scale-110">
                                            {isActive && (
                                                <Check className="w-3.5 h-3.5 animate-in fade-in zoom-in duration-200" strokeWidth={3} />
                                            )}
                                            <span className="relative z-10">{ep}</span>
                                        </div>

                                        {/* Glow effect on hover */}
                                        {!isActive && (
                                            <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-primary/20 to-transparent blur-sm"></div>
                                        )}

                                        {/* Active indicator with pulse */}
                                        {isActive && (
                                            <div className="absolute inset-0 rounded-xl ring-2 ring-primary/60 ring-offset-2 ring-offset-gray-900/80 animate-pulse"></div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Now Playing Info */}
                    <div className="mt-6 pt-6 border-t border-white/10">
                        <div className="flex items-center gap-4 px-6 py-4 bg-gradient-to-br from-primary/20 via-primary/15 to-primary/10 rounded-xl border-2 border-primary/30 shadow-lg shadow-primary/10 backdrop-blur-sm">
                            <div className="relative">
                                <div className="absolute inset-0 bg-primary/30 rounded-full blur-md"></div>
                                <div className="relative flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/80 border-2 border-primary/50 shadow-lg">
                                    <PlayCircle className="w-6 h-6 text-white" strokeWidth={2.5} />
                                </div>
                            </div>
                            <div className="flex-1">
                                <div className="text-[10px] text-primary/80 font-bold uppercase tracking-wider mb-0.5">Now Playing</div>
                                <div className="text-2xl font-black text-white tracking-tight">
                                    Season {selectedSeason} • Episode {selectedEpisode}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
