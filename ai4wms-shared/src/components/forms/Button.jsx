import { Button as MuiButton, CircularProgress } from '@mui/material';

const Button = ({ 
  children, 
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  startIcon,
  endIcon,
  fullWidth = false,
  onClick,
  sx,
  ...props 
}) => {
  return (
    <MuiButton
      variant={variant}
      color={color}
      size={size}
      disabled={disabled || loading}
      startIcon={loading ? <CircularProgress size={16} color="inherit" /> : startIcon}
      endIcon={!loading ? endIcon : undefined}
      fullWidth={fullWidth}
      onClick={onClick}
      sx={{
        textTransform: 'none',
        fontWeight: 600,
        borderRadius: 2,
        boxShadow: variant === 'contained' ? 2 : 0,
        '&:hover': {
          boxShadow: variant === 'contained' ? 4 : 1,
          transform: 'translateY(-1px)',
        },
        transition: 'all 0.2s ease-in-out',
        ...sx
      }}
      {...props}
    >
      {children}
    </MuiButton>
  );
};

export default Button;