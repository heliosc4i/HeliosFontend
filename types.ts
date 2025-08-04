// Enum for navigation pages
export enum Page {
    Dashboard = 'Tableau de Bord',
    Planning = 'Plannings',
    Personnel = 'Personnel',
    Generator = 'Générateur IA',
    UserManagement = 'Gestion Utilisateurs',
    Validation = 'Validation & Publication',
    Availability = 'Disponibilités',
    Consultation = 'Consultation',
    Imprevus = 'Gestion des Imprévus',
    Statistics = 'Statistiques',
}

// Enum for user roles
export enum UserRole {
    Superadministrateur = 'Superadministrateur',
    ACC = 'ACC',
    COMZONE = 'COMZONE',
    Approbateur = 'Approbateur',
    Operateur = 'Opérateur',
}

// Enum for Approver specific sub-roles
export enum ApproverSubRole {
    BRH = 'BRH',
    CSA = 'CSA',
    CSPH = 'CSPH',
}

// User interface
export interface User {
    id: number;
    name: string;
    role: UserRole;
    subRole?: ApproverSubRole;
    est_actif: boolean;
}

// Punishment interface
export interface Punishment {
    id: number;
    reason: string;
    startDate: string;
    endDate: string;
}

// Grade enum
export enum Grade {
    Soldat = 'Soldat',
    Caporal = 'Caporal',
    CaporalChef = 'Caporal-Chef',
    Sergent = 'Sergent',
}

// Personnel interface
export interface Personnel {
    id_personnel: number;
    matricule: string;
    nom: string;
    prenom: string;
    grade: Grade;
    id_station: number;
    est_actif: boolean;
    punishments?: Punishment[];
}

// Enum for planning status
export enum PlanningStatus {
    Draft = 'Brouillon',
    PendingValidation = 'En attente de validation',
    Validated = 'Validé',
    Rejected = 'Rejeté',
    Published = 'Publié',
    Archived = 'Archivé',
}

// Entry for a generated schedule
export interface GeneratedScheduleEntry {
    id: string; // Unique ID for the entry
    date: string;
    shift: string; // e.g., 'Matin (06:00-14:00)'
    personName: string;
    post: string; // e.g., 'Sentinelle'
}


// Planning interface
export interface Planning {
    id_planning: number;
    nom_planning: string;
    date_debut: string;
    date_fin: string;
    statut: PlanningStatus;
    schedule?: GeneratedScheduleEntry[];
}

// For dashboard statistics cards
export interface Stat {
    title: string;
    value: string;
    icon: React.FC<{ className?: string }>;
    color: string;
}

// For on-duty members list
export interface OnDutyMember {
    id: number;
    grade: string;
    nom: string;
    poste: string;
}

// For donut chart
export interface DonutSegment {
    name: string;
    value: number;
    color: string;
}

// For recent activity feed
export interface RecentActivity {
    icon: React.FC<{ className?: string }>;
    iconColor: string;
    description: string;
    author: string;
    time: string;
}

// For alerts panel
export interface Alert {
    icon: React.FC<{ className?: string }>;
    title: string;
    subtitle: string;
    color: 'red' | 'yellow' | 'blue';
}

// For toast notifications
export interface Toast {
    id: number;
    message: string;
    type: 'success' | 'error';
}