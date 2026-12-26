import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gameAPI } from '../../../services/api';
import type { NewGame } from '../../../types';

// options.onBeforeRedirect runs right before navigate after a successful add (e.g. reset form).
export const useGameSubmission = (options: { onBeforeRedirect?: () => void } = {}) => {
    const { onBeforeRedirect } = options;
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const mountedRef = useRef(false);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    const submitGame = async (gameData: NewGame) => {
        try {
            setLoading(true);
            setError(null);

            await gameAPI.addGame(gameData);
            setSuccess(true);

            // Navigate to home after successful submission
            setTimeout(() => {
                if (!mountedRef.current) {
                    return; // the user already left this page; don't pull them back
                }
                onBeforeRedirect?.();
                navigate('/');
            }, 1500);

        } catch (error) {
            console.error("Error adding game:", error);
            setError("Failed to add game. Please try again.");
            setSuccess(false);
        } finally {
            setLoading(false);
        }
    };

    const resetStatus = () => {
        setError(null);
        setSuccess(false);
    };

    return {
        loading,
        error,
        success,
        submitGame,
        resetStatus
    };
}; 