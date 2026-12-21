import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Box } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import "./App.scss";
import Header from "./Components/Header/Header";
import Footer from "./Components/Footer/Footer";
import { RouteErrorBoundary } from "./Components/RouteErrorBoundary/RouteErrorBoundary";
import { PageLoading } from "./Components/PageStates/PageStates";
import ScrollToTop from "./Components/ScrollToTop/ScrollToTop";

// Lazy load components
const HomePage = React.lazy(() => import("./Pages/HomePage/HomePage"));
const GamePage = React.lazy(() => import("./Pages/GamePage/GamePage"));
const AddGame = React.lazy(() => import("./Pages/AddGame/AddGame"));
const NotFoundPage = React.lazy(() => import("./Pages/NotFoundPage/NotFoundPage"));

// Single source of colors for MUI components; values mirror styles/theme/_tokens.scss.
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00d4ff' }, // $brand-primary (MUI puts dark text on it: white would be ~1.8:1)
    secondary: { main: '#6c5ce7' }, // $brand-secondary-dark: white text passes AA, #8b5cf6 doesn't
    background: { default: '#0a0a0a', paper: '#1a2332' }, // $bg-primary, opaque $surface-panel-bg
    text: { secondary: '#b2bac2' }, // $text-tertiary
  },
  components: {
    // Dark mode lightens raised panels with a white overlay, which turned dialogs grey.
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

const BACKDROP_URL = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/images/carl-raw-m3hn2Kn5Bns-unsplash.jpg`;

// Darken the arcade photo for readable type; first layer stacks above the image.
const BACKDROP_SCRIM =
    'linear-gradient(180deg, rgba(10, 10, 10, 0.52) 0%, rgba(13, 20, 33, 0.74) 42%, rgba(10, 10, 10, 0.88) 100%), radial-gradient(120% 80% at 50% 0%, rgba(10, 10, 10, 0.35) 0%, transparent 55%)';

const MAIN_SX = {
    flex: 1,
    pt: '64px', // fixed header offset
    backgroundColor: '#0a0a0a',
    backgroundImage: `${BACKDROP_SCRIM}, url(${BACKDROP_URL})`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
};

function AppRoutes() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <Header />
      <Box component="main" sx={MAIN_SX}>
        <RouteErrorBoundary routePath={location.pathname}>
          <Suspense fallback={<PageLoading label="Loading page" />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/game/:id" element={<GamePage />} />
              <Route path="/add-game" element={<AddGame />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </RouteErrorBoundary>
      </Box>
      <Footer />
    </>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <div className="App">
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </div>
    </ThemeProvider>
  );
}

export default App;
