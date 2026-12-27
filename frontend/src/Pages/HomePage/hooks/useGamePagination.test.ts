import { renderHook, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useGamePagination } from './useGamePagination';

const games = Array.from({ length: 13 }, (_, i) => ({ id: i }));

test('useGamePagination shows 12 per page', () => {
    const { result } = renderHook(() => useGamePagination(games), { wrapper: MemoryRouter });
    expect(result.current.totalPages).toBe(2);
    expect(result.current.currentPageGames).toHaveLength(12);
});

test('page change scrolls instantly under reduced motion', () => {
    window.matchMedia = vi.fn(() => ({ matches: true }) as MediaQueryList);
    window.scrollTo = vi.fn();
    const { result } = renderHook(() => useGamePagination(games), { wrapper: MemoryRouter });
    act(() => result.current.handlePageChange(null, 2));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
});
