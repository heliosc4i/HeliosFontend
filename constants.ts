import { Page, UserRole, User, Personnel, Planning, PlanningStatus, Stat, OnDutyMember, DonutSegment, RecentActivity, Alert, ApproverSubRole, Grade } from './types';
import * as Icons from './components/Icons';

export const USERS: User[] = [
    { id: 1, name: 'S. Admin', role: UserRole.Superadministrateur, est_actif: true },
    { id: 2, name: 'A. Lamy', role: UserRole.ACC, est_actif: true },
    { id: 3, name: 'C. Zone', role: UserRole.COMZONE, est_actif: true },
    { id: 4, name: 'O. Durand', role: UserRole.Operateur, est_actif: true },
    { id: 5, name: 'B. Rousseau', role: UserRole.Approbateur, subRole: ApproverSubRole.BRH, est_actif: true },
    { id: 6, name: 'C. Lefevre', role: UserRole.Approbateur, subRole: ApproverSubRole.CSA, est_actif: true },
    { id: 7, name: 'D. Moreau', role: UserRole.Approbateur, subRole: ApproverSubRole.CSPH, est_actif: true },
    { id: 8, name: 'I. Martin', role: UserRole.Operateur, est_actif: false },
];

export const GRADES: Grade[] = Object.values(Grade);

export const MOCK_PERSONNEL: Personnel[] = [
  { id_personnel: 1, matricule: "M12345", nom: 'Dupont', prenom: 'Jean', grade: Grade.Sergent, id_station: 1, est_actif: true, punishments: [] },
  { id_personnel: 2, matricule: "M12346", nom: 'Curie', prenom: 'Marie', grade: Grade.CaporalChef, id_station: 1, est_actif: true, punishments: [
    { id: 1, reason: 'Retard répété', startDate: '2025-07-20', endDate: '2025-07-22' }
  ] },
  { id_personnel: 3, matricule: "M12347", nom: 'Martin', prenom: 'Pierre', grade: Grade.Soldat, id_station: 2, est_actif: true, punishments: [] },
  { id_personnel: 4, matricule: "M12348", nom: 'Bernard', prenom: 'Sophie', grade: Grade.Soldat, id_station: 1, est_actif: false, punishments: [] },
  { id_personnel: 5, matricule: "M12349", nom: 'Dubois', prenom: 'Lucas', grade: Grade.Caporal, id_station: 2, est_actif: true, punishments: [] },
  { id_personnel: 6, matricule: "M12350", nom: 'Petit', prenom: 'Camille', grade: Grade.Caporal, id_station: 1, est_actif: true, punishments: [] },
];

export const MOCK_PLANNINGS: Planning[] = [
    { id_planning: 1, nom_planning: 'Garde Semaine 30', date_debut: '2025-07-21', date_fin: '2025-07-27', statut: PlanningStatus.Published, schedule: [
        {id: '1', date: '2025-07-21', shift: 'Matin (06:00-14:00)', personName: 'Dupont Jean', post: 'Sentinelle'},
        {id: '1b', date: '2025-07-21', shift: 'Matin (06:00-14:00)', personName: 'Petit Camille', post: 'Patrouille'},
        {id: '2', date: '2025-07-21', shift: 'Après-midi (14:00-22:00)', personName: 'Martin Pierre', post: 'Patrouille'},
        {id: '3', date: '2025-07-22', shift: 'Matin (06:00-14:00)', personName: 'Dubois Lucas', post: 'Sentinelle'},
        {id: '3b', date: '2025-07-22', shift: 'Nuit (22:00-06:00)', personName: 'Petit Camille', post: 'Réserve'},
        {id: '3c', date: '2025-07-23', shift: 'Matin (06:00-14:00)', personName: 'Dupont Jean', post: 'Chef de Poste'},
        {id: '3d', date: '2025-07-24', shift: 'Après-midi (14:00-22:00)', personName: 'Martin Pierre', post: 'Sentinelle'},
        {id: '3e', date: '2025-07-25', shift: 'Matin (06:00-14:00)', personName: 'Dubois Lucas', post: 'Patrouille'},
    ] },
    { id_planning: 2, nom_planning: 'Garde Semaine 31', date_debut: '2025-07-28', date_fin: '2025-08-03', statut: PlanningStatus.PendingValidation, schedule: [
        {id: '4', date: '2025-07-28', shift: 'Matin (06:00-14:00)', personName: 'Petit Camille', post: 'Réserve'},
        {id: '5', date: '2025-07-28', shift: 'Après-midi (14:00-22:00)', personName: 'Dupont Jean', post: 'Chef de Poste'},
    ] },
    { id_planning: 3, nom_planning: 'Garde Semaine 29', date_debut: '2025-07-14', date_fin: '2025-07-20', statut: PlanningStatus.Rejected },
    { id_planning: 4, nom_planning: 'Garde Semaine 28', date_debut: '2025-07-07', date_fin: '2025-07-13', statut: PlanningStatus.Archived },
    { id_planning: 5, nom_planning: 'Garde Semaine 32', date_debut: '2025-08-04', date_fin: '2025-08-10', statut: PlanningStatus.Validated, schedule: [
        {id: '6', date: '2025-08-04', shift: 'Nuit (22:00-06:00)', personName: 'Martin Pierre', post: 'Sentinelle'},
    ] },
];

export const STATUS_COLORS: Record<PlanningStatus, string> = {
    [PlanningStatus.Draft]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    [PlanningStatus.PendingValidation]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    [PlanningStatus.Validated]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    [PlanningStatus.Rejected]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    [PlanningStatus.Published]: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300',
    [PlanningStatus.Archived]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
};

export const POST_COLORS: Record<string, { bg: string; text: string; border: string; }> = {
  'Sentinelle': { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-800 dark:text-blue-200', border: 'border-blue-500' },
  'Patrouille': { bg: 'bg-green-100 dark:bg-green-900/40', text: 'text-green-800 dark:text-green-200', border: 'border-green-500' },
  'Réserve': { bg: 'bg-yellow-100 dark:bg-yellow-900/40', text: 'text-yellow-800 dark:text-yellow-200', border: 'border-yellow-500' },
  'Chef de Poste': { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-800 dark:text-purple-200', border: 'border-purple-500' },
  'default': { bg: 'bg-gray-100 dark:bg-gray-700/40', text: 'text-gray-800 dark:text-gray-200', border: 'border-gray-500' },
};


export const DASHBOARD_STATS: Stat[] = [
    { title: 'Opérateurs Actifs', value: '42', icon: Icons.UsersIcon, color: 'text-green-500' },
    { title: 'Plannings Validés', value: '8', icon: Icons.ClipboardDocumentCheckIcon, color: 'text-blue-500' },
    { title: 'Postes de garde', value: '6', icon: Icons.ShieldCheckIcon, color: 'text-yellow-500' },
    { title: 'Alertes Actives', value: '2', icon: Icons.ExclamationTriangleIcon, color: 'text-red-500' },
];

export const COMZONE_STATS: Stat[] = [
    { title: 'Plannings Publiés', value: MOCK_PLANNINGS.filter(p=>p.statut === PlanningStatus.Published).length.toString(), icon: Icons.ClipboardDocumentCheckIcon, color: 'text-green-500' },
    { title: 'Personnel de Service', value: '38', icon: Icons.UsersIcon, color: 'text-blue-500' },
    { title: 'Prochain Service', value: 'Demain 06:00', icon: Icons.ClockIcon, color: 'text-yellow-500' },
];

export const COMZONE_STATISTICS: Stat[] = [
    { title: 'Services Effectués (Mois)', value: '128', icon: Icons.CheckCircleIcon, color: 'text-green-500' },
    { title: 'Heures de Garde (Mois)', value: '1024', icon: Icons.ClockIcon, color: 'text-blue-500' },
    { title: 'Taux de Remplacement', value: '3.5%', icon: Icons.WrenchScrewdriverIcon, color: 'text-yellow-500' },
    { title: 'Personnel le plus Actif', value: 'C. Girard', icon: Icons.UsersIcon, color: 'text-purple-500' },
];

export const ON_DUTY_LIST: OnDutyMember[] = [
    { id: 101, grade: 'Sergent', nom: 'Leroy', poste: 'Chef de Poste' },
    { id: 102, grade: 'Caporal', nom: 'Girard', poste: 'Sentinelle Porte Nord' },
    { id: 103, grade: 'Soldat', nom: 'Roux', poste: 'Ronde Périmétrique' },
    { id: 104, grade: 'Caporal', nom: 'Lefebvre', poste: 'Surveillance Vidéo' },
];

export const AVAILABILITY_DATA: DonutSegment[] = [
    { name: 'Disponible', value: 42, color: '#22c55e' }, // green-500
    { name: 'En mission', value: 8, color: '#3b82f6' },  // blue-500
    { name: 'En repos', value: 12, color: '#f59e0b' }, // yellow-500
    { name: 'Indisponible', value: 3, color: '#ef4444' }, // red-500
];

export const RECENT_ACTIVITIES: RecentActivity[] = [
    { icon: Icons.CheckCircleIcon, iconColor: 'bg-green-100 text-green-600 dark:bg-green-900/50', description: 'Planning "Garde S30" validé.', author: 'C. Zone', time: 'il y a 2 heures' },
    { icon: Icons.UserPlusIcon, iconColor: 'bg-blue-100 text-blue-600 dark:bg-blue-900/50', description: 'Nouvel utilisateur "F. Morin" ajouté.', author: 'S. Admin', time: 'il y a 5 heures' },
    { icon: Icons.ArrowUpTrayIcon, iconColor: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/50', description: 'Planning "Garde S31" soumis pour validation.', author: 'A. Lamy', time: 'il y a 8 heures' },
];

export const ALERTS: Alert[] = [
    { icon: Icons.ExclamationTriangleIcon, title: 'Manque de personnel', subtitle: 'Effectif insuffisant pour le WE prochain.', color: 'red' },
    { icon: Icons.ShieldExclamationIcon, title: 'Niveau de sécurité élevé', subtitle: 'Procédures de garde renforcées.', color: 'yellow' },
];

const NAV_ITEMS_CONFIG = [
    // Common
    { name: Page.Dashboard, icon: Icons.HomeIcon, roles: [UserRole.Superadministrateur, UserRole.ACC] },
    { name: Page.Consultation, icon: Icons.EyeIcon, roles: [UserRole.COMZONE, UserRole.Operateur] },

    // Superadministrateur
    { name: Page.UserManagement, icon: Icons.UserGroupIcon, roles: [UserRole.Superadministrateur] },
    
    // ACC
    { name: Page.Generator, icon: Icons.CpuChipIcon, roles: [UserRole.ACC] },
    { name: Page.Planning, icon: Icons.CalendarDaysIcon, roles: [UserRole.ACC] },
    { name: Page.Statistics, icon: Icons.ChartPieIcon, roles: [UserRole.ACC] },
        
    // COMZONE
    { name: Page.Availability, icon: Icons.ClockIcon, roles: [UserRole.COMZONE] },
    { name: Page.Statistics, icon: Icons.ChartPieIcon, roles: [UserRole.COMZONE] },

    // COMZONE & All Approbateurs
    { name: Page.Validation, icon: Icons.ClipboardDocumentCheckIcon, roles: [UserRole.COMZONE, UserRole.Approbateur] },

    // Specific to BRH approver or ACC
    { name: Page.Personnel, icon: Icons.UsersIcon, isAllowed: (user: User) => 
        user.role === UserRole.ACC ||
        (user.role === UserRole.Approbateur && user.subRole === ApproverSubRole.BRH)
    },
    { name: Page.Imprevus, icon: Icons.WrenchScrewdriverIcon, isAllowed: (user: User) =>
        user.role === UserRole.ACC ||
        (user.role === UserRole.Approbateur && user.subRole === ApproverSubRole.BRH)
    },
];

export const getNavItemsForUser = (user: User) => {
    const uniquePages = new Set<Page>();
    return NAV_ITEMS_CONFIG.map(({isAllowed, roles, ...item}) => {
        const hasRoleAccess = roles ? roles.includes(user.role) : false;
        const hasSpecificAccess = isAllowed ? isAllowed(user) : false;
        
        if ((hasRoleAccess || hasSpecificAccess) && !uniquePages.has(item.name)) {
            uniquePages.add(item.name);
            return item;
        }
        return null;
    }).filter((item): item is { name: Page; icon: React.FC<any>; } => !!item);
};


export const THEME_COLORS = [
  { name: 'blue', '50': '239 246 255', '100': '219 234 254', '500': '59 130 246', '600': '37 99 235' },
  { name: 'green', '50': '240 253 244', '100': '220 252 231', '500': '34 197 94', '600': '22 163 74' },
  { name: 'purple', '50': '250 245 255', '100': '243 232 255', '500': '168 85 247', '600': '147 51 234' },
  { name: 'red', '50': '254 242 242', '100': '254 226 226', '500': '239 68 68', '600': '220 38 38' },
];

export const SIMULATION_PROFILES: User[] = [
    USERS.find(u => u.role === UserRole.Superadministrateur)!,
    USERS.find(u => u.role === UserRole.ACC)!,
    USERS.find(u => u.role === UserRole.COMZONE)!,
    USERS.find(u => u.role === UserRole.Approbateur && u.subRole === ApproverSubRole.BRH)!,
    USERS.find(u => u.role === UserRole.Approbateur && u.subRole === ApproverSubRole.CSA)!,
    USERS.find(u => u.role === UserRole.Approbateur && u.subRole === ApproverSubRole.CSPH)!,
    USERS.find(u => u.role === UserRole.Operateur)!,
].filter(Boolean);