import { Box, Typography, Button, Container, Paper } from '@mui/material';
import { Home, ArrowBack, Search } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper 
        elevation={3} 
        sx={{ 
          p: 6, 
          textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.05) 0%, rgba(220, 0, 78, 0.05) 100%)'
        }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h1" 
            sx={{ 
              fontSize: '8rem', 
              fontWeight: 700, 
              color: 'primary.main',
              textShadow: '2px 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            404
          </Typography>
          <Typography 
            variant="h4" 
            gutterBottom 
            sx={{ 
              fontWeight: 600,
              color: 'text.primary',
              mb: 2
            }}
          >
            Page Not Found
          </Typography>
          <Typography 
            variant="h6" 
            color="textSecondary" 
            paragraph
            sx={{ mb: 4 }}
          >
            The page you're looking for doesn't exist or has been moved.
          </Typography>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Search sx={{ fontSize: 60, color: 'action.disabled', mb: 2 }} />
          <Typography variant="body1" color="textSecondary">
            This might have happened because:
          </Typography>
          <Box component="ul" sx={{ textAlign: 'left', maxWidth: 400, mx: 'auto', mt: 2 }}>
            <Typography component="li" variant="body2" color="textSecondary">
              The URL was typed incorrectly
            </Typography>
            <Typography component="li" variant="body2" color="textSecondary">
              The page has been moved or deleted
            </Typography>
            <Typography component="li" variant="body2" color="textSecondary">
              You don't have permission to access this page
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<Home />}
            onClick={() => navigate('/')}
            sx={{ minWidth: 150 }}
          >
            Go Home
          </Button>
          <Button
            variant="outlined"
            size="large"
            startIcon={<ArrowBack />}
            onClick={() => navigate(-1)}
            sx={{ minWidth: 150 }}
          >
            Go Back
          </Button>
        </Box>

        <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="body2" color="textSecondary">
            Need help? Contact support or return to the{' '}
            <Button 
              variant="text" 
              size="small" 
              onClick={() => navigate('/')}
              sx={{ textTransform: 'none', p: 0, minWidth: 'auto' }}
            >
              dashboard
            </Button>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default NotFoundPage;