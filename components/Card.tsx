import React, { ReactNode } from 'react';

interface CardProps {
  title?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
  themeClasses: {
    card: string;
    border: string;
    text: string;
    textMuted: string;
  }
}

const Card: React.FC<CardProps> = ({ title, children, actions, className = '', themeClasses }) => {
  return (
    <div className={`${themeClasses.card} ${themeClasses.border} border rounded-xl shadow-sm ${className}`}>
      {(title || actions) && (
        <div className={`p-4 md:p-6 flex justify-between items-center border-b ${themeClasses.border}`}>
          {title && <h3 className={`text-lg font-semibold ${themeClasses.text}`}>{title}</h3>}
          {actions && <div>{actions}</div>}
        </div>
      )}
      <div className="p-4 md:p-6">
        {children}
      </div>
    </div>
  );
};

export default Card;
