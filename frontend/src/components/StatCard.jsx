import React from 'react';

const StatCard = ({ title, value, icon: Icon, description, trend, trendType = 'neutral' }) => {
  const trendColor = {
    up: 'text-emerald-500 dark:text-emerald-400',
    down: 'text-rose-500 dark:text-rose-400',
    neutral: 'text-slate-400 dark:text-slate-500',
  };

  return (
    <div className="glass rounded-2xl p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-dark-800">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{value}</h3>
        </div>
        <div className="rounded-xl bg-brand-50 p-3 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
          <Icon className="h-6 w-6" />
        </div>
      </div>
      {(description || trend) && (
        <div className="mt-4 flex items-center gap-1.5 text-xs">
          {trend && (
            <span className={`font-semibold ${trendColor[trendType]}`}>{trend}</span>
          )}
          {description && (
            <span className="text-slate-400 dark:text-slate-500">{description}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
```,Description:
