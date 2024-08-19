"use client";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from 'axios';
import { FaEdit, FaTrash } from 'react-icons/fa'; // Importando ícones
import styles from './styleProfile.module.css';

interface User {
  username: string;
  password?: string; // Senha opcional na edição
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
  const [showPasswordField, setShowPasswordField] = useState<boolean>(false);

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
    setShowPasswordField(true); // Exibe o campo de senha ao editar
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
    setShowPasswordField(false);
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

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewUser((prevUser) => ({
      ...prevUser,
      password: e.target.value,
    }));
  };

  return (
    <div className={styles.container}>
      <Breadcrumb pageName="Usuários e permissões" />
      <div className={styles.userList}>
        <h2>Lista de Usuários</h2>
        <button className={styles.buttonPrimary} onClick={() => {
          setEditingUser(null);
          setNewUser({});
          setShowPasswordField(true);
          setShowModal(true);
        }}>
          Adicionar Novo Usuário
        </button>

        {showModal && (
          <div className={styles.modal}>
            <div className={styles.modalContent}>
              <h2>{editingUser ? 'Editar Usuário' : 'Adicionar Novo Usuário'}</h2>
              <label htmlFor="username" className={styles.label}>Nome de Usuário:</label>
              <input
                type="text"
                id="username"
                value={newUser.username || ''}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                className={styles.input}
              />
              <label htmlFor="email" className={styles.label}>Email:</label>
              <input
                type="email"
                id="email"
                value={newUser.email || ''}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className={styles.input}
              />
              {showPasswordField && (
                <>
                  <label htmlFor="password" className={styles.label}>Senha:</label>
                  <input
                    type="password"
                    id="password"
                    value={newUser.password || ''}
                    onChange={handlePasswordChange}
                    className={styles.input}
                  />
                </>
              )}
              <label htmlFor="tipo" className={styles.label}>Tipo de Usuário:</label>
              <select
                id="tipo"
                value={newUser.tipo || ''}
                onChange={(e) => handleTipoChange(e.target.value)}
                className={styles.select}
              >
                <option value=""></option>
                <option value="Gestor">Gestor</option>
                <option value="Operador">Operador</option>
              </select>
              <button className={styles.buttonPrimary} onClick={handleSaveUser}>
                {editingUser ? 'Salvar Alterações' : 'Adicionar Usuário'}
              </button>
              <button className={styles.buttonSecondary} onClick={handleCancelEdit}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {users.length > 0 ? (
          <table className={styles.table}>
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
                    <td className={`${styles.campoUsuario}`}>{user.username}</td>
                    <td className={`${styles.campoEmail}`}>{user.email}</td>
                    <td className={`${styles.campoTipo}`}>{user.tipo}</td>
                  <td>
                    <button className={styles.iconEdit} onClick={() => handleEditUser(user)}>
                      <FaEdit />
                    </button>
                    <button className={styles.iconDel} onClick={() => handleDeleteUser(user.email)}>
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Nenhum usuário encontrado.</p>
        )}

        {showDeleteModal && (
          <div className={styles.modal}>
            <div className={styles.modalContent}>
              <h2>Confirmar Exclusão</h2>
              <p>Tem certeza que deseja excluir este usuário?</p>
              <button className={styles.buttonPrimary} onClick={confirmDeleteUser}>
                Confirmar
              </button>
              <button className={styles.buttonSecondary} onClick={() => setShowDeleteModal(false)}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {error && <div className={styles.errorMessage}>{error}</div>}
        {successMessage && <div className={styles.successMessage}>{successMessage}</div>}
      </div>
    </div>
  );
};

export default Profile;
