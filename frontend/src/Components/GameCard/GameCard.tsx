import * as React from 'react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import { Link } from 'react-router-dom';
import gameImg from "../../Assets/1784571.png";
import { gameAPI } from '../../services/api';
import { getGameImageUrlCandidates } from '../../utils/imageSources';
import { getGameId } from '../../utils/gameId';
import type { Game } from '../../types';
import "./GameCard.scss";

const prefetchedGameIds = new Set<string | number>();

const GameCard = React.memo(({ game }: { game: Game }) => {
    const gameId = getGameId(game);
    const [imageLoaded, setImageLoaded] = useState(false);
    const imageCandidates = useMemo(
        () => getGameImageUrlCandidates(game.image, gameImg, { cdnWidth: 320 }),
        [game.image]
    );
    const [imageIndex, setImageIndex] = useState(0);
    const imageSrc = imageCandidates[imageIndex] || gameImg;

    useEffect(() => {
        setImageIndex(0);
        setImageLoaded(false);
    }, [game.image]);

    const handleImageLoad = () => {
        setImageLoaded(true);
    };

    const handleImageError = () => {
        if (imageIndex < imageCandidates.length - 1) {
            setImageIndex((currentIndex) => currentIndex + 1);
            return;
        }

        setImageLoaded(true); // Stop showing skeleton after all fallbacks fail.
    };

    const prefetchGamePage = useCallback(() => {
        if (!gameId || prefetchedGameIds.has(gameId)) {
            return;
        }

        prefetchedGameIds.add(gameId);
        gameAPI.prefetchGameById(gameId);
    }, [gameId]);

    return (
        <Card
            className="game-card"
            // A real link: focusable, opens with Enter, supports open-in-new-tab
            {...(gameId && { component: Link, to: `/game/${gameId}` })}
            onMouseEnter={prefetchGamePage}
            onFocus={prefetchGamePage}
            sx={{
                height: 350,
                width: '100%',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'none' }, // beat the global a:hover underline
            }}
        >
            {!imageLoaded && (
                <Skeleton
                    variant="rectangular"
                    width="100%"
                    animation="wave"
                    sx={{
                        flexShrink: 0,
                        backgroundColor: 'rgba(22, 27, 34, 0.95)',
                    }}
                />
            )}
            <CardMedia
                component="img"
                alt={game.title}
                width={320}
                height={200}
                image={imageSrc}
                loading="lazy"
                decoding="async"
                // React 18 only accepts the lowercase attribute; its types only know the camelCase one.
                {...{ fetchpriority: 'low' }}
                onLoad={handleImageLoad}
                onError={handleImageError}
                sx={{
                    objectFit: 'contain',
                    padding: '10px',
                }}
            />
            <CardContent className="game-card__content">
                <Typography
                    className="game-card__title"
                    variant="h6"
                    component="div"
                    sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        color: '#ffffff',
                    }}
                >
                    {game.title}
                </Typography>
                <Stack className="game-card__chips" direction="column" spacing={1}>
                    <Chip
                        label={game.genre || "Genre Unknown"}
                        color="primary"
                        size="small"
                        sx={{
                            borderRadius: 1,
                            fontWeight: 600,
                            width: 'fit-content',
                        }}
                    />
                    <Chip
                        label={game.developer || "Developer Unknown"}
                        color="secondary"
                        size="small"
                        sx={{
                            borderRadius: 1,
                            fontWeight: 600,
                            width: 'fit-content',
                        }}
                    />
                </Stack>
            </CardContent>
        </Card>
    );
});

GameCard.displayName = 'GameCard';

export default GameCard;
