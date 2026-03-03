import { useEffect, useState, useRef } from 'react';
import { Box } from '@mui/material';

const ProgressBar = ({ duration, close }) => {
  const [progress, setProgress] = useState(100);
  const intervalRef = useRef(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev - (100 / (duration / 100));
        if (newProgress <= 0) {
          return 0;
        }
        return newProgress;
      });
    }, 100);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [duration]);

  // Handle close when progress reaches 0
  useEffect(() => {
    if (progress <= 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      // Use setTimeout to defer the close call and avoid state update during render
      const timeoutId = setTimeout(() => {
        close();
      }, 0);
      
      return () => clearTimeout(timeoutId);
    }
  }, [progress, close]);

  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        height: '3px',
        width: `${progress}%`,
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        transition: 'width 0.1s linear',
        borderRadius: '0 0 4px 4px',
      }}
    />
  );
};

export default ProgressBar;