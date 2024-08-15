"use client";
import { useEffect, useState } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import './styles.css'; // Importe o arquivo CSS aqui

// Registra os componentes necessários do Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

interface ProjectData {
  cnpj: string;
  cliente: string;
  projeto: string;
  tel1: string;
  tel2: string;
  email1: string;
  email2: string;
  contato1: string;
  contato2: string;
  logradouro: string;
  cidade_uf: string;
  atividade: string;
  situacao: number;
  data_cadastro: string;
  data_fim: string | null;
  data_ini: string | null;
}

const Graficos = () => {
  const [packageData, setPackageData] = useState<ProjectData[]>([]);
  const [monthlyData, setMonthlyData] = useState<any>({});
  const [productLabels, setProductLabels] = useState<string[]>([]);
  const [situacaoData, setSituacaoData] = useState<any>({});
  const [isVisible, setIsVisible] = useState(false);

  const fetchData = async () => {
    try {
      const response = await fetch("https://vsimplantacao.virtualsistemas.com.br/api/projall", {
        headers: {
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
        }
      });

      if (!response.ok) {
        throw new Error(`Erro na resposta da API: ${response.statusText}`);
      }

      const data: ProjectData[] = await response.json();
      setPackageData(data);

      // Extrai nomes de produtos únicos
      const uniqueProducts = Array.from(new Set(data.map((item) => item.projeto)));
      setProductLabels(uniqueProducts);

      // Processa os dados para o gráfico mensal
      const monthly = data.reduce((acc: any, item) => {
        const month = new Date(item.data_cadastro).toLocaleString('default', { month: 'short' });
        if (!acc[month]) {
          acc[month] = { total: 0, situacao: {} };
        }
        acc[month].total += 1;
        if (!acc[month].situacao[item.situacao]) {
          acc[month].situacao[item.situacao] = 0;
        }
        acc[month].situacao[item.situacao] += 1;
        return acc;
      }, {});

      setMonthlyData(monthly);

      // Processa os dados para o gráfico de situações
      const situacaoCounts = data.reduce((acc: any, item) => {
        const situacaoName = getSituacaoLabel(item.situacao);
        if (!acc[situacaoName]) {
          acc[situacaoName] = 0;
        }
        acc[situacaoName] += 1;
        return acc;
      }, {});

      setSituacaoData(situacaoCounts);

    } catch (error) {
      console.error("Erro ao buscar dados dos projetos:", error);
    }
  };

  useEffect(() => {
    fetchData();
    setIsVisible(true);
  }, []);

  // Função para converter código de situação para nome
  const getSituacaoLabel = (situacao: number) => {
    switch (situacao) {
      case 1: return 'Novo';
      case 2: return 'Pendência(Cliente)';
      case 3: return 'Em andamento';
      case 4: return 'Pausado';
      case 5: return 'Pendência(Comercial)';
      case 6: return 'Cancelado';
      case 7: return 'Levantamento';
      case 8: return 'Geração de TAP';
      case 9: return 'Geração de TEP';
      case 10: return 'Atrasado';
      case 11: return 'QA/CS';
      case 12: return 'Finalizado';
      default: return situacao.toString();
    }
  };

  // Dados para o gráfico de produtos
  const productCounts = productLabels.map((label) => 
    packageData.filter((item) => item.projeto === label).length
  );

  const productData = {
    labels: productLabels,
    datasets: [
      {
        label: 'Quantidade por Produto',
        data: productCounts,
        backgroundColor: [
          '#4BC0C0', // Verde Água
          '#FF9F40', // Laranja
          '#FFCE56', // Amarelo
          '#36A2EB', // Azul
        ],
        borderColor: [
          '#4BC0C0', // Verde Água
          '#FF9F40', // Laranja
          '#FFCE56', // Amarelo
          '#36A2EB', // Azul
        ],
        borderWidth: 1,
      },
    ],
  };

  // Dados para o gráfico mensal
  const months = Object.keys(monthlyData);
  const monthlyDataForChart = {
    labels: months,
    datasets: productLabels.map((label, index) => {
      return {
        label,
        data: months.map((month) => monthlyData[month].situacao[index + 1] || 0),
        backgroundColor: [
          '#4BC0C0', // Verde Água
          '#FF9F40', // Laranja
          '#FFCE56', // Amarelo
          '#36A2EB', // Azul
          '#9966FF', // Roxo
        ],
        borderColor: [
          '#4BC0C0', // Verde Água
          '#FF9F40', // Laranja
          '#FFCE56', // Amarelo
          '#36A2EB', // Azul
          '#9966FF', // Roxo
        ],
        borderWidth: 1,
      };
    }),
  };

  // Dados para o gráfico de situações
  const situacaoLabels = Object.keys(situacaoData);
  const situacaoCounts = Object.values(situacaoData);
  const situacaoDataForChart = {
    labels: situacaoLabels,
    datasets: [
      {
        label: 'Distribuição das Situações',
        data: situacaoCounts,
        backgroundColor: [
          '#4BC0C0', // Verde Água (Em andamento)
          '#FF9F40', // Vermelho (Atrasado)
          '#FFCE56', // Amarelo (Pendência)
          '#36A2EB', // Azul
          '#9966FF', // Roxo
          '#E7E9ED', // Cinza Claro
        ],
        hoverOffset: 4
      }
    ]
  };

  return (
    <div className={`container ${isVisible ? 'chart-transition-visible' : 'chart-transition'}`}>
      <h1 className="chart-title">Gráficos de Produtos</h1>

      <div className="chart-container">
        <h2 className="chart-subtitle">Distribuição de Produtos</h2>
        <div className="chart-wrapper">
          <Bar data={productData} options={{
            responsive: true,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (context) => `${context.dataset.label}: ${context.raw}` } },
            },
          }} />
        </div>
      </div>

      <div className="chart-container">
        <h2 className="chart-subtitle">Distribuição Mensal</h2>
        <div className="chart-wrapper">
          <Bar data={monthlyDataForChart} options={{
            responsive: true,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (context) => `${context.dataset.label}: ${context.raw}` } },
            },
            indexAxis: 'y', // Altera a orientação para vertical
            scales: {
              x: { stacked: true, beginAtZero: true },
              y: { stacked: true }
            }
          }} />
        </div>
      </div>

      <div className="chart-container">
        <h2 className="chart-subtitle">Distribuição das Situações</h2>
        <div className="pie-chart-wrapper">
          <Pie data={situacaoDataForChart} options={{
            responsive: true,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (context) => `${context.label}: ${context.raw}` } },
            }
          }} />
        </div>
      </div>
    </div>
  );
};

export default Graficos;
