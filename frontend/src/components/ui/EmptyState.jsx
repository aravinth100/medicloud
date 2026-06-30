import React from 'react';
import Button from './Button';

const EmptyState = ({
  icon: Icon,
  title = 'No records found',
  description = 'There are no items to display at the moment.',
  actionText,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 py-16 text-center border border-dashed border-slate-800 rounded-3xl bg-slate-900/10">
      {Icon && (
        <div className="p-4 rounded-full bg-slate-800/40 text-cyan-400 mb-4 animate-pulse">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-200 tracking-wide">
        {title}
      </h3>
      <p className="mt-1 text-sm text-slate-400 max-w-sm mx-auto mb-6">
        {description}
      </p>
      {actionText && onAction && (
        <Button onClick={onAction} size="sm">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
