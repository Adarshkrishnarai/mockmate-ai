import React from 'react';

const Spinner = ({ size = 'md', color = 'brand' }) => {
  const sizeClasses = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-4',
  };

  const colorClasses = {
    brand: 'border-t-brand-600 border-brand-200 dark:border-brand-900 dark:border-t-brand-500',
    white: 'border-t-white border-white/20',
  };

  return (
    <div
      className={`animate-spin rounded-full border-solid ${sizeClasses[size]} ${colorClasses[color]}`}
    />
  );
};

export default Spinner;
