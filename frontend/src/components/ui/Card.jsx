import React from 'react';
import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  hoverable = true,
  onClick,
  animate = false,
  delay = 0,
}) => {
  const CardContent = (
    <div
      onClick={onClick}
      className={`rounded-2xl glass-card p-6 ${
        hoverable ? 'cursor-pointer hover:border-cyan-500/30' : ''
      } ${className}`}
    >
      {children}
    </div>
  );

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay }}
      >
        {CardContent}
      </motion.div>
    );
  }

  return CardContent;
};

// Sub-components for better structural semantics
export const CardHeader = ({ children, className = '' }) => (
  <div className={`border-b border-slate-800/60 pb-4 mb-4 flex items-center justify-between ${className}`}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-lg font-semibold text-slate-100 ${className}`}>
    {children}
  </h3>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={`text-slate-300 text-sm leading-relaxed ${className}`}>
    {children}
  </div>
);

export default Card;
