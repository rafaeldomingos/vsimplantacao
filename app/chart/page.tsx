"use client";
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, PieChart, Pie, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell, LabelList } from 'recharts';
import axios from 'axios';
import './stylesChart.css';

interface Projeto {
  cnpj: string;
  cliente: string;
  projeto: string;
  situacao: number;
  produto: string;
  data_cadastro: Date;
}

const situacaoMap: Record<number | 'default', string> = {
  1: 'Novo',
  2: 'Pendência(Cliente)',
  3: 'Em andamento',
  4: 'Pausado',
  5: 'Pendência(Comercial)',
  6: 'Cancelado',
  7: 'Levantamento',
  8: 'Geração de TAP',
  9: 'Geração de TEP',
  10: 'Atrasado',
  11: 'QA/CS',
  12: 'Finalizado',
  13: 'Treinamento',
  default: 'Desconhecido'
};

const situacaoColors: Record<number | 'default', string> = {
  1: '#4CAF50', // Verde
  2: '#FF9800', // Laranja
  3: '#2196F3', // Azul
  4: '#9E9E9E', // Cinza
  5: '#FF5722', // Laranja escuro
  6: '#F44336', // Vermelho
  7: '#8BC34A', // Verde claro
  8: '#00BCD4', // Azul claro
  9: '#673AB7', // Roxo
  10: '#9c0707', // vermelho escuro
  11: '#3F51B5', // Azul escuro
  12: '#009688', // Verde água
  13: '#FFC107', // a6a82c
  default: '#000000' // Preto para desconhecido
};

const ProjetosChart: React.FC = () => {
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [filtroMes, setFiltroMes] = useState<string>('Todos');

  useEffect(() => {
    axios.get('https://vsimplantacao.virtualsistemas.com.br/api/projall', {
      headers: {
        'Content-Type': 'application/json',
        'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ'
      }
    })
    .then(response => {
      console.log('Dados recebidos:', response.data);
      const projetosComData = response.data.map((projeto: any) => ({
        ...projeto,
        data_cadastro: new Date(projeto.data_cadastro) // Conversão para Date
      }));
      setProjetos(projetosComData);
    })
    .catch(error => {
      console.error('Erro ao buscar os projetos:', error);
    });
  }, []);

  const filtrarPorMes = (projeto: Projeto) => {
    if (filtroMes === 'Todos') return true;
    const mesProjeto = projeto.data_cadastro.toLocaleString('pt-BR', { month: 'long' });
    return mesProjeto === filtroMes;
  };

  const meses = Array.from(new Set(projetos.map(projeto => projeto.data_cadastro.toLocaleString('pt-BR', { month: 'long' }))));
  
  const implantaçõesPorMes = meses.map(mes => ({
    mes,
    quantidade: projetos.filter(projeto => {
      const mesProjeto = projeto.data_cadastro.toLocaleString('pt-BR', { month: 'long' });
      return mesProjeto === mes;
    }).length
  }));

  const projetosFiltrados = projetos.filter(filtrarPorMes);

  const situacaoCounts = projetosFiltrados.reduce((acc, projeto) => {
    acc[projeto.situacao] = (acc[projeto.situacao] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  const implantaçõesFiltradasPorMes = meses.map(mes => ({
    mes,
    quantidade: projetosFiltrados.filter(projeto => {
      const mesProjeto = projeto.data_cadastro.toLocaleString('pt-BR', { month: 'long' });
      return mesProjeto === mes;
    }).length
  }));

  return (
    <div className="chart-container">
      <div className="filtros">
        <select value={filtroMes} onChange={(e) => setFiltroMes(e.target.value)}>
          <option value="Todos">Todos os meses</option>
          {meses.map(mes => (
            <option key={mes} value={mes}>{mes}</option>
          ))}
        </select>
      </div>
      <div className="charts">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={implantaçõesFiltradasPorMes} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #ddd',
                borderRadius: '4px',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                color: '#1d0505'
              }} 
            />
            <Legend />
            <Bar dataKey="quantidade" fill="#3F51B5" name="Implantações por Mês">
              <LabelList dataKey="quantidade" position="top" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="pie-chart">
          <ResponsiveContainer width="50%" height={400}>
            <PieChart>
              <Pie 
                data={Object.entries(situacaoCounts).map(([situacaoId, quantidade]) => ({
                  situacao: situacaoMap[parseInt(situacaoId, 10)] || situacaoMap.default,
                  quantidade
                }))} 
                dataKey="quantidade" 
                nameKey="situacao" 
                cx="50%" 
                cy="50%" 
                outerRadius={100}
                color="black"
              >
                {Object.entries(situacaoCounts).map(([situacaoId], index) => (
                  <Cell 
                    key={situacaoId} 
                    fill={situacaoColors[parseInt(situacaoId, 10) as keyof typeof situacaoColors]} 
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ProjetosChart;
