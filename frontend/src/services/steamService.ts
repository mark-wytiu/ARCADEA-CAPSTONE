import apiClient from './api';
import type { NewGame } from '../types';

export interface SteamGame {
    appid: number;
    name: string;
    img_icon_url: string;
    playtime_forever?: number;
    playtime_2weeks?: number;
}

export interface SteamPlayer {
    steamid: string;
    personaname: string;
    avatarmedium: string;
    profileurl: string;
    personastate: number;
}

export interface ImportedGame extends NewGame {
    steamAppId: number;
    playtimeForever?: number;
    playtime2Weeks: number;
}

export interface SteamLibrary {
    playerInfo: SteamPlayer;
    games: ImportedGame[];
    totalGames: number;
    importedGames: number;
}

interface SteamGameDetails {
    short_description?: string;
    detailed_description?: string;
    genres?: { description: string }[];
    release_date?: { date: string };
    developers?: string[];
    publishers?: string[];
    price_overview?: { final_formatted: string };
}

// Steam calls go through our backend's /steam proxy, which adds the API key server-side:
// a key in the browser bundle is public, and Steam's API does not allow browser (CORS) calls.

// Utility function to resolve Steam ID from vanity URL
export const resolveVanityURL = async (vanityUrl: string): Promise<string> => {
    try {
        const response = await apiClient.get('/steam/ISteamUser/ResolveVanityURL/v1/', {
            params: {
                vanityurl: vanityUrl,
                url_type: 1 // 1 for individual profile
            }
        });
        
        if (response.data.response.success === 1) {
            return response.data.response.steamid;
        } else {
            throw new Error('Unable to resolve Steam ID from vanity URL');
        }
    } catch (error) {
        console.error('Error resolving vanity URL:', error);
        throw error;
    }
};

// Get basic player information
export const getPlayerSummary = async (steamId: string): Promise<SteamPlayer> => {
    try {
        const response = await apiClient.get('/steam/ISteamUser/GetPlayerSummaries/v2/', {
            params: {
                steamids: steamId
            }
        });
        
        if (response.data.response.players.length > 0) {
            return response.data.response.players[0];
        } else {
            throw new Error('Player not found');
        }
    } catch (error) {
        console.error('Error getting player summary:', error);
        throw error;
    }
};

// Get owned games with enhanced information
export const getOwnedGames = async (steamId: string): Promise<SteamGame[]> => {
    try {
        const response = await apiClient.get('/steam/IPlayerService/GetOwnedGames/v1/', {
            params: {
                steamid: steamId,
                include_appinfo: true,
                include_played_free_games: true,
                format: 'json'
            }
        });
        
        if (response.data.response && response.data.response.games) {
            return response.data.response.games;
        } else {
            return [];
        }
    } catch (error) {
        console.error('Error getting owned games:', error);
        throw error;
    }
};

// Convert Steam game data to your app's format
export const convertSteamGameToAppFormat = (steamGame: SteamGame, gameDetails: SteamGameDetails | null = null): ImportedGame => {
    const baseGame = {
        title: steamGame.name,
        platform: 'PC (Steam)',
        // Use playtime as a rough indicator of rating: 1 star per 10 hours played, clamped to 1-5
        rating: steamGame.playtime_forever == null
            ? 3
            : Math.min(5, Math.max(1, Math.round(steamGame.playtime_forever / 600))),
        image: steamGame.img_icon_url
            ? `https://media.steampowered.com/steamcommunity/public/images/apps/${steamGame.appid}/${steamGame.img_icon_url}.jpg`
            : '',
        steamAppId: steamGame.appid,
        playtimeForever: steamGame.playtime_forever,
        playtime2Weeks: steamGame.playtime_2weeks || 0
    };
    
    // If we have detailed game information, add it
    if (gameDetails) {
        return {
            ...baseGame,
            description: gameDetails.short_description || gameDetails.detailed_description || '',
            genre: gameDetails.genres && gameDetails.genres.length > 0 
                ? gameDetails.genres[0].description 
                : 'Unknown',
            releaseDate: gameDetails.release_date ? gameDetails.release_date.date : '',
            developer: gameDetails.developers && gameDetails.developers.length > 0 
                ? gameDetails.developers[0] 
                : '',
            publisher: gameDetails.publishers && gameDetails.publishers.length > 0 
                ? gameDetails.publishers[0] 
                : '',
            price: gameDetails.price_overview ? gameDetails.price_overview.final_formatted : 'Free'
        };
    }
    
    return baseGame;
};

// Demo data for testing without Steam API
const getDemoSteamData = (): SteamLibrary => {
    const demoPlayerInfo = {
        steamid: '76561198000000000',
        personaname: 'Demo Player',
        avatarmedium: 'https://avatars.steamstatic.com/b5bd56c1aa4644a474a2e4972be27ef9e82e517e_medium.jpg',
        profileurl: 'https://steamcommunity.com/profiles/76561198000000000/',
        personastate: 1
    };
    
    const demoGames = [
        {
            appid: 730,
            name: "Counter-Strike 2",
            playtime_forever: 1250,
            img_icon_url: "69f7ebe2735c366c65c0b33dae00e12dc40edbe4"
        },
        {
            appid: 570,
            name: "Dota 2",
            playtime_forever: 890,
            img_icon_url: "0bbb630d63262dd66d2fdd0f7d37e8661a410075"
        },
        {
            appid: 440,
            name: "Team Fortress 2",
            playtime_forever: 567,
            img_icon_url: "e3f595a92552da3d664ad00277fad2107345f743"
        },
        {
            appid: 271590,
            name: "Grand Theft Auto V",
            playtime_forever: 234,
            img_icon_url: "" // no known icon hash; the card shows the fallback image
        },
        {
            appid: 1172470,
            name: "Apex Legends",
            playtime_forever: 189,
            img_icon_url: "f54ace6d7b01d0bff0b62dba5f49c80a0e0aed90"
        }
    ];
    
    const convertedGames = demoGames.map(game => convertSteamGameToAppFormat(game));
    
    return {
        playerInfo: demoPlayerInfo,
        games: convertedGames,
        totalGames: demoGames.length,
        importedGames: convertedGames.length
    };
};

// Main function to import Steam library
export const importSteamLibrary = async (steamIdOrVanity: string): Promise<SteamLibrary> => {
    try {
        // Demo mode: sample data without calling Steam
        if (steamIdOrVanity.toLowerCase() === 'demo' || steamIdOrVanity === 'demo_user') {
            console.warn('Running in demo mode - using sample data');
            return new Promise<SteamLibrary>(resolve => {
                setTimeout(() => {
                    resolve(getDemoSteamData());
                }, 1500); // Simulate API delay
            });
        }
        
        let steamId = steamIdOrVanity;
        
        // Check if it's a vanity URL (contains non-numeric characters)
        if (!/^\d+$/.test(steamIdOrVanity)) {
            steamId = await resolveVanityURL(steamIdOrVanity);
        }
        
        // Get player info
        const playerInfo = await getPlayerSummary(steamId);
        
        // Get owned games
        const ownedGames = await getOwnedGames(steamId);
        
        // Filter out games with very low playtime (likely not actually played)
        const playedGames = ownedGames.filter(game => 
            (game.playtime_forever ?? 0) > 0 || game.name.length > 0
        );
        
        // Convert to app format
        const convertedGames = playedGames.map(game => 
            convertSteamGameToAppFormat(game)
        );
        
        return {
            playerInfo,
            games: convertedGames,
            totalGames: ownedGames.length,
            importedGames: convertedGames.length
        };
    } catch (error) {
        console.error('Error importing Steam library:', error);
        throw error;
    }
};

// Validate Steam ID format
export const isValidSteamId = (steamId: string): boolean => {
    // Steam ID should be a 17-digit number
    return /^\d{17}$/.test(steamId);
};

// Extract Steam ID from Steam profile URL
export const extractSteamIdFromUrl = (url: string): string | null => {
    const patterns = [
        /steamcommunity\.com\/profiles\/(\d{17})/,
        /steamcommunity\.com\/id\/([a-zA-Z0-9_-]+)/
    ];
    
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
            return match[1];
        }
    }
    
    return null;
};

