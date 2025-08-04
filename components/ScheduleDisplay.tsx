import React, { useMemo } from 'react';
import { GeneratedScheduleEntry } from '../types';
import { POST_COLORS } from '../constants';
import { PrinterIcon, ArrowDownTrayIcon } from './Icons';

interface ScheduleDisplayProps {
  schedule: GeneratedScheduleEntry[];
  startDate: string;
  endDate: string;
  showPrintButton?: boolean;
}

const ScheduleDisplay: React.FC<ScheduleDisplayProps> = ({ schedule, startDate, endDate, showPrintButton = false }) => {
  const handlePrint = () => {
    window.print();
  };

  const { personnel, days, scheduleMap } = useMemo(() => {
    if (!schedule || schedule.length === 0) {
      return { personnel: [], days: [], scheduleMap: new Map() };
    }
    
    const uniquePersonnel = Array.from(new Set(schedule.map(s => s.personName))).sort();
    
    const dayList = [];
    let current = new Date(startDate);
    const end = new Date(endDate);
    
    while(current <= end) {
        dayList.push(new Date(current));
        current.setDate(current.getDate() + 1);
    }
    
    const map = new Map<string, Map<string, { shift: string; post: string }[]>>();
    
    schedule.forEach(entry => {
      if (!map.has(entry.personName)) {
        map.set(entry.personName, new Map());
      }
      const dayKey = entry.date;
      if (!map.get(entry.personName)!.has(dayKey)) {
        map.get(entry.personName)!.set(dayKey, []);
      }
      map.get(entry.personName)!.get(dayKey)!.push({ shift: entry.shift, post: entry.post });
    });

    return { personnel: uniquePersonnel, days: dayList, scheduleMap: map };
  }, [schedule, startDate, endDate]);
  
  if (personnel.length === 0) {
    return <p className="text-gray-500 dark:text-gray-400">Aucun planning à afficher. Le personnel n'a pas pu être déterminé.</p>;
  }

  return (
    <div className="printable-area bg-white dark:bg-gray-900 rounded-xl">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6 print-hidden">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Emploi du Temps Hebdomadaire</h3>
          {showPrintButton && (
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <ArrowDownTrayIcon className="h-5 w-5" />
                <span>Exporter PDF</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
              >
                <PrinterIcon className="h-5 w-5" />
                <span>Imprimer</span>
              </button>
            </div>
          )}
        </div>
        
        <div className="print-header hidden text-center mb-4">
             <h2 className="text-2xl font-bold text-black">Planning de Service Hebdomadaire</h2>
             <p className="text-lg text-gray-600">
                Du {new Date(days[0]).toLocaleDateString('fr-FR')} au {new Date(days[days.length - 1]).toLocaleDateString('fr-FR')}
             </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50">
                <th className="p-3 font-semibold text-sm text-gray-600 dark:text-gray-300 w-48 sticky left-0 bg-gray-50 dark:bg-gray-700/50 z-10">Personnel</th>
                {days.map(day => (
                  <th key={day.toISOString()} className="p-3 font-semibold text-sm text-center text-gray-600 dark:text-gray-300 capitalize w-40">
                    {day.toLocaleDateString('fr-FR', { weekday: 'long' })}
                    <br/>
                    <span className="font-normal text-xs">{day.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {personnel.map(personName => (
                <tr key={personName}>
                  <td className="p-3 font-bold text-sm text-gray-700 dark:text-gray-200 align-top sticky left-0 bg-white dark:bg-gray-900 z-10 shadow-[5px_0px_5px_-5px_rgba(0,0,0,0.1)] dark:shadow-[5px_0px_5px_-5px_rgba(255,255,255,0.05)]">
                    {personName}
                  </td>
                  {days.map(day => {
                    const dayKey = day.toISOString().split('T')[0];
                    const entries = scheduleMap.get(personName)?.get(dayKey) || [];
                    return (
                        <td key={dayKey} className="p-2 align-top border-l border-gray-200 dark:border-gray-700 min-h-[80px]">
                          <div className="space-y-1">
                            {entries.map((entry, index) => {
                               const colors = POST_COLORS[entry.post] || POST_COLORS.default;
                               return (
                                  <div key={index} className={`p-1.5 rounded-md ${colors.bg} border-l-4 ${colors.border}`}>
                                    <p className={`font-bold text-xs ${colors.text}`}>{entry.post}</p>
                                    <p className={`text-xs ${colors.text} opacity-80`}>{entry.shift.split('(')[0]}</p>
                                  </div>
                               );
                            })}
                          </div>
                        </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
       <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 0.5cm;
          }
          body, html {
            background-color: white !important;
            color: black !important;
            font-size: 9pt;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print-hidden {
            display: none !important;
          }
          .printable-area {
            display: block !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100%;
            border-radius: 0 !important;
          }
          .print-header {
             display: block !important;
          }
          body > div > div:not(.printable-area) {
             display: none !important;
           }
           #root {
              padding: 0 !important;
              margin: 0 !important;
           }
           /* This targets the main layout of the app and hides it */
           #root > div > aside, #root > div > div.flex-1 {
              display: none !important;
           }
           
            /* This makes sure that if the printable area is inside a modal, the modal itself doesn't constrain it */
           .fixed {
              position: static !important;
              padding: 0 !important;
           }
           .fixed > div {
              max-width: 100% !important;
           }
           .fixed .p-6 {
             padding: 0 !important;
           }

           table {
              width: 100% !important;
              border-collapse: collapse !important;
           }
           th, td {
              border: 1px solid #ccc !important;
              padding: 4px !important;
           }
           th {
              background-color: #f2f2f2 !important;
           }
           td {
              background-color: white !important;
              min-height: 40px;
           }
           .sticky {
             position: static !important;
             box-shadow: none !important;
           }
           tbody tr {
              page-break-inside: avoid !important;
           }
           .dark, .dark * {
             background-color: white !important;
             color: black !important;
             border-color: #ccc !important;
           }
        }
      `}</style>
    </div>
  );
};

export default ScheduleDisplay;