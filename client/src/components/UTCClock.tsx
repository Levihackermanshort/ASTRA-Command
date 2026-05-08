import { useState, useEffect } from 'react';

export function UTCClock() {
  const [time, setTime] = useState<string>('00:00:00 UTC');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const utcTime = now.toUTCString().split(' ')[4]; // Get HH:MM:SS
      setTime(`${utcTime} UTC`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <span className="font-mono text-sm text-cyan-400 neon-text">
      {time}
    </span>
  );
}
