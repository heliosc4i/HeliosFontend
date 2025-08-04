import React from 'react';
import { ActorType } from '../types';
import { UserIcon, ShieldCheckIcon, DocumentTextIcon, UsersIcon } from './icons/Icons';
import { THEMES, Theme } from '../App';

interface SidebarProps {
  actors: ActorType[];
  activeActor: ActorType;
  setActiveActor: (actor: ActorType) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const getIconForActor = (actor: ActorType) => {
    switch(actor) {
        case ActorType.SuperAdmin: return <UserIcon className="w-6 h-6" />;
        case ActorType.Approver: return <ShieldCheckIcon className="w-6 h-6" />;
        case ActorType.ACC: return <DocumentTextIcon className="w-6 h-6" />;
        case ActorType.COMZONE: return <UsersIcon className="w-6 h-6" />;
        default: return null;
    }
}

const themeColorMap: Record<string, string> = {
    'Noir': 'bg-black',
    'Gris': 'bg-slate-500',
    'Vert': 'bg-green-500',
    'Blanc': 'bg-white',
};

const Sidebar: React.FC<SidebarProps> = ({ actors, activeActor, setActiveActor, theme, setTheme }) => {
  return (
    <aside className="w-64 bg-white/50 dark:bg-slate-900/70 backdrop-blur-sm border-r border-slate-200 dark:border-slate-700/50 flex flex-col">
      <div className="h-20 flex items-center justify-center border-b border-slate-200 dark:border-slate-700/50">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-blue-600">
            GesPlan
        </h1>
      </div>
      <nav className="flex-1 p-4">
        <ul>
          {actors.map((actor) => (
            <li key={actor}>
              <button
                onClick={() => setActiveActor(actor)}
                className={`w-full flex items-center gap-4 p-3 my-1 rounded-lg text-left transition-all duration-200 ${
                  activeActor === actor
                    ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {getIconForActor(actor)}
                <span className="font-medium">{actor}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-slate-200 dark:border-slate-700/50">
        <h4 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase mb-3 text-center">Thème</h4>
        <div className="flex justify-around items-center">
            {THEMES.map((t) => (
                <button 
                  key={t.name} 
                  onClick={() => setTheme(t)} 
                  className={`w-8 h-8 rounded-full transition-all border-2 ${themeColorMap[t.name]} ${
                    theme.name === t.name ? 'ring-2 ring-offset-2 ring-offset-gray-100 dark:ring-offset-slate-800 ring-sky-500' : `hover:scale-110 ${t.name === 'Blanc' ? 'border-gray-300' : 'border-transparent'}`
                  }`}
                  aria-label={`Thème ${t.name}`}
                />
            ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-200 dark:border-slate-700/50 text-center text-xs text-slate-400 dark:text-slate-500">
        <p>&copy; 2024 Gemini Solutions</p>
      </div>
    </aside>
  );
};

export default Sidebar;