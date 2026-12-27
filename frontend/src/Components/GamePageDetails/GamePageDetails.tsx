import { Box, Chip, Rating, Stack, Typography } from '@mui/material';
import type { Game } from '../../types';

// Form saves price as a number (or null); Steam imports save a ready-made string like "$19.99".
// Seed data stores bare number strings like "4.99".
export function formatPrice(price?: string | number | null): string | null {
    if (typeof price === 'string' && /^\d+(\.\d+)?$/.test(price.trim())) price = Number(price);
    if (price === 0) return 'Free';
    if (typeof price === 'number') return Number.isFinite(price) ? `$${price.toFixed(2)}` : null;
    return price || null;
}

function GamePageDetails({ foundGame }: { foundGame: Game }) {
    // Games are saved with either `platforms` (array) or a single `platform` string
    const platforms = [foundGame.platforms ?? foundGame.platform ?? []].flat().filter(Boolean);
    const rating = Number(foundGame.rating) || 0;
    const facts = [
        ['Developer', foundGame.developer],
        ['Publisher', foundGame.publisher],
        ['Released', foundGame.releaseDate],
        ['Price', formatPrice(foundGame.price)],
    ].filter(([, value]) => value);

    return (
        <Stack spacing={2.5} sx={{ minWidth: 0 }}>
            <Typography
                variant="h3"
                component="h1"
                sx={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', overflowWrap: 'anywhere', mb: 0 }}
            >
                {foundGame.title}
            </Typography>

            {(foundGame.genre || platforms.length > 0) && (
                <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
                    {foundGame.genre && <Chip label={foundGame.genre} color="primary" />}
                    {platforms.map((platform) => (
                        <Chip key={platform} label={platform} color="secondary" />
                    ))}
                </Stack>
            )}

            {rating > 0 && <Rating value={rating} precision={0.5} readOnly />}

            {facts.length > 0 && (
                <Box
                    component="dl"
                    sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 3, rowGap: 1, m: 0 }}
                >
                    {facts.map(([label, value]) => (
                        <Box key={label} sx={{ display: 'contents' }}>
                            <Typography component="dt" color="text.secondary">{label}</Typography>
                            <Typography component="dd" sx={{ m: 0, overflowWrap: 'anywhere' }}>{value}</Typography>
                        </Box>
                    ))}
                </Box>
            )}

            {foundGame.description && (
                <Typography color="text.secondary" sx={{ lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                    {foundGame.description}
                </Typography>
            )}
        </Stack>
    );
}

export default GamePageDetails;
