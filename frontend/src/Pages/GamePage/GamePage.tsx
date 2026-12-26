import { Link as RouterLink, useParams } from 'react-router-dom';
import { Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GamePageDisplay from '../../Components/GamePageDisplay/GamePageDisplay';
import GamePageDetails from '../../Components/GamePageDetails/GamePageDetails';
import { useState, useEffect, useCallback } from "react";
import { gameAPI } from "../../services/api";
import "./GamePage.scss";
import { PageLoading, PageError } from '../../Components/PageStates/PageStates';
import { getGameId } from '../../utils/gameId';
import type { Game } from '../../types';

function isRenderableGameRecord(data: unknown): data is Game {
    if (!data || typeof data !== 'object') {
        return false;
    }
    if (Object.keys(data).length === 0) {
        return false;
    }
    if (getGameId(data)) {
        return true;
    }
    return 'title' in data && typeof data.title === 'string' && data.title.trim().length > 0;
}

function GamePage() {
    const { id } = useParams<{ id: string }>();
    const [selectedGame, setSelectedGame] = useState<Game | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);

    const fetchGameData = useCallback(async () => {
        try {
            setLoading(true);
            setNotFound(false);
            const gameData = await gameAPI.getGameById(id!);
            if (!isRenderableGameRecord(gameData)) {
                setSelectedGame(null);
                setNotFound(true);
                setError(null);
                return;
            }
            setSelectedGame(gameData);
            setError(null);
        } catch (err) {
            console.error("Error fetching game details:", err);
            setError("Failed to load game details. Please try again later.");
            setSelectedGame(null);
            setNotFound(false);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchGameData();
    }, [fetchGameData]);

    if (loading) {
        return <PageLoading label="Loading game details" />;
    }

    if (error) {
        return <PageError message={error} onRetry={fetchGameData} />;
    }

    if (notFound || !selectedGame) {
        return (
            <PageError
                message="We could not find that game. It may have been removed, or the link is invalid."
                onRetry={fetchGameData}
                retryLabel="Try again"
            />
        );
    }

    return (
        <div className='GamePage'>
            <Button component={RouterLink} to="/" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
                Back to library
            </Button>
            <div className='GamePage__body'>
                <GamePageDisplay foundGame={selectedGame} />
                <GamePageDetails foundGame={selectedGame} />
            </div>
        </div>
    );
}

export default GamePage;