export interface Game {
    id?: string | number;
    _id?: string;
    title: string;
    genre?: string;
    image?: string;
    releaseDate?: string;
    price?: string | number | null;
    developer?: string;
    publisher?: string;
    platform?: string;
    platforms?: string[];
    description?: string;
    rating?: number;
}

export type NewGame = Omit<Game, 'id' | '_id'>;
