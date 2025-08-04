import React, { useState } from 'react';
import { Planning } from '../types';
import { useNotification } from '../contexts/NotificationContext';
import Modal from '../components/Modal';
import { ShieldCheckIcon, DocumentTextIcon, CheckCircleIcon, XCircleIcon } from '../components/icons/Icons';

interface ApproverViewProps {
    plannings: Planning[];
    setPlannings: React.Dispatch<React.SetStateAction<Planning[]>>;
}

const ApproverView: React.FC<ApproverViewProps> = ({ plannings, setPlannings }) => {
    const { addNotification } = useNotification();
    const [isRejectionModalOpen, setRejectionModalOpen] = useState(false);
    const [selectedPlanning, setSelectedPlanning] = useState<Planning | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');

    const openRejectionModal = (planning: Planning) => {
        setSelectedPlanning(planning);
        setRejectionModalOpen(true);
        setRejectionReason('');
    };

    const handleRejection = () => {
        if (!selectedPlanning || !rejectionReason.trim()) {
            addNotification({ type: 'error', message: 'Le motif de rejet ne peut pas être vide.' });
            return;
        }
        setPlannings(prev => prev.map(p => p.id === selectedPlanning.id ? { ...p, status: 'Rejeté', rejectionReason: rejectionReason.trim(), lastModified: new Date().toISOString().slice(0, 10) } : p));
        addNotification({ type: 'success', message: `Le planning "${selectedPlanning.title}" a été rejeté.` });
        setRejectionModalOpen(false);
        setSelectedPlanning(null);
    };

    const handleValidation = (planning: Planning) => {
        setPlannings(prev => prev.map(p => p.id === planning.id ? { ...p, status: 'Validé', lastModified: new Date().toISOString().slice(0, 10) } : p));
        addNotification({ type: 'success', message: `Le planning "${planning.title}" a été validé.` });
    };

    const handlePublication = (planning: Planning) => {
        setPlannings(prev => prev.map(p => p.id === planning.id ? { ...p, status: 'Publié', lastModified: new Date().toISOString().slice(0, 10) } : p));
        addNotification({ type: 'success', message: `Le planning "${planning.title}" a été publié.` });
    };

    const submittedPlannings = plannings.filter(p => p.status === 'Soumis');
    const validatedPlannings = plannings.filter(p => p.status === 'Validé');

    return (
        <div>
            {/* Section: Plannings en attente de validation */}
            <div className="mb-10">
                <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-3">
                    <ShieldCheckIcon className="w-8 h-8 text-yellow-500 dark:text-yellow-400" />
                    En attente de validation
                </h3>
                <p className="text-slate-500 dark:text-slate-400 mb-6">Ces plannings ont été soumis et requièrent votre attention.</p>
                {submittedPlannings.length > 0 ? (
                    <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl overflow-hidden">
                        <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                             <thead className="text-xs text-slate-700 dark:text-slate-300 uppercase bg-slate-100 dark:bg-slate-700/50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Titre</th>
                                    <th scope="col" className="px-6 py-3">Soumis par</th>
                                    <th scope="col" className="px-6 py-3">Dernière modif.</th>
                                    <th scope="col" className="px-6 py-3 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {submittedPlannings.map((planning) => (
                                    <tr key={planning.id} className="bg-white dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200">{planning.title}</td>
                                        <td className="px-6 py-4">{planning.submittedBy}</td>
                                        <td className="px-6 py-4">{planning.lastModified}</td>
                                        <td className="px-6 py-4 flex items-center justify-center gap-2">
                                            <button onClick={() => handleValidation(planning)} className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-xs font-semibold rounded hover:bg-green-500 transition-colors">
                                                <CheckCircleIcon className="w-4 h-4" /> Valider
                                            </button>
                                            <button onClick={() => openRejectionModal(planning)} className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white text-xs font-semibold rounded hover:bg-red-500 transition-colors">
                                                <XCircleIcon className="w-4 h-4" /> Rejeter
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-8 px-4 bg-slate-100 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
                        <CheckCircleIcon className="w-12 h-12 mx-auto text-slate-400 dark:text-slate-500 mb-2" />
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Aucun planning en attente de validation. Excellent travail !</p>
                    </div>
                )}
            </div>

            {/* Section: Plannings à publier */}
            <div>
                 <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-3">
                    <DocumentTextIcon className="w-8 h-8 text-sky-500 dark:text-sky-400" />
                    Prêts pour publication
                </h3>
                 <p className="text-slate-500 dark:text-slate-400 mb-6">Ces plannings ont été validés et peuvent être rendus publics.</p>
                {validatedPlannings.length > 0 ? (
                     <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl overflow-hidden">
                        <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                             <thead className="text-xs text-slate-700 dark:text-slate-300 uppercase bg-slate-100 dark:bg-slate-700/50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Titre</th>
                                    <th scope="col" className="px-6 py-3">Validé le</th>
                                    <th scope="col" className="px-6 py-3 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {validatedPlannings.map((planning) => (
                                    <tr key={planning.id} className="bg-white dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200">{planning.title}</td>
                                        <td className="px-6 py-4">{planning.lastModified}</td>
                                        <td className="px-6 py-4 text-center">
                                            <button onClick={() => handlePublication(planning)} className="px-4 py-1 bg-sky-600 text-white text-xs font-semibold rounded hover:bg-sky-500 transition-colors">
                                                Publier
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                     <div className="text-center py-8 px-4 bg-slate-100 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
                        <DocumentTextIcon className="w-12 h-12 mx-auto text-slate-400 dark:text-slate-500 mb-2"/>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Aucun planning n'est actuellement prêt pour la publication.</p>
                    </div>
                )}
            </div>
            
            {/* Modal de Rejet */}
            <Modal isOpen={isRejectionModalOpen} onClose={() => setRejectionModalOpen(false)} title={`Rejeter le planning "${selectedPlanning?.title}"`}>
                <div className="text-slate-700 dark:text-slate-300">
                    <p className="mb-4">Veuillez fournir un motif pour le rejet. Cette information sera transmise à l'émetteur du planning.</p>
                    <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className="w-full h-28 p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition text-slate-800 dark:text-slate-200"
                        placeholder="Ex: Conflit d'horaire pour l'agent X, manque de couverture sur le quart de nuit..."
                    />
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={() => setRejectionModalOpen(false)} className="px-4 py-2 bg-slate-500 dark:bg-slate-600 text-white rounded-md hover:bg-slate-600 dark:hover:bg-slate-500">Annuler</button>
                    <button onClick={handleRejection} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-500">Confirmer le Rejet</button>
                </div>
            </Modal>
        </div>
    );
};

export default ApproverView;