import React from 'react';

export const BentoGrid: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 max-w-7xl mx-auto ${className}`}>
      {children}
    </div>
  );
};

export const BentoCard: React.FC<{
  title: string;
  description: string;
  icon: React.ReactNode;
  colSpan?: number;
  className?: string;
  children?: React.ReactNode;
}> = ({ title, description, icon, colSpan = 1, className = "", children }) => {
  return (
    <div className={`
      relative overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 
      bg-white dark:bg-zinc-900 p-6 shadow-sm transition-all hover:shadow-md
      flex flex-col justify-between
      ${colSpan === 2 ? 'md:col-span-2' : 'md:col-span-1'}
      ${colSpan === 3 ? 'md:col-span-3' : ''}
      ${className}
    `}>
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 rounded-lg bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400">
          {icon}
        </div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{title}</h3>
      </div>
      <p className="text-zinc-600 dark:text-zinc-400 mb-4">{description}</p>
      {children && <div className="mt-auto pt-4">{children}</div>}
      
      {/* Decorative gradient */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-gradient-to-br from-brand-500/10 to-transparent rounded-full blur-xl pointer-events-none" />
    </div>
  );
};