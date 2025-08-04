import React from 'react';

const Spinner: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={`animate-spin h-8 w-8 text-slate-500 ${className}`}
        style={{ color: `rgb(var(--color-primary-500))`}}
    >
        <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
    </svg>
);

export default Spinner;
