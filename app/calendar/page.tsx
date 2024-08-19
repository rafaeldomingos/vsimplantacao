"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './stylesCalendar.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { useRouter } from 'next/navigation'; // Importar useRouter para redirecionamento

interface Atividade {
  nome: string;
  descricao: string;
  dataInicio: Date | null;
  dataTermino: Date | null;
  status: string;
  recurso: string;
  projeto: string;
  integracao: string;
  prioridade: string; // Adicionado campo Prioridade
}

const statusOptions = [
  { value: 'pendente', label: 'Pendente' },
  { value: 'em-andamento', label: 'Em Andamento' },
  { value: 'concluido', label: 'Concluído' }
];

const integracaoOptions = [
  { value: 'vsomnia', label: 'VsOmnia' },
  { value: 'glpi', label: 'GLPI' }
];

const prioridadeOptions = [
  { value: 'baixa', label: 'Baixa', color: '#28a745' }, // Verde
  { value: 'media', label: 'Média', color: '#ffc107' }, // Amarelo
  { value: 'alta', label: 'Alta', color: '#dc3545' } // Vermelho
];

const CronogramaCadastro: React.FC = () => {
  const [atividade, setAtividade] = useState<Atividade>({
    nome: '',
    descricao: '',
    dataInicio: null,
    dataTermino: null,
    status: 'pendente',
    recurso: '',
    projeto: '',
    integracao: '',
    prioridade: 'baixa' // Valor padrão para Prioridade
  });

  const [projetos, setProjetos] = useState<{ cliente: string; projeto: string }[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const router = useRouter(); // Inicializar useRouter

  useEffect(() => {
    const checkAuthentication = async () => {
      const storedEmail = localStorage.getItem('userEmail');
      const token = "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ";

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
  }, [router]);

  useEffect(() => {
    if (!isAuthenticated) return;

    axios.get('https://vsimplantacao.virtualsistemas.com.br/api/projall', {
      headers: {
        'Content-Type': 'application/json',
        'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ'
      }
    })
    .then(response => {
      const formattedProjects = response.data.map((item: any) => ({
        cliente: item.cliente,
        projeto: item.projeto
      }));
      setProjetos(formattedProjects);
    })
    .catch(error => {
      console.error("Erro ao buscar os projetos: ", error);
    });
  }, [isAuthenticated]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setAtividade(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleDateChange = (date: Date | null, field: keyof Atividade) => {
    setAtividade(prevState => ({
      ...prevState,
      [field]: date
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log(atividade);
  };

  if (!isAuthenticated) {
    return <div>Redirecionando...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="formContainer">
      <div className="formGroup">
        <label htmlFor="nome">
          <i className="fas fa-tasks icon"></i> Nome da Atividade:
        </label>
        <input
          type="text"
          id="nome"
          name="nome"
          value={atividade.nome}
          onChange={handleChange}
          className="formControl"
        />
      </div>

      <div className="formGroup">
        <label htmlFor="descricao">
          <i className="fas fa-align-left icon"></i> Descrição:
        </label>
        <textarea
          id="descricao"
          name="descricao"
          value={atividade.descricao}
          onChange={handleChange}
          className="formControl"
        />
      </div>

      <div className="dateRangeGroup">
        <div className="formGroup">
          <label htmlFor="dataInicio">
            <i className="fas fa-calendar-alt icon"></i> Data de Início:
          </label>
          <div className="datepicker-wrapper">
            <DatePicker
              selected={atividade.dataInicio}
              onChange={(date) => handleDateChange(date, 'dataInicio')}
              className="formControl"
              dateFormat="dd/MM/yyyy"
            />
          </div>
        </div>

        <div className="formGroup">
          <label htmlFor="dataTermino">
            <i className="fas fa-calendar-alt icon"></i> Data de Término:
          </label>
          <div className="datepicker-wrapper">
            <DatePicker
              selected={atividade.dataTermino}
              onChange={(date) => handleDateChange(date, 'dataTermino')}
              className="formControl"
              dateFormat="dd/MM/yyyy"
            />
          </div>
        </div>
      </div>
      <div className="formGroup">
        <label htmlFor="prioridade">
          <i className="fas fa-star icon"></i> Prioridade:
        </label>
        <select
          id="prioridade"
          name="prioridade"
          value={atividade.prioridade}
          onChange={handleChange}
          className="formControl"
        >
          {prioridadeOptions.map(option => (
            <option key={option.value} value={option.value} style={{ color: option.color }}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      
      <div className="formGroup">
        <label htmlFor="status">
          <i className="fas fa-exclamation-circle icon"></i> Status:
        </label>
        <select
          id="status"
          name="status"
          value={atividade.status}
          onChange={handleChange}
          className="formControl"
        >
          {statusOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="formGroup">
        <label htmlFor="recurso">
          <i className="fas fa-user icon"></i> Recurso:
        </label>
        <input
          type="text"
          id="recurso"
          name="recurso"
          value={atividade.recurso}
          onChange={handleChange}
          className="formControl"
        />
      </div>

      <div className="formGroup">
        <label htmlFor="projeto">
          <i className="fas fa-project-diagram icon"></i> Projeto:
        </label>
        <select
          id="projeto"
          name="projeto"
          value={atividade.projeto}
          onChange={handleChange}
          className="formControl"
        >
          <option value="">Selecione um projeto</option>
          {projetos.map((proj, index) => (
            <option key={index} value={proj.projeto}>
              {proj.cliente} - {proj.projeto}
            </option>
          ))}
        </select>
      </div>

      <div className="formGroup">
        <label htmlFor="integracao">
          <i className="fas fa-plug icon"></i> Integração:
        </label>
        <select
          id="integracao"
          name="integracao"
          value={atividade.integracao}
          onChange={handleChange}
          className="formControl"
        >
          <option value="">Email</option>
          {integracaoOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className="btn btnPrimary">
        <i className="fas fa-save icon"></i> Salvar
      </button>
    </form>
  );
};

export default CronogramaCadastro;
