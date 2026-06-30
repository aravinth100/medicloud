import React from 'react';

const Loader = ({ size = 'md', fullPage = false, text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-4',
    lg: 'w-16 h-16 border-4',
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div
        className={`${sizeClasses[size]} border-t-cyan-400 border-r-transparent border-b-cyan-400 border-l-transparent animate-spin rounded-full`}
      />
      {text && <p className="text-slate-400 text-sm font-medium tracking-wide animate-pulse">{text}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md">
        {spinner}
      </div>
    );
  }

  return spinner;
};

// Shimmer skeleton loaders for smooth content loading animations
export const SkeletonLoader = ({ variant = 'card', count = 1 }) => {
  const cards = Array.from({ length: count });

  if (variant === 'table') {
    return (
      <div className="w-full space-y-4">
        <div className="h-8 bg-slate-800/40 rounded-lg shimmer-bg w-full" />
        {cards.map((_, i) => (
          <div key={i} className="h-14 bg-slate-800/20 rounded-lg shimmer-bg w-full" />
        ))}
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className="space-y-3">
        {cards.map((_, i) => (
          <div key={i} className="flex gap-4 items-center p-3 border border-slate-800 rounded-xl">
            <div className="w-10 h-10 bg-slate-800 rounded-full shimmer-bg shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-slate-800 rounded shimmer-bg w-1/3" />
              <div className="h-3 bg-slate-800 rounded shimmer-bg w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cards.map((_, i) => (
        <div key={i} className="border border-slate-800 bg-slate-900/40 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-800 rounded-full shimmer-bg" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-slate-800 rounded shimmer-bg w-1/2" />
              <div className="h-3 bg-slate-800 rounded shimmer-bg w-1/3" />
            </div>
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-3.5 bg-slate-800 rounded shimmer-bg" />
            <div className="h-3.5 bg-slate-800 rounded shimmer-bg w-5/6" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default Loader;
