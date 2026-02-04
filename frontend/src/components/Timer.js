import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Timer = ({ roomCode }) => {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning]);

  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleReset = () => {
    setSeconds(0);
    setIsRunning(false);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-8" data-testid="timer-component">
      <div className="text-8xl font-mono tabular-nums text-primary font-light" data-testid="timer-display">
        {formatTime(seconds)}
      </div>
      
      <div className="flex gap-4">
        <Button
          onClick={() => setIsRunning(!isRunning)}
          className="bg-primary hover:bg-primary-hover text-white rounded-full px-8 py-6 text-lg font-medium shadow-soft hover:shadow-hover hover:-translate-y-0.5 transition-all"
          data-testid="timer-play-pause-btn"
        >
          {isRunning ? (
            <>
              <Pause className="w-6 h-6 mr-2" />
              Duraklat
            </>
          ) : (
            <>
              <Play className="w-6 h-6 mr-2" />
              Başlat
            </>
          )}
        </Button>
        
        <Button
          onClick={handleReset}
          variant="outline"
          className="rounded-full px-6 py-6 border-2"
          data-testid="timer-reset-btn"
        >
          <RotateCcw className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};

export default Timer;