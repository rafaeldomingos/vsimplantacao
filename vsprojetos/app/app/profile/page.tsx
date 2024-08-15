"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from 'axios';
import './style.css';

interface User {
  username: string;
  password: string;
  email: string;
  tipo: string;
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
  id?: string;
}

const Profile: React.FC = () => {
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState<Partial<User>>({});
  const [error, setError] = useState<string>('');
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      router.push('/');
    }
  }, [router]);

  useEffect(() => {
    axios
      .get('/api/userall', {
        headers: {
          'x-access-token':
            'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
        },
      })
      .then((response) => {
        setUsers(response.data);
      })
      .catch((error) => {
        console.error(error);
        setError('Erro ao buscar usuários');
      });
  }, []);

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setNewUser(user);
    setShowModal(true);
  };

  const handleDeleteUser = (email: string) => {
    setUserToDelete(email);
    setShowDeleteModal(true);
  };

  const confirmDeleteUser = () => {
    axios
      .delete(`/api/user/${userToDelete}`, {
        headers: {
          'x-access-token':
            'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
        },
      })
      .then(() => {
        setUsers((prevUsers) =>
          prevUsers.filter((user) => user.email !== userToDelete)
        );
        setSuccessMessage('Usuário deletado com sucesso!');
        setShowDeleteModal(false);
        setUserToDelete('');
      })
      .catch((error) => {
        console.error(error);
        setError('Erro ao deletar usuário');
      });
  };

  const handleSaveUser = () => {
    if (editingUser && newUser.username && newUser.email && newUser.tipo) {
      axios
        .put(
          `/api/user/${editingUser.email}`,
          {
            ...editingUser,
            ...newUser,
          },
          {
            headers: {
              'x-access-token':
                'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
              'Content-Type': 'application/json',
            },
          }
        )
        .then((response) => {
          setUsers((prevUsers) =>
            prevUsers.map((user) =>
              user.email === editingUser.email ? response.data : user
            )
          );
          setSuccessMessage('Usuário atualizado com sucesso!');
          setEditingUser(null);
          setNewUser({});
          setShowModal(false);
        })
        .catch((error) => {
          console.error(error);
          setError('Erro ao salvar usuário');
        });
    } else if (!editingUser && newUser.username && newUser.email && newUser.tipo && newUser.password) {
      axios
        .post(
          '/api/user',
          {
            ...newUser,
            password: newUser.password,
          },
          {
            headers: {
              'x-access-token':
                'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
              'Content-Type': 'application/json',
            },
          }
        )
        .then((response) => {
          setUsers((prevUsers) => [...prevUsers, response.data.user]);
          setSuccessMessage('Usuário adicionado com sucesso!');
          setNewUser({});
          setShowModal(false);
        })
        .catch((error) => {
          console.error(error);
          setError('Erro ao adicionar usuário');
        });
    } else {
      setError('Preencha todos os campos obrigatórios');
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setNewUser({});
    setShowModal(false);
  };

  const handleTipoChange = (tipo: string) => {
    const defaultPermissions = {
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
    };

    let updatedPermissions = { ...defaultPermissions };

    if (tipo === 'Gestor') {
      updatedPermissions = {
        add_user: true,
        del_user: true,
        updated_user: true,
        add_proj: true,
        update_proj: true,
        status_proj: true,
        change_pass: true,
        rel_fechados: true,
        rel_qtd: true,
        rel_envio: true,
        alerta_atraso: true,
        alerta_atividade: true,
        pipeline: true,
        chart: true,
      };
    } else if (tipo === 'Operador') {
      updatedPermissions = {
        add_user: false,
        del_user: false,
        updated_user: false,
        add_proj: true,
        update_proj: true,
        status_proj: true,
        change_pass: true,
        rel_fechados: false,
        rel_qtd: false,
        rel_envio: false,
        alerta_atraso: false,
        alerta_atividade: false,
        pipeline: false,
        chart: true,
      };
    }

    setNewUser((prevUser) => ({
      ...prevUser,
      tipo,
      ...updatedPermissions,
    }));
  };

  return (
    <div className="container">
      <div className="user-list">
        <h2>Lista de Usuários</h2>
        <button className="primary" onClick={() => setShowModal(true)}>
          Adicionar Novo Usuário
        </button>

        {showModal && (
          <div className="modal">
            <div className="modal-content">
              <h2>{editingUser ? 'Editar Usuário' : 'Adicionar Novo Usuário'}</h2>
              <label htmlFor="username">Nome de Usuário</label>
              <input
                type="text"
                id="username"
                value={newUser.username || ''}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              />

              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={newUser.email || ''}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />

              <label htmlFor="password">Senha</label>
              <input
                type="password"
                id="password"
                value={newUser.password || ''}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              />

              <label htmlFor="tipo">Tipo</label>
              <select
                id="tipo"
                value={newUser.tipo || ''}
                onChange={(e) => handleTipoChange(e.target.value)}
              >
                <option value=""></option>
                <option className="gestor" value="Gestor">Gestor</option>
                <option className="operador" value="Operador">Operador</option>
              </select>

              <div className="actions">
                <button className="salvar" onClick={handleSaveUser}>
                  {editingUser ? 'Salvar Alterações' : 'Adicionar Usuário'}
                </button>
                <button onClick={handleCancelEdit}>Cancelar</button>
              </div>
            </div>
          </div>
        )}

        {showDeleteModal && (
          <div className="modal">
            <div className="modal-content">
              <h2>Confirmar Exclusão</h2>
              <p>Tem certeza de que deseja excluir o usuário com o email {userToDelete}?</p>
              <div className="actions">
                <button className="primary" onClick={confirmDeleteUser}>
                  Confirmar
                </button>
                <button onClick={() => setShowDeleteModal(false)}>Cancelar</button>
              </div>
            </div>
          </div>
        )}

        {successMessage && <p className="success">{successMessage}</p>}
        {error && <p className="error">{error}</p>}

        <table>
          <thead>
            <tr>
              <th>Nome de Usuário</th>
              <th>Email</th>
              <th>Tipo</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.email}>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>{user.tipo}</td>
                <td>
                  <button onClick={() => handleEditUser(user)}>Editar</button>
                  <button className="delete" onClick={() => handleDeleteUser(user.email)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default Profile;
