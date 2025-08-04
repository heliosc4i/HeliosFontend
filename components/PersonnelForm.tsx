import React, { useState, useEffect } from 'react';
import { Personnel, Grade } from '../types';
import { GRADES } from '../constants';

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; }> = ({ checked, onChange }) => (
    <button type="button" onClick={onChange} className={`${checked ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-600'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}>
        <span className={`${checked ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
    </button>
);


interface PersonnelFormProps {
  personnel?: Personnel;
  onSave: (personnel: Omit<Personnel, 'punishments'>) => void;
  onCancel: () => void;
  themeClasses: {
    input: string;
    border: string;
    text: string;
    textMuted: string;
  };
}

const PersonnelForm: React.FC<PersonnelFormProps> = ({ personnel, onSave, onCancel, themeClasses }) => {
  const [formData, setFormData] = useState({
    matricule: '',
    nom: '',
    prenom: '',
    grade: Grade.Soldat,
    id_station: 1,
    est_actif: true,
  });

  useEffect(() => {
    if (personnel) {
      setFormData({
        matricule: personnel.matricule,
        nom: personnel.nom,
        prenom: personnel.prenom,
        grade: personnel.grade,
        id_station: personnel.id_station,
        est_actif: personnel.est_actif,
      });
    }
  }, [personnel]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = () => {
    setFormData(prev => ({ ...prev, est_actif: !prev.est_actif }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id_personnel: personnel?.id_personnel || 0, // 0 for new
      ...formData,
      id_station: Number(formData.id_station)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="matricule" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Matricule</label>
        <input type="text" name="matricule" id="matricule" value={formData.matricule} onChange={handleChange} required className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="nom" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Nom</label>
          <input type="text" name="nom" id="nom" value={formData.nom} onChange={handleChange} required className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`} />
        </div>
        <div>
          <label htmlFor="prenom" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Prénom</label>
          <input type="text" name="prenom" id="prenom" value={formData.prenom} onChange={handleChange} required className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`} />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="grade" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Grade</label>
          <select name="grade" id="grade" value={formData.grade} onChange={handleChange} required className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`}>
            {GRADES.map(grade => (
              <option key={grade} value={grade}>{grade}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="id_station" className={`block text-sm font-medium ${themeClasses.textMuted}`}>Station ID</label>
          <input type="number" name="id_station" id="id_station" value={formData.id_station} onChange={handleChange} required className={`mt-1 block w-full px-3 py-2 border ${themeClasses.border} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${themeClasses.input} ${themeClasses.text}`} />
        </div>
      </div>
      <div>
        <label className={`block text-sm font-medium ${themeClasses.textMuted}`}>Statut</label>
        <div className="mt-2 flex items-center gap-3">
            <ToggleSwitch checked={formData.est_actif} onChange={handleToggle} />
            <span className={`font-medium ${formData.est_actif ? 'text-green-600' : 'text-slate-500'}`}>{formData.est_actif ? 'Actif' : 'Inactif'}</span>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3 pt-4 border-t ${themeClasses.border}">
        <button type="button" onClick={onCancel} className={`py-2 px-4 border ${themeClasses.border} rounded-md shadow-sm text-sm font-medium ${themeClasses.text} hover:bg-slate-50 dark:hover:bg-slate-700`}>
          Annuler
        </button>
        <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white" style={{ backgroundColor: `rgb(var(--color-primary-600))` }}>
          Sauvegarder
        </button>
      </div>
    </form>
  );
};

export default PersonnelForm;