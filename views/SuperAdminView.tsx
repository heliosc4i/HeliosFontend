import React, { useState } from 'react';
import { User } from '../types';
import { PlusIcon, PencilIcon, TrashIcon, ArrowPathIcon, PowerIcon } from '../components/icons/Icons';
import { useNotification } from '../contexts/NotificationContext';
import Modal from '../components/Modal';
import { ACTORS } from '../constants';

interface SuperAdminViewProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

const SuperAdminView: React.FC<SuperAdminViewProps> = ({ users, setUsers }) => {
  const { addNotification } = useNotification();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  const handleCreateUserSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const role = formData.get('role') as string;

    if (!name.trim() || !email.trim()) {
      addNotification({ type: 'error', message: 'Le nom et l\'email sont requis.' });
      return;
    }

    const newUser: User = {
      id: Date.now(),
      name,
      email,
      role,
      status: 'Actif',
    };

    setUsers(prev => [newUser, ...prev]);
    addNotification({ type: 'success', message: `L'utilisateur ${name} a été créé avec succès.` });
    setCreateModalOpen(false);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(prevUsers => prevUsers.map(u => u.id === updatedUser.id ? updatedUser : u));
    addNotification({ type: 'success', message: `Rôle de ${updatedUser.name} mis à jour.` });
    setEditingUser(null);
  };

  const handleDeleteUser = (userId: number) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      setUsers(prevUsers => prevUsers.filter(u => u.id !== userId));
      addNotification({ type: 'success', message: 'Utilisateur supprimé avec succès.' });
    }
  };

  const handleToggleStatus = (userId: number) => {
    setUsers(prevUsers => prevUsers.map(u => {
      if (u.id === userId) {
        const newStatus = u.status === 'Actif' ? 'Inactif' : 'Actif';
        addNotification({ type: 'info', message: `Statut de ${u.name} changé en ${newStatus}.`});
        return { ...u, status: newStatus };
      }
      return u;
    }));
  };
  
  const handleResetPassword = (userName: string) => {
      addNotification({ type: 'success', message: `Un email de réinitialisation a été envoyé à ${userName}.`});
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Gestion des Utilisateurs</h3>
        <button onClick={() => setCreateModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-500 transition-colors">
          <PlusIcon className="w-5 h-5" />
          Créer un utilisateur
        </button>
      </div>
      
      <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
            <thead className="text-xs text-slate-700 dark:text-slate-300 uppercase bg-slate-100 dark:bg-slate-700/50">
              <tr>
                <th scope="col" className="px-6 py-3">Nom</th>
                <th scope="col" className="px-6 py-3">Email</th>
                <th scope="col" className="px-6 py-3">Rôle</th>
                <th scope="col" className="px-6 py-3">Statut</th>
                <th scope="col" className="px-6 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="bg-white dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200 whitespace-nowrap">{user.name}</td>
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4">{user.role}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      user.status === 'Actif' ? 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex items-center justify-center gap-4">
                    <button onClick={() => setEditingUser(user)} className="text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors" title="Modifier le rôle">
                      <PencilIcon className="w-5 h-5" />
                    </button>
                     <button onClick={() => handleToggleStatus(user.id)} className={`${user.status === 'Actif' ? 'text-green-500 dark:text-green-400 hover:text-green-600 dark:hover:text-green-300' : 'text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300'} transition-colors`} title={user.status === 'Actif' ? 'Désactiver le compte' : 'Activer le compte'}>
                      <PowerIcon className="w-5 h-5" />
                    </button>
                    <button onClick={() => handleResetPassword(user.name)} className="text-yellow-500 dark:text-yellow-400 hover:text-yellow-600 dark:hover:text-yellow-300 transition-colors" title="Réinitialiser le mot de passe">
                      <ArrowPathIcon className="w-5 h-5" />
                    </button>
                    <button onClick={() => handleDeleteUser(user.id)} className="text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors" title="Supprimer l'utilisateur">
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} title="Créer un nouvel utilisateur">
        <form onSubmit={handleCreateUserSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Nom complet</label>
            <input type="text" name="name" id="name" className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-300 text-sm rounded-lg focus:ring-sky-500 focus:border-sky-500 block w-full p-2.5" placeholder="Jean Dupont" required />
          </div>
          <div>
            <label htmlFor="email" className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Adresse email</label>
            <input type="email" name="email" id="email" className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-300 text-sm rounded-lg focus:ring-sky-500 focus:border-sky-500 block w-full p-2.5" placeholder="nom@exemple.com" required />
          </div>
          <div>
            <label htmlFor="role-create-select" className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Rôle</label>
            <select id="role-create-select" name="role" defaultValue={ACTORS[0]} className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-300 text-sm rounded-lg focus:ring-sky-500 focus:border-sky-500 block w-full p-2.5">
              {ACTORS.map(actor => <option key={actor} value={actor}>{actor}</option>)}
            </select>
          </div>
          <div className="mt-6 flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setCreateModalOpen(false)} className="px-4 py-2 bg-slate-500 dark:bg-slate-600 text-white rounded-md hover:bg-slate-600 dark:hover:bg-slate-500">Annuler</button>
            <button type="submit" className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Créer l'utilisateur</button>
          </div>
        </form>
      </Modal>

      {editingUser && (
        <Modal isOpen={!!editingUser} onClose={() => setEditingUser(null)} title={`Modifier le rôle de ${editingUser.name}`}>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const newRole = formData.get('role') as string;
            handleUpdateUser({ ...editingUser, role: newRole });
          }}>
            <div className="text-slate-700 dark:text-slate-300">
                <label htmlFor="role-edit-select" className="block mb-2 text-sm font-medium">Rôle de l'utilisateur</label>
                <select 
                    id="role-edit-select" 
                    name="role"
                    defaultValue={editingUser.role}
                    className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-300 text-sm rounded-lg focus:ring-sky-500 focus:border-sky-500 block w-full p-2.5"
                >
                    {ACTORS.map(actor => <option key={actor} value={actor}>{actor}</option>)}
                </select>
            </div>
            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setEditingUser(null)} className="px-4 py-2 bg-slate-500 dark:bg-slate-600 text-white rounded-md hover:bg-slate-600 dark:hover:bg-slate-500">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-500">Sauvegarder</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default SuperAdminView;