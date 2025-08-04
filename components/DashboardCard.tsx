import React from 'react';

interface DashboardCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick?: () => void;
  actionLabel?: string;
  disabled?: boolean;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, description, icon, onClick, actionLabel = "Lancer", disabled = false }) => {
  return (
    <div className={`
      bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 flex flex-col 
      transition-all duration-300 hover:shadow-2xl hover:shadow-sky-500/10 dark:hover:border-sky-500/50 hover:border-sky-400
      ${disabled ? 'opacity-50' : ''}
    `}>
      <div className="flex items-start gap-4">
        <div className="bg-slate-100 dark:bg-slate-700 p-3 rounded-lg text-sky-500 dark:text-sky-400">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{title}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{description}</p>
        </div>
      </div>
      {onClick && (
        <div className="mt-6 flex-grow flex items-end">
          <button
            onClick={onClick}
            disabled={disabled}
            className={`w-full px-4 py-2 rounded-md font-semibold text-sm transition-colors
            ${disabled
              ? 'bg-slate-300 dark:bg-slate-600 text-slate-500 dark:text-slate-400 cursor-not-allowed'
              : 'bg-sky-600 text-white hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-slate-900 focus:ring-sky-500'
            }`}
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};

export default DashboardCard;