import { 
  FormControl, 
  Select, 
  MenuItem, 
  FormHelperText, 
  Typography, 
  Box, 
  OutlinedInput,
  IconButton,
  InputAdornment
} from '@mui/material';
import { Clear, ExpandMore } from '@mui/icons-material';

const Dropdown = ({
  label,
  value,
  onChange,
  options = [],
  error = false,
  helperText = '',
  disabled = false,
  required = false,
  size = 'medium',
  variant = 'outlined',
  fullWidth = true,
  placeholder = '',
  clearable = true,
  startAdornment,
  sx,
  ...props
}) => {
  const handleChange = (event) => {
    const newValue = event.target.value;
    if (onChange) {
      onChange(newValue);
    }
  };

  const handleClear = (event) => {
    event.stopPropagation();
    if (onChange) {
      onChange('');
    }
  };

  const showClearButton = clearable && value && !disabled;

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
      <FormControl
        fullWidth={fullWidth}
        error={error}
        disabled={disabled}
        size={size}
        variant={variant}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: 'primary.main',
            },
            '&:hover .clear-button': {
              opacity: 1,
            },
          },
          ...sx
        }}
        {...props}
      >
        <Select
          value={value || ''}
          onChange={handleChange}
          displayEmpty={!!placeholder}
          IconComponent={ExpandMore}
          input={
            <OutlinedInput 
              startAdornment={startAdornment}
              endAdornment={
                showClearButton && (
                  <InputAdornment position="end">
                    <IconButton
                      className="clear-button"
                      size="small"
                      onClick={handleClear}
                      onMouseDown={(e) => e.preventDefault()}
                      sx={{
                        opacity: 0,
                        transition: 'opacity 0.2s ease-in-out',
                        padding: '4px',
                        marginRight: '8px',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                        },
                      }}
                    >
                      <Clear fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                )
              }
            />
          }
        >
          {placeholder && (
            <MenuItem value="" disabled>
              <em>{placeholder}</em>
            </MenuItem>
          )}
          {options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    </Box>
  );
};

export default Dropdown;