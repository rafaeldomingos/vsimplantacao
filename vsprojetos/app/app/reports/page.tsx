"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import './styles.css';

interface Project {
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
  situacao: number;
  atividade: string;
  data_cadastro: string;
  data_ini: string;
  data_fim: string;
}

const statusMap: Record<number, string> = {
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
};

const Reports: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [clientSearch, setClientSearch] = useState("");
  const [statusSearch, setStatusSearch] = useState<number | "">("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [resultsPerPage, setResultsPerPage] = useState<number>(10);
  const router = useRouter();

  useEffect(() => {
    const checkAuthentication = async () => {
      const storedEmail = localStorage.getItem('userEmail');
      const token = "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ";

      if (!storedEmail || !token) {
        router.push('/'); // Redireciona para a página de login se não estiver autenticado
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
          fetchProjects(); // Busca projetos somente se estiver autenticado
        } else {
          router.push('/'); // Redireciona para a página de login se não estiver autenticado
        }
      } catch (error) {
        console.error("Erro ao verificar autenticação:", error);
        router.push('/'); // Redireciona para a página de login em caso de erro
      }
    };

    checkAuthentication();
  }, [router]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch("https://vsimplantacao.virtualsistemas.com.br/api/projall", {
        headers: {
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
        }
      });

      if (!response.ok) throw new Error(`Erro: ${response.statusText}`);

      const data: Project[] = await response.json();
      setProjects(data);
      setFilteredProjects(data); // Atualiza a lista filtrada com os projetos retornados
    } catch (error) {
      console.error("Erro ao buscar projetos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    const lowerCaseClientSearch = clientSearch.toLowerCase();
    const filtered = projects.filter((project: Project) => {
      const isMatchProduto = project.projeto.toLowerCase().includes(lowerCaseSearchTerm);
      const isMatchClient = project.cliente.toLowerCase().includes(lowerCaseClientSearch);
      const isMatchStatus = statusSearch ? project.situacao === statusSearch : true;
      const isWithinDateRange =
        (!startDate || new Date(project.data_cadastro) >= new Date(startDate)) &&
        (!endDate || new Date(project.data_cadastro) <= new Date(endDate));
      return isMatchProduto && isMatchClient && isMatchStatus && isWithinDateRange;
    });
    setFilteredProjects(filtered);
    setCurrentPage(1); // Resetar a página para 1 ao aplicar novos filtros
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setClientSearch("");
    setStatusSearch("");
    setStartDate("");
    setEndDate("");
    setFilteredProjects(projects); // Limpar filtros e mostrar todos os projetos
    setCurrentPage(1); // Resetar a página para 1 ao limpar os filtros
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + ["Produto", "Cliente", "Situação", "Data Cadastro", "Data Fim"].join(",") + "\n"
      + filteredProjects.map(project => [
          project.projeto,
          project.cliente,
          statusMap[project.situacao],
          new Date(project.data_cadastro).toLocaleDateString(),
          new Date(project.data_fim).toLocaleDateString()
        ].join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "relatorios.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(`
        <html>
        <head>
          <title>Relatórios</title>
          <style>
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid black; padding: 5px; text-align: left; }
            th { background-color: #f2f2f2; }
            td.product { background-color: #fef3c7; color: #b45309; font-weight: bold; }
            td.status { background-color: #dbeafe; color: #2563eb; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Relatórios</h1>
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Cliente</th>
                <th>Situação</th>
                <th>Data Cadastro</th>
                <th>Data Fim</th>
              </tr>
            </thead>
            <tbody>
              ${filteredProjects.map(project => `
                <tr>
                  <td class="product">${project.projeto}</td>
                  <td>${project.cliente}</td>
                  <td class="status">${statusMap[project.situacao]}</td>
                  <td>${new Date(project.data_cadastro).toLocaleDateString()}</td>
                  <td>${new Date(project.data_fim).toLocaleDateString()}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const indexOfLastProject = currentPage * resultsPerPage;
  const indexOfFirstProject = indexOfLastProject - resultsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Relatórios de Projetos</h1>
      <div className="mb-4">
      <input
  type="text"
  placeholder="Pesquisar por produto"
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  className="border p-1 mr-2 text-sm" // Diminuído o padding e o tamanho da fonte
  style={{ height: '30px' }} // Diminuído a altura
/>
<input
  type="text"
  placeholder="Pesquisar por cliente"
  value={clientSearch}
  onChange={(e) => setClientSearch(e.target.value)}
  className="border p-1 mr-2 text-sm" // Diminuído o padding e o tamanho da fonte
  style={{ height: '30px' }} // Diminuído a altura
/>
<select
  value={statusSearch}
  onChange={(e) => setStatusSearch(e.target.value ? parseInt(e.target.value) : "")}
  className="border p-1 mr-2 text-sm" // Diminuído o padding e o tamanho da fonte
  style={{ height: '30px' }} // Diminuído a altura
>
  <option value="">Todos os Status</option>
  {Object.entries(statusMap).map(([code, status]) => (
    <option key={code} value={code}>{status}</option>
  ))}
</select>
<input
  type="date"
  value={startDate}
  onChange={(e) => setStartDate(e.target.value)}
  className="border p-1 mr-2 text-sm" // Diminuído o padding e o tamanho da fonte
  style={{ height: '30px' }} // Diminuído a altura
/>
<input
  type="date"
  value={endDate}
  onChange={(e) => setEndDate(e.target.value)}
  className="border p-1 mr-2 text-sm" // Diminuído o padding e o tamanho da fonte
  style={{ height: '30px' }} // Diminuído a altura
/>

        <button onClick={handleSearch} className="bg-blue-500 text-white p-2 rounded">Buscar</button>
        <button onClick={handleClearFilters} className="clear-filters-button ml-2">Limpar Filtros</button>
      </div>
      {loading ? (
        <p>Carregando...</p>
      ) : (
        <>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Cliente</th>
                <th>Situação</th>
                <th>Data Cadastro</th>
                <th>Data Fim</th>
              </tr>
            </thead>
            <tbody>
              {currentProjects.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4">Nenhum projeto encontrado</td>
                </tr>
              ) : (
                currentProjects.map((project) => (
                  <tr key={project.cnpj}>
                    <td className="product">{project.projeto}</td>
                    <td>{project.cliente}</td>
                    <td className="status">{statusMap[project.situacao]}</td>
                    <td>{new Date(project.data_cadastro).toLocaleDateString()}</td>
                    <td>{new Date(project.data_fim).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <div className="mt-4">
            <button onClick={handleExport} className="bg-green-500 text-white p-2 rounded mr-2">Exportar CSV</button>
            <button onClick={handlePrint} className="bg-yellow-500 text-white p-2 rounded">Imprimir</button>
          </div>
          <div className="mt-4">
            {Array.from({ length: Math.ceil(filteredProjects.length / resultsPerPage) }, (_, index) => (
              <button
                key={index}
                onClick={() => handlePageChange(index + 1)}
                className={`px-4 py-2 mx-1 border ${currentPage === index + 1 ? 'bg-blue-500 text-white' : 'bg-white'}`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
