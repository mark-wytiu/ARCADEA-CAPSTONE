import React, { useState } from 'react';
import {
    AppBar,
    Box,
    Toolbar,
    IconButton,
    Typography,
    Menu,
    Container,
    Button,
    MenuItem,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import { Link, useLocation } from 'react-router-dom';

import './Header.scss';

const NAV_ITEMS = [
    { label: 'Home', path: '/' },
    { label: 'Add Games', path: '/add-game' },
];

function isNavActive(pathname: string, itemPath: string) {
    if (itemPath === '/') {
        return pathname === '/';
    }
    return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}

function Header() {
    const [anchorElNav, setAnchorElNav] = useState<HTMLElement | null>(null);
    const location = useLocation();

    const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElNav(event.currentTarget);
    };

    const handleCloseNavMenu = () => {
        setAnchorElNav(null);
    };

    return (
        <AppBar position="fixed" className="header-container">
            <Container maxWidth={false}>
                <Toolbar disableGutters>
                    <Box sx={{ flex: '1 1 0', display: { xs: 'flex', md: 'none' }, alignItems: 'center' }}>
                        <IconButton
                            size="large"
                            aria-label="Open navigation menu"
                            aria-controls="menu-appbar"
                            aria-haspopup="true"
                            onClick={handleOpenNavMenu}
                            color="inherit"
                        >
                            <MenuIcon />
                        </IconButton>
                        <Menu
                            id="menu-appbar"
                            anchorEl={anchorElNav}
                            anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'left',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                            open={Boolean(anchorElNav)}
                            onClose={handleCloseNavMenu}
                            sx={{
                                display: { xs: 'block', md: 'none' },
                                '& .MuiPaper-root': { minWidth: 200 },
                            }}
                        >
                            {NAV_ITEMS.map((item) => (
                                <MenuItem
                                    key={item.path}
                                    component={Link}
                                    to={item.path}
                                    onClick={handleCloseNavMenu}
                                    selected={isNavActive(location.pathname, item.path)}
                                    sx={{ color: 'text.primary' }}
                                >
                                    <Typography textAlign="left" component="span" variant="body1">
                                        {item.label}
                                    </Typography>
                                </MenuItem>
                            ))}
                        </Menu>
                    </Box>

                    <Box
                        component={Link}
                        to="/"
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            flexGrow: 0,
                            color: 'inherit',
                            textDecoration: 'none',
                            mr: { md: 2 },
                        }}
                    >
                        <SportsEsportsIcon sx={{ mr: 1, color: 'primary.main' }} />
                        <Typography component="span" className="header-title" variant="h6" noWrap>
                            Arcadea
                        </Typography>
                    </Box>

                    {/* Equal-basis twin of the menu box, so the logo centres on phones */}
                    <Box sx={{ flex: '1 1 0' }} />

                    <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
                        {NAV_ITEMS.map((item) => (
                            <Button
                                key={item.path}
                                component={Link}
                                to={item.path}
                                className={`nav-button${isNavActive(location.pathname, item.path) ? ' active' : ''}`}
                                sx={{ my: 2, color: 'white', display: 'block' }}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
}
export default Header;
