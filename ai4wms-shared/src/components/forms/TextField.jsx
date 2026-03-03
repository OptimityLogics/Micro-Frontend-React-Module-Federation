import { TextField as MuiTextField, Typography, Box } from '@mui/material';

const TextField = ({ 
  label, 
  placeholder, 
  value, 
  onChange, 
  error = false,
  helperText = '',
  variant = 'outlined',
  size = 'medium',
  fullWidth = false,
  disabled = false,
  required = false,
  type = 'text',
  multiline = false,
  rows = 1,
  InputProps,
  sx,
  ...props 
}) => {
  return (
    <Box sx={{ width: fullWidth ? '100%' : 'auto' }}>
      {label && (
        <Typography 
          variant="body2" 
          component="label"
          sx={{ 
            display: 'block',
            marginBottom: 1,
            fontWeight: 500,
            color: error ? 'error.main' : 'text.primary'
          }}
        >
          {label}
          {required && <span style={{ color: 'red', marginLeft: 4 }}>*</span>}
        </Typography>
      )}
      <MuiTextField
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        error={error}
        helperText={helperText}
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        disabled={disabled}
        type={type}
        multiline={multiline}
        rows={multiline ? rows : undefined}
        InputProps={InputProps}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: 'primary.main',
            },
          },
          ...sx
        }}
        {...props}
      />
    </Box>
  );
};

export default TextField;