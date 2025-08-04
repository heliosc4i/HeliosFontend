import React, { useEffect } from 'react';
import { Toast } from '../types';
import { CheckCircleIcon, XMarkIcon } from './Icons';

interface ToastProps {
  toast: Toast;
  onDismiss: (id: number) => void;
}

const ToastMessage: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const bgColor = toast.type === 'success' ? 'bg-green-500' : 'bg-red-500';

  return (
    <div className={`flex items-center justify-between w-full max-w-sm p-4 text-white ${bgColor} rounded-lg shadow-lg`}>
        <div className="flex items-center">
            <CheckCircleIcon className="w-6 h-6 mr-3" />
            <p className="font-medium">{toast.message}</p>
        </div>
      <button onClick={() => onDismiss(toast.id)} className="p-1 rounded-full hover:bg-black/20">
        <XMarkIcon className="w-5 h-5" />
      </button>
    </div>
  );
};


interface ToastContainerProps {
  toasts: Toast[];
  setToasts: React.Dispatch<React.SetStateAction<Toast[]>>;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, setToasts }) => {
  const onDismiss = (id: number) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
  };

  return (
    <div className="fixed top-5 right-5 z-50 space-y-2">
      {toasts.map((toast) => (
        <ToastMessage key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

export default ToastContainer;
