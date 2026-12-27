import React from 'react';
import { Box, Typography } from '@mui/material';
import { SORT_OPTIONS } from '../FilterControls/FilterControls';

interface GameResultsStatsProps {
    shownGamesCount: number;
    totalFilteredGames: number;
    sortBy: string;
    sortOrder: string;
}

const GameResultsStats = ({ shownGamesCount, totalFilteredGames, sortBy, sortOrder }: GameResultsStatsProps) => {
    const sortLabel = (SORT_OPTIONS.find(([value]) => value === sortBy)?.[1] ?? sortBy).toLowerCase();
    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 0.5,
                mb: 3,
                mt: 4,
                px: { xs: 0.5, sm: 2 },
            }}
            className="game-count"
        >
            <Typography
                variant="body1"
                sx={{
                    color: 'white',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.7)',
                    fontWeight: 500,
                    fontSize: '1rem'
                }}
            >
                Showing {shownGamesCount} of {totalFilteredGames} games
            </Typography>
            <Typography
                variant="body2"
                sx={{
                    color: 'white',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.7)',
                    fontStyle: 'italic',
                    fontSize: '0.9rem'
                }}
            >
                Sorted by {sortLabel}, {sortOrder === 'desc' ? 'descending' : 'ascending'}
            </Typography>
        </Box>
    );
};

export default GameResultsStats; 