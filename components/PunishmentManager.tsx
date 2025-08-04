import React, { useState } from 'react';
import { Personnel, Punishment } from '../types';
import { TrashIcon, CalendarIcon, PlusIcon } from './Icons';

interface PunishmentManagerProps {
  personnel: Personnel;
  onSave: (updatedPunishments: Punishment[]) => void;
  onCancel: () => void;
  themeClasses: {
    input: string;
    border: string;
    text: string;
    textMuted: string;
  };
}

const PunishmentManager: React.FC<PunishmentManagerProps> = ({ personnel, onSave, onCancel, themeClasses }) => {
  const [punishments, setPunishments] = useState<Punishment[]>(personnel.punishments || []);
  const [newReason, setNewReason] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');

  const handleAddPunishment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReason && newStartDate && newEndDate) {
      const newPunishment: Punishment = {
        id: Date.now(),
        reason: newReason,
        startDate: newStartDate,
        endDate: newEndDate,
      };
      setPunishments(prev => [...prev, newPunishment]);
      setNewReason('');
      setNewStartDate('');
      setNewEndDate('');
    }
  };

  const handleDeletePunishment = (id: number) => {
    setPunishments(prev => prev.filter(p => p.id !== id));
  };

  const handleConfirm = () => {
    onSave(punishments);
  };

  return (
    <div className="flex flex-col" style={{minHeight: '450px'}}>
      <div className="flex-grow space-y-6">
        <div>
          <h4 className={`text-lg font-medium mb-3 ${themeClasses.text}`}>Sanctions Actuelles</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
            {punishments.length > 0 ? (
              punishments.map(p => (
                <div key={p.id} className={`flex items-center justify-between p-3 rounded-md border ${themeClasses.border}`}>
                  <div>
                    <p className="font-semibold">{p.reason}</p>
                    <p className={`text-sm ${themeClasses.textMuted}`}>
                      Du {new Date(p.startDate).toLocaleDateString('fr-FR')} au {new Date(p.endDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <button onClick={() => handleDeletePunishment(p.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/50">
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              ))
            ) : (
              <p className={`${themeClasses.textMuted}`}>Aucune sanction enregistrée.</p>
            )}
          </div>
        </div>

        <form onSubmit={handleAddPunishment} className={`border-t pt-6 ${themeClasses.border}`}>
          <h4 className={`text-lg font-medium mb-3 ${themeClasses.text}`}>Ajouter une Sanction</h4>
          <div className="space-y-4">
            <div>
              <label htmlFor="reason" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Motif</label>
              <input
                id="reason"
                type="text"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="startDate" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Date de début</label>
                <input
                  id="startDate"
                  type="date"
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                  className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}
                  style={{ colorScheme: document.documentElement.classList.contains('dark') ? 'dark' : 'light' }}
                  required
                />
              </div>
              <div>
                <label htmlFor="endDate" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Date de fin</label>
                <input
                  id="endDate"
                  type="date"
                  value={newEndDate}
                  onChange={(e) => setNewEndDate(e.target.value)}
                  min={newStartDate}
                  className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}
                  style={{ colorScheme: document.documentElement.classList.contains('dark') ? 'dark' : 'light' }}
                  required
                />
              </div>
            </div>
            <div className="flex justify-end">
                <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white flex items-center gap-2" style={{ backgroundColor: `rgb(var(--color-primary-600))` }}>
                   <PlusIcon className="w-5 h-5" />
                   Ajouter
                </button>
            </div>
          </div>
        </form>
      </div>
      
      <div className={`mt-6 pt-4 border-t ${themeClasses.border} flex justify-end gap-3`}>
        <button type="button" onClick={onCancel} className={`py-2 px-4 border ${themeClasses.border} rounded-md shadow-sm text-sm font-medium ${themeClasses.text} hover:bg-slate-50 dark:hover:bg-slate-700`}>
            Annuler
        </button>
        <button type="button" onClick={handleConfirm} className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white" style={{ backgroundColor: `rgb(var(--color-primary-600))` }}>
            Confirmer les changements
        </button>
      </div>
    </div>
  );
};

export default PunishmentManager;
