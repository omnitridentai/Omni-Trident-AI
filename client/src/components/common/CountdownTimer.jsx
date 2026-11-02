import { useState, useEffect } from 'react';
import { differenceInSeconds, isPast } from 'date-fns';
import { ClockIcon } from '@heroicons/react/24/outline';

const CountdownTimer = ({ endDate, onExpire }) => {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const compute = () => {
      const end = new Date(endDate);
      if (isPast(end)) {
        setTimeLeft(null);
        onExpire?.();
        return;
      }
      const total = differenceInSeconds(end, new Date());
      const days = Math.floor(total / 86400);
      const hours = Math.floor((total % 86400) / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const seconds = total % 60;
      setTimeLeft({ days, hours, minutes, seconds, total });
    };

    compute();
    const interval = setInterval(compute, 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  if (!timeLeft) {
    return (
      <span className="inline-flex items-center gap-1 text-red-600 font-medium text-sm">
        <ClockIcon className="h-4 w-4" />
        Bidding Closed
      </span>
    );
  }

  const isUrgent = timeLeft.total < 48 * 3600;

  return (
    <span className={`inline-flex items-center gap-1 font-medium text-sm ${isUrgent ? 'text-red-600' : 'text-gray-700'}`}>
      <ClockIcon className={`h-4 w-4 ${isUrgent ? 'text-red-500' : 'text-gray-400'}`} />
      {timeLeft.days > 0 && `${timeLeft.days}d `}
      {`${String(timeLeft.hours).padStart(2, '0')}h `}
      {`${String(timeLeft.minutes).padStart(2, '0')}m `}
      {`${String(timeLeft.seconds).padStart(2, '0')}s`}
    </span>
  );
};

export default CountdownTimer;
