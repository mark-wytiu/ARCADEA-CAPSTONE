import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Box } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import "./App.scss";
import Header from "./Components/Header/Header";
import Footer from "./Components/Footer/Footer";
import { RouteErrorBoundary } from "./Components/RouteErrorBoundary/RouteErrorBoundary";
import { PageLoading } from "./Components/PageStates/PageStates";

// Lazy load components
const HomePage = React.lazy(() => import("./Pages/HomePage/HomePage"));
const GamePage = React.lazy(() => import("./Pages/GamePage/GamePage"));
const AddGame = React.lazy(() => import("./Pages/AddGame/AddGame"));
const NotFoundPage = React.lazy(() => import("./Pages/NotFoundPage/NotFoundPage"));

// The SCSS forces dark surfaces, so MUI must use dark-mode text colors too (white text, light labels).
// Primary/secondary keep MUI's light-mode defaults so buttons and chips look the same as before.
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#1976d2' },
    secondary: { main: '#9c27b0' },
  },
});

function AppRoutes() {
  const location = useLocation();

  return (
    <>
      <Header />
      <Box sx={{ height: '64px' }} /> {/* Toolbar offset for fixed header */}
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
