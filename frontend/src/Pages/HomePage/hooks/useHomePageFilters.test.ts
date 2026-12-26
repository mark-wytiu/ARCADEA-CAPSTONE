import { createElement, type PropsWithChildren } from 'react';
import { renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { Game } from '../../../types';
import { useHomePageFilters } from './useHomePageFilters';

const games: Game[] = [
    { id: 1, title: 'Zelda', genre: 'RPG', developer: 'Nintendo', platforms: ['PC'] },
    { id: '5qp1flzlv5vbgty', title: 'Helldiver  2', genre: 'shooter' },
];

const titlesAt = (url: string) => {
    const wrapper = ({ children }: PropsWithChildren) =>
        createElement(MemoryRouter, { initialEntries: [url] }, children);
    const { result } = renderHook(() => useHomePageFilters(games), { wrapper });
    return result.current.filteredGames.map((game) => game.title);
};

test('sorting puts games with a missing field first', () => {
    expect(titlesAt('/?sortBy=developer')).toEqual(['Helldiver  2', 'Zelda']);
});

test('search skips games with missing fields', () => {
    expect(titlesAt('/?search=nintendo')).toEqual(['Zelda']);
});

test('platform filter skips games without platforms', () => {
    expect(titlesAt('/?platform=PC')).toEqual(['Zelda']);
});
