import "./AddGame.scss";
import type { FormEvent } from 'react';
import {
    Box,
    Typography,
    Container,
    Paper,
    Alert,
    Grid,
    Divider,
    Chip
} from '@mui/material';
import { styled } from '@mui/material/styles';

// Custom hooks
import { useGameForm, genres, platforms } from './hooks/useGameForm';
import { useGameSubmission } from './hooks/useGameSubmission';

// Components
import GameFormBasics from './components/GameFormBasics';
import GameFormDetails from './components/GameFormDetails';
import GameFormDescription from './components/GameFormDescription';
import FormActions from './components/FormActions';

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(4),
    borderRadius: theme.spacing(2),
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
}));

const FormTitle = styled(Typography)(({ theme }) => ({
    marginBottom: theme.spacing(4),
    color: theme.palette.primary.main,
    fontWeight: 600,
    textAlign: 'center',
})) as typeof Typography;

function AddGame() {
    const {
        formData,
        formErrors,
        handleChange,
        handleRatingChange,
        validateForm,
        resetForm,
        getFormattedData
    } = useGameForm();

    const {
        loading,
        error,
        success,
        submitGame,
        resetStatus
    } = useGameSubmission({ onBeforeRedirect: resetForm });

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        const gameData = getFormattedData();
        await submitGame(gameData);
    };

    return (
        <Container maxWidth="md" sx={{ mt: 3, mb: 5 }} className="add-game-container">
            <StyledPaper>
                <FormTitle variant="h4" component="h1">
                    Add New Game
                </FormTitle>

                <Divider sx={{ mb: 4 }}>
                    <Chip label="Game Information" color="primary" />
                </Divider>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }} onClose={resetStatus}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 3 }}>
                        Game added. Taking you back to your library...
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
                    <Grid container spacing={3}>
                        <GameFormBasics
                            formData={formData}
                            formErrors={formErrors}
                            handleChange={handleChange}
                            genres={genres}
                            platforms={platforms}
                        />
                        
                        <GameFormDetails
                            formData={formData}
                            formErrors={formErrors}
                            handleChange={handleChange}
                            handleRatingChange={handleRatingChange}
                        />
                        
                        <GameFormDescription
                            formData={formData}
                            handleChange={handleChange}
                        />
                        
                        {/* Stay disabled after success so the redirect delay can't post a duplicate */}
                        <FormActions loading={loading || success} />
                    </Grid>
                </Box>
            </StyledPaper>
        </Container>
    );
}

export default AddGame;