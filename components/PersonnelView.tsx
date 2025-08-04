import React, { useState, useMemo } from 'react';
import { Personnel, Grade } from '../types';
import { GRADES } from '../constants';
import Card from './Card';
import * as Icons from './Icons';

interface PersonnelViewProps {
  personnelList: Personnel[];
  onOpenPunishmentModal: (personnel: Personnel) => void;
  onAdd: () => void;
  onEdit: (personnel: Personnel) => void;
  onDelete: (personnel: Personnel) => void;
  themeClasses: {
    card: string;
    border: string;
    text: string;
    textMuted: string;
    input: string;
  };
}

const PersonnelView: React.FC<PersonnelViewProps> = ({ personnelList, onOpenPunishmentModal, onAdd, onEdit, onDelete, themeClasses }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');

  const filteredPersonnel = useMemo(() => {
    return personnelList.filter(p => {
        const nameMatch = `${p.prenom} ${p.nom}`.toLowerCase().includes(searchTerm.toLowerCase());
        const gradeMatch = gradeFilter ? p.grade === gradeFilter : true;
        return nameMatch && gradeMatch;
    });
  }, [personnelList, searchTerm, gradeFilter]);

  const actions = (
    <button onClick={onAdd} className="text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2 shadow-sm hover:shadow-md" style={{ backgroundColor: `rgb(var(--color-primary-500))` }}>
      <Icons.UserPlusIcon className="w-5 h-5" />
      <span>Ajouter un personnel</span>
    </button>
  );

  return (
    <Card title="Liste du Personnel" actions={actions} themeClasses={themeClasses}>
      <div className="flex flex-col md:flex-row gap-4 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
        <input
            type="text"
            placeholder="Rechercher par nom..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className={`w-full md:w-1/2 px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}
        />
        <select
            value={gradeFilter}
            onChange={e => setGradeFilter(e.target.value)}
            className={`w-full md:w-1/2 px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}
        >
            <option value="">Tous les grades</option>
            {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto -mx-6">
        <table className="w-full text-left">
          <thead className={`border-b ${themeClasses.border}`}>
            <tr>
              <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Matricule</th>
              <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Nom</th>
              <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Prénom</th>
              <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Grade</th>
              <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Statut</th>
              <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${themeClasses.border}`}>
            {filteredPersonnel.map((p) => (
              <tr key={p.id_personnel} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="p-4">{p.matricule}</td>
                <td className="p-4 font-medium">{p.nom}</td>
                <td className="p-4">{p.prenom}</td>
                <td className="p-4">{p.grade}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${p.est_actif ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'}`}>
                    {p.est_actif ? 'Actif' : 'Inactif'}
                  </span>
                </td>
                <td className="p-4 flex flex-wrap gap-x-4 gap-y-2 items-center">
                   <button onClick={() => onEdit(p)} className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1.5">
                      <Icons.PencilIcon className="w-4 h-4" /> Modifier
                   </button>
                   <button onClick={() => onOpenPunishmentModal(p)} className="text-sm font-medium text-yellow-600 hover:text-yellow-700 dark:text-yellow-400 dark:hover:text-yellow-300 flex items-center gap-1.5">
                      <Icons.ScaleIcon className="w-4 h-4" /> Gérer Punitions
                   </button>
                   <button onClick={() => onDelete(p)} className="text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 flex items-center gap-1.5">
                      <Icons.TrashIcon className="w-4 h-4" /> Supprimer
                   </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default PersonnelView;