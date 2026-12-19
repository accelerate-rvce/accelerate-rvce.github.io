import React from 'react';

interface PillMarqueeProps {
  words?: string[];
  className?: string;
}

export const PillMarquee: React.FC<PillMarqueeProps> = ({ words, className = '' }) => {
  const isWords = Array.isArray(words) && words.length > 0;
  const copy = (
    <div className="flex shrink-0 items-center gap-2 pr-2" aria-hidden="true">
      {isWords
        ? words!.map((w, i) => <i key={`${w}-${i}`}>{w}</i>)
        : Array.from({ length: 14 }).map((_, i) => <i key={i} />)}
    </div>
  );

  return (
    <div className={`pill-run ${isWords ? 'pill-run--words' : ''} ${className}`} aria-hidden="true">
      <div className="pill-run__track">
        {copy}
        {copy}
      </div>
    </div>
  );
};

export default PillMarquee;
