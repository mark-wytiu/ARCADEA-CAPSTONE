import axios from "axios";
import type { Game, NewGame } from "../types";

const API_BASE_URL = import.meta.env.REACT_APP_API_BASE_URL || 'http://localhost:5050';

// Simple in-memory cache
interface CacheItem {
	data: unknown;
	timestamp: number;
}
const cache = new Map<string, CacheItem>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Request deduplication - prevent duplicate concurrent requests
const pendingRequests = new Map<string, Promise<any>>();

// Cache helper functions
const getCacheKey = (url: string, params?: Record<string, string>) => {
	return `${url}?${new URLSearchParams(params || {}).toString()}`;
};

const isValidCache = (cacheItem: CacheItem | undefined): cacheItem is CacheItem => {
	return !!cacheItem && (Date.now() - cacheItem.timestamp) < CACHE_DURATION;
};

const getFromCache = (key: string): any => {
	const cacheItem = cache.get(key);
	if (isValidCache(cacheItem)) {
		return cacheItem.data;
	}
	cache.delete(key);
	return null;
};

const setCache = (key: string, data: unknown) => {
	cache.set(key, {
		data,
		timestamp: Date.now()
	});
};

const canPrefetch = () => {
	if (typeof window === 'undefined' || typeof navigator === 'undefined') {
		return false;
	}

	if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
		return false;
	}

	const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
	if (connection?.saveData) {
		return false;
	}

	const effectiveType = connection?.effectiveType;
	return !['slow-2g', '2g'].includes(effectiveType ?? '');
};

// Clear cache utility (useful for cache invalidation)
export const clearCache = (pattern?: string) => {
	if (pattern) {
		for (const key of cache.keys()) {
			if (key.includes(pattern)) {
				cache.delete(key);
			}
		}
	} else {
		cache.clear();
	}
};

// Create axios instance with default config
const apiClient = axios.create({
	baseURL: API_BASE_URL,
	timeout: 10000, // 10 second timeout
	headers: {
		"Content-Type": "application/json",
	},
});

// Add request interceptor for request timing (useful for performance monitoring)
apiClient.interceptors.request.use(
	(config) => {
		// Add timestamp to track request time
		config.metadata = { startTime: Date.now() };
		return config;
	},
	(error) => Promise.reject(error)
);

// Add response interceptor for error handling and performance logging
apiClient.interceptors.response.use(
	(response) => {
		// Log request duration in development (warn is allowed by eslint no-console)
		if (import.meta.env.DEV && response.config.metadata) {
			const duration = Date.now() - response.config.metadata.startTime;
			console.warn(`API Request to ${response.config.url} took ${duration}ms`);
		}
		return response;
	},
	(error) => {
		console.error("API Error:", error.response?.data || error.message);
		return Promise.reject(error);
	}
);

// Game related API calls with caching
export const gameAPI = {
	// Get all games (with caching and request deduplication)
	getAllGames: async (params: Record<string, string> = {}): Promise<Game[]> => {
		const cacheKey = getCacheKey("/games", params);
		const cachedData = getFromCache(cacheKey);
		
		if (cachedData) {
			return cachedData;
		}

		// Check if there's already a pending request for this key
		if (pendingRequests.has(cacheKey)) {
			return pendingRequests.get(cacheKey)!;
		}

		try {
			const requestPromise = apiClient.get("/games", { params }).then(response => {
				const games = response.data;
				setCache(cacheKey, games);
				pendingRequests.delete(cacheKey);
				return games;
			}).catch(error => {
				pendingRequests.delete(cacheKey);
				throw error;
			});

			pendingRequests.set(cacheKey, requestPromise);
			return requestPromise;
		} catch (error) {
			pendingRequests.delete(cacheKey);
			throw error;
		}
	},

	// Get game by ID (with caching and request deduplication)
	getGameById: async (gameId: string | number): Promise<Game> => {
		const cacheKey = getCacheKey(`/games/${gameId}`);
		const cachedData = getFromCache(cacheKey);
		
		if (cachedData) {
			return cachedData;
		}

		// Check if there's already a pending request for this key
		if (pendingRequests.has(cacheKey)) {
			return pendingRequests.get(cacheKey)!;
		}

		try {
			const requestPromise = apiClient.get(`/games/${gameId}`).then(response => {
				const game = response.data;
				setCache(cacheKey, game);
				pendingRequests.delete(cacheKey);
				return game;
			}).catch(error => {
				pendingRequests.delete(cacheKey);
				throw error;
			});

			pendingRequests.set(cacheKey, requestPromise);
			return requestPromise;
		} catch (error) {
			pendingRequests.delete(cacheKey);
			throw error;
		}
	},

	// Add new game (invalidates cache)
	addGame: async (gameData: NewGame): Promise<Game> => {
		try {
			const response = await apiClient.post("/games", gameData);
			// Invalidate games list cache
			clearCache("/games");
			return response.data;
		} catch (error) {
			throw error;
		}
	},

	// Prefetch game details only when network/device conditions are favorable.
	prefetchGameById: async (gameId?: string | number): Promise<Game | null> => {
		if (!gameId || !canPrefetch()) {
			return null;
		}

		// Share getGameById's cache and in-flight request, but swallow the error only here:
		// a real visit to the page that joins this request must still see the failure.
		return gameAPI.getGameById(gameId).catch(() => null);
	},

};

export default apiClient;
