"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, SkipBack, SkipForward, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import type { VideoSource } from "@/lib/api";

interface VideoPlayerProps {
    sources: VideoSource[];
    poster?: string;
}

export function VideoPlayer({ sources, poster }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const playerRef = useRef<HTMLDivElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [isLoading, setIsLoading] = useState(true);
    const [showQualityMenu, setShowQualityMenu] = useState(false);
    const [selectedQuality, setSelectedQuality] = useState<number | 'auto'>('auto');
    const [currentSource, setCurrentSource] = useState<VideoSource | null>(null);
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Smart quality selection based on connection
    const getOptimalQuality = useCallback(() => {
        // Try to use Network Information API
        const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;

        if (connection?.downlink) {
            const speed = connection.downlink; // Mbps
            if (speed > 5) return 1080;
            if (speed > 2) return 480;
            return 360;
        }

        // Fallback: default to 480p for balance
        return 480;
    }, []);

    // Initialize with optimal quality
    useEffect(() => {
        if (sources.length === 0) return;

        const savedQuality = localStorage.getItem('videoQuality');
        if (savedQuality && savedQuality !== 'auto') {
            setSelectedQuality(parseInt(savedQuality));
        } else {
            setSelectedQuality('auto');
        }
    }, [sources]);

    // Update current source when quality changes
    useEffect(() => {
        if (sources.length === 0) return;

        let targetQuality: number;
        if (selectedQuality === 'auto') {
            targetQuality = getOptimalQuality();
        } else {
            targetQuality = selectedQuality;
        }

        // Find exact match or closest quality
        let source = sources.find(s => s.quality === targetQuality);
        if (!source) {
            // Find closest quality
            source = sources.reduce((prev, curr) => {
                return Math.abs(curr.quality - targetQuality) < Math.abs(prev.quality - targetQuality) ? curr : prev;
            });
        }

        if (source && source !== currentSource) {
            const wasPlaying = isPlaying;
            const currentTimeValue = videoRef.current?.currentTime || 0;

            // Pause the video first to prevent AbortError
            if (videoRef.current && !videoRef.current.paused) {
                videoRef.current.pause();
            }

            setCurrentSource(source);

            // Restore playback position after source change
            // Use a small timeout to ensure the new source is loaded
            setTimeout(() => {
                if (videoRef.current && currentTimeValue > 0) {
                    videoRef.current.currentTime = currentTimeValue;
                    if (wasPlaying) {
                        // Properly handle play promise to avoid AbortError
                        const playPromise = videoRef.current.play();
                        if (playPromise !== undefined) {
                            playPromise.catch(error => {
                                // Auto-play was prevented or interrupted
                                console.log("Playback prevented:", error);
                                setIsPlaying(false);
                            });
                        }
                    }
                }
            }, 100);
        }
    }, [selectedQuality, sources, getOptimalQuality, currentSource, isPlaying]);

    const handleQualityChange = (quality: number | 'auto') => {
        setSelectedQuality(quality);
        localStorage.setItem('videoQuality', quality.toString());
        setShowQualityMenu(false);
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    };

    const formatFileSize = (bytes: string) => {
        const size = parseInt(bytes);
        if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)}KB`;
        if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(0)}MB`;
        return `${(size / (1024 * 1024 * 1024)).toFixed(1)}GB`;
    };

    const togglePlay = useCallback(() => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
                setIsPlaying(false);
            } else {
                const playPromise = videoRef.current.play();
                if (playPromise !== undefined) {
                    playPromise
                        .then(() => {
                            setIsPlaying(true);
                        })
                        .catch(error => {
                            console.log("Play prevented:", error);
                            setIsPlaying(false);
                        });
                } else {
                    setIsPlaying(true);
                }
            }
        }
    }, [isPlaying]);

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
            setIsLoading(false);
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseFloat(e.target.value);
        if (videoRef.current) {
            videoRef.current.volume = newVolume;
            setVolume(newVolume);
            setIsMuted(newVolume === 0);
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            playerRef.current?.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    const skip = (seconds: number) => {
        if (videoRef.current) {
            videoRef.current.currentTime += seconds;
        }
    };

    // Double tap handler
    const handleDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = playerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const width = rect.width;

        if (x < width / 3) {
            skip(-10); // Left side: Rewind
        } else if (x > (width * 2) / 3) {
            skip(10); // Right side: Forward
        } else {
            togglePlay(); // Center: Play/Pause
        }
    };

    // Auto-hide controls
    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = setTimeout(() => {
            if (isPlaying) setShowControls(false);
        }, 3000);
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
    }, []);

    // Keyboard controls for desktop/laptop
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Don't trigger if user is typing in an input field
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
                return;
            }

            switch (e.key) {
                case ' ':
                case 'Spacebar': // For older browsers
                    e.preventDefault(); // Prevent page scroll
                    togglePlay();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    skip(10);
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    skip(-10);
                    break;
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [togglePlay]);

    if (!currentSource) {
        return (
            <div className="relative w-full aspect-video bg-black rounded-lg flex items-center justify-center">
                <p className="text-white">No video sources available</p>
            </div>
        );
    }

    return (
        <div
            ref={playerRef}
            className="relative w-full aspect-video bg-black group overflow-hidden rounded-lg shadow-2xl"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
            onClick={handleDoubleTap}
        >
            <video
                ref={videoRef}
                src={currentSource.streamUrl}
                poster={poster}
                className="w-full h-full object-contain"
                preload="metadata"
                crossOrigin="anonymous"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onWaiting={() => setIsLoading(true)}
                onPlaying={() => setIsLoading(false)}
                onClick={(e) => e.stopPropagation()}
            />

            {/* Quality Badge */}
            <div className="absolute top-4 right-4 bg-black/70 px-3 py-1 rounded-md text-white text-sm font-medium z-20">
                {selectedQuality === 'auto' ? `Auto (${currentSource.quality}p)` : `${currentSource.quality}p`}
            </div>

            {/* Loading Spinner */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                    <Loader size={48} className="text-primary" />
                </div>
            )}

            {/* Controls Overlay */}
            <div
                className={cn(
                    "absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent transition-opacity duration-300 flex flex-col justify-end p-4",
                    showControls ? "opacity-100" : "opacity-0"
                )}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Progress Bar */}
                <div className="w-full mb-4 group/slider">
                    <input
                        type="range"
                        min={0}
                        max={duration || 100}
                        value={currentTime}
                        onChange={handleSeek}
                        style={{
                            background: `linear-gradient(to right, #ec4899 0%, #f472b6 ${(currentTime / duration) * 100}%, rgba(255,255,255,0.3) ${(currentTime / duration) * 100}%, rgba(255,255,255,0.3) 100%)`
                        }}
                        className="w-full h-1 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:transition-all [&::-webkit-slider-thumb]:shadow-lg group-hover/slider:[&::-webkit-slider-thumb]:w-4 group-hover/slider:[&::-webkit-slider-thumb]:h-4 [&::-moz-range-track]:bg-transparent [&::-moz-range-progress]:bg-gradient-to-r [&::-moz-range-progress]:from-pink-500 [&::-moz-range-progress]:to-pink-400"
                    />
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={togglePlay} className="text-white hover:bg-white/10">
                            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
                        </Button>

                        <div className="flex items-center gap-2 text-sm text-white font-medium">
                            <span>{formatTime(currentTime)}</span>
                            <span className="text-white/50">/</span>
                            <span>{formatTime(duration)}</span>
                        </div>

                        <div className="flex items-center gap-2 group/volume">
                            <Button variant="ghost" size="icon" onClick={toggleMute} className="text-white hover:bg-white/10">
                                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                            </Button>
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.1}
                                value={isMuted ? 0 : volume}
                                onChange={handleVolumeChange}
                                className="w-20 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full opacity-0 group-hover/volume:opacity-100 transition-opacity"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => skip(-10)} className="text-white hover:bg-white/10 hidden sm:inline-flex">
                            <SkipBack className="w-5 h-5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => skip(10)} className="text-white hover:bg-white/10 hidden sm:inline-flex">
                            <SkipForward className="w-5 h-5" />
                        </Button>

                        {/* Quality Selector */}
                        <div className="relative">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setShowQualityMenu(!showQualityMenu)}
                                className="text-white hover:bg-white/10"
                            >
                                <Settings className="w-5 h-5" />
                            </Button>

                            {showQualityMenu && (
                                <div className="absolute bottom-full right-0 mb-2 bg-black/95 rounded-lg shadow-xl border border-white/10 overflow-hidden min-w-[180px]">
                                    <div className="px-3 py-2 border-b border-white/10 text-white text-sm font-semibold">
                                        Quality
                                    </div>
                                    <div className="py-1">
                                        <button
                                            onClick={() => handleQualityChange('auto')}
                                            className={cn(
                                                "w-full px-3 py-2 text-left text-sm hover:bg-white/10 transition-colors",
                                                selectedQuality === 'auto' ? "text-primary font-semibold" : "text-white"
                                            )}
                                        >
                                            Auto ({getOptimalQuality()}p)
                                        </button>
                                        {sources.map((source) => (
                                            <button
                                                key={source.id}
                                                onClick={() => handleQualityChange(source.quality)}
                                                className={cn(
                                                    "w-full px-3 py-2 text-left text-sm hover:bg-white/10 transition-colors flex justify-between items-center",
                                                    selectedQuality === source.quality ? "text-primary font-semibold" : "text-white"
                                                )}
                                            >
                                                <span>{source.quality}p</span>
                                                <span className="text-xs text-white/50">{formatFileSize(source.size)}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <Button variant="ghost" size="icon" onClick={toggleFullscreen} className="text-white hover:bg-white/10">
                            {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
