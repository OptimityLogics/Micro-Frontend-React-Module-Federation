import { useSnackbar } from 'notistack';
import commonToast from '../components/feedback/NotiToast/notiToast.jsx';
import useFontSize from './useFontSize';

function useToast() {
  const { ...resetProps } = useSnackbar();
  const { notificationFontSize } = useFontSize();

  const showToast = (msg, color, duration, options) => {
    if (typeof msg === 'string' && msg.trim()) {
      commonToast(msg, color, duration, options, notificationFontSize);
    }
    
    if (typeof msg === 'object' && Array.isArray(msg?.details) && msg.details.length) {
      msg.details.map(({ shortDesc, messageNo }) =>
        commonToast(`${messageNo} - ${shortDesc}`, color, duration, options, notificationFontSize)
      );
    }
  };

  return { ...resetProps, showToast };
}

export default useToast;