import { Box, Breadcrumbs, Link, Paper } from '@mui/material';
import { NavigateNext, Home } from '@mui/icons-material';

const MainContent = ({ children, breadcrumbs = [] }) => {
  const getBreadcrumbs = () => {
    const baseBreadcrumbs = [
      { label: 'Home', path: '/', icon: <Home sx={{ mr: 0.5, fontSize: 16 }} /> }
    ];
    
    return [...baseBreadcrumbs, ...breadcrumbs];
  };

  return (
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        bgcolor: 'grey.50',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        width:'100%'
        
      }}
    >
      {/* Header with Breadcrumbs */}
      <Paper
        sx={{
          p: 3,
          mb: 0,
          borderRadius: 0,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'white'
        }}
      >
        <Box sx={{ mt: 8 }}>
          {/* Breadcrumbs */}
          <Breadcrumbs
            separator={<NavigateNext fontSize="small" />}
            sx={{ mb: 2}}
          >
            {getBreadcrumbs().map((crumb, index) => (
              <Link
                key={index}
                underline="hover"
                color={index === getBreadcrumbs().length - 1 ? 'text.primary' : 'inherit'}
                href={crumb.path}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  fontWeight: index === getBreadcrumbs().length - 1 ? 600 : 400
                }}
              >
                {crumb.icon}
                {crumb.label}
              </Link>
            ))}
          </Breadcrumbs>
        </Box>
      </Paper>

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          p: 0,
          bgcolor: 'grey.50'
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default MainContent;