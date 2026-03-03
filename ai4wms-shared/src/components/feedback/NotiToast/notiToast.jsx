import { closeSnackbar, enqueueSnackbar } from 'notistack';
import { HighlightOff } from '@mui/icons-material';
import ProgressBar from './ProgressBar';
import './notiToast.css';

const enqueueSnackbarClose = (key) => {
  closeSnackbar(key);
};

const commonToast = (message, color, dur, options, notificationFontSize) => {
  const duration = dur || 5000;
  
  enqueueSnackbar(message, {
    variant: color || 'success',
    autoHideDuration: duration,
    anchorOrigin: { vertical: 'top', horizontal: 'center' },
    preventDuplicate: true,
    style: { top: '70px', fontSize: notificationFontSize || '14px' },
    className: 'alert-snackbar',
    action: (key) => (
      <>
        <ProgressBar duration={duration} close={() => enqueueSnackbarClose(key)} />
        <HighlightOff
          onClick={() => enqueueSnackbarClose(key)}
          sx={{ 
            position: 'relative', 
            bottom: '11px', 
            cursor: 'pointer', 
            fontSize: '15px' 
          }}
        />
      </>
    ),
    ...options,
  });
};

export default commonToast;