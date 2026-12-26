import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import ScrollToTop from './ScrollToTop';

function Nav() {
    const navigate = useNavigate();
    return (
        <>
            <button onClick={() => navigate('/?page=2')}>page 2</button>
            <button onClick={() => navigate('/game/1')}>game</button>
        </>
    );
}

test('scrolls to top on path change but not on query change', () => {
    window.scrollTo = vi.fn();
    render(
        <MemoryRouter initialEntries={['/']}>
            <ScrollToTop />
            <Nav />
        </MemoryRouter>
    );
    vi.mocked(window.scrollTo).mockClear();

    fireEvent.click(screen.getByText('page 2'));
    expect(window.scrollTo).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('game'));
    // 'instant' overrides the global smooth scroll-behavior so a new page starts at the top.
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
});
