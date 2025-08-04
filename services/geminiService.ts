

import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedScheduleEntry, Grade, Personnel } from '../types';

const scheduleSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            date: { type: Type.STRING, description: "Date du service au format YYYY-MM-DD" },
            shift: { type: Type.STRING, description: "Nom du créneau (ex: Matin, Après-midi, Nuit)" },
            personName: { type: Type.STRING, description: "Nom complet de la personne affectée" },
            post: { type: Type.STRING, description: "Poste de travail (ex: Sentinelle, Patrouille, Réserve)" },
        },
        required: ["date", "shift", "personName", "post"],
    },
};

/**
 * Génère un planning de service en utilisant l'API Gemini.
 * NOTE: Actuellement, cette fonction est une maquette (mock) et retourne des données fictives après un délai.
 */
export const generateSchedule = async (
    personnel: Personnel[],
    startDate: string,
    endDate: string,
    shiftsPerDay: number,
    chefDePoste: Personnel | null
): Promise<GeneratedScheduleEntry[]> => {
    
    const activePersonnelList = personnel.filter(p => p.est_actif);
    const personnelListStr = activePersonnelList.map(p => `${p.prenom} ${p.nom} (${p.grade})`).join(', ');
    
    const punishedPersonnel = activePersonnelList.filter(p => p.punishments && p.punishments.length > 0);
    const punishmentsList = punishedPersonnel.map(p => 
        p.punishments?.map(punish => 
            `- ${p.prenom} ${p.nom} est sanctionné du ${punish.startDate} au ${punish.endDate} (raison: ${punish.reason}).`
        ).join('\n')
    ).join('\n');

    const prompt = `
        Crée un planning de service détaillé pour la période du ${startDate} au ${endDate}.
        Le personnel disponible est : ${personnelListStr}.
        
        Règles de composition journalière STRICTES:
        - Chaque jour doit avoir exactement 1 'Chef de Poste'.
        - Chaque jour doit avoir exactement 3 'Sentinelle'.
        - Le total doit être de 4 personnes différentes par jour.

        Contraintes générales:
        - Le 'Chef de Poste' doit de préférence être un 'Sergent' ou 'Caporal-Chef'.
        - Assure une rotation équitable du personnel et des postes.
        - Chaque personne doit avoir au moins 24h de repos après un service de Nuit, bien que les services soient journaliers.
        ${chefDePoste ? `- CONTRAINTE PRIORITAIRE: Le Chef de Poste pour toute la semaine DOIT être ${chefDePoste.prenom} ${chefDePoste.nom}. Il doit être assigné au poste 'Chef de Poste' chaque jour.` : ''}
        ${punishmentsList ? `\nContraintes de sanction (NE PAS PLANIFIER PENDANT CES PÉRIODES):\n${punishmentsList}` : ''}

        Retourne le résultat au format JSON en respectant le schéma fourni. Le planning doit couvrir tous les jours de la période. Chaque entrée doit avoir un créneau ('shift'), utilise "Journée (08:00-18:00)" pour tous les postes.
    `;

    console.log("Génération du planning avec le prompt :", prompt);

    // --- MOCK IMPLEMENTATION ---
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const activePersonnel = personnel.filter(p => p.est_actif);
            if (activePersonnel.length < 4) {
                return reject(new Error("Effectif insuffisant. Au moins 4 personnes actives sont requises pour un planning complet."));
            }

            const mockSchedule: GeneratedScheduleEntry[] = [];
            const dayList: Date[] = [];
            let currentDayIterator = new Date(startDate);
            const end = new Date(endDate);

            while (currentDayIterator <= end) {
                dayList.push(new Date(currentDayIterator));
                currentDayIterator.setDate(currentDayIterator.getDate() + 1);
            }
            
            let personnelRotationOffset = 0;

            const isPunished = (person: Personnel, date: Date): boolean => {
                 if (!person.punishments) return false;
                const checkTime = new Date(date).setHours(0,0,0,0);
                return person.punishments.some(p => {
                    const startTime = new Date(p.startDate).setHours(0,0,0,0);
                    const endTime = new Date(p.endDate).setHours(0,0,0,0);
                    return checkTime >= startTime && checkTime <= endTime;
                });
            };
            
            for (const currentDay of dayList) {
                const dateStr = currentDay.toISOString().split('T')[0];
                const availableForDay = activePersonnel.filter(p => !isPunished(p, currentDay));
                
                if (availableForDay.length < 4) {
                     console.warn(`Pas assez de personnel disponible pour le ${dateStr}, le planning pour ce jour sera incomplet.`);
                }

                let dailyCrew: Personnel[] = [];
                let tempAvailable = [...availableForDay];

                // 1. Assign Chef de Poste
                let assignedChef: Personnel | null = null;
                if (chefDePoste && tempAvailable.some(p => p.id_personnel === chefDePoste.id_personnel)) {
                    assignedChef = chefDePoste;
                } else {
                    const chefCandidates = tempAvailable.filter(p => p.grade === Grade.Sergent || p.grade === Grade.CaporalChef);
                    if (chefCandidates.length > 0) {
                        assignedChef = chefCandidates[personnelRotationOffset % chefCandidates.length];
                    } else if (tempAvailable.length > 0) {
                        assignedChef = tempAvailable[0]; // Fallback to any available person
                    }
                }
                
                if(assignedChef) {
                    dailyCrew.push(assignedChef);
                    tempAvailable = tempAvailable.filter(p => p.id_personnel !== assignedChef!.id_personnel);
                }

                // 2. Assign 3 Sentinelles from remaining pool
                for (let i = 0; i < 3; i++) {
                     if (tempAvailable.length > 0) {
                        const sentinelleIndex = (personnelRotationOffset + i) % tempAvailable.length;
                        const sentinelle = tempAvailable[sentinelleIndex];
                        if (sentinelle && !dailyCrew.some(m => m.id_personnel === sentinelle.id_personnel)) {
                            dailyCrew.push(sentinelle);
                        } else {
                            // If we pick a duplicate, try to find another one
                            const nextAvailable = tempAvailable.find(p => !dailyCrew.some(m => m.id_personnel === p.id_personnel));
                            if (nextAvailable) dailyCrew.push(nextAvailable);
                        }
                    }
                }
                
                // 3. Create schedule entries for the crew
                dailyCrew.forEach(member => {
                    const post = member.id_personnel === assignedChef?.id_personnel ? 'Chef de Poste' : 'Sentinelle';
                    mockSchedule.push({
                        id: `entry-${dateStr}-${member.id_personnel}`,
                        date: dateStr,
                        shift: 'Journée (08:00-18:00)',
                        personName: `${member.prenom} ${member.nom}`,
                        post: post
                    });
                });

                personnelRotationOffset++; // Rotate for the next day
            }
            
            resolve(mockSchedule);
        }, 1500);
    });
};