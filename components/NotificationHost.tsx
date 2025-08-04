import React, { useEffect } from 'react';
import { useNotification } from '../contexts/NotificationContext';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon, XMarkIcon } from './icons/Icons';

const Notification: React.FC<{ notification: any; onDismiss: () => void }> = ({ notification, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 5000); // Auto-dismiss after 5 seconds
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const icons = {
    success: <CheckCircleIcon className="w-6 h-6 text-green-500 dark:text-green-400" />,
    error: <XCircleIcon className="w-6 h-6 text-red-500 dark:text-red-400" />,
    info: <InformationCircleIcon className="w-6 h-6 text-sky-500 dark:text-sky-400" />,
    warning: <InformationCircleIcon className="w-6 h-6 text-yellow-500 dark:text-yellow-400" />,
  };

  const baseClasses = "flex items-start p-4 m-2 max-w-sm w-full bg-white dark:bg-slate-800 shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 border";
  const borderClasses = {
      success: 'border-green-300 dark:border-green-500/30',
      error: 'border-red-300 dark:border-red-500/30',
      info: 'border-sky-300 dark:border-sky-500/30',
      warning: 'border-yellow-300 dark:border-yellow-500/30',
  }

  return (
    <div className={`${baseClasses} ${borderClasses[notification.type]}`}>
      <div className="flex-shrink-0">{icons[notification.type]}</div>
      <div className="ml-3 w-0 flex-1 pt-0.5">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{notification.message}</p>
      </div>
      <div className="ml-4 flex-shrink-0 flex">
        <button onClick={onDismiss} className="inline-flex text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200">
          <span className="sr-only">Close</span>
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};


const NotificationHost: React.FC = () => {
    const { notifications, removeNotification } = useNotification();

    return (
        <div
            aria-live="assertive"
            className="fixed inset-0 flex flex-col items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-end z-50"
        >
           {notifications.map(n => (
                <Notification key={n.id} notification={n} onDismiss={() => removeNotification(n.id)} />
            ))}
        </div>
    );
}

export default NotificationHost;