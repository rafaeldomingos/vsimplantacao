"use client";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import styles from './stylesAtividades.module.css';

interface Activity {
  id: number;
  projeto_cnpj: string;
  titulo: string;
  descricao: string;
  data_criacao: string;
  data_inicio: string;
  data_fim: string;
  status: string;
  prioridade: string;
  responsavel: string;
}

interface Project {
  cnpj: string;
  cliente: string;
  projeto: string;
}
const ActivityManager: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [newActivity, setNewActivity] = useState<Partial<Activity>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [editingActivityId, setEditingActivityId] = useState<number | null>(null);
  const [isFormVisible, setIsFormVisible] = useState<boolean>(false);
  const [openProject, setOpenProject] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const router = useRouter();

  const token = 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ';

  // Verificação de autenticação
  useEffect(() => {
    const checkAuthentication = async () => {
      const storedEmail = localStorage.getItem('userEmail');

      if (!storedEmail || !token) {
        router.push('/'); 
        return;
      }

      try {
        const response = await fetch("https://vsimplantacao.virtualsistemas.com.br/api/user/autenticado", {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            "x-access-token": token
          },
          body: JSON.stringify({ email: storedEmail })
        });

        if (!response.ok) throw new Error(`Erro: ${response.statusText}`);

        const data = await response.json();

        if (data.user.isLoggedIn) {
          setIsAuthenticated(true);
        } else {
          router.push('/');
        }
      } catch (error) {
        console.error("Erro ao verificar autenticação:", error);
        router.push('/');
      }
    };

    checkAuthentication();
  }, [router, token]);

  // Busca os dados se o usuário estiver autenticado
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (isAuthenticated) {
          const activitiesResponse = await axios.get('https://vsimplantacao.virtualsistemas.com.br/api/atividades', {
            headers: { 'x-access-token': token },
          });
          setActivities(activitiesResponse.data);

          const projectsResponse = await axios.get('https://vsimplantacao.virtualsistemas.com.br/api/projall', {
            headers: { 'x-access-token': token },
          });
          setProjects(projectsResponse.data);

          setLoading(false);
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      }
    };

    fetchData();
  }, [isAuthenticated, token]);
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewActivity((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddActivity = async () => {
    try {
      if (!newActivity.projeto_cnpj) {
        throw new Error('O campo "projeto_cnpj" é obrigatório.');
      }

      const activityToAdd = {
        ...newActivity,
        prioridade: newActivity.prioridade || 'baixa',
        status: newActivity.status || 'aberto',
      };

      const response = await axios.post('https://vsimplantacao.virtualsistemas.com.br/api/atividades', activityToAdd, {
        headers: {
          'Content-Type': 'application/json',
          'x-access-token': token,
        },
      });
      setActivities((prev) => [...prev, response.data]);
      setNewActivity({});
      setIsFormVisible(false);
      setEditingActivityId(null);
    } catch (error) {
      console.error('Erro ao adicionar atividade:', error);
    }
  };

  const handleEditActivity = (activity: Activity) => {
    setNewActivity({
      ...activity,
      data_inicio: activity.data_inicio ? activity.data_inicio.split('T')[0] : '',
      data_fim: activity.data_fim ? activity.data_fim.split('T')[0] : '',
    });
    setEditingActivityId(activity.id);
    setIsFormVisible(true);
  };

  const handleUpdateActivity = async () => {
    try {
      if (!newActivity.projeto_cnpj) {
        throw new Error('O campo "projeto_cnpj" é obrigatório.');
      }

      const activityToUpdate = {
        ...newActivity,
        prioridade: newActivity.prioridade || 'baixa',
        status: newActivity.status || 'aberto',
      };

      const response = await axios.put(
        `https://vsimplantacao.virtualsistemas.com.br/api/atividades/${editingActivityId}`,
        activityToUpdate,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-access-token': token,
          },
        }
      );
      setActivities((prev) =>
        prev.map((activity) =>
          activity.id === editingActivityId ? response.data : activity
        )
      );
      setNewActivity({});
      setEditingActivityId(null);
      setIsFormVisible(false);
    } catch (error) {
      console.error('Erro ao atualizar atividade:', error);
    }
  };

  const handleCompleteActivity = async (id: number) => {
    try {
      const activity = activities.find((a) => a.id === id);
      if (!activity?.projeto_cnpj) {
        throw new Error('O campo "projeto_cnpj" é obrigatório.');
      }

      const response = await axios.put(
        `https://vsimplantacao.virtualsistemas.com.br/api/atividades/${id}`,
        { ...activity, status: 'concluída' },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-access-token': token,
          },
        }
      );
      setActivities((prev) =>
        prev.map((activity) =>
          activity.id === id ? { ...activity, status: 'concluída' } : activity
        )
      );
    } catch (error) {
      console.error('Erro ao concluir atividade:', error);
    }
  };

  const handleDeleteActivity = async (id: number) => {
    try {
      await axios.delete(`https://vsimplantacao.virtualsistemas.com.br/api/atividades/${id}`, {
        headers: {
          'x-access-token': token,
        },
      });
      setActivities((prev) => prev.filter((activity) => activity.id !== id));
    } catch (error) {
      console.error('Erro ao excluir atividade:', error);
    }
  };

  const groupActivitiesByProject = (activities: Activity[]) => {
    return activities.reduce((groups: Record<string, Activity[]>, activity) => {
      if (!groups[activity.projeto_cnpj]) {
        groups[activity.projeto_cnpj] = [];
      }
      groups[activity.projeto_cnpj].push(activity);
      return groups;
    }, {});
  };

  const getProgressPercentage = (activities: Activity[]) => {
    const totalActivities = activities.length;
    const completedActivities = activities.filter((activity) => activity.status === 'concluída').length;
    const inProgressActivities = activities.filter((activity) => activity.status === 'em-progresso').length;
    const percentage = ((completedActivities * 100) + (inProgressActivities * 50)) / totalActivities;
    return Math.round(percentage);
  };

  const groupedActivities = groupActivitiesByProject(activities);

  const toggleProjectDropdown = (cnpj: string) => {
    setOpenProject(openProject === cnpj ? null : cnpj);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.heading}>Gerenciamento de atividades e recursos / Projetos em andamento</h1>
      {loading ? (
        <p>Carregando...</p>
      ) : (
        <div>
          {Object.keys(groupedActivities).map((cnpj) => {
            const project = projects.find((p) => p.cnpj === cnpj);
            const sortedActivities = groupedActivities[cnpj].sort((a, b) => new Date(a.data_inicio).getTime() - new Date(b.data_inicio).getTime());
            const progressPercentage = getProgressPercentage(sortedActivities);

            return (
              <div key={cnpj} className={styles.projectSection}>
                <div className={styles.projectHeader} onClick={() => toggleProjectDropdown(cnpj)}>
                  <h2 className={styles.projectTitle}>{project?.cliente} ({project?.projeto})</h2>
                  <div className={styles.progressContainer}>
                    <div className={styles.progressBar} style={{ width: `${progressPercentage}%` }}>
                      <span className={styles.progressText}>{progressPercentage}%</span>
                    </div>
                  </div>
                </div>
                {openProject === cnpj && (
                  <div className={styles.tableContainer}>
                    <table className={styles.activityTable}>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th className={styles.columnTitle}>Título</th>
                          <th className={`${styles.columnTitle} ${styles.columnDescription}`}>Descrição</th> {/* Adiciona a classe columnDescription */}
                          <th className={styles.columnTitle}>Status</th>
                          <th className={styles.columnTitle}>Prioridade</th>
                          <th className={styles.columnTitle}>Início</th>
                          <th className={styles.columnTitle}>Fim</th>
                          <th className={styles.columnTitle}>Recurso</th>
                          <th className={styles.columnTitle}>Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedActivities.map((activity) => (
                          <tr key={activity.id}>
                            <td>{activity.id}</td>
                            <td>{activity.titulo}</td>
                            <td className={styles.tableCell}>{activity.descricao}</td> {/* Adiciona o estilo tableCell */}
                            <td className={styles[activity.status]}>{activity.status}</td>
                            <td className={styles[activity.prioridade]}>{activity.prioridade}</td>
                            <td>{formatDate(activity.data_inicio)}</td>
                            <td>{formatDate(activity.data_fim)}</td>
                            <td>{activity.responsavel}</td>
                            <td>
                              <div className={styles.buttonContainer}>
                                <button className={`${styles.button} ${styles.buttonEdit}`} onClick={() => handleEditActivity(activity)}>
                                  Editar
                                </button>
                                <button className={`${styles.button} ${styles.buttonComplete}`} onClick={() => handleCompleteActivity(activity.id)}>
                                  Concluir
                                </button>
                                <button className={`${styles.button} ${styles.buttonDelete}`} onClick={() => handleDeleteActivity(activity.id)}>
                                  Excluir
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            );
          })}
          <button className={styles.buttonAdd} onClick={() => setIsFormVisible(true)}>Adicionar Atividade</button>
        </div>
      )}

      {isFormVisible && (
        <div className={styles.formContainer}>
          <h2>{editingActivityId ? 'Editar Atividade' : 'Adicionar Atividade'}</h2>
          <form>
            <label className={styles.formLabel}>
              Título
              <input type="text" name="titulo" value={newActivity.titulo || ''} onChange={handleInputChange} className={styles.formInput} />
            </label>
            <label className={styles.formLabel}>
              Descrição
              <textarea name="descricao" value={newActivity.descricao || ''} onChange={handleInputChange} className={styles.formTextarea} />
            </label>
            <label className={styles.formLabel}>
              Projeto
              <select name="projeto_cnpj" value={newActivity.projeto_cnpj || ''} onChange={handleInputChange} className={styles.formSelect}>
                <option value="">Selecione um projeto</option>
                {projects.map((project) => (
                  <option key={project.cnpj} value={project.cnpj}>{project.cliente} ({project.projeto})</option>
                ))}
              </select>
            </label>
            <label className={styles.formLabel}>
              Data de Início
              <input type="date" name="data_inicio" value={newActivity.data_inicio || ''} onChange={handleInputChange} className={styles.formInput} />
            </label>
            <label className={styles.formLabel}>
              Data de Fim
              <input type="date" name="data_fim" value={newActivity.data_fim || ''} onChange={handleInputChange} className={styles.formInput} />
            </label>
            <label className={styles.formLabel}>
              Status
              <select name="status" value={newActivity.status || ''} onChange={handleInputChange} className={styles.formSelect}>
                <option value="">Selecione um status</option>
                <option value="aberto">Aberto</option>
                <option value="em-progresso">Em Progresso</option>
                <option value="concluída">Concluída</option>
              </select>
            </label>
            <label className={styles.formLabel}>
              Prioridade
              <select name="prioridade" value={newActivity.prioridade || ''} onChange={handleInputChange} className={styles.formSelect}>
                <option value="">Selecione uma prioridade</option>
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
              </select>
            </label>
            <label className={styles.formLabel}>
              Responsável
              <input type="text" name="responsavel" value={newActivity.responsavel || ''} onChange={handleInputChange} className={styles.formInput} />
            </label>
            <button
              type="button"
              className={styles.buttonSubmit}
              onClick={editingActivityId ? handleUpdateActivity : handleAddActivity}
            >
              {editingActivityId ? 'Atualizar Atividade' : 'Adicionar Atividade'}
            </button>
            <button type="button" className={styles.buttonCancel} onClick={() => setIsFormVisible(false)}>
              Cancelar
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ActivityManager;
