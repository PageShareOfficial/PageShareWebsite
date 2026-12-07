'use client';

import { useEffect, useState } from 'react';
import {
  FUNDING_CONGRATULATIONS,
  FUNDING_SLIDER_INTERVAL_MS,
} from '@/constants/networkPreview';

const SLIDE_HEIGHT_PX = 28;

function slideHeightStyle(): { height: number } {
  return { height: SLIDE_HEIGHT_PX };
}

function FundingSlide({ message, active }: { message: string; active: boolean }) {
  return (
    <p
      data-active={active}
      className="flex items-center truncate text-sm text-emerald-200"
      style={slideHeightStyle()}
    >
      {message}
    </p>
  );
}

export default function FundingCongratulationsSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % FUNDING_CONGRATULATIONS.length);
    }, FUNDING_SLIDER_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const offset = index * SLIDE_HEIGHT_PX;

  return (
    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2">
      <div className="overflow-hidden" style={slideHeightStyle()} aria-live="polite">
        <div
          className="transition-transform duration-500 ease-out"
          style={{ transform: `translateY(-${offset}px)` }}
        >
          {FUNDING_CONGRATULATIONS.map((message, messageIndex) => (
            <FundingSlide key={message} message={message} active={messageIndex === index} />
          ))}
        </div>
      </div>
    </div>
  );
}
