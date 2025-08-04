import React, { useState, useCallback } from 'react';
import DashboardCard from '../components/DashboardCard';
import { DocumentTextIcon, SparklesIcon, ChartBarIcon, DocumentArrowDownIcon, EyeIcon, TrashIcon, InformationCircleIcon, PlusIcon, UsersIcon } from '../components/icons/Icons';
import { generateScheduleWithGemini } from '../services/geminiService';
import { Schedule, StaffMember, Planning, Day, Shift, Punishment } from '../types';
import { useNotification } from '../contexts/NotificationContext';
import Modal from '../components/Modal';
import ScheduleDisplay from '../components/ScheduleDisplay';

interface AgcViewProps {
    plannings: Planning[];
    setPlannings: React.Dispatch<React.SetStateAction<Planning[]>>;
    staffList: StaffMember[];
    setStaffList: React.Dispatch<React.SetStateAction<StaffMember[]>>;
}

const getStatusChip = (status: Planning['status']) => {
    const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full';
    switch (status) {
        case 'Brouillon': return `${baseClasses} bg-gray-200 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300`;
        case 'Soumis': return `${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300`;
        case 'Validé': return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300`;
        case 'Rejeté': return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300`;
        case 'Publié': return `${baseClasses} bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300`;
        default: return `${baseClasses} bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-slate-300`;
    }
};

const AgcView: React.FC<AgcViewProps> = ({ plannings, setPlannings, staffList, setStaffList }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const [viewingPlanning, setViewingPlanning] = useState<Planning | null>(null);
    const [statsPlanning, setStatsPlanning] = useState<Planning | null>(null);
    const [punishingStaff, setPunishingStaff] = useState<StaffMember | null>(null);
    const [newPunishment, setNewPunishment] = useState({ reason: '', startDate: '', endDate: '' });
    
    const [manualSchedule, setManualSchedule] = useState<Schedule>({ schedule: [] });
    const [manualTitle, setManualTitle] = useState('');
    
    const { addNotification } = useNotification();

    const openCreateModal = () => {
        setManualTitle('');
        setManualSchedule({ schedule: [{ day: 'Jour 1', shifts: [{ shift: 'Quart 1', staffName: '' }] }] });
        setCreateModalOpen(true);
    };
    
    const handleGenerateSchedule = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        addNotification({ type: 'info', message: 'Lancement de la simulation de génération...' });
        try {
            const result = await generateScheduleWithGemini(staffList);
            const newPlanning: Planning = {
                id: Date.now(),
                title: `Planning simulé le ${new Date().toLocaleDateString()}`,
                status: 'Brouillon',
                submittedBy: 'ACC (Simulation IA)',
                lastModified: new Date().toISOString().slice(0, 10),
                schedule: result
            };
            setPlannings(prev => [newPlanning, ...prev]);
            addNotification({ type: 'success', message: 'Nouveau brouillon de planning simulé avec succès.' });
        } catch (e: any) {
            const errorMessage = e.message || "Une erreur inconnue est survenue.";
            setError(errorMessage);
            addNotification({ type: 'error', message: errorMessage });
        } finally {
            setIsLoading(false);
        }
    }, [staffList, setPlannings, addNotification]);
    
    const handleSubmitForValidation = (planningId: number) => {
        setPlannings(plannings.map(p => p.id === planningId ? { ...p, status: 'Soumis', lastModified: new Date().toISOString().slice(0, 10) } : p));
        addNotification({ type: 'success', message: 'Planning soumis pour validation.' });
    };

    const handleDeleteDraft = (planningId: number) => {
        if(window.confirm("Êtes-vous sûr de vouloir supprimer ce brouillon ?")) {
            setPlannings(plannings.filter(p => p.id !== planningId));
            addNotification({type: 'info', message: 'Brouillon supprimé.'});
        }
    };
    
    const handleCreateManualPlanning = () => {
        if (!manualTitle.trim()) {
            addNotification({type: 'error', message: 'Le titre ne peut pas être vide.'});
            return;
        }

        const cleanedSchedule: Schedule = {
            schedule: manualSchedule.schedule.map(day => ({
                ...day,
                shifts: day.shifts.filter(shift => shift.shift.trim() !== '' && shift.staffName.trim() !== '')
            })).filter(day => day.day.trim() !== '')
        };

        const newPlanning: Planning = {
            id: Date.now(),
            title: manualTitle,
            status: 'Brouillon',
            submittedBy: 'ACC (Manuel)',
            lastModified: new Date().toISOString().slice(0, 10),
            schedule: cleanedSchedule
        };
        setPlannings(prev => [newPlanning, ...prev]);
        addNotification({type: 'success', message: 'Nouveau brouillon créé manuellement.'});
        setCreateModalOpen(false);
    };
    
    const downloadTextFile = (content: string, filename: string) => {
        const element = document.createElement("a");
        const file = new Blob([content], {type: 'text/plain;charset=utf-8'});
        element.href = URL.createObjectURL(file);
        element.download = filename;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    const handleGenerateReport = (planning: Planning) => {
        if (!planning.schedule) {
            addNotification({type: 'warning', message: 'Ce planning ne contient pas de données à exporter.'});
            return;
        }
        
        const padRight = (str: string, length: number) => str.padEnd(length, ' ');

        let reportContent = `Rapport de Planning: ${planning.title}\n`;
        reportContent += `Statut: ${planning.status}\n`;
        reportContent += `Dernière modification: ${planning.lastModified}\n`;
        reportContent += "=".repeat(40) + "\n\n";
        
        planning.schedule.schedule.forEach(day => {
            reportContent += `--- ${day.day} ---\n`;
            
            if (day.shifts.length === 0) {
                reportContent += "Aucun quart de travail défini.\n\n";
                return;
            }

            const maxShiftLength = Math.max(...day.shifts.map(s => s.shift.length), "Quart".length);
            const maxStaffLength = Math.max(...day.shifts.map(s => s.staffName.length), "Personnel".length);

            reportContent += `${padRight("Quart", maxShiftLength)} | ${padRight("Personnel", maxStaffLength)}\n`;
            reportContent += "-".repeat(maxShiftLength) + "-+-" + "-".repeat(maxStaffLength) + "\n";
            
            day.shifts.forEach(shift => {
                reportContent += `${padRight(shift.shift, maxShiftLength)} | ${padRight(shift.staffName, maxStaffLength)}\n`;
            });
            reportContent += '\n';
        });
        
        downloadTextFile(reportContent, `Rapport-${planning.title.replace(/\s/g, '_')}.txt`);
        addNotification({type: 'success', message: 'Rapport formaté téléchargé.'});
    };
    
    const calculateStats = (schedule?: Schedule) => {
        if (!schedule) return {};
        const stats: { [key: string]: number } = {};
        schedule.schedule.forEach(day => {
            day.shifts.forEach(shift => {
                if (shift.staffName !== 'Repos') {
                    stats[shift.staffName] = (stats[shift.staffName] || 0) + 1;
                }
            });
        });
        return stats;
    };

    const handleManualDayChange = (dayIndex: number, value: string) => {
        const newSchedule = { ...manualSchedule };
        newSchedule.schedule[dayIndex].day = value;
        setManualSchedule(newSchedule);
    };

    const handleManualShiftChange = (dayIndex: number, shiftIndex: number, field: keyof Shift, value: string) => {
        const newSchedule = { ...manualSchedule };
        (newSchedule.schedule[dayIndex].shifts[shiftIndex] as any)[field] = value;
        setManualSchedule(newSchedule);
    };

    const addDay = () => {
        const newSchedule = { ...manualSchedule };
        newSchedule.schedule.push({ day: `Jour ${newSchedule.schedule.length + 1}`, shifts: [{ shift: 'Quart 1', staffName: '' }] });
        setManualSchedule(newSchedule);
    };

    const removeDay = (dayIndex: number) => {
        const newSchedule = { ...manualSchedule };
        newSchedule.schedule.splice(dayIndex, 1);
        setManualSchedule(newSchedule);
    };

    const addShift = (dayIndex: number) => {
        const newSchedule = { ...manualSchedule };
        newSchedule.schedule[dayIndex].shifts.push({ shift: `Quart ${newSchedule.schedule[dayIndex].shifts.length + 1}`, staffName: '' });
        setManualSchedule(newSchedule);
    };
    
    const removeShift = (dayIndex: number, shiftIndex: number) => {
        const newSchedule = { ...manualSchedule };
        newSchedule.schedule[dayIndex].shifts.splice(shiftIndex, 1);
        setManualSchedule(newSchedule);
    };

    const handleAddPunishment = () => {
        if (!punishingStaff || !newPunishment.reason || !newPunishment.startDate || !newPunishment.endDate) {
            addNotification({ type: 'error', message: 'Tous les champs sont requis pour la punition.' });
            return;
        }
        const punishmentToAdd: Punishment = { id: Date.now(), ...newPunishment };
        setStaffList(prev => prev.map(s => s.id === punishingStaff.id ? { ...s, punishments: [...s.punishments, punishmentToAdd] } : s));
        addNotification({ type: 'success', message: `Punition ajoutée pour ${punishingStaff.name}.` });
        setNewPunishment({ reason: '', startDate: '', endDate: '' });
    };

    const isAvailable = (staff: StaffMember) => {
        const today = new Date().toISOString().slice(0, 10);
        return !staff.availabilities.some(a => a.startDate <= today && a.endDate >= today);
    };
    const availableStaffForPlanning = staffList.filter(isAvailable);

    return (
        <div>
            {/* ... Dashboard Cards ... */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                <DashboardCard title="Lancer la Génération (Simulation)" description="Simuler la création d'un brouillon de planning par l'IA." icon={<SparklesIcon className="w-6 h-6" />} onClick={handleGenerateSchedule} actionLabel={isLoading ? "Simulation en cours..." : "Lancer la Simulation"} disabled={isLoading} />
                <DashboardCard title="Créer un Tour de Service" description="Configurer manuellement un nouveau tour de service." icon={<DocumentTextIcon className="w-6 h-6" />} onClick={openCreateModal} actionLabel="Créer manuellement" />
                <DashboardCard title="Générer des Rapports" description="Fonction disponible par planning dans la liste ci-dessous." icon={<DocumentArrowDownIcon className="w-6 h-6" />} />
                <DashboardCard title="Générer des Statistiques" description="Fonction disponible par planning dans la liste ci-dessous." icon={<ChartBarIcon className="w-6 h-6" />} />
            </div>

             {error && !isLoading && <div className="bg-red-100 dark:bg-red-500/20 border border-red-300 dark:border-red-500/50 text-red-800 dark:text-red-300 p-4 rounded-lg mb-6"><p className="font-bold">Erreur de Simulation</p><p>{error}</p></div>}
            
            {/* ... Mes Plannings Section ... */}
            <div className="mb-10">
                <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6">Mes Plannings</h3>
                <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                           {/* ... table head ... */}
                           <thead className="text-xs text-slate-700 dark:text-slate-300 uppercase bg-slate-100 dark:bg-slate-700/50">
                            <tr>
                                <th scope="col" className="px-6 py-3">Titre</th>
                                <th scope="col" className="px-6 py-3">Dernière modif.</th>
                                <th scope="col" className="px-6 py-3">Statut</th>
                                <th scope="col" className="px-6 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                            <tbody>
                                {plannings.length === 0 ? (
                                    <tr><td colSpan={4} className="text-center py-8 text-slate-400 dark:text-slate-500">Aucun planning à afficher. Lancez la simulation ou créez-en un pour commencer.</td></tr>
                                ) : plannings.map((planning) => (
                                    <tr key={planning.id} className="bg-white dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200">{planning.title}</td>
                                        <td className="px-6 py-4">{planning.lastModified}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <span className={getStatusChip(planning.status)}>{planning.status}</span>
                                                {planning.status === 'Rejeté' && (
                                                    <div className="ml-2 group relative">
                                                        <InformationCircleIcon className="w-5 h-5 text-red-500 dark:text-red-400 cursor-pointer"/>
                                                        <div className="absolute bottom-full mb-2 w-64 bg-slate-800 dark:bg-slate-900 text-white text-xs rounded py-2 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 border border-slate-700 shadow-lg -translate-x-1/2 left-1/2">
                                                            <h4 className="font-bold">Motif du rejet:</h4>
                                                            <p>{planning.rejectionReason || 'Aucun motif fourni.'}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 flex items-center justify-center gap-2">
                                            {planning.status === 'Brouillon' && (
                                                <>
                                                    <button onClick={() => handleSubmitForValidation(planning.id)} className="px-3 py-1 bg-sky-600 text-white text-xs font-semibold rounded hover:bg-sky-500">Soumettre</button>
                                                    <button onClick={() => handleDeleteDraft(planning.id)} className="p-1 text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300" title="Supprimer le brouillon"><TrashIcon className="w-4 h-4"/></button>
                                                </>
                                            )}
                                            {planning.status === 'Rejeté' && (<button className="px-3 py-1 bg-slate-500 dark:bg-slate-600 text-white text-xs font-semibold rounded hover:bg-slate-600 dark:hover:bg-slate-500">Modifier</button>)}
                                            {planning.schedule && (
                                                <>
                                                    <button onClick={() => setViewingPlanning(planning)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" title="Visualiser le planning"><EyeIcon className="w-5 h-5"/></button>
                                                    <button onClick={() => setStatsPlanning(planning)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" title="Statistiques"><ChartBarIcon className="w-5 h-5"/></button>
                                                    <button onClick={() => handleGenerateReport(planning)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" title="Générer un rapport"><DocumentArrowDownIcon className="w-5 h-5"/></button>
                                                </>
                                            )}
                                        </td>
                                     </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Gestion du Personnel Section */}
            <div>
                 <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-3">
                    <UsersIcon className="w-8 h-8"/>
                    Gestion du Personnel
                </h3>
                 <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                           <thead className="text-xs text-slate-700 dark:text-slate-300 uppercase bg-slate-100 dark:bg-slate-700/50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Nom</th>
                                    <th scope="col" className="px-6 py-3">Position</th>
                                    <th scope="col" className="px-6 py-3">Punitions</th>
                                    <th scope="col" className="px-6 py-3 text-center">Actions</th>
                                </tr>
                           </thead>
                            <tbody>
                                {staffList.map((staff) => (
                                    <tr key={staff.id} className="bg-white dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200">{staff.name}</td>
                                        <td className="px-6 py-4">{staff.position}</td>
                                        <td className="px-6 py-4 font-bold text-red-500 dark:text-red-400">{staff.punishments.length}</td>
                                        <td className="px-6 py-4 text-center">
                                            <button onClick={() => setPunishingStaff(staff)} className="px-3 py-1 bg-yellow-600 text-white text-xs font-semibold rounded hover:bg-yellow-500">Gérer les punitions</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ... Modals ... */}
            <Modal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} title="Créer un nouveau tour de service">
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    <div className="text-slate-800 dark:text-slate-300"><label htmlFor="planning-title" className="block mb-2 text-sm font-medium">Titre du planning</label><input type="text" id="planning-title" value={manualTitle} onChange={(e) => setManualTitle(e.target.value)} className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-200 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" placeholder="Ex: Planning Semaine 33"/></div>
                    {manualSchedule.schedule.map((day, dayIndex) => (
                        <div key={dayIndex} className="bg-slate-100 dark:bg-slate-700/50 p-4 rounded-lg border border-slate-200 dark:border-slate-600/50 space-y-3">
                           <div className="flex justify-between items-center"><input type="text" value={day.day} onChange={(e) => handleManualDayChange(dayIndex, e.target.value)} className="font-bold text-lg bg-transparent w-full focus:outline-none text-sky-600 dark:text-sky-400"/><button onClick={() => removeDay(dayIndex)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"><TrashIcon className="w-5 h-5" /></button></div>
                           {day.shifts.map((shift, shiftIndex) => (
                               <div key={shiftIndex} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
                                   <input type="text" value={shift.shift} onChange={(e) => handleManualShiftChange(dayIndex, shiftIndex, 'shift', e.target.value)} className="col-span-1 p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-200 rounded-md" placeholder="Ex: Matin (08-16h)"/>
                                   <select value={shift.staffName} onChange={(e) => handleManualShiftChange(dayIndex, shiftIndex, 'staffName', e.target.value)} className="col-span-1 md:col-span-1 p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-200 rounded-md"><option value="">-- Sélectionner --</option>{availableStaffForPlanning.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}<option value="Repos">Repos</option></select>
                                   <button onClick={() => removeShift(dayIndex, shiftIndex)} className="md:col-span-1 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 justify-self-end"><TrashIcon className="w-5 h-5"/></button>
                               </div>
                           ))}
                           <button onClick={() => addShift(dayIndex)} className="flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 font-semibold mt-2"><PlusIcon className="w-4 h-4"/> Ajouter un quart</button>
                        </div>
                    ))}
                    <button onClick={addDay} className="w-full flex items-center justify-center gap-2 py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:border-sky-500 hover:text-sky-600 dark:hover:border-sky-400 dark:hover:text-sky-400 transition"><PlusIcon className="w-5 h-5"/> Ajouter une journée</button>
                </div>
                <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700"><button onClick={() => setCreateModalOpen(false)} className="px-4 py-2 bg-slate-500 dark:bg-slate-600 text-white rounded-md hover:bg-slate-600 dark:hover:bg-slate-500">Annuler</button><button onClick={handleCreateManualPlanning} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Créer le Brouillon</button></div>
            </Modal>
            {viewingPlanning && <Modal isOpen={!!viewingPlanning} onClose={() => setViewingPlanning(null)} title={`Détails: ${viewingPlanning.title}`}><div className="max-h-[60vh] overflow-y-auto pr-2"><ScheduleDisplay schedule={viewingPlanning.schedule} /></div><div className="mt-6 flex justify-end gap-3"><button onClick={() => setViewingPlanning(null)} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Fermer</button></div></Modal>}
            {statsPlanning && <Modal isOpen={!!statsPlanning} onClose={() => setStatsPlanning(null)} title={`Statistiques: ${statsPlanning.title}`}><div className="text-slate-800 dark:text-slate-300"><h4 className="font-bold text-lg text-sky-500 dark:text-sky-400 mb-4">Nombre de quarts par personne</h4><ul className="space-y-2">{Object.entries(calculateStats(statsPlanning.schedule)).map(([name, count]) => (<li key={name} className="flex justify-between bg-slate-100 dark:bg-slate-700/50 p-2 rounded-md"><span>{name}</span><span className="font-bold">{count} quart(s)</span></li>))}</ul></div><div className="mt-6 flex justify-end gap-3"><button onClick={() => setStatsPlanning(null)} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Fermer</button></div></Modal>}
            {punishingStaff && <Modal isOpen={!!punishingStaff} onClose={() => setPunishingStaff(null)} title={`Gérer les punitions de ${punishingStaff.name}`}>
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                        <h4 className="font-bold text-lg mb-2 text-slate-800 dark:text-slate-200">Ajouter une punition</h4>
                        <div className="space-y-3">
                            <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Motif</label><input type="text" value={newPunishment.reason} onChange={(e) => setNewPunishment(p => ({ ...p, reason: e.target.value }))} className="mt-1 w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md" placeholder="Ex: Non-respect des consignes"/></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Début</label><input type="date" value={newPunishment.startDate} onChange={(e) => setNewPunishment(p => ({ ...p, startDate: e.target.value }))} className="mt-1 w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md"/></div>
                                <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Fin</label><input type="date" value={newPunishment.endDate} onChange={(e) => setNewPunishment(p => ({ ...p, endDate: e.target.value }))} className="mt-1 w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md"/></div>
                            </div>
                            <button onClick={handleAddPunishment} className="w-full mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-500">Ajouter la punition</button>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg my-2 text-slate-800 dark:text-slate-200">Historique des punitions</h4>
                        {punishingStaff.punishments.length > 0 ? (
                            <ul className="space-y-2">{punishingStaff.punishments.map(p => <li key={p.id} className="p-2 bg-red-100 dark:bg-red-500/20 rounded-md text-red-800 dark:text-red-300"><strong>{p.reason}</strong> (du {p.startDate} au {p.endDate})</li>)}</ul>
                        ) : (<p className="text-slate-500 dark:text-slate-400 text-center py-4">Aucune punition enregistrée.</p>)}
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3"><button onClick={() => setPunishingStaff(null)} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Fermer</button></div>
            </Modal>}
        </div>
    );
};

export default AgcView;