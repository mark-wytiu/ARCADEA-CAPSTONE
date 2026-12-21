import { render, screen } from '@testing-library/react';
import GameResultsStats from './GameResultsStats';

test('shows the sort option label and order in words', () => {
    render(<GameResultsStats shownGamesCount={8} totalFilteredGames={39} sortBy="releaseDate" sortOrder="desc" />);
    expect(screen.getByText('Sorted by release date, descending')).toBeInTheDocument();
    expect(screen.getByText('Showing 8 of 39 games')).toBeInTheDocument();
});

test('falls back to the raw key for an unknown sort option', () => {
    render(<GameResultsStats shownGamesCount={1} totalFilteredGames={1} sortBy="price" sortOrder="asc" />);
    expect(screen.getByText('Sorted by price, ascending')).toBeInTheDocument();
});
