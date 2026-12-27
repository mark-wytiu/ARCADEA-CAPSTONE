import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Game } from '../../../types';

const debounce = (func: (value: string) => void, delay: number) => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const debounced = (value: string) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(value), delay);
    };
    debounced.cancel = () => clearTimeout(timeoutId);
    return debounced;
};

/**
 * URL-backed filter state and a single derived filtered/sorted list for the home page.
 */
export function useHomePageFilters(games: Game[]) {
    const [searchParams, setSearchParams] = useSearchParams();

    const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(() => searchParams.get('search') || '');
    const [selectedGenre, setSelectedGenre] = useState(() => searchParams.get('genre') || 'All');
    const [selectedPlatform, setSelectedPlatform] = useState(() => searchParams.get('platform') || 'All');
    const [sortBy, setSortBy] = useState(() => searchParams.get('sortBy') || 'title');
    const [sortOrder, setSortOrder] = useState(() => searchParams.get('sortOrder') || 'asc');

    const updateURLParams = useCallback((updates: Record<string, string | number>) => {
        setSearchParams((prev) => {
            const newSearchParams = new URLSearchParams(prev);
            Object.entries(updates).forEach(([key, value]) => {
                if (value === '' || value === 'All' || (key === 'page' && value === 1)) {
                    newSearchParams.delete(key);
                } else {
                    newSearchParams.set(key, value.toString());
                }
            });
            // A filter or sort change starts again from the first page.
            if (!('page' in updates)) {
                newSearchParams.delete('page');
            }
            return newSearchParams;
        });
    }, [setSearchParams]);

    // The debounced call fires later, so it must use the latest updateURLParams:
    // react-router's setSearchParams passes `prev` from the render it was created in.
    const updateURLParamsRef = useRef(updateURLParams);
    useEffect(() => {
        updateURLParamsRef.current = updateURLParams;
    }, [updateURLParams]);

    const debouncedUpdateSearch = useMemo(
        () =>
            debounce((value: string) => {
                setDebouncedSearchTerm(value);
                updateURLParamsRef.current({ search: value });
            }, 300),
        []
    );

    // Don't let a pending search update navigate after the page has unmounted.
    useEffect(() => debouncedUpdateSearch.cancel, [debouncedUpdateSearch]);

    useEffect(() => {
        const urlSearch = searchParams.get('search') || '';
        setSearchTerm(urlSearch);
        setDebouncedSearchTerm(urlSearch);
        setSelectedGenre(searchParams.get('genre') || 'All');
        setSelectedPlatform(searchParams.get('platform') || 'All');
        setSortBy(searchParams.get('sortBy') || 'title');
        setSortOrder(searchParams.get('sortOrder') || 'asc');
    }, [searchParams]);

    const filteredGames = useMemo(() => {
        let result = [...games];

        if (debouncedSearchTerm) {
            const q = debouncedSearchTerm.toLowerCase();
            result = result.filter(
                (game) =>
                    game.title?.toLowerCase().includes(q) ||
                    game.developer?.toLowerCase().includes(q) ||
                    game.description?.toLowerCase().includes(q)
            );
        }

        if (selectedGenre !== 'All') {
            result = result.filter((game) => game.genre === selectedGenre);
        }

        if (selectedPlatform !== 'All') {
            result = result.filter(
                (game) =>
                    game.platform === selectedPlatform ||
                    (game.platforms && game.platforms.includes(selectedPlatform))
            );
        }

        result.sort((a, b) => {
            let aValue = a[sortBy as keyof Game] || '';
            let bValue = b[sortBy as keyof Game] || '';

            if (sortBy === 'rating' || sortBy === 'price') {
                aValue = Number(aValue) || 0;
                bValue = Number(bValue) || 0;
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            }
            return aValue < bValue ? 1 : -1;
        });

        return result;
    }, [games, debouncedSearchTerm, selectedGenre, selectedPlatform, sortBy, sortOrder]);

    const handleSortChange = useCallback(
        (event: { target: { value: string } }) => {
            const newSortBy = event.target.value;
            setSortBy(newSortBy);
            updateURLParams({ sortBy: newSortBy });
        },
        [updateURLParams]
    );

    const toggleSortOrder = useCallback(() => {
        const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
        setSortOrder(newOrder);
        updateURLParams({ sortOrder: newOrder });
    }, [sortOrder, updateURLParams]);

    const handleGenreChange = useCallback(
        (event: { target: { value: string } }) => {
            const newGenre = event.target.value;
            setSelectedGenre(newGenre);
            updateURLParams({ genre: newGenre });
        },
        [updateURLParams]
    );

    const handlePlatformChange = useCallback(
        (event: { target: { value: string } }) => {
            const newPlatform = event.target.value;
            setSelectedPlatform(newPlatform);
            updateURLParams({ platform: newPlatform });
        },
        [updateURLParams]
    );

    const handleSearchChange = useCallback(
        (event: { target: { value: string } }) => {
            const newSearchTerm = event.target.value;
            setSearchTerm(newSearchTerm);
            debouncedUpdateSearch(newSearchTerm);
        },
        [debouncedUpdateSearch]
    );

    const clearFilters = useCallback(() => {
        debouncedUpdateSearch.cancel();
        setSearchTerm('');
        setSelectedGenre('All');
        setSelectedPlatform('All');
        setSortBy('title');
        setSortOrder('asc');
        setSearchParams(new URLSearchParams());
    }, [setSearchParams, debouncedUpdateSearch]);

    const filterControlsProps = useMemo(
        () => ({
            searchTerm,
            setSearchTerm,
            selectedGenre,
            setSelectedGenre,
            selectedPlatform,
            setSelectedPlatform,
            sortBy,
            sortOrder,
            handleSortChange,
            toggleSortOrder,
            handleGenreChange,
            handlePlatformChange,
            handleSearchChange,
            clearFilters,
            updateURLParams,
        }),
        [
            searchTerm,
            setSearchTerm,
            selectedGenre,
            setSelectedGenre,
            selectedPlatform,
            setSelectedPlatform,
            sortBy,
            sortOrder,
            handleSortChange,
            toggleSortOrder,
            handleGenreChange,
            handlePlatformChange,
            handleSearchChange,
            clearFilters,
            updateURLParams,
        ]
    );

    return {
        filteredGames,
        sortInfo: { sortBy, sortOrder },
        filterControlsProps,
    };
}
