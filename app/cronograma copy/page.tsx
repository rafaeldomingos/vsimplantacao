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
  const router = useRouter();

  const token = 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const activitiesResponse = await axios.get('https://vsimplantacao.virtualsistemas.com.br/api/atividades', {
          headers: { 'x-access-token': token },
        });
        setActivities(activitiesResponse.data);

        const projectsResponse = await axios.get('https://vsimplantacao.virtualsistemas.com.br/api/projall', {
          headers: { 'x-access-token': token },
        });
        setProjects(projectsResponse.data);

        setLoading(false);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      }
    };

    fetchData();
  }, []);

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

  const groupedActivities = groupActivitiesByProject(activities);

  return (
    <div className={styles.container}>
      <h1 className={styles.heading}>Gerenciamento de Atividades</h1>
      {loading ? (
        <p>Carregando...</p>
      ) : (
        <div>
          {Object.keys(groupedActivities).map((cnpj) => {
            const project = projects.find((p) => p.cnpj === cnpj);
            const sortedActivities = groupedActivities[cnpj].sort((a, b) => new Date(a.data_inicio).getTime() - new Date(b.data_inicio).getTime());

            return (
              <div key={cnpj} className={styles.projectSection}>
                <div className={styles.projectHeader}>
                  <h2> {project?.cliente} ({project?.projeto})</h2>
                </div>
                <div className={styles.tableContainer}>
                  <table className={styles.activityTable}>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Título</th>
                        <th>Descrição</th>
                        <th>Status</th>
                        <th>Prioridade</th>
                        <th>Data de Início</th>
                        <th>Data de Fim</th>
                        <th>Responsável</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedActivities.map((activity, index) => (
                        <tr key={activity.id}>
                          <td>{`${index + 1}`}</td>
                          <td className={styles.projectTitulo}>{activity.titulo}</td>
                          <td>{activity.descricao}</td>
                          <td className={styles[activity.status.toLowerCase()]}>{activity.status}</td>
                          <td className={styles[activity.prioridade.toLowerCase()]}>{activity.prioridade}</td>
                          <td>{formatDate(activity.data_inicio)}</td>
                          <td>{formatDate(activity.data_fim)}</td>
                          <td>{activity.responsavel}</td>
                          <td className={styles.actions}>
                            <button onClick={() => handleEditActivity(activity)} className={styles.btnSecondary}>
                              Editar
                            </button>
                            <button onClick={() => handleCompleteActivity(activity.id)} className={styles.btnPrimary}>
                              Concluir
                            </button>
                            <button onClick={() => handleDeleteActivity(activity.id)} className={styles.btnDanger}>
                              Excluir
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button onClick={() => {
        setNewActivity({}); 
        setIsFormVisible(!isFormVisible);
        setEditingActivityId(null);
      }} className={styles.btnPrimary}>
        {isFormVisible ? 'Cancelar' : 'Adicionar Atividade'}
      </button>

      {isFormVisible && (
        <div className={styles.formContainer}>
          <h2>{editingActivityId ? 'Editar Atividade' : 'Nova Atividade'}</h2>
          <div className={styles.formField}>
            <label htmlFor="projeto_cnpj">Projeto:</label>
            <select name="projeto_cnpj" value={newActivity.projeto_cnpj || ''} onChange={handleInputChange}>
              <option value="">Selecione um projeto</option>
              {projects.map((project) => (
                <option key={project.cnpj} value={project.cnpj}>{project.cliente} ({project.projeto})</option>
              ))}
            </select>
          </div>
          <div className={styles.formField}>
            <label htmlFor="titulo">Título da atividade:</label>
            <input type="text" name="titulo" value={newActivity.titulo || ''} onChange={handleInputChange} />
          </div>
          <div className={styles.formField}>
            <label htmlFor="descricao">Descrição:</label>
            <textarea name="descricao" value={newActivity.descricao || ''} onChange={handleInputChange}></textarea>
          </div>
          <div className={styles.formField}>
            <label htmlFor="status">Status:</label>
            <select name="status" value={newActivity.status || ''} onChange={handleInputChange}>
              <option value="aberto">Aberto</option>
              <option value="em-progresso">Em Progresso</option>
              <option value="concluída">Concluída</option>
            </select>
          </div>
          <div className={styles.formField}>
            <label htmlFor="prioridade">Prioridade:</label>
            <select name="prioridade" value={newActivity.prioridade || ''} onChange={handleInputChange}>
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
            </select>
          </div>
          <div className={styles.formField}>
            <label htmlFor="data_inicio">Data de Início:</label>
            <input type="date" name="data_inicio" value={newActivity.data_inicio || ''} onChange={handleInputChange} />
          </div>
          <div className={styles.formField}>
            <label htmlFor="data_fim">Data de Fim:</label>
            <input type="date" name="data_fim" value={newActivity.data_fim || ''} onChange={handleInputChange} />
          </div>
          <div className={styles.formField}>
            <label htmlFor="responsavel">Responsável:</label>
            <input type="text" name="responsavel" value={newActivity.responsavel || ''} onChange={handleInputChange} />
          </div>
          <button onClick={editingActivityId ? handleUpdateActivity : handleAddActivity} className={styles.btnPrimary}>
            {editingActivityId ? 'Atualizar Atividade' : 'Adicionar Atividade'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ActivityManager;
