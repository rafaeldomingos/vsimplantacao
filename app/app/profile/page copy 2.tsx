
"use client";
import { useState, useEffect, useCallback } from 'react';
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

interface User {
  username: string;
  email: string;
  tipo: string;
}

interface UserConfig {
  add_user: boolean;
  del_user: boolean;
  updated_user: boolean;
  add_proj: boolean;
  update_proj: boolean;
  status_proj: boolean;
  change_pass: boolean;
  rel_fechados: boolean;
  rel_qtd: boolean;
  rel_envio: boolean;
  alerta_atraso: boolean;
  alerta_atividade: boolean;
  pipeline: boolean;
  chart: boolean;
}

const Profile = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [users, setUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState<string>("");
  const [userConfig, setUserConfig] = useState<UserConfig>({
    add_user: false,
    del_user: false,
    updated_user: false,
    add_proj: false,
    update_proj: false,
    status_proj: false,
    change_pass: false,
    rel_fechados: false,
    rel_qtd: false,
    rel_envio: false,
    alerta_atraso: false,
    alerta_atividade: false,
    pipeline: false,
    chart: false,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCancelEdit();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:4001/userall", {
        headers: {
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
        }
      });

      if (!response || !response.ok) {
        throw new Error(`Erro na resposta da API: ${response?.statusText}`);
      }

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Erro ao buscar dados dos usuários:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    fetchUserConfig(user.username);
  };

  const fetchUserConfig = async (username: string) => {
    try {
      const response = await fetch(`http://localhost:4001/user/${username}/config`, {
        headers: {
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
        }
      });

      if (!response || !response.ok) {
        throw new Error(`Erro na resposta da API: ${response?.statusText}`);
      }

      const config = await response.json();
      setUserConfig(config);
    } catch (error) {
      console.error("Erro ao buscar configurações do usuário:", error);
    }
  };

  const handleDeleteUser = async (username: string) => {
    try {
      const response = await fetch(`http://localhost:4001/user/${username}`, {
        method: 'DELETE',
        headers: {
          "Content-Type": "application/json",
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
        }
      });

      if (!response || !response.ok) {
        throw new Error(`Erro ao deletar usuário: ${response?.statusText}`);
      }

      const updatedUsers = users.filter(user => user.username !== username);
      setUsers(updatedUsers);
    } catch (error) {
      console.error("Erro ao deletar usuário:", error);
    }
  };

  const handleSaveUser = async () => {
    try {
      let response;

      if (editingUser && users.find(user => user.username === editingUser.username)) {
        response = await fetch(`http://localhost:4001/user/${editingUser.username}`, {
          method: 'PUT',
          headers: {
            "Content-Type": "application/json",
            "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
          },
          body: JSON.stringify(editingUser)
        });
      } else if (editingUser) {
        response = await fetch("http://localhost:4001/user", {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
          },
          body: JSON.stringify(editingUser)
        });
      }

      if (!response || !response.ok) {
        throw new Error(`Erro ao salvar usuário: ${response?.statusText}`);
      }

      await Promise.all([
        fetchUsers(),
        handleSavePassword(),
        handleSaveConfig()
      ]);

      setEditingUser(null);
    } catch (error) {
      console.error("Erro ao salvar usuário:", error);
    }
  };

  const handleSavePassword = async () => {
    if (!editingUser) return;

    try {
      const response = await fetch(`http://localhost:4001/user/${editingUser.username}/password`, {
        method: 'PUT',
        headers: {
          "Content-Type": "application/json",
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
        },
        body: JSON.stringify({ newPassword })
      });

      if (!response || !response.ok) {
        throw new Error(`Erro ao alterar senha: ${response?.statusText}`);
      }

      setNewPassword("");
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
    }
  };

  const handleSaveConfig = async () => {
    if (!editingUser) return;

    try {
      const response = await fetch(`http://localhost:4001/user/${editingUser.username}/config`, {
        method: 'PUT',
        headers: {
          "Content-Type": "application/json",
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
        },
        body: JSON.stringify(userConfig)
      });

      if (!response || !response.ok) {
        throw new Error(`Erro ao alterar permissões: ${response?.statusText}`);
      }

      setUserConfig({
        add_user: false,
        del_user: false,
        updated_user: false,
        add_proj: false,
        update_proj: false,
        status_proj: false,
        change_pass: false,
        rel_fechados: false,
        rel_qtd: false,
        rel_envio: false,
        alerta_atraso: false,
        alerta_atividade: false,
        pipeline: false,
        chart: false,
      });
    } catch (error) {
      console.error("Erro ao alterar permissões:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setNewPassword("");
    setUserConfig({
      add_user: false,
      del_user: false,
      updated_user: false,
      add_proj: false,
      update_proj: false,
      status_proj: false,
      change_pass: false,
      rel_fechados: false,
      rel_qtd: false,
      rel_envio: false,
      alerta_atraso: false,
      alerta_atividade: false,
      pipeline: false,
      chart: false,
    });
  };

  return (
    <>
      <Breadcrumb pageName="Profile" />
      <div className="container mx-auto px-4 py-6">
        <h2 className="text-2xl font-semibold mb-4">Lista de Usuários</h2>
        <div className="mb-4">
          <button
            onClick={() => setEditingUser({ username: "", email: "", tipo: "" })}
            className="bg-green-500 text-white py-2 px-4 rounded-md"
          >
            Adicionar Usu

ário
          </button>
        </div>

        {loading ? (
          <p>Carregando...</p>
        ) : (
          <div className="overflow-hidden rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-gray-900">
            <div className="px-4 py-2">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuário
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200">
                  {users.map(user => (
                    <tr key={user.username}>
                      <td className="px-6 py-4 whitespace-nowrap">{user.username}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{user.tipo}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.username)}
                          className="text-red-600 hover:text-red-800 ml-4"
                        >
                          Deletar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {editingUser && (
          <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50 dark:bg-gray-900 dark:bg-opacity-70">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-md shadow-lg w-full max-w-lg">
              <h3 className="text-lg font-semibold mb-4 dark:text-gray-100">Editar Usuário</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nome de Usuário</label>
                <input
                  type="text"
                  value={editingUser.username}
                  onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <input
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
                <select
                  value={editingUser.tipo}
                  onChange={(e) => setEditingUser({ ...editingUser, tipo: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                >
                  <option value="Gestor">Gestor</option>
                  <option value="Operador">Operador</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nova Senha</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                />
              </div>
              <div className="mb-4">
                <h4 className="text-md font-medium mb-2 dark:text-gray-300">Permissões</h4>
                {Object.keys(userConfig).map((key) => (
                  <div key={key} className="flex items-center mb-2">
                    <input
                      type="checkbox"
                      checked={userConfig[key as keyof UserConfig]}
                      onChange={(e) => setUserConfig({ ...userConfig, [key]: e.target.checked })}
                      className="mr-2"
                    />
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">{key.replace(/_/g, ' ')}</label>
                  </div>
                ))}
              </div>
              <div className="flex space-x-4">
                {editingUser && (
                  <>
                    <button
                      onClick={handleSaveUser}
                      className="bg-blue-500 text-white py-2 px-4 rounded-md"
                    >
                      Salvar Usuário
                    </button>
                    <button
                      onClick={handleSavePassword}
                      className="bg-green-500 text-white py-2 px-4 rounded-md"
                    >
                      Alterar Senha
                    </button>
                    <button
                      onClick={handleSaveConfig}
                      className="bg-yellow-500 text-white py-2 px-4 rounded-md"
                    >
                      Salvar Permissões
                    </button>
                  </>
                )}
                <button
                  onClick={handleCancelEdit}
                  className="bg-gray-500 text-white py-2 px-4 rounded-md"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Profile;
