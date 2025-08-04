
import React from 'react';
import { Personnel } from '../types';

interface PersonnelSelectorProps {
  personnelList: Personnel[];
  selectedIds: Set<number>;
  onSelectionChange: (id: number) => void;
}

const PersonnelSelector: React.FC<PersonnelSelectorProps> = ({ personnelList, selectedIds, onSelectionChange }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {personnelList.map((person) => (
        <label
          key={person.id_personnel}
          className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
            selectedIds.has(person.id_personnel)
              ? 'bg-blue-100 border-blue-500 dark:bg-blue-900/50 dark:border-blue-400'
              : 'bg-white border-gray-300 hover:border-blue-400 dark:bg-gray-800 dark:border-gray-600 dark:hover:border-blue-500'
          }`}
        >
          <input
            type="checkbox"
            checked={selectedIds.has(person.id_personnel)}
            onChange={() => onSelectionChange(person.id_personnel)}
            className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <div className="ml-3 text-sm">
            <p className="font-medium text-gray-900 dark:text-gray-100">{`${person.prenom} ${person.nom}`}</p>
          </div>
        </label>
      ))}
    </div>
  );
};

export default PersonnelSelector;
