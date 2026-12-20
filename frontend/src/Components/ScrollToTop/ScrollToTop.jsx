import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Keyed on pathname only: filter and ?page changes manage their own scroll.
export default function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [pathname]);
    return null;
}
