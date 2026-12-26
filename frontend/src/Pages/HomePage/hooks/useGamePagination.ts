import { useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

// 12 fills whole rows at 4, 3, 2 and 1 columns.
export const GAMES_PER_PAGE = 12;

export const useGamePagination = <T>(filteredGames: T[]) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const pageParam = searchParams.get('page');
    const parsedPage = parseInt(pageParam || '1', 10);
    const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    const totalPages = useMemo(() => {
        const total = Math.ceil(filteredGames.length / GAMES_PER_PAGE);
        return total > 0 ? total : 1;
    }, [filteredGames]);

    useEffect(() => {
        if (currentPage > totalPages && totalPages > 0 && filteredGames.length > 0) {
            const newPage = Math.min(currentPage, totalPages);
            setSearchParams((prev) => {
                const newSearchParams = new URLSearchParams(prev);
                if (newPage === 1) {
                    newSearchParams.delete('page');
                } else {
                    newSearchParams.set('page', String(newPage));
                }
                return newSearchParams;
            });
        }
    }, [totalPages, currentPage, setSearchParams, filteredGames.length]);

    const currentPageGames = useMemo(
        () =>
            filteredGames.slice(
                (currentPage - 1) * GAMES_PER_PAGE,
                currentPage * GAMES_PER_PAGE
            ),
        [filteredGames, currentPage]
    );

    const handlePageChange = useCallback((_event: unknown, value: number) => {
        setSearchParams((prev) => {
            const newSearchParams = new URLSearchParams(prev);
            if (value === 1) {
                newSearchParams.delete('page');
            } else {
                newSearchParams.set('page', value.toString());
            }
            return newSearchParams;
        });

        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }, [setSearchParams]);

    return { page: currentPage, totalPages, currentPageGames, handlePageChange };
};
