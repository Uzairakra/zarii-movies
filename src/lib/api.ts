const BASE_URL = "https://moviebox.davidcyril.name.ng";

export interface VideoSource {
    id: string;
    quality: number;
    streamUrl: string;
    directUrl: string;
    downloadUrl: string;
    size: string;
    format: string;
}

export interface Season {
    se: number; // Season number
    maxEp: number; // Max episodes
    allEp: string;
    resolutions: Array<{
        resolution: number;
        epNum: number;
    }>;
}

export interface MovieDetails {
    subject: Movie;
    stars?: Array<{
        staffId: string;
        name: string;
        character: string;
        avatarUrl: string;
    }>;
    resource?: {
        seasons: Season[];
        source: string;
        uploadBy: string;
    };
}

export interface Movie {
    subjectId: string;
    title: string;
    cover: {
        url: string;
    };
    releaseDate: string;
    imdbRatingValue: string;
    description: string;
    subjectType: number; // 1 = movie, 2 = series
    genre: string;
    countryName: string;
    detailPath: string;
    // Legacy fields for compatibility
    id?: string;
    image?: string;
    year?: string;
    rating?: string;
    type?: string;
    // Optional fields
    cast?: string[];
    recommendations?: Movie[];
    // TV Series specific
    seasons?: Season[];
}

export interface TrendingResponse {
    [key: string]: Movie[];
}

export interface HomepageResponse {
    [key: string]: Movie[];
}

// Helper function to normalize movie data
function normalizeMovie(movie: any): Movie {
    return {
        ...movie,
        id: movie.subjectId || movie.id,
        image: movie.cover?.url || movie.image,
        year: movie.releaseDate?.split('-')[0] || movie.year,
        rating: movie.imdbRatingValue || movie.rating,
        type: movie.subjectType === 1 ? 'movie' : movie.subjectType === 2 ? 'series' : movie.type,
    };
}

export async function getTrending(): Promise<Movie[]> {
    try {
        const res = await fetch(`${BASE_URL}/api/trending`, { next: { revalidate: 3600 } });
        if (!res.ok) throw new Error("Failed to fetch trending");
        const response = await res.json();
        // API returns { status: "success", data: { subjectList: [...] } }
        const data = response?.data?.subjectList || response?.data || response;
        if (Array.isArray(data)) return data.map(normalizeMovie);
        return [];
    } catch (error) {
        console.error("Error fetching trending:", error);
        return [];
    }
}

export async function getHomepage(): Promise<HomepageResponse> {
    try {
        const res = await fetch(`${BASE_URL}/api/homepage`, { next: { revalidate: 3600 } });
        if (!res.ok) throw new Error("Failed to fetch homepage");
        const response = await res.json();

        // API returns { status: "success", data: { operatingList: [...], ... } }
        const data = response?.data || response || {};
        const operatingList = data.operatingList || [];

        // Extract movies from sections with type "SUBJECTS_MOVIE"
        const normalized: HomepageResponse = {};

        if (Array.isArray(operatingList)) {
            operatingList.forEach((section: any) => {
                // Look for sections with type "SUBJECTS_MOVIE" and subjects array
                if (section.type === 'SUBJECTS_MOVIE' && Array.isArray(section.subjects)) {
                    const categoryName = section.title || 'Untitled';
                    normalized[categoryName] = section.subjects
                        .filter((movie: any) => movie && (movie.subjectId || movie.id))
                        .map(normalizeMovie);
                }
            });
        }

        return normalized;
    } catch (error) {
        console.error("Error fetching homepage:", error);

        return {};
    }
}

export async function getMovieDetails(id: string) {
    try {
        const res = await fetch(`${BASE_URL}/api/info/${id}`, { next: { revalidate: 3600 } });
        if (!res.ok) throw new Error("Failed to fetch details");
        const response = await res.json();
        // API returns { status: "success", data: { subject: {...}, resource: {...}, stars: [...] } }
        const data = response?.data || response || null;
        if (!data) return null;

        // Extract subject and normalize
        const subject = data.subject || data;
        const movie = normalizeMovie(subject);

        // Add seasons data if available (for TV series)
        if (data.resource?.seasons) {
            movie.seasons = data.resource.seasons;
        }

        // Add cast from stars array
        if (data.stars && Array.isArray(data.stars)) {
            movie.cast = data.stars.map((star: any) => star.name).filter(Boolean);
        }

        return movie;
    } catch (error) {
        console.error("Error fetching details:", error);
        return null;
    }
}

export async function searchMovies(query: string) {
    try {
        console.log(`[API] Searching for: ${query}`);
        const url = `${BASE_URL}/api/search/${encodeURIComponent(query)}`;
        console.log(`[API] Request URL: ${url}`);

        const res = await fetch(url);
        if (!res.ok) {
            console.error(`[API] Search failed with status: ${res.status}`);
            throw new Error("Failed to search");
        }

        const response = await res.json();
        console.log(`[API] Raw search response:`, JSON.stringify(response).substring(0, 200) + "...");

        // API returns { status: "success", data: { items: [...] } }
        const data = response?.data?.items || response?.data || response;

        if (Array.isArray(data)) {
            console.log(`[API] Found ${data.length} items`);
            const normalized = data.map(normalizeMovie);
            console.log(`[API] First normalized item:`, JSON.stringify(normalized[0]));
            return normalized;
        }

        console.log(`[API] No array found in data`);
        return [];
    } catch (error) {
        console.error("Error searching:", error);
        return [];
    }
}

export async function getMovieSources(id: string, season?: number, episode?: number): Promise<VideoSource[]> {
    try {
        let url = `${BASE_URL}/api/sources/${id}`;
        if (season && episode) {
            url += `?season=${season}&episode=${episode}`;
        }
        const res = await fetch(url, { next: { revalidate: 3600 } });
        if (!res.ok) throw new Error("Failed to fetch sources");
        const response = await res.json();
        // API returns { status: "success", data: { processedSources: [...], hasResource: boolean } }
        const data = response?.data || response || {};
        // Return all processedSources with proper typing, filtering out entries without any usable URL
        const sources: VideoSource[] = (data.processedSources || [])
            .filter((src: any) => src?.streamUrl || src?.directUrl || src?.downloadUrl)
            .map((src: any) => ({
                id: src.id || '',
                quality: src.quality || 0,
                streamUrl: src.streamUrl || '',
                directUrl: src.directUrl || '',
                downloadUrl: src.downloadUrl || '',
                size: src.size || '0',
                format: src.format || 'mp4'
            }))
            // Sort by quality descending (highest first)
            .sort((a: VideoSource, b: VideoSource) => b.quality - a.quality);

        return sources;
    } catch (error) {
        console.error("Error fetching sources:", error);
        return [];
    }
}
