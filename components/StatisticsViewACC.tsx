import React, { useMemo } from 'react';
import { Personnel, Planning, PlanningStatus } from '../types';
import Card from './Card';
import * as Icons from './Icons';

interface StatisticsViewACCProps {
    personnel: Personnel[];
    plannings: Planning[];
    themeClasses: {
        card: string;
        border: string;
        text: string;
        textMuted: string;
    }
}

const StatisticsViewACC: React.FC<StatisticsViewACCProps> = ({ personnel, plannings, themeClasses }) => {

    const stats = useMemo(() => {
        // 1. Availability Stats
        const totalPersonnel = personnel.length;
        const activePersonnel = personnel.filter(p => p.est_actif).length;
        const availabilityPercentage = totalPersonnel > 0 ? (activePersonnel / totalPersonnel) * 100 : 0;
        
        // 2. Most On-Duty
        const dutyCount = new Map<string, number>();
        plannings.forEach(planning => {
            if (planning.schedule) {
                planning.schedule.forEach(entry => {
                    dutyCount.set(entry.personName, (dutyCount.get(entry.personName) || 0) + 1);
                });
            }
        });
        const mostOnDuty = Array.from(dutyCount.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
            
        // 3. Punishments and Services (last month)
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        
        let servicesLastMonth = 0;
        plannings.forEach(p => {
            if (new Date(p.date_debut) >= oneMonthAgo) {
                servicesLastMonth += p.schedule?.length || 0;
            }
        });

        const totalPunishments = personnel.reduce((sum, p) => sum + (p.punishments?.length || 0), 0);
        
        return {
            availability: {
                total: totalPersonnel,
                active: activePersonnel,
                percentage: availabilityPercentage.toFixed(1)
            },
            mostOnDuty,
            servicesLastMonth,
            totalPunishments
        };
    }, [personnel, plannings]);

    return (
        <div className="space-y-8 animate-fade-in">
            <h1 className="text-3xl font-bold">Statistiques et Analyses (ACC)</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 <Card themeClasses={themeClasses}>
                    <h4 className={`font-semibold ${themeClasses.textMuted}`}>Services (Dernier Mois)</h4>
                    <p className={`text-4xl font-bold mt-2 ${themeClasses.text}`}>{stats.servicesLastMonth}</p>
                 </Card>
                  <Card themeClasses={themeClasses}>
                    <h4 className={`font-semibold ${themeClasses.textMuted}`}>Punitions Actives</h4>
                    <p className={`text-4xl font-bold mt-2 ${themeClasses.text}`}>{stats.totalPunishments}</p>
                 </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <Card title="Disponibilité du Personnel" themeClasses={themeClasses}>
                        <div className="relative w-full h-40 flex items-center justify-center">
                            <svg className="w-full h-full" viewBox="0 0 36 36">
                                <path
                                    className="text-slate-200 dark:text-slate-700"
                                    d="M18 2.0845
                                      a 15.9155 15.9155 0 0 1 0 31.831
                                      a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3.8"
                                />
                                <path
                                    className="text-green-500"
                                    d="M18 2.0845
                                      a 15.9155 15.9155 0 0 1 0 31.831
                                      a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3.8"
                                    strokeDasharray={`${stats.availability.percentage}, 100`}
                                />
                            </svg>
                            <div className="absolute text-center">
                                <p className={`text-3xl font-bold ${themeClasses.text}`}>{stats.availability.percentage}%</p>
                                <p className={`${themeClasses.textMuted}`}>Actifs</p>
                            </div>
                        </div>
                        <p className={`text-center mt-4 ${themeClasses.textMuted}`}>
                            {stats.availability.active} sur {stats.availability.total} membres du personnel
                        </p>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card title="Personnel le Plus Sollicité" themeClasses={themeClasses}>
                         <div className="space-y-3">
                            {stats.mostOnDuty.length > 0 ? stats.mostOnDuty.map(([name, count], index) => (
                                <div key={name} className="flex items-center gap-4">
                                    <span className="font-bold text-lg text-slate-400 w-4">{index + 1}.</span>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-baseline mb-1">
                                            <p className={`font-medium ${themeClasses.text}`}>{name}</p>
                                            <p className={`text-sm font-semibold ${themeClasses.textMuted}`}>{count} services</p>
                                        </div>
                                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                                            <div 
                                                className="h-2.5 rounded-full" 
                                                style={{ 
                                                    width: `${(count / (stats.mostOnDuty[0]?.[1] || 1)) * 100}%`,
                                                    backgroundColor: `rgb(var(--color-primary-500))`
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            )) : <p className={`${themeClasses.textMuted}`}>Aucune donnée de service à analyser.</p>}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default StatisticsViewACC;
