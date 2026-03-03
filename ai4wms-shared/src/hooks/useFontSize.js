import { useState, useEffect } from 'react';

const useFontSize = () => {
  const [notificationFontSize, setNotificationFontSize] = useState('14px');

  useEffect(() => {
    // You can implement font size logic based on user preferences or screen size
    const updateFontSize = () => {
      const screenWidth = window.innerWidth;
      if (screenWidth < 768) {
        setNotificationFontSize('12px');
      } else if (screenWidth < 1024) {
        setNotificationFontSize('13px');
      } else {
        setNotificationFontSize('14px');
      }
    };

    updateFontSize();
    window.addEventListener('resize', updateFontSize);

    return () => window.removeEventListener('resize', updateFontSize);
  }, []);

  return { notificationFontSize };
};

export default useFontSize;