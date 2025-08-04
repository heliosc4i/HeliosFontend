import React from 'react';
import { ActorType } from '../types';

interface HeaderProps {
  actor: ActorType;
}

const Header: React.FC<HeaderProps> = ({ actor }) => {
  return (
    <header className="h-20 flex items-center justify-between px-8 bg-white/30 dark:bg-slate-900/30 border-b border-slate-200 dark:border-slate-700/50">
      <h2 className="text-2xl font-semibold text-slate-700 dark:text-slate-300">Tableau de bord: <span className="text-sky-500 dark:text-sky-400">{actor}</span></h2>
      <div>
        <img
          src="https://picsum.photos/40/40"
          alt="Avatar"
          className="rounded-full border-2 border-slate-300 dark:border-slate-600 hover:border-sky-500 dark:hover:border-sky-400 transition-colors"
        />
      </div>
    </header>
  );
};

export default Header;