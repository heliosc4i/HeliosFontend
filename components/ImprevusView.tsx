

import React, { useState, useMemo } from 'react';
import { Personnel, Planning, PlanningStatus, GeneratedScheduleEntry } from '../types';
import Card from './Card';
import * as Icons from './Icons';

interface ImprevusViewProps {
  themeClasses: {
    card: string;
    border: string;
    text: string;
    textMuted: string;
    input: string;
  };
  plannings: Planning[];
  personnel: Personnel[];
  onInitiateReplacement: (planningId: number, entryId: string, replacement: Personnel, reason: string, personToReplaceName: string) => void;
  addToast: (msg: string, type?: 'success'|'error') => void;
}

const ImprevusView: React.FC<ImprevusViewProps> = ({ themeClasses, plannings, personnel, onInitiateReplacement, addToast }) => {
    const [selectedPlanningId, setSelectedPlanningId] = useState<number | null>(null);
    const [selectedEntry, setSelectedEntry] = useState<GeneratedScheduleEntry | null>(null);
    const [suggestions, setSuggestions] = useState<Personnel[]>([]);
    const [selectedReplacementId, setSelectedReplacementId] = useState<number | null>(null);
    const [reason, setReason] = useState('');

    const publishedPlannings = useMemo(() => plannings.filter(p => p.statut === PlanningStatus.Published && p.schedule && p.schedule.length > 0), [plannings]);
    const selectedPlanning = useMemo(() => publishedPlannings.find(p => p.id_planning === selectedPlanningId), [publishedPlannings, selectedPlanningId]);

    const handlePlanningSelect = (id: number) => {
        setSelectedPlanningId(id);
        setSelectedEntry(null);
        setSuggestions([]);
        setSelectedReplacementId(null);
        setReason('');
    };

    const handleEntrySelect = (entry: GeneratedScheduleEntry) => {
        setSelectedEntry(entry);
        if (selectedPlanning?.schedule) {
            const peopleInSchedule = new Set(selectedPlanning.schedule.map(e => e.personName));
            
            const isPunishedOnDate = (person: Personnel, dateStr: string): boolean => {
                if (!person.punishments) return false;
                const checkDate = new Date(dateStr).getTime();
                return person.punishments.some(p => {
                    const start = new Date(p.startDate).getTime();
                    const end = new Date(p.endDate).getTime();
                    return checkDate >= start && checkDate <= end;
                });
            };

            const availablePersonnel = personnel.filter(p => {
                const personFullName = `${p.prenom} ${p.nom}`;
                const isTheOneToReplace = personFullName === entry.personName;
                if (isTheOneToReplace) return false;

                const isAlreadyScheduled = peopleInSchedule.has(personFullName);
                const isPunished = isPunishedOnDate(p, entry.date);
                return p.est_actif && !isAlreadyScheduled && !isPunished;
            });

            setSuggestions(availablePersonnel);
        }
        setSelectedReplacementId(null);
        setReason('');
    };
    
    const handleConfirmReplacement = () => {
        if (!selectedPlanningId || !selectedEntry?.id || !selectedReplacementId || !reason.trim()) {
            addToast('Veuillez remplir tous les champs.', 'error');
            return;
        }
        const replacement = personnel.find(p => p.id_personnel === selectedReplacementId);
        if (replacement) {
            onInitiateReplacement(selectedPlanningId, selectedEntry.id, replacement, reason, selectedEntry.personName);
            // Reset form
            setSelectedPlanningId(null);
            setSelectedEntry(null);
            setSuggestions([]);
            setSelectedReplacementId(null);
            setReason('');
        }
    };

    return (
        <div className="space-y-8">
            <Card title="Étape 1: Sélectionner un Planning à Modifier" themeClasses={themeClasses}>
                <label htmlFor="planning-select" className={`block text-sm font-medium mb-2 ${themeClasses.textMuted}`}>Choisissez un planning publié</label>
                <select 
                    id="planning-select" 
                    value={selectedPlanningId ?? ''}
                    onChange={(e) => handlePlanningSelect(parseInt(e.target.value))}
                    className={`w-full ${themeClasses.input} ${themeClasses.text} border ${themeClasses.border} rounded-lg p-2`}
                >
                    <option value="" disabled>-- Sélectionnez un planning --</option>
                    {publishedPlannings.map(p => <option key={p.id_planning} value={p.id_planning}>{p.nom_planning}</option>)}
                </select>
                {publishedPlannings.length === 0 && <p className={`mt-2 text-sm ${themeClasses.textMuted}`}>Aucun planning publié avec des données de service modifiables.</p>}
            </Card>

            {selectedPlanning && (
                <Card title="Étape 2: Sélectionner le Personnel à Remplacer" themeClasses={themeClasses}>
                    <p className={`text-sm mb-4 ${themeClasses.textMuted}`}>Cliquez sur un service pour initier un remplacement.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {selectedPlanning.schedule?.map(entry => (
                            <button key={entry.id} onClick={() => handleEntrySelect(entry)} className={`p-3 rounded-lg border text-left transition-all ${selectedEntry?.id === entry.id ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-slate-800' : 'hover:border-blue-400' } ${themeClasses.border} ${themeClasses.card}`}>
                                <p className="font-bold">{entry.personName}</p>
                                <p className={`text-sm ${themeClasses.textMuted}`}>{entry.date} - {entry.shift}</p>
                                <p className={`text-xs ${themeClasses.textMuted}`}>{entry.post}</p>
                            </button>
                        ))}
                    </div>
                </Card>
            )}

            {selectedEntry && (
                 <Card title="Étape 3: Choisir un Remplaçant et Motiver" themeClasses={themeClasses}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h4 className={`font-semibold mb-2 ${themeClasses.text}`}>Suggestions de remplaçants</h4>
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                                {suggestions.length > 0 ? suggestions.map(p => (
                                    <label key={p.id_personnel} className={`flex items-center p-2 rounded-lg cursor-pointer transition-colors border ${themeClasses.border} ${selectedReplacementId === p.id_personnel ? 'bg-blue-100 dark:bg-blue-900/50 border-blue-500' : `${themeClasses.card} hover:bg-slate-100 dark:hover:bg-slate-700`}`}>
                                        <input type="radio" name="replacement" value={p.id_personnel} checked={selectedReplacementId === p.id_personnel} onChange={() => setSelectedReplacementId(p.id_personnel)} className="h-4 w-4 text-blue-600 focus:ring-blue-500"/>
                                        <span className="ml-3 font-medium">{p.prenom} {p.nom}</span>
                                    </label>
                                )) : <p className={`text-sm ${themeClasses.textMuted}`}>Aucun remplaçant qualifié disponible.</p>}
                            </div>
                        </div>
                        <div>
                            <h4 className={`font-semibold mb-2 ${themeClasses.text}`}>Motif du remplacement</h4>
                            <textarea value={reason} onChange={e => setReason(e.target.value)} rows={4} placeholder="Saisir le motif (ex: Maladie, Urgence familiale...)" className={`w-full ${themeClasses.input} ${themeClasses.text} border ${themeClasses.border} rounded-lg p-2`}></textarea>
                        </div>
                    </div>
                     <div className="mt-6 flex justify-end">
                        <button onClick={handleConfirmReplacement} disabled={!selectedReplacementId || !reason.trim()} className="text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center gap-2 disabled:bg-slate-400 disabled:cursor-not-allowed" style={{ backgroundColor: `rgb(var(--color-primary-500))`}}>
                            <Icons.CheckCircleIcon className="w-5 h-5"/>
                            Valider le Remplacement
                        </button>
                    </div>
                 </Card>
            )}
        </div>
    );
};

export default ImprevusView;
