import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Page, PlanningStatus, Personnel, Planning, GeneratedScheduleEntry, Stat, OnDutyMember, DonutSegment, RecentActivity, Alert as AlertType, UserRole, User, Toast, ApproverSubRole, Punishment, Grade } from './types';
import { MOCK_PERSONNEL, MOCK_PLANNINGS, STATUS_COLORS, DASHBOARD_STATS, ON_DUTY_LIST, AVAILABILITY_DATA, RECENT_ACTIVITIES, ALERTS, USERS, getNavItemsForUser, THEME_COLORS, COMZONE_STATS, COMZONE_STATISTICS, SIMULATION_PROFILES } from './constants';
import { generateSchedule } from './services/geminiService';
import Card from './components/Card';
import Spinner from './components/Spinner';
import Modal from './components/Modal';
import ToastContainer from './components/Toast';
import * as Icons from './components/Icons';
import PersonnelSelector from './components/PersonnelSelector';
import ScheduleDisplay from './components/ScheduleDisplay';
import PunishmentManager from './components/PunishmentManager';
import PersonnelView from './components/PersonnelView';
import ImprevusView from './components/ImprevusView';
import PersonnelForm from './components/PersonnelForm';
import StatisticsViewACC from './components/StatisticsViewACC';


// --- THEME DEFINITIONS & MANAGEMENT ---
type ThemeName = 'light' | 'dark' | 'abyss';

const themeConfig: Record<ThemeName, { main: string; sidebar: string; card: string; header: string; text: string; textMuted: string; input: string; border: string }> = {
    light: { main: 'bg-slate-50', sidebar: 'bg-white', card: 'bg-white', header: 'bg-white/70 backdrop-blur-lg', text: 'text-slate-900', textMuted: 'text-slate-600', input: 'bg-white', border: 'border-slate-200' },
    dark: { main: 'bg-slate-900', sidebar: 'bg-slate-800', card: 'bg-slate-800', header: 'bg-slate-800/70 backdrop-blur-lg', text: 'text-slate-200', textMuted: 'text-slate-400', input: 'bg-slate-700', border: 'border-slate-700' },
    abyss: { main: 'bg-zinc-950', sidebar: 'bg-zinc-900', card: 'bg-zinc-900', header: 'bg-zinc-900/70 backdrop-blur-lg', text: 'text-slate-200', textMuted: 'text-slate-400', input: 'bg-slate-800', border: 'border-slate-800' },
};


const ThemeColorSwitcher: React.FC<{ onThemeChange: (color: any) => void }> = ({ onThemeChange }) => (
    <div className="flex items-center gap-2">
        {THEME_COLORS.map(color => (
            <button
                key={color.name}
                onClick={() => onThemeChange(color)}
                className={`w-6 h-6 rounded-full border-2 border-white/50 transition-transform hover:scale-110`}
                style={{ backgroundColor: `rgb(${color['500']})` }}
                aria-label={`Changer le thème en ${color.name}`}
            />
        ))}
    </div>
);

const BackgroundThemeSelector: React.FC<{ selectedTheme: ThemeName, onThemeChange: (theme: ThemeName) => void }> = ({ selectedTheme, onThemeChange }) => (
    <div className="flex items-center justify-between p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
        {(['light', 'dark', 'abyss'] as ThemeName[]).map(theme => (
            <button
                key={theme}
                onClick={() => onThemeChange(theme)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors capitalize ${selectedTheme === theme ? 'text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
                style={{ backgroundColor: selectedTheme === theme ? `rgb(var(--color-primary-500))` : 'transparent' }}
            >
                {theme === 'light' ? 'Clair' : theme === 'dark' ? 'Sombre' : 'Nuit'}
            </button>
        ))}
    </div>
);


const UserRoleSwitcher: React.FC<{ currentUser: User, onUserChange: (user: User) => void }> = ({ currentUser, onUserChange }) => (
    <div className="px-4">
        <label htmlFor="user-role-select" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Simuler le rôle</label>
        <select
            id="user-role-select"
            value={currentUser.id}
            onChange={(e) => {
                const selectedUser = USERS.find(u => u.id === parseInt(e.target.value));
                if(selectedUser) onUserChange(selectedUser);
            }}
            className="w-full p-2 text-sm border-slate-300 rounded-md shadow-sm dark:bg-slate-700 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500"
            style={{ colorScheme: document.documentElement.classList.contains('dark') ? 'dark' : 'light' }}
        >
            {SIMULATION_PROFILES.map(user => (
                <option key={user.id} value={user.id}>{user.role} {user.subRole ? `(${user.subRole})` : ''}</option>
            ))}
        </select>
    </div>
);


// --- LAYOUT COMPONENTS ---
const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User>(USERS[0]); // Default to Superadministrateur
    const [activePage, setActivePage] = useState<Page>(Page.Dashboard);
    const [theme, setTheme] = useState<ThemeName>('light');
    
    // --- STATE MANAGEMENT ---
    const [users, setUsers] = useState<User[]>(USERS);
    const [personnel, setPersonnel] = useState<Personnel[]>(MOCK_PERSONNEL);
    const [plannings, setPlannings] = useState<Planning[]>(MOCK_PLANNINGS);
    const [toasts, setToasts] = useState<Toast[]>([]);
    
    // --- MODAL STATES ---
    const [editingPunishmentsFor, setEditingPunishmentsFor] = useState<Personnel | null>(null);
    const [confirmingReplacement, setConfirmingReplacement] = useState<{
        planningId: number;
        entryId: string;
        replacement: Personnel;
        reason: string;
        personToReplaceName: string;
    } | null>(null);
    const [isPersonnelModalOpen, setIsPersonnelModalOpen] = useState(false);
    const [editingPersonnel, setEditingPersonnel] = useState<Personnel | null>(null);
    const [deletingPersonnel, setDeletingPersonnel] = useState<Personnel | null>(null);
    const [viewingPlanning, setViewingPlanning] = useState<Planning | null>(null);


    const addToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToasts(prev => [...prev, { id: Date.now(), message, type }]);
    };
    
    const navItems = useMemo(() => getNavItemsForUser(currentUser), [currentUser]);

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as ThemeName;
        if (savedTheme && (['light', 'dark', 'abyss'].includes(savedTheme))) {
            setTheme(savedTheme);
        }
    }, []);

    useEffect(() => {
        if (theme === 'light') {
            document.documentElement.classList.remove('dark');
        } else {
            document.documentElement.classList.add('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        const allowedPages = navItems.map(item => item?.name);
        if (!allowedPages.includes(activePage)) {
            setActivePage(allowedPages[0] || Page.Consultation);
        }
    }, [currentUser, activePage, navItems]);
  
    const handleThemeChange = (color: any) => {
        const root = document.documentElement;
        root.style.setProperty('--color-primary-50', color['50']);
        root.style.setProperty('--color-primary-100', color['100']);
        root.style.setProperty('--color-primary-500', color['500']);
        root.style.setProperty('--color-primary-600', color['600']);
    };

    // User Management Handlers
    const handleSaveUser = (userToSave: User) => {
        setUsers(prevUsers => {
            const exists = prevUsers.some(u => u.id === userToSave.id);
            if (exists) {
                return prevUsers.map(u => u.id === userToSave.id ? userToSave : u);
            }
            return [...prevUsers, { ...userToSave, id: Date.now() }]; // Simple ID generation
        });
        addToast(userToSave.id ? 'Utilisateur mis à jour!' : 'Utilisateur ajouté!');
    };
    
    const handleToggleUserStatus = (userId: number) => {
        setUsers(users.map(u => u.id === userId ? { ...u, est_actif: !u.est_actif } : u));
        addToast('Statut de l\'utilisateur mis à jour.');
    };

    const handleResetPassword = (userName: string) => {
        addToast(`Le mot de passe pour ${userName} a été réinitialisé.`);
    };

    const handleDeleteUser = (userId: number) => {
        setUsers(users.filter(u => u.id !== userId));
        addToast('Utilisateur supprimé avec succès.', 'error');
    };
    
    // Personnel Management Handlers
    const handleOpenPersonnelModal = (personnelToEdit?: Personnel) => {
        setEditingPersonnel(personnelToEdit || null);
        setIsPersonnelModalOpen(true);
    };

    const handleClosePersonnelModal = () => {
        setIsPersonnelModalOpen(false);
        setEditingPersonnel(null);
    };

    const handleSavePersonnel = (personnelToSave: Omit<Personnel, 'punishments'>) => {
        setPersonnel(prev => {
            const exists = prev.some(p => p.id_personnel === personnelToSave.id_personnel);
            if (exists && personnelToSave.id_personnel !== 0) { // Update
                return prev.map(p => 
                    p.id_personnel === personnelToSave.id_personnel 
                    ? { ...p, ...personnelToSave } // Keep existing punishments
                    : p
                );
            } else { // Add
                const newPersonnel: Personnel = {
                    ...personnelToSave,
                    id_personnel: Date.now(), // new ID
                    punishments: [] // new personnel has no punishments
                };
                return [...prev, newPersonnel];
            }
        });
        addToast(personnelToSave.id_personnel && editingPersonnel ? 'Personnel mis à jour!' : 'Personnel ajouté!');
        handleClosePersonnelModal();
    };
    
    const executeDeletePersonnel = () => {
        if (!deletingPersonnel) return;
        setPersonnel(prev => prev.filter(p => p.id_personnel !== deletingPersonnel.id_personnel));
        addToast('Personnel supprimé avec succès.', 'error');
        setDeletingPersonnel(null);
    };

    // Planning Handlers
    const handleUpdatePlanningStatus = (planningId: number, status: PlanningStatus, reason?: string) => {
        setPlannings(prev => prev.map(p => p.id_planning === planningId ? {...p, statut: status} : p));
        if (status === PlanningStatus.Validated) {
            addToast('Planning approuvé avec succès!', 'success');
        } else if (status === PlanningStatus.Rejected) {
            addToast(`Planning rejeté. Raison: ${reason}`, 'error');
        } else if (status === PlanningStatus.Published) {
            addToast('Planning publié avec succès!', 'success');
        }
    };
    
    const handleAddPlanning = (planningData: Omit<Planning, 'id_planning' | 'statut' | 'schedule'>, scheduleData: GeneratedScheduleEntry[]) => {
        const newPlanning: Planning = {
            ...planningData,
            id_planning: Date.now(),
            statut: PlanningStatus.PendingValidation,
            schedule: scheduleData,
        };
        setPlannings(prev => [...prev, newPlanning]);
        addToast('Planning soumis pour validation!');
    };

    const handleInitiateReplacement = (planningId: number, entryId: string, replacement: Personnel, reason: string, personToReplaceName: string) => {
        setConfirmingReplacement({ planningId, entryId, replacement, reason, personToReplaceName });
    };

    const executeReplacement = () => {
        if (!confirmingReplacement) return;
        const { planningId, entryId, replacement } = confirmingReplacement;
        
        setPlannings(plannings.map(p => {
            if (p.id_planning === planningId && p.schedule) {
                const newSchedule = p.schedule.map(e =>
                    e.id === entryId ? { ...e, personName: `${replacement.prenom} ${replacement.nom}` } : e
                );
                return { ...p, schedule: newSchedule };
            }
            return p;
        }));
        
        addToast(`Remplacement effectué avec succès.`, 'success');
        setConfirmingReplacement(null);
    };
    
    const handleSavePunishments = (personnelId: number, updatedPunishments: Punishment[]) => {
        setPersonnel(prev => prev.map(p => 
            p.id_personnel === personnelId ? { ...p, punishments: updatedPunishments } : p
        ));
        addToast('Sanctions mises à jour avec succès.');
        setEditingPunishmentsFor(null);
    };

    const currentTheme = themeConfig[theme];

    const renderContent = () => {
        const baseProps = { themeClasses: currentTheme };
        const userManagementProps = { 
            ...baseProps,
            users,
            onSaveUser: handleSaveUser,
            onToggleUserStatus: handleToggleUserStatus,
            onResetPassword: handleResetPassword,
            onDeleteUser: handleDeleteUser,
        };
         const validationProps = { 
            ...baseProps,
            plannings,
            currentUser,
            onUpdatePlanningStatus: handleUpdatePlanningStatus,
            onViewPlanning: setViewingPlanning,
        };
        const consultationProps = {
            ...baseProps,
            currentUser,
            plannings,
        };
        const generatorProps = {
            ...baseProps,
            addToast,
            personnel,
            onAddPlanning: handleAddPlanning,
        };
        const imprevusProps = {
            ...baseProps,
            plannings,
            personnel,
            onInitiateReplacement: handleInitiateReplacement,
            addToast,
        };
        const personnelViewProps = {
            ...baseProps,
            personnelList: personnel,
            onOpenPunishmentModal: setEditingPunishmentsFor,
            onAdd: () => handleOpenPersonnelModal(),
            onEdit: (p: Personnel) => handleOpenPersonnelModal(p),
            onDelete: (p: Personnel) => setDeletingPersonnel(p),
        };
        const planningViewProps = {
             ...baseProps,
             plannings,
             onViewPlanning: setViewingPlanning,
        };


        switch (activePage) {
            case Page.Dashboard: return <DashboardView {...baseProps} />;
            case Page.Planning: return <PlanningView {...planningViewProps} />;
            case Page.Personnel: return <PersonnelView {...personnelViewProps} />;
            case Page.Generator: return <GeneratorView {...generatorProps} />;
            case Page.UserManagement: return <UserManagementView {...userManagementProps} />;
            case Page.Validation: return <ValidationView {...validationProps} />;
            case Page.Availability: return <AvailabilityView {...baseProps} personnel={personnel} />;
            case Page.Consultation: return <ConsultationView {...consultationProps} />;
            case Page.Imprevus: return <ImprevusView {...imprevusProps} />;
            case Page.Statistics: 
                if (currentUser.role === UserRole.ACC) {
                    return <StatisticsViewACC personnel={personnel} plannings={plannings} themeClasses={currentTheme} />;
                }
                return <StatisticsViewCOMZONE {...baseProps} />;
            default: return <DashboardView {...baseProps} />;
        }
    };

    return (
        <div className={`flex h-screen font-sans ${currentTheme.main} ${currentTheme.text}`}>
            <ToastContainer toasts={toasts} setToasts={setToasts} />
             {editingPunishmentsFor && (
                <Modal 
                    title={`Gérer les sanctions de ${editingPunishmentsFor.prenom} ${editingPunishmentsFor.nom}`}
                    onClose={() => setEditingPunishmentsFor(null)}
                    themeClasses={currentTheme}
                >
                    <PunishmentManager 
                        personnel={editingPunishmentsFor}
                        onSave={(updatedPunishments) => handleSavePunishments(editingPunishmentsFor.id_personnel, updatedPunishments)}
                        onCancel={() => setEditingPunishmentsFor(null)}
                        themeClasses={currentTheme}
                    />
                </Modal>
            )}
            {viewingPlanning && (
                 <Modal 
                    title={`Détail du Planning: ${viewingPlanning.nom_planning}`}
                    onClose={() => setViewingPlanning(null)}
                    themeClasses={currentTheme}
                    size="5xl"
                >
                    {(viewingPlanning.schedule && viewingPlanning.schedule.length > 0) ? (
                        <ScheduleDisplay 
                            schedule={viewingPlanning.schedule}
                            startDate={viewingPlanning.date_debut}
                            endDate={viewingPlanning.date_fin}
                            showPrintButton={true} 
                        />
                    ) : (
                        <p className={currentTheme.textMuted}>Aucun détail de planning disponible pour l'affichage.</p>
                    )}
                </Modal>
            )}
            {confirmingReplacement && (
                <Modal
                    title="Confirmer le Remplacement"
                    onClose={() => setConfirmingReplacement(null)}
                    themeClasses={currentTheme}
                >
                    <div>
                        <p className={`text-base ${currentTheme.text} mb-2`}>
                            Voulez-vous vraiment remplacer <strong className="font-bold">{confirmingReplacement.personToReplaceName}</strong> par <strong className="font-bold">{`${confirmingReplacement.replacement.prenom} ${confirmingReplacement.replacement.nom}`}</strong> ?
                        </p>
                        <p className={`${currentTheme.textMuted} text-sm`}>
                            Motif: <span className="italic">{confirmingReplacement.reason}</span>
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                             <button type="button" onClick={() => setConfirmingReplacement(null)} className={`py-2 px-4 border ${currentTheme.border} rounded-md shadow-sm text-sm font-medium ${currentTheme.text} hover:bg-slate-50 dark:hover:bg-slate-700`}>
                                Annuler
                            </button>
                            <button onClick={executeReplacement} className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                                Oui, Confirmer
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
             {isPersonnelModalOpen && (
                <Modal
                    title={editingPersonnel ? 'Modifier le personnel' : 'Ajouter un personnel'}
                    onClose={handleClosePersonnelModal}
                    themeClasses={currentTheme}
                >
                    <PersonnelForm
                        personnel={editingPersonnel || undefined}
                        onSave={handleSavePersonnel}
                        onCancel={handleClosePersonnelModal}
                        themeClasses={currentTheme}
                    />
                </Modal>
            )}
            {deletingPersonnel && (
                <Modal
                    title="Confirmer la Suppression"
                    onClose={() => setDeletingPersonnel(null)}
                    themeClasses={currentTheme}
                >
                    <div>
                        <p className={`text-base ${currentTheme.text} mb-2`}>
                            Êtes-vous sûr de vouloir supprimer <strong className="font-bold">{deletingPersonnel.prenom} {deletingPersonnel.nom}</strong> ?
                        </p>
                        <p className={`${currentTheme.textMuted} text-sm`}>Cette action est irréversible.</p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button type="button" onClick={() => setDeletingPersonnel(null)} className={`py-2 px-4 border ${currentTheme.border} rounded-md shadow-sm text-sm font-medium ${currentTheme.text} hover:bg-slate-50 dark:hover:bg-slate-700`}>
                                Annuler
                            </button>
                            <button type="button" onClick={executeDeletePersonnel} className={`py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700`}>
                                Confirmer la Suppression
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
            <Sidebar 
                activePage={activePage} 
                setActivePage={setActivePage} 
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                onThemeChange={handleThemeChange}
                selectedTheme={theme}
                onBgThemeChange={setTheme}
                themeClasses={currentTheme}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header title={activePage} currentUser={currentUser} themeClasses={currentTheme} />
                <main className="flex-1 p-6 md:p-8 overflow-y-auto">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

interface ThemeProps {
    themeClasses: typeof themeConfig[ThemeName];
}

interface UserManagementViewProps extends ThemeProps {
    users: User[];
    onSaveUser: (user: User) => void;
    onToggleUserStatus: (userId: number) => void;
    onResetPassword: (userName: string) => void;
    onDeleteUser: (userId: number) => void;
}
interface ValidationViewProps extends ThemeProps {
    currentUser: User;
    plannings: Planning[];
    onUpdatePlanningStatus: (planningId: number, status: PlanningStatus, reason?: string) => void;
    onViewPlanning: (planning: Planning) => void;
}

interface ConsultationViewProps extends ThemeProps {
    currentUser: User;
    plannings: Planning[];
}


const Sidebar: React.FC<{ 
    activePage: Page; 
    setActivePage: (page: Page) => void;
    currentUser: User;
    setCurrentUser: (user: User) => void;
    onThemeChange: (color: any) => void;
    selectedTheme: ThemeName;
    onBgThemeChange: (theme: ThemeName) => void;
    themeClasses: ThemeProps['themeClasses'];
}> = ({ activePage, setActivePage, currentUser, setCurrentUser, onThemeChange, selectedTheme, onBgThemeChange, themeClasses }) => {
    const navItems = useMemo(() => getNavItemsForUser(currentUser), [currentUser]);
  
    return (
        <aside className={`w-64 ${themeClasses.sidebar} shadow-lg flex flex-col shrink-0 border-r ${themeClasses.border}`}>
            <div className={`p-6 border-b ${themeClasses.border}`}>
                <h2 className="text-2xl font-bold" style={{color: `rgb(var(--color-primary-500))`}}>Gesplan</h2>
                <p className={`text-sm ${themeClasses.textMuted}`}>Gestion de permanence</p>
            </div>
            <nav className="flex-1 px-4 py-4">
              <ul>
                  {navItems.map((item) => (
                      item && <li key={item.name}>
                          <button
                              onClick={() => setActivePage(item.name)}
                              className={`flex items-center w-full p-3 my-1 rounded-lg text-left transition-colors duration-200 font-medium ${
                                  activePage === item.name
                                  ? 'text-white shadow-md'
                                  : `${themeClasses.textMuted.replace('text-slate-500', 'text-slate-600')} hover:bg-slate-100 dark:hover:bg-slate-700`
                              }`}
                              style={{ backgroundColor: activePage === item.name ? `rgb(var(--color-primary-600))` : 'transparent' }}
                          >
                              <item.icon className="w-6 h-6 mr-3" />
                              <span>{item.name}</span>
                          </button>
                      </li>
                  ))}
              </ul>
            </nav>
            <div className={`px-4 py-4 border-t ${themeClasses.border} space-y-4`}>
                <UserRoleSwitcher currentUser={currentUser} onUserChange={setCurrentUser} />
                <div>
                    <label className="block text-xs font-medium px-4 mb-2 text-slate-500 dark:text-slate-400">Thème Couleur</label>
                    <div className="px-4 flex justify-between items-center">
                        <ThemeColorSwitcher onThemeChange={onThemeChange} />
                    </div>
                </div>
                 <div>
                    <label className="block text-xs font-medium px-4 mb-2 text-slate-500 dark:text-slate-400">Thème Fond</label>
                    <div className="px-4">
                       <BackgroundThemeSelector selectedTheme={selectedTheme} onThemeChange={onBgThemeChange} />
                    </div>
                </div>
            </div>
        </aside>
    );
};

const Header: React.FC<{ title: string; currentUser: User; themeClasses: ThemeProps['themeClasses'] }> = ({ title, currentUser, themeClasses }) => {
  return (
    <header className={`${themeClasses.header} ${themeClasses.border} border-b p-4 md:p-6 flex justify-between items-center shrink-0`}>
        <div>
            <h1 className={`text-2xl font-bold ${themeClasses.text}`}>{title}</h1>
            <p className={`text-sm ${themeClasses.textMuted}`}>Connecté en tant que: <span className="font-medium" style={{color: `rgb(var(--color-primary-500))`}}>{currentUser.role}{currentUser.subRole && ` (${currentUser.subRole})`}</span></p>
        </div>
        <div className="flex items-center gap-4">
            <div className="text-right">
                <p className={`text-sm ${themeClasses.textMuted}`}>Dernière mise à jour</p>
                <p className={`font-medium ${themeClasses.text.replace('text-slate-800', 'text-slate-700')}`}>27/07/2025 07:36:18</p>
            </div>
            <button className="text-white font-bold py-2 px-4 rounded-lg transition-all flex items-center gap-2 shadow-sm hover:shadow-md" style={{ backgroundColor: `rgb(var(--color-primary-500))`}}>
                <Icons.ArrowPathIcon className="w-5 h-5"/>
                <span>Actualiser</span>
            </button>
        </div>
    </header>
  );
};


// --- DASHBOARD & COMPONENTS ---

const DashboardView: React.FC<ThemeProps> = ({ themeClasses }) => {
    return (
        <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {DASHBOARD_STATS.map(stat => <StatCard key={stat.title} stat={stat} themeClasses={themeClasses} />)}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <OnDutyTable themeClasses={themeClasses} />
                    <RecentActivityFeed themeClasses={themeClasses} />
                </div>
                <div className="space-y-8">
                    <AvailabilityChart themeClasses={themeClasses} />
                    <AlertsPanel themeClasses={themeClasses} />
                </div>
            </div>
        </div>
    );
};

const StatCard: React.FC<{stat: Stat; themeClasses: ThemeProps['themeClasses']}> = ({ stat, themeClasses }) => (
    <Card className="flex items-center justify-between" themeClasses={themeClasses}>
        <div>
            <p className={`text-sm font-medium ${themeClasses.textMuted}`}>{stat.title}</p>
            <p className={`text-3xl font-bold ${themeClasses.text} mt-1`}>{stat.value}</p>
        </div>
        <div className={`p-3 rounded-full bg-slate-100 dark:bg-slate-700`}>
             <stat.icon className={`w-7 h-7 ${stat.color}`} />
        </div>
    </Card>
);

const OnDutyTable: React.FC<ThemeProps> = ({ themeClasses }) => (
    <Card title="Listing des éléments de garde" themeClasses={themeClasses}>
         <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className={`border-b ${themeClasses.border}`}>
                    <tr>
                        <th className="p-3 font-semibold text-slate-500 dark:text-slate-400">ID</th>
                        <th className="p-3 font-semibold text-slate-500 dark:text-slate-400">Grade</th>
                        <th className="p-3 font-semibold text-slate-500 dark:text-slate-400">Nom</th>
                        <th className="p-3 font-semibold text-slate-500 dark:text-slate-400">Poste</th>
                    </tr>
                </thead>
                <tbody className={`divide-y ${themeClasses.border}`}>
                    {ON_DUTY_LIST.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                            <td className="p-3">{p.id}</td>
                            <td className="p-3">{p.grade}</td>
                            <td className={`p-3 font-medium ${themeClasses.text}`}>{p.nom}</td>
                            <td className="p-3">{p.poste}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <p className={`text-xs ${themeClasses.textMuted} mt-4`}>Total: {ON_DUTY_LIST.length} éléments de garde</p>
    </Card>
);

const AvailabilityChart: React.FC<ThemeProps> = ({ themeClasses }) => {
    const total = AVAILABILITY_DATA.reduce((sum, item) => sum + item.value, 0);
    let cumulative = 0;

    return (
        <Card title="Disponibilité du personnel" themeClasses={themeClasses}>
            <div className="flex justify-center items-center my-6">
                <svg viewBox="0 0 36 36" className="w-48 h-48">
                    {AVAILABILITY_DATA.map((segment) => {
                        const percentage = (segment.value / total) * 100;
                        const strokeDasharray = `${percentage} ${100 - percentage}`;
                        const strokeDashoffset = -cumulative;
                        cumulative += percentage;
                        return (
                           <circle
                                key={segment.name}
                                cx="18"
                                cy="18"
                                r="15.9155"
                                fill="transparent"
                                stroke={segment.color}
                                strokeWidth="3.8"
                                strokeDasharray={strokeDasharray}
                                strokeDashoffset={strokeDashoffset}
                                transform="rotate(-90 18 18)"
                           />
                        );
                    })}
                </svg>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {AVAILABILITY_DATA.map(segment => (
                    <div key={segment.name} className="flex items-center">
                        <span className="w-3 h-3 rounded-full mr-2" style={{backgroundColor: segment.color}}></span>
                        <span className={`${themeClasses.textMuted}`}>{segment.name}:</span>
                        <span className="font-medium ml-auto">{segment.value}</span>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const RecentActivityFeed: React.FC<ThemeProps> = ({ themeClasses }) => (
    <Card title="Activités Récentes" themeClasses={themeClasses}>
        <div className="space-y-4">
            {RECENT_ACTIVITIES.map((activity, index) => (
                <div key={index} className="flex items-start">
                    <div className={`p-2 rounded-full mr-4 ${activity.iconColor}`}>
                        <activity.icon className="w-5 h-5"/>
                    </div>
                    <div>
                        <p className={`font-medium ${themeClasses.text}`}>{activity.description}</p>
                        <p className={`text-xs ${themeClasses.textMuted}`}>{activity.author} - {activity.time}</p>
                    </div>
                </div>
            ))}
        </div>
    </Card>
);

const AlertsPanel: React.FC<ThemeProps> = ({ themeClasses }) => {
    const colorClasses: { [key: string]: { bg: string, text: string, icon: string } } = {
        red: { bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-800 dark:text-red-300', icon: 'text-red-500' },
        yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/30', text: 'text-yellow-800 dark:text-yellow-400', icon: 'text-yellow-500' },
        blue: { bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-800 dark:text-blue-300', icon: 'text-blue-500' },
    }
    return(
    <Card title="Alertes" themeClasses={themeClasses}>
        <div className="space-y-3">
            {ALERTS.map((alert) => {
                const colors = colorClasses[alert.color] || colorClasses.blue;
                return (
                    <div key={alert.title} className={`p-3 rounded-lg flex items-center ${colors.bg}`}>
                        <alert.icon className={`w-6 h-6 mr-3 shrink-0 ${colors.icon}`} />
                        <div className={colors.text}>
                            <p className="font-bold">{alert.title}</p>
                            <p className="text-sm">{alert.subtitle}</p>
                        </div>
                    </div>
                );
            })}
        </div>
    </Card>
)};


// --- FEATURE VIEWS ---

const UserForm: React.FC<{ user?: User; onSave: (user: User) => void; onCancel: () => void; themeClasses: ThemeProps['themeClasses'] }> = ({ user, onSave, onCancel, themeClasses }) => {
    const [name, setName] = useState(user?.name || '');
    const [role, setRole] = useState(user?.role || UserRole.Operateur);
    const [subRole, setSubRole] = useState(user?.subRole || ApproverSubRole.BRH);
    const [estActif, setEstActif] = useState(user?.est_actif ?? true);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const userToSave: User = {
            id: user?.id || 0,
            name,
            role,
            est_actif: estActif
        };
        if (role === UserRole.Approbateur) {
            userToSave.subRole = subRole;
        } else {
            delete userToSave.subRole;
        }
        onSave(userToSave);
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="space-y-4">
                <div>
                    <label htmlFor="name" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Nom de l'utilisateur</label>
                    <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required 
                           className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`} />
                </div>
                <div>
                    <label htmlFor="role" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Rôle</label>
                    <select id="role" value={role} onChange={e => setRole(e.target.value as UserRole)}
                            className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}>
                        {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                </div>
                {role === UserRole.Approbateur && (
                    <div>
                        <label htmlFor="subRole" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Spécificité Approbateur</label>
                        <select id="subRole" value={subRole} onChange={e => setSubRole(e.target.value as ApproverSubRole)}
                                className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}>
                            {Object.values(ApproverSubRole).map(sr => <option key={sr} value={sr}>{sr}</option>)}
                        </select>
                    </div>
                )}
            </div>
            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onCancel} className={`py-2 px-4 border ${themeClasses.border} rounded-md shadow-sm text-sm font-medium ${themeClasses.text} hover:bg-slate-50 dark:hover:bg-slate-700`}>
                    Annuler
                </button>
                <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white" style={{ backgroundColor: `rgb(var(--color-primary-600))`}}>
                    Sauvegarder
                </button>
            </div>
        </form>
    );
};

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; }> = ({ checked, onChange }) => (
    <button type="button" onClick={onChange} className={`${checked ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-600'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}>
        <span className={`${checked ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
    </button>
);


const UserManagementView: React.FC<UserManagementViewProps> = ({ themeClasses, users, onSaveUser, onToggleUserStatus, onResetPassword, onDeleteUser }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | undefined>(undefined);
    const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'reset'; user: User } | null>(null);

    const handleOpenModal = (user?: User) => {
        setEditingUser(user);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingUser(undefined);
    };


    const handleSave = (user: User) => {
        onSaveUser(user);
        handleCloseModal();
    };
    
    const handleConfirm = () => {
        if (!confirmAction) return;
        if (confirmAction.type === 'delete') {
            onDeleteUser(confirmAction.user.id);
        } else if (confirmAction.type === 'reset') {
            onResetPassword(confirmAction.user.name);
        }
        setConfirmAction(null);
    };

    const actions = (
        <button onClick={() => handleOpenModal()} className="text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2 shadow-sm hover:shadow-md" style={{ backgroundColor: `rgb(var(--color-primary-500))` }}>
            <Icons.UserPlusIcon className="w-5 h-5"/>
            <span>Ajouter</span>
        </button>
    );
    
    return (
        <>
            <Card title="Gestion des Utilisateurs" themeClasses={themeClasses} actions={actions}>
                <div className="overflow-x-auto -mx-6">
                    <table className="w-full text-left">
                        <thead className={`border-b ${themeClasses.border}`}>
                            <tr>
                                <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Nom</th>
                                <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Rôle</th>
                                <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Statut</th>
                                <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${themeClasses.border}`}>
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                    <td className="p-4 font-medium">{user.name}</td>
                                    <td className="p-4">{user.role} {user.subRole ? `(${user.subRole})` : ''}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <ToggleSwitch checked={user.est_actif} onChange={() => onToggleUserStatus(user.id)} />
                                            <span className={`text-sm font-medium ${user.est_actif ? 'text-green-600' : 'text-slate-500'}`}>
                                                {user.est_actif ? 'Actif' : 'Inactif'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 flex flex-wrap gap-x-4 gap-y-2 items-center">
                                        <button onClick={() => handleOpenModal(user)} className="text-blue-500 hover:text-blue-600 font-medium flex items-center gap-1 text-sm">
                                            <Icons.PencilIcon className="w-4 h-4" /> Modifier
                                        </button>
                                         <button onClick={() => setConfirmAction({type: 'reset', user})} className="text-yellow-500 hover:text-yellow-600 font-medium flex items-center gap-1 text-sm">
                                            <Icons.KeyResetIcon className="w-4 h-4" /> Réinitialiser MdP
                                        </button>
                                        <button onClick={() => setConfirmAction({type: 'delete', user})} className="text-red-500 hover:text-red-600 font-medium flex items-center gap-1 text-sm">
                                             <Icons.TrashIcon className="w-4 h-4" /> Supprimer
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
            {isModalOpen && (
                <Modal title={editingUser ? "Modifier l'utilisateur" : "Ajouter un utilisateur"} onClose={handleCloseModal} themeClasses={themeClasses}>
                    <UserForm user={editingUser} onSave={handleSave} onCancel={handleCloseModal} themeClasses={themeClasses} />
                </Modal>
            )}
            {confirmAction && (
                 <Modal 
                    title={confirmAction.type === 'delete' ? 'Confirmer la Suppression' : 'Confirmer la Réinitialisation'} 
                    onClose={() => setConfirmAction(null)} 
                    themeClasses={themeClasses}
                >
                    <p>
                        {confirmAction.type === 'delete' 
                            ? `Êtes-vous sûr de vouloir supprimer l'utilisateur "${confirmAction.user.name}" ? Cette action est irréversible.`
                            : `Êtes-vous sûr de vouloir réinitialiser le mot de passe pour "${confirmAction.user.name}" ?`}
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <button type="button" onClick={() => setConfirmAction(null)} className={`py-2 px-4 border ${themeClasses.border} rounded-md shadow-sm text-sm font-medium ${themeClasses.text} hover:bg-slate-50 dark:hover:bg-slate-700`}>
                            Annuler
                        </button>
                        <button type="button" onClick={handleConfirm} className={`py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${confirmAction.type === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-500 hover:bg-yellow-600'}`}>
                            Confirmer
                        </button>
                    </div>
                </Modal>
            )}
        </>
    );
};

const RejectPlanningForm: React.FC<{ onConfirm: (reason: string) => void, onCancel: () => void, themeClasses: ThemeProps['themeClasses'] }> = ({ onConfirm, onCancel, themeClasses }) => {
    const [reason, setReason] = useState('');
    return (
        <form onSubmit={(e) => { e.preventDefault(); if (reason) onConfirm(reason); }}>
            <label htmlFor="rejection-reason" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Motif du rejet (obligatoire)</label>
            <textarea id="rejection-reason" rows={3} value={reason} onChange={e => setReason(e.target.value)} required
                      className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}></textarea>
             <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onCancel} className={`py-2 px-4 border ${themeClasses.border} rounded-md shadow-sm text-sm font-medium ${themeClasses.text} hover:bg-slate-50 dark:hover:bg-slate-700`}>
                    Annuler
                </button>
                <button type="submit" disabled={!reason} className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:bg-red-300">
                    Confirmer le Rejet
                </button>
            </div>
        </form>
    );
}

const ValidationView: React.FC<ValidationViewProps> = ({ themeClasses, plannings, onUpdatePlanningStatus, currentUser, onViewPlanning }) => {
    const [rejectingPlanning, setRejectingPlanning] = useState<Planning | null>(null);
    
    // COMZONE and Approvers see plannings pending validation
    const planningsToValidate = plannings.filter(p => p.statut === PlanningStatus.PendingValidation);
    
    // Only CSPH approvers see validated plannings to publish them
    const canPublish = currentUser.role === UserRole.Approbateur && currentUser.subRole === ApproverSubRole.CSPH;
    const planningsToPublish = canPublish
        ? plannings.filter(p => p.statut === PlanningStatus.Validated) 
        : [];
    
    const handleRejectConfirm = (reason: string) => {
        if(rejectingPlanning) {
            onUpdatePlanningStatus(rejectingPlanning.id_planning, PlanningStatus.Rejected, reason);
            setRejectingPlanning(null);
        }
    };
    
    return (
        <>
            <Card title="Plannings en Attente de Validation" themeClasses={themeClasses}>
                {planningsToValidate.length > 0 ? (
                    <div className="space-y-4">
                        {planningsToValidate.map(planning => (
                            <div key={planning.id_planning} className={`p-4 rounded-lg border ${themeClasses.border} flex justify-between items-center`}>
                                <div>
                                    <p className="font-bold">{planning.nom_planning}</p>
                                    <p className={`text-sm ${themeClasses.textMuted}`}>{planning.date_debut} au {planning.date_fin}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                     <button onClick={() => onViewPlanning(planning)} className="text-sm font-medium text-slate-600 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 flex items-center gap-1.5 py-2 px-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                                        <Icons.EyeIcon className="w-5 h-5" />
                                        Visualiser
                                    </button>
                                    <button onClick={() => onUpdatePlanningStatus(planning.id_planning, PlanningStatus.Validated)} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">Approuver</button>
                                    <button onClick={() => setRejectingPlanning(planning)} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">Rejeter</button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className={`${themeClasses.textMuted}`}>Aucun planning à valider pour le moment.</p>
                )}
            </Card>

            {canPublish && (
                 <Card title="Plannings Prêts pour Publication" className="mt-8" themeClasses={themeClasses}>
                    {planningsToPublish.length > 0 ? (
                        <div className="space-y-4">
                            {planningsToPublish.map(planning => (
                                <div key={planning.id_planning} className={`p-4 rounded-lg border ${themeClasses.border} flex justify-between items-center`}>
                                    <div>
                                        <p className="font-bold">{planning.nom_planning}</p>
                                        <p className={`text-sm ${themeClasses.textMuted}`}>{planning.date_debut} au {planning.date_fin}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                         <button onClick={() => onViewPlanning(planning)} className="text-sm font-medium text-slate-600 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 flex items-center gap-1.5 py-2 px-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                                            <Icons.EyeIcon className="w-5 h-5" />
                                            Visualiser
                                        </button>
                                         <button onClick={() => onUpdatePlanningStatus(planning.id_planning, PlanningStatus.Published)} className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2">
                                             <Icons.MegaphoneIcon className="w-5 h-5"/>
                                             Publier
                                         </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className={`${themeClasses.textMuted}`}>Aucun planning validé à publier.</p>
                    )}
                </Card>
            )}

            {rejectingPlanning && (
                <Modal title={`Rejeter le planning "${rejectingPlanning.nom_planning}"`} onClose={() => setRejectingPlanning(null)} themeClasses={themeClasses}>
                    <RejectPlanningForm onConfirm={handleRejectConfirm} onCancel={() => setRejectingPlanning(null)} themeClasses={themeClasses} />
                </Modal>
            )}
        </>
    );
};

const AvailabilityView: React.FC<ThemeProps & { personnel: Personnel[] }> = ({ themeClasses, personnel }) => (
    <Card title="Gestion des Disponibilités du Personnel" themeClasses={themeClasses}>
        <div className="overflow-x-auto -mx-6">
             <table className="w-full text-left">
                <thead className={`border-b ${themeClasses.border}`}>
                    <tr>
                        <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Nom</th>
                        <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Statut Actuel</th>
                        <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Mettre à Jour Disponibilité</th>
                    </tr>
                </thead>
                <tbody className={`divide-y ${themeClasses.border}`}>
                    {personnel.map(p => (
                        <tr key={p.id_personnel} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-medium">{p.prenom} {p.nom}</td>
                            <td className="p-4">
                                <span className={`px-3 py-1 text-sm font-medium rounded-full ${p.est_actif ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-slate-100 text-slate-800 dark:bg-slate-600 dark:text-slate-300'}`}>
                                    {p.est_actif ? 'Disponible' : 'Indisponible'}
                                </span>
                            </td>
                            <td className="p-4">
                                <select className={`${themeClasses.input} ${themeClasses.text} border ${themeClasses.border} rounded-lg p-2 text-sm`}>
                                    <option>Disponible</option>
                                    <option>Permission</option>
                                    <option>Maladie</option>
                                    <option>Mission</option>
                                </select>
                            </td>
                        </tr>
                    ))}
                </tbody>
             </table>
        </div>
    </Card>
);

const ConsultationView: React.FC<ConsultationViewProps> = ({ themeClasses, currentUser, plannings }) => {
    
    // --- Operator View ---
    if (currentUser.role === UserRole.Operateur) {
        return (
            <Card title="Mon Service" themeClasses={themeClasses}>
                <p className={`${themeClasses.textMuted} mb-6`}>Voici un aperçu de vos prochains tours de garde.</p>
                <div className={`border ${themeClasses.border} rounded-lg p-4`}>
                    <p className="font-bold">Prochain service :</p>
                    <p>Date : 2025-07-28</p>
                    <p>Créneau : Matin (06:00 - 14:00)</p>
                    <p>Poste : Sentinelle</p>
                </div>
            </Card>
        );
    }
    
    // --- COMZONE View ---
    if (currentUser.role === UserRole.COMZONE) {
        const publishedPlannings = plannings.filter(p => p.statut === PlanningStatus.Validated || p.statut === PlanningStatus.Published);
        return (
            <div className="space-y-8 animate-fade-in">
                <Card title="Tours de Service Publiés" themeClasses={themeClasses}>
                    <div className="overflow-x-auto -mx-6">
                        <table className="w-full text-left">
                            <thead className={`border-b ${themeClasses.border}`}>
                                <tr>
                                    <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Nom du Planning</th>
                                    <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Période</th>
                                    <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Statut</th>
                                    <th className="p-4 font-semibold text-slate-500 dark:text-slate-400 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${themeClasses.border}`}>
                                {publishedPlannings.map(planning => (
                                    <tr key={planning.id_planning} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                        <td className="p-4 font-medium">{planning.nom_planning}</td>
                                        <td className="p-4">{planning.date_debut} au {planning.date_fin}</td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[planning.statut]}`}>
                                              {planning.statut}
                                            </span>
                                        </td>
                                        <td className="p-4 flex justify-end gap-2">
                                            <button className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1.5 py-1 px-2 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/50">
                                                <Icons.ArrowDownTrayIcon className="w-4 h-4" />
                                                Exporter PDF
                                            </button>
                                            <button onClick={() => window.print()} className="text-sm font-medium text-slate-600 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 flex items-center gap-1.5 py-1 px-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">
                                                <Icons.PrinterIcon className="w-4 h-4" />
                                                Imprimer
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        )
    }

    // Default empty view for other roles
    return null;
};


const PlanningView: React.FC<{ themeClasses: ThemeProps['themeClasses'], plannings: Planning[], onViewPlanning: (planning: Planning) => void }> = ({ themeClasses, plannings, onViewPlanning }) => (
  <Card title="Liste des Plannings" themeClasses={themeClasses}>
    <div className="overflow-x-auto -mx-6">
      <table className="w-full text-left">
        <thead className={`border-b ${themeClasses.border}`}>
          <tr>
            <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Nom du Planning</th>
            <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Période</th>
            <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Statut</th>
            <th className="p-4 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
          </tr>
        </thead>
        <tbody className={`divide-y ${themeClasses.border}`}>
          {plannings.map((planning) => (
            <tr key={planning.id_planning} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="p-4 font-medium">{planning.nom_planning}</td>
              <td className="p-4">{planning.date_debut} au {planning.date_fin}</td>
              <td className="p-4">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${STATUS_COLORS[planning.statut]}`}>
                  {planning.statut}
                </span>
              </td>
              <td className="p-4">
                <button onClick={() => onViewPlanning(planning)} className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1.5 py-1 px-2 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/50 disabled:opacity-50 disabled:cursor-not-allowed" disabled={!planning.schedule}>
                    <Icons.EyeIcon className="w-4 h-4" />
                    Visualiser
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
);

const GeneratorView: React.FC<{ themeClasses: ThemeProps['themeClasses'], personnel: Personnel[], addToast: (msg: string, type?: 'success' | 'error') => void, onAddPlanning: (planningData: Omit<Planning, 'id_planning'|'statut'|'schedule'>, scheduleData: GeneratedScheduleEntry[]) => void }> = ({ themeClasses, personnel, addToast, onAddPlanning }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedSchedule, setGeneratedSchedule] = useState<GeneratedScheduleEntry[] | null>(null);
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(() => {
        const date = new Date();
        date.setDate(date.getDate() + 6);
        return date.toISOString().split('T')[0];
    });
    const [chefDePosteId, setChefDePosteId] = useState<string>('');
    
    useEffect(() => {
        const end = new Date(startDate);
        end.setDate(end.getDate() + 6);
        setEndDate(end.toISOString().split('T')[0]);
    }, [startDate]);

    const [selectedPersonnelIds, setSelectedPersonnelIds] = useState<Set<number>>(
        () => new Set(personnel.filter(p => p.est_actif).map(p => p.id_personnel))
    );
    
    const potentialChefs = useMemo(() => {
        return personnel.filter(p => 
            p.est_actif &&
            (p.grade === Grade.Sergent || p.grade === Grade.CaporalChef)
        ).sort((a,b) => a.nom.localeCompare(b.nom));
    }, [personnel]);

    const handlePersonnelSelection = (personnelId: number) => {
        setSelectedPersonnelIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(personnelId)) {
                newSet.delete(personnelId);
            } else {
                newSet.add(personnelId);
            }
            return newSet;
        });
    };

    const handleGenerate = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedSchedule(null);
        
        const personnelToSchedule = personnel.filter(p => selectedPersonnelIds.has(p.id_personnel));

        if (personnelToSchedule.length < 4) { // Need at least a few people
            setError("Veuillez sélectionner au moins 4 opérateurs pour une génération optimale.");
            setIsLoading(false);
            return;
        }
        
        const selectedChef = chefDePosteId ? personnel.find(p => p.id_personnel === parseInt(chefDePosteId)) || null : null;

        try {
            const result = await generateSchedule(personnelToSchedule, startDate, endDate, 3, selectedChef);
            setGeneratedSchedule(result);
            addToast("Génération terminée. Le brouillon est prêt.", "success");
        } catch (e: any) {
            setError(e.message || "Une erreur inconnue est survenue.");
        } finally {
            setIsLoading(false);
        }
    }, [startDate, endDate, selectedPersonnelIds, addToast, personnel, chefDePosteId]);
    
    const handleSubmitForValidation = () => {
        if (!generatedSchedule || !startDate) return;

        const planningData = {
            nom_planning: `Garde Semaine du ${new Date(startDate).toLocaleDateString('fr-FR')}`,
            date_debut: startDate,
            date_fin: endDate,
        };
        
        onAddPlanning(planningData, generatedSchedule);
        setGeneratedSchedule(null);
    };

    return (
        <div className="space-y-6">
            <Card themeClasses={themeClasses}>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 w-full">
                    <div>
                        <h2 className={`text-xl font-semibold ${themeClasses.text}`}>Générateur de Tour de Service IA</h2>
                        <p className={`${themeClasses.textMuted} mt-1`}>Configurez les paramètres et laissez l'IA créer un tour de service optimisé.</p>
                    </div>
                     <div className="flex items-center gap-4">
                         <input 
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className={`${themeClasses.input} ${themeClasses.text} border ${themeClasses.border} rounded-lg p-2`}
                            style={{ colorScheme: document.documentElement.classList.contains('dark') ? 'dark' : 'light' }}
                         />
                        <button 
                            onClick={handleGenerate} 
                            disabled={isLoading}
                            className="text-white font-bold py-2 px-6 rounded-lg transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[150px]"
                            style={{ backgroundColor: `rgb(var(--color-primary-500))`}}
                        >
                            {isLoading ? <Spinner /> : 'Générer'}
                        </button>
                    </div>
                </div>
            </Card>

            <Card title="Sélection des Opérateurs" themeClasses={themeClasses}>
                 <p className={`${themeClasses.textMuted} mb-4 text-sm`}>Cochez les opérateurs à inclure dans le prochain tour de service.</p>
                 <PersonnelSelector 
                    personnelList={personnel}
                    selectedIds={selectedPersonnelIds}
                    onSelectionChange={handlePersonnelSelection}
                 />
            </Card>

            <Card title="Options Avancées" themeClasses={themeClasses}>
              <div className="w-full md:w-1/2">
                  <label htmlFor="chef-de-poste-select" className={`block text-sm font-medium ${themeClasses.textMuted} mb-1`}>
                      Présélectionner le Chef de Poste
                  </label>
                  <select
                      id="chef-de-poste-select"
                      value={chefDePosteId}
                      onChange={e => setChefDePosteId(e.target.value)}
                      className={`${themeClasses.input} ${themeClasses.text} border ${themeClasses.border} rounded-lg p-2 w-full`}
                  >
                      <option value="">Sélection automatique par IA</option>
                      {potentialChefs.map(p => (
                          <option key={p.id_personnel} value={p.id_personnel}>
                              {p.prenom} {p.nom} ({p.grade})
                          </option>
                      ))}
                  </select>
                  <p className={`text-xs mt-2 ${themeClasses.textMuted}`}>L'IA choisira un chef de poste si aucun n'est sélectionné.</p>
              </div>
            </Card>
            
            {isLoading && (
                <div className="flex flex-col items-center justify-center p-8 text-center rounded-lg">
                    <Spinner />
                    <p className={`mt-4 text-lg font-semibold ${themeClasses.textMuted}`}>Génération du planning en cours...</p>
                    <p className={`${themeClasses.textMuted}`}>L'IA analyse les contraintes et optimise les affectations.</p>
                </div>
            )}

            {error && (
                <Card themeClasses={themeClasses}>
                    <div className={`p-4 rounded-lg flex items-center gap-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800`}>
                        <Icons.ExclamationTriangleIcon className="h-6 w-6 text-red-500" />
                        <div>
                            <p className="font-bold text-red-700 dark:text-red-300">Erreur de Génération</p>
                            <p className="text-red-600 dark:text-red-400">{error}</p>
                        </div>
                    </div>
                </Card>
            )}

            {generatedSchedule && (
                <Card title="Brouillon du Planning Généré" themeClasses={themeClasses}>
                    <ScheduleDisplay schedule={generatedSchedule} startDate={startDate} endDate={endDate} />
                    <div className="mt-6 flex justify-end">
                        <button onClick={handleSubmitForValidation} className="text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2 shadow-sm hover:shadow-md" style={{ backgroundColor: `rgb(var(--color-primary-500))`}}>
                            <Icons.ArrowUpTrayIcon className="w-5 h-5"/>
                            <span>Soumettre pour Validation</span>
                        </button>
                    </div>
                </Card>
            )}

        </div>
    );
};

const StatisticsViewCOMZONE: React.FC<ThemeProps> = ({ themeClasses }) => (
    <Card title="Statistiques du Personnel (COMZONE)" themeClasses={themeClasses}>
        <p className={`${themeClasses.textMuted} mb-6`}>Aperçu mensuel des activités et performances du personnel de service.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {COMZONE_STATISTICS.map(stat => <StatCard key={stat.title} stat={stat} themeClasses={themeClasses} />)}
        </div>
    </Card>
);

export default App;