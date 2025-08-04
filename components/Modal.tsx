import React, { ReactNode } from 'react';
import { XMarkIcon } from './Icons';

type ModalSize = 'default' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';

const sizeClasses: Record<ModalSize, string> = {
  default: 'max-w-lg',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
};

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  themeClasses: {
    card: string;
    border: string;
    text: string;
    textMuted: string;
  };
  size?: ModalSize;
}

const Modal: React.FC<ModalProps> = ({ title, children, onClose, themeClasses, size = 'default' }) => {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4" aria-modal="true">
      <div 
        className={`relative w-full rounded-xl shadow-2xl ${themeClasses.card} border ${themeClasses.border} ${sizeClasses[size]}`}
        role="dialog"
      >
        <div className={`flex items-center justify-between p-4 border-b ${themeClasses.border}`}>
          <h3 className={`text-lg font-semibold ${themeClasses.text}`}>{title}</h3>
          <button
            onClick={onClose}
            className={`p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${themeClasses.textMuted}`}
            aria-label="Fermer"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 overflow-auto" style={{maxHeight: '85vh'}}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;