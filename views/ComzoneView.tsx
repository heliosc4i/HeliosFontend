import React, { useState } from 'react';
import { StaffMember, Planning, StaffAvailabilityType, Availability, DerivedStaffAvailabilityType } from '../types';
import DashboardCard from '../components/DashboardCard';
import Modal from '../components/Modal';
import { UsersIcon, EyeIcon, ChartBarIcon, DocumentArrowDownIcon, PlusIcon, TrashIcon } from '../components/icons/Icons';
import { useNotification } from '../contexts/NotificationContext';
import ScheduleDisplay from '../components/ScheduleDisplay';
import { AVAILABILITY_STATUSES } from '../constants';

const getCurrentAvailability = (staffMember: StaffMember): DerivedStaffAvailabilityType => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to start of day

  const activeUnavailability = staffMember.availabilities.find(a => {
    const startDate = new Date(a.startDate);
    const endDate = new Date(a.endDate);
    return startDate <= today && endDate >= today;
  });

  return activeUnavailability ? activeUnavailability.type : 'Disponible';
};


const getAvailabilityChip = (availability: DerivedStaffAvailabilityType) => {
    const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full';
    switch (availability) {
        case 'Disponible': return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300`;
        case 'En congé': return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300`;
        case 'Permission': return `${baseClasses} bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300`;
        case 'Mission': return `${baseClasses} bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300`;
        case 'Maladie': return `${baseClasses} bg-pink-100 text-pink-800 dark:bg-pink-500/20 dark:text-pink-300`;
        default: return `${baseClasses} bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-slate-300`;
    }
};

const getAvailabilityBarColor = (availability: DerivedStaffAvailabilityType) => {
    switch (availability) {
        case 'Disponible': return 'bg-green-500';
        case 'En congé': return 'bg-red-500';
        case 'Permission': return 'bg-orange-500';
        case 'Mission': return 'bg-purple-500';
        case 'Maladie': return 'bg-pink-500';
        default: return 'bg-slate-500';
    }
};

const ComzoneView: React.FC<{ staff: StaffMember[]; setStaff: React.Dispatch<React.SetStateAction<StaffMember[]>>; plannings: Planning[] }> = ({ staff, setStaff, plannings }) => {
    const { addNotification } = useNotification();
    const [isPlanningModalOpen, setPlanningModalOpen] = useState(false);
    const [isStatsModalOpen, setStatsModalOpen] = useState(false);
    const [managingStaff, setManagingStaff] = useState<StaffMember | null>(null);
    const [newAvailability, setNewAvailability] = useState<{ type: StaffAvailabilityType; startDate: string; endDate: string }>({ type: 'Permission', startDate: '', endDate: '' });

    const openAvailabilityModal = (staffMember: StaffMember) => {
        setManagingStaff(staffMember);
        setNewAvailability({ type: 'Permission', startDate: '', endDate: '' });
    };

    const handleAddAvailability = () => {
        if (!managingStaff || !newAvailability.startDate || !newAvailability.endDate) {
            addNotification({ type: 'error', message: 'Tous les champs sont requis.' });
            return;
        }

        const availabilityToAdd: Availability = { id: Date.now(), ...newAvailability };
        setStaff(prev => prev.map(s => s.id === managingStaff.id ? { ...s, availabilities: [...s.availabilities, availabilityToAdd] } : s));
        addNotification({ type: 'success', message: `Période de disponibilité ajoutée pour ${managingStaff.name}.` });
        setNewAvailability({ type: 'Permission', startDate: '', endDate: '' });
    };

    const publishedPlannings = plannings.filter(p => p.status === 'Publié');
    
    const availabilityStats = staff.reduce((acc, curr) => {
        const status = getCurrentAvailability(curr);
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {} as Record<DerivedStaffAvailabilityType, number>);

    return (
        <div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <DashboardCard title="Consulter les Plannings" description="Voir les tours de service publiés." icon={<EyeIcon className="w-6 h-6" />} onClick={() => setPlanningModalOpen(true)} actionLabel="Consulter" />
                <DashboardCard title="Exporter / Imprimer" description="Ouvre la vue des plannings publiés." icon={<DocumentArrowDownIcon className="w-6 h-6" />} onClick={() => setPlanningModalOpen(true)} actionLabel="Ouvrir"/>
                <DashboardCard title="Générer des Statistiques" description="Analyser les données de présence du personnel." icon={<ChartBarIcon className="w-6 h-6" />} onClick={() => setStatsModalOpen(true)} actionLabel="Analyser"/>
            </div>

            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6">Gestion des Disponibilités du Personnel</h3>
            <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                        <thead className="text-xs text-slate-700 dark:text-slate-300 uppercase bg-slate-100 dark:bg-slate-700/50">
                            <tr>
                                <th scope="col" className="px-6 py-3">Nom</th>
                                <th scope="col" className="px-6 py-3">Position</th>
                                <th scope="col" className="px-6 py-3">Disponibilité Actuelle</th>
                                <th scope="col" className="px-6 py-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {staff.map((person) => (
                                <tr key={person.id} className="bg-white dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200 whitespace-nowrap">{person.name}</td>
                                    <td className="px-6 py-4">{person.position}</td>
                                    <td className="px-6 py-4"><span className={getAvailabilityChip(getCurrentAvailability(person))}>{getCurrentAvailability(person)}</span></td>
                                    <td className="px-6 py-4 text-center">
                                        <button onClick={() => openAvailabilityModal(person)} className="px-3 py-1 bg-sky-600 text-white text-xs font-semibold rounded hover:bg-sky-500">Gérer les Périodes</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={isPlanningModalOpen} onClose={() => setPlanningModalOpen(false)} title="Plannings Publiés">
                 <div id="print-content" className="text-slate-800 dark:text-slate-300 max-h-[60vh] overflow-y-auto pr-2">
                    {publishedPlannings.length > 0 ? (
                        <div className="space-y-6">
                            {publishedPlannings.map(p => (
                                <div key={p.id} className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 printable-section">
                                    <h4 className="font-bold text-xl text-sky-600 dark:text-sky-400 mb-2">{p.title}</h4>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Publié le: {p.lastModified}</p>
                                    <ScheduleDisplay schedule={p.schedule} />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>Aucun planning n'a été publié pour le moment.</p>
                    )}
                </div>
                <div className="mt-6 flex justify-end gap-3 no-print">
                    <button onClick={() => window.print()} className="px-4 py-2 bg-slate-500 dark:bg-slate-600 text-white rounded-md hover:bg-slate-600 dark:hover:bg-slate-500">Imprimer</button>
                    <button onClick={() => setPlanningModalOpen(false)} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Fermer</button>
                </div>
            </Modal>
            
            <Modal isOpen={isStatsModalOpen} onClose={() => setStatsModalOpen(false)} title="Statistiques de Disponibilité du Personnel">
                <div className="text-slate-800 dark:text-slate-300">
                    <p className="mb-6">Voici la répartition actuelle de la disponibilité du personnel :</p>
                    <div className="space-y-4">
                        {(['Disponible', ...AVAILABILITY_STATUSES] as DerivedStaffAvailabilityType[]).map((status) => {
                            const count = availabilityStats[status] || 0;
                            const percentage = staff.length > 0 ? (count / staff.length) * 100 : 0;
                            return (
                                <div key={status}>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="font-medium text-sm">{status}</span>
                                        <span className="text-sm text-slate-500 dark:text-slate-400">{count} / {staff.length}</span>
                                    </div>
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                                        <div className={`${getAvailabilityBarColor(status)} h-2.5 rounded-full`} style={{ width: `${percentage}%` }} />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
                 <div className="mt-6 flex justify-end">
                    <button onClick={() => setStatsModalOpen(false)} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Fermer</button>
                </div>
            </Modal>

            {managingStaff && (
                 <Modal isOpen={!!managingStaff} onClose={() => setManagingStaff(null)} title={`Gérer les disponibilités de ${managingStaff.name}`}>
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                        <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                            <h4 className="font-bold text-lg mb-2 text-slate-800 dark:text-slate-200">Ajouter une période</h4>
                            <div className="space-y-3">
                                <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Type</label><select value={newAvailability.type} onChange={(e) => setNewAvailability(p => ({ ...p, type: e.target.value as StaffAvailabilityType }))} className="mt-1 w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md">{AVAILABILITY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Début</label><input type="date" value={newAvailability.startDate} onChange={(e) => setNewAvailability(p => ({ ...p, startDate: e.target.value }))} className="mt-1 w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md"/></div>
                                    <div><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Fin</label><input type="date" value={newAvailability.endDate} onChange={(e) => setNewAvailability(p => ({ ...p, endDate: e.target.value }))} className="mt-1 w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md"/></div>
                                </div>
                                <button onClick={handleAddAvailability} className="w-full mt-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-500">Ajouter Période</button>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-bold text-lg my-2 text-slate-800 dark:text-slate-200">Historique des périodes</h4>
                            {managingStaff.availabilities.length > 0 ? (
                                <ul className="space-y-2">{managingStaff.availabilities.map(p => <li key={p.id} className="p-2 bg-blue-100 dark:bg-blue-500/20 rounded-md text-blue-800 dark:text-blue-300 flex justify-between"><span><strong>{p.type}</strong>: du {p.startDate} au {p.endDate}</span></li>)}</ul>
                            ) : (<p className="text-slate-500 dark:text-slate-400 text-center py-4">Aucune période d'indisponibilité enregistrée.</p>)}
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-3"><button onClick={() => setManagingStaff(null)} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Fermer</button></div>
                 </Modal>
            )}
        </div>
    );
};

export default ComzoneView;