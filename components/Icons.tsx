import React from 'react';

// General & UI
export const SpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`animate-spin ${className}`}><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
);
export const HomeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M11.47 3.84a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.06l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 0 0 1.061 1.06l8.69-8.69Z" /><path d="M12 5.432 4.5 12.932V21.75h3v-8.25H12v8.25h3V12.932L12 5.432Z" /></svg>
);
export const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /><path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a.75.75 0 0 1 0-1.113ZM17.25 12a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 0 1 10.5 0Z" clipRule="evenodd" /></svg>
);
export const PencilIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M21.731 2.269a2.625 2.625 0 0 0-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 0 0 0-3.712ZM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 0 0-1.32 2.214l-.8 2.685a.75.75 0 0 0 .933.933l2.685-.8a5.25 5.25 0 0 0 2.214-1.32l8.4-8.4Z" /><path d="M5.25 5.25a3 3 0 0 0-3 3v10.5a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3V13.5a.75.75 0 0 0-1.5 0v5.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5V8.25a1.5 1.5 0 0 1 1.5-1.5h5.25a.75.75 0 0 0 0-1.5H5.25Z" /></svg>
);
export const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M16.5 4.478v.227a48.816 48.816 0 0 1 3.878.512.75.75 0 1 1-.256 1.478l-.209-.035-1.005 13.006a.75.75 0 0 1-.742.742H5.654a.75.75 0 0 1-.742-.742L3.907 6.66l-.209.035a.75.75 0 0 1-.256-1.478A48.567 48.567 0 0 1 7.5 4.705v-.227c0-1.564 1.213-2.9 2.816-2.9h1.368c1.603 0 2.816 1.336 2.816 2.9ZM12 3.25a.75.75 0 0 1 .75.75v.008l.008.008.008.008.008.008.008.008.008.008.008.008.008.008.008.008.008.008.008.008.008.008a.75.75 0 0 1-1.5 0v-.008l-.008-.008-.008-.008-.008-.008-.008-.008-.008-.008-.008-.008L12 4.008l-.008-.008-.008-.008-.008-.008-.008-.008A.75.75 0 0 1 12 3.25Z" clipRule="evenodd" /></svg>
);
export const XMarkIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
);
export const PrinterIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
);
export const MegaphoneIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M10.248 3.3a.75.75 0 0 1 .752.752v.814a.75.75 0 0 1-.752.752H8.25a.75.75 0 0 1-.75-.752V4.052a.75.75 0 0 1 .75-.752h1.998ZM12.353 2.1a3.75 3.75 0 0 1 3.75 3.75v.814a3.75 3.75 0 0 1-3.75 3.75H8.25a3.75 3.75 0 0 1-3.75-3.75V5.85a3.75 3.75 0 0 1 3.75-3.75h4.103Zm-6.07 10.922a.75.75 0 0 0-1.06 1.06l3.245 3.245H4.5a.75.75 0 0 0 0 1.5h4.085l-3.245 3.245a.75.75 0 0 0 1.06 1.06L9.62 19.5h4.76l3.065 3.065a.75.75 0 0 0 1.06-1.06L15.44 19.5h4.085a.75.75 0 0 0 0-1.5h-4.085l-3.245-3.245a.75.75 0 0 0-1.06 0Z" clipRule="evenodd" /></svg>
);
export const ScaleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M10.5 2.25a.75.75 0 0 0-1.5 0v.563l-6.53-3.48a.75.75 0 0 0-.94.34L.03 2.155a.75.75 0 0 0 .34.94l6.53 3.48v2.336A4.502 4.502 0 0 0 3 13.5v5.25a3 3 0 0 0 3 3h3a3 3 0 0 0 3-3v-5.25a4.502 4.502 0 0 0-3.75-4.585V2.25ZM6 18.75a1.5 1.5 0 0 0 1.5-1.5v-3.75a1.5 1.5 0 0 0-3 0V17.25a1.5 1.5 0 0 0 1.5 1.5Zm13.97-16.425a.75.75 0 0 0-.94-.34l-1.458.78v-.563a.75.75 0 0 0-1.5 0v.563l-6.53-3.48a.75.75 0 0 0-.94.34L7.53 2.155a.75.75 0 0 0 .34.94l6.53 3.48v2.336A4.502 4.502 0 0 0 10.5 13.5v5.25a3 3 0 0 0 3 3h3a3 3 0 0 0 3-3v-5.25a4.502 4.502 0 0 0-3.75-4.585V5.86l6.53-3.48a.75.75 0 0 0 .34-.94l-1.458-.78ZM13.5 18.75a1.5 1.5 0 0 0 1.5-1.5v-3.75a1.5 1.5 0 0 0-3 0V17.25a1.5 1.5 0 0 0 1.5 1.5Z" clipRule="evenodd" /></svg>
);
export const CalendarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3-3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75ZM5.25 6.75c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h13.5c.621 0 1.125-.504 1.125-1.125V7.875c0-.621-.504-1.125-1.125-1.125H5.25Z" clipRule="evenodd" /></svg>
);
export const PlusIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12 3.75a.75.75 0 0 1 .75.75v6.75h6.75a.75.75 0 0 1 0 1.5h-6.75v6.75a.75.75 0 0 1-1.5 0v-6.75H4.5a.75.75 0 0 1 0-1.5h6.75V4.5a.75.75 0 0 1 .75-.75z" clipRule="evenodd" /></svg>
);


// Users
export const UsersIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M4.5 6.375a4.125 4.125 0 1 1 8.25 0 4.125 4.125 0 0 1-8.25 0ZM14.25 8.625a3.375 3.375 0 1 1 6.75 0 3.375 3.375 0 0 1-6.75 0ZM1.5 19.125a7.125 7.125 0 0 1 14.25 0v.003l-.001.119a.75.75 0 0 1-.363.63 13.067 13.067 0 0 1-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 0 1-.364-.63l-.001-.122ZM17.25 19.128l-.001.144a2.25 2.25 0 0 1-.53 1.383 12.003 12.003 0 0 1-2.438 1.402a.75.75 0 0 1-.286-.95c.55-.944 1.12-1.952 1.58-2.992a.75.75 0 0 1 1.676.32Z" /></svg>
);
export const UserGroupIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M4.5 6.375a4.125 4.125 0 1 1 8.25 0 4.125 4.125 0 0 1-8.25 0ZM14.25 8.625a3.375 3.375 0 1 1 6.75 0 3.375 3.375 0 0 1-6.75 0ZM1.5 19.125a7.125 7.125 0 0 1 14.25 0v.003l-.001.119a.75.75 0 0 1-.363.63 13.067 13.067 0 0 1-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 0 1-.364-.63l-.001-.122ZM17.25 19.128l-.001.144a2.25 2.25 0 0 1-.53 1.383 12.003 12.003 0 0 1-2.438 1.402a.75.75 0 0 1-.286-.95c.55-.944 1.12-1.952 1.58-2.992a.75.75 0 0 1 1.676.32Z" /></svg>
);
export const UserPlusIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M10.5 6a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" /><path d="M2.25 19.508c0-2.44 1.96-4.43 4.399-4.502A2.362 2.362 0 0 1 9 13.5a2.362 2.362 0 0 1 2.352 1.506A4.501 4.501 0 0 1 15.75 15h.346a4.5 4.5 0 0 1 4.5 4.5v.092a.75.75 0 0 1-.598.746 12.01 12.01 0 0 1-17.896 0A.75.75 0 0 1 2.25 19.59V19.5Z" /><path d="M16.5 8.25a.75.75 0 0 0 0 1.5h1.5v1.5a.75.75 0 0 0 1.5 0v-1.5h1.5a.75.75 0 0 0 0-1.5h-1.5v-1.5a.75.75 0 0 0-1.5 0v1.5h-1.5Z" /></svg>
);
export const KeyResetIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M15.75 1.5a3.75 3.75 0 0 0-3.75 3.75v4.5H6a3.75 3.75 0 0 0-3.75 3.75v6a3.75 3.75 0 0 0 3.75 3.75h12A3.75 3.75 0 0 0 21.75 18v-6a3.75 3.75 0 0 0-3.75-3.75h-1.5V5.25a2.25 2.25 0 0 1 2.25-2.25h.75a.75.75 0 0 0 0-1.5h-.75A3.75 3.75 0 0 0 15.75 1.5Zm-3 8.25V5.25a2.25 2.25 0 0 1 2.25-2.25h.75a.75.75 0 0 0 0-1.5h-.75a3.75 3.75 0 0 0-3.75 3.75v4.5h3Z" clipRule="evenodd" /></svg>
);
export const WrenchScrewdriverIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12.556 3.86a.75.75 0 0 0-1.112 0l-5.625 6.188a.75.75 0 0 0-.214.462V12h3.403a3.001 3.001 0 0 1 2.122.879l.878.878a3 3 0 0 1 .88-2.121V3.86ZM11.444 2.14a2.25 2.25 0 0 1 2.224 0l5.625 6.188a2.25 2.25 0 0 1 .642 1.385V12h-2.12a4.501 4.501 0 0 0-3.182-1.318h-.197a4.5 4.5 0 0 0-3.182 1.318H4.5V9.713a2.25 2.25 0 0 1 .642-1.385L10.768 2.14h.676Z" clipRule="evenodd" /><path d="m12.879 13.121.878.878a3 3 0 0 1-4.242 4.242l-.879-.878a3 3 0 0 1 4.242-4.242ZM12 12.75a4.5 4.5 0 0 0-3.182 7.682l-.878-.878a3 3 0 0 1 4.242-4.242l.879.879A4.5 4.5 0 0 0 12 12.75Z" /></svg>
);


// Planning & Schedule
export const CalendarDaysIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75ZM5.25 6.75c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h13.5c.621 0 1.125-.504 1.125-1.125V7.875c0-.621-.504-1.125-1.125-1.125H5.25Z" clipRule="evenodd" /><path d="M10.06 12.19a.75.75 0 1 0-1.06-1.06l-3.125 3.125a.75.75 0 0 0 0 1.06l3.125 3.125a.75.75 0 1 0 1.06-1.06L7.56 14.25l2.5-2.06Z" /><path d="M14.06 12.19a.75.75 0 1 0-1.06-1.06l-3.125 3.125a.75.75 0 0 0 0 1.06l3.125 3.125a.75.75 0 1 0 1.06-1.06L11.56 14.25l2.5-2.06Z" /></svg>
);
export const CpuChipIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M10.5 18.75a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3Z" /><path fillRule="evenodd" d="M8.625.75A3.375 3.375 0 0 0 5.25 4.125v15.75a3.375 3.375 0 0 0 3.375 3.375h6.75a3.375 3.375 0 0 0 3.375-3.375V4.125A3.375 3.375 0 0 0 15.375.75h-6.75ZM7.5 4.125a1.125 1.125 0 0 1 1.125-1.125h6.75a1.125 1.125 0 0 1 1.125 1.125v15.75a1.125 1.125 0 0 1-1.125 1.125h-6.75a1.125 1.125 0 0 1-1.125-1.125V4.125Z" clipRule="evenodd" /><path d="M6.375 12a.75.75 0 0 1 .75-.75h.75a.75.75 0 0 1 0 1.5H7.125a.75.75 0 0 1-.75-.75Zm.75 2.25a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75Zm-1.5-3a.75.75 0 0 1 .75-.75H6a.75.75 0 0 1 0 1.5h-.375a.75.75 0 0 1-.75-.75Zm15.375 3a.75.75 0 0 0-.75.75v.75a.75.75 0 0 0 1.5 0v-.75a.75.75 0 0 0-.75-.75Zm-.75-2.25a.75.75 0 0 1 .75-.75h.75a.75.75 0 0 1 0 1.5h-.75a.75.75 0 0 1-.75-.75Zm1.5 5.25a.75.75 0 0 0 0-1.5h-.75a.75.75 0 0 0 0 1.5h.75Zm-1.5 1.5a.75.75 0 0 1 .75-.75h.75a.75.75 0 0 1 0 1.5h-.75a.75.75 0 0 1-.75-.75Zm-12-12.75a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75Zm3.75 0a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75Z" /></svg>
);
export const ClipboardDocumentCheckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12.97 3.97a.75.75 0 0 1 1.06 0l2.25 2.25a.75.75 0 0 1 0 1.06l-2.25 2.25a.75.75 0 0 1-1.06 0l-2.25-2.25a.75.75 0 0 1 0-1.06l2.25-2.25Z" /><path fillRule="evenodd" d="M7.25 3.75A2.75 2.75 0 0 0 4.5 6.5v10.5a2.75 2.75 0 0 0 2.75 2.75h9.5A2.75 2.75 0 0 0 19.5 17V8.66l-3.3-3.319A2.75 2.75 0 0 0 14.34 3.75H7.25ZM6 6.5a1.25 1.25 0 0 1 1.25-1.25h7.09a1.25 1.25 0 0 1 .884.366l3.3 3.319a1.25 1.25 0 0 1 .366.884V17a1.25 1.25 0 0 1-1.25 1.25h-9.5A1.25 1.25 0 0 1 6 17V6.5Z" clipRule="evenodd" /></svg>
);
export const ClockIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" clipRule="evenodd" /></svg>
);
export const ChartBarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M18.375 2.25A2.625 2.625 0 0 0 15.75 4.875v14.25a2.625 2.625 0 0 0 5.25 0V4.875A2.625 2.625 0 0 0 18.375 2.25ZM12.75 7.5A2.625 2.625 0 0 0 10.125 10.125v8.25a2.625 2.625 0 0 0 5.25 0v-8.25A2.625 2.625 0 0 0 12.75 7.5ZM6 12A2.625 2.625 0 0 0 3.375 14.625v2.25a2.625 2.625 0 0 0 5.25 0v-2.25A2.625 2.625 0 0 0 6 12Z" /></svg>
);
export const ChartPieIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M10.5 3A9.5 9.5 0 0 0 1 12.5a9.5 9.5 0 0 0 9.5 9.5h.75a.75.75 0 0 0 .75-.75V3.75a.75.75 0 0 0-.75-.75h-.75Z" /><path d="M12.5 3.004a.75.75 0 0 1 .75.75v16.5a.75.75 0 0 1-.75.75H12a9.5 9.5 0 0 1-9.42-8.055 1.5 1.5 0 0 0-.08-1.445A9.5 9.5 0 0 1 12.5 3.004Z" /></svg>
);

export const DocumentChartBarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M3 3.75A.75.75 0 0 1 3.75 3h16.5a.75.75 0 0 1 .75.75v16.5a.75.75 0 0 1-.75.75H3.75a.75.75 0 0 1-.75-.75V3.75ZM5.25 5.25v13.5h13.5V5.25H5.25Z" clipRule="evenodd" /><path d="M12 8.25a.75.75 0 0 1 .75.75v8.25a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75ZM15.75 10.5a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0v-6a.75.75 0 0 1 .75-.75ZM8.25 13.5a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-1.5 0v-3a.75.75 0 0 1 .75-.75Z" /></svg>
);
export const ArrowPathIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M4.755 10.059a7.5 7.5 0 0 1 12.548-3.364l1.903 1.903h-4.5a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 .75-.75v-6a.75.75 0 0 0-1.5 0v4.586l-1.992-1.992a.75.75 0 0 0-1.061 0A9 9 0 1 0 18 12a.75.75 0 0 0-1.5 0A7.5 7.5 0 1 1 4.755 10.059Z" clipRule="evenodd" /></svg>
);
export const ArrowDownTrayIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M11.25 4.53v11.84a.75.75 0 0 0 1.5 0V4.53L14.47 6.22a.75.75 0 0 0 1.06-1.06l-3-3a.75.75 0 0 0-1.06 0l-3 3a.75.75 0 0 0 1.06 1.06l1.72-1.69Z" /><path d="M5.625 13.5a.75.75 0 0 0-1.5 0v6a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6a.75.75 0 0 0-1.5 0v6a1.5 1.5 0 0 1-1.5 1.5H7.125a1.5 1.5 0 0 1-1.5-1.5v-6Z" /></svg>
);



// Alerts & Status
export const ExclamationTriangleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" clipRule="evenodd" /></svg>
);
export const ShieldCheckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12.416 3.376a.75.75 0 0 1 .868 0l5.25 3.182A.75.75 0 0 1 19 7.354V12a9.75 9.75 0 0 1-7.5 9.546.75.75 0 0 1-.53 0A9.75 9.75 0 0 1 5 12V7.354a.75.75 0 0 1 .468-.7l5.25-3.182Zm-.28 15.341a8.25 8.25 0 0 0 6.096-8.258V7.816l-4.5-2.727-4.5 2.727v5.523A8.25 8.25 0 0 0 12.136 18.717Z" clipRule="evenodd" /><path fillRule="evenodd" d="M11.03 12.28a.75.75 0 0 1 0-1.06l1.5-1.5a.75.75 0 0 1 1.06 1.06l-2.03 2.03a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 0 1 1.06-1.06l.97.97Z" clipRule="evenodd" /></svg>
);
export const ShieldExclamationIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12.416 3.376a.75.75 0 0 1 .868 0l5.25 3.182A.75.75 0 0 1 19 7.354V12a9.75 9.75 0 0 1-7.5 9.546.75.75 0 0 1-.53 0A9.75 9.75 0 0 1 5 12V7.354a.75.75 0 0 1 .468-.7l5.25-3.182Z" /><path d="M12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9A.75.75 0 0 1 12 8.25ZM12 16.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" /></svg>
);
export const CheckCircleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.06-1.06l-3.25 3.25-1.5-1.5a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.75-3.75Z" clipRule="evenodd" /></svg>
);
export const ArrowUpTrayIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M11.25 4.53v11.84a.75.75 0 0 0 1.5 0V4.53L14.47 6.22a.75.75 0 0 0 1.06-1.06l-3-3a.75.75 0 0 0-1.06 0l-3 3a.75.75 0 0 0 1.06 1.06l1.72-1.69Z" /><path d="M5.625 13.5a.75.75 0 0 0-1.5 0v6a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6a.75.75 0 0 0-1.5 0v6a1.5 1.5 0 0 1-1.5 1.5H7.125a1.5 1.5 0 0 1-1.5-1.5v-6Z" /></svg>
);