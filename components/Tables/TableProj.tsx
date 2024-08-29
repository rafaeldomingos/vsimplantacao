"use client";
import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSyncAlt, faCogs, faListCheck, faCheck, faTrash, faDownload, faThLarge, faList, faUser, faClipboardList, faCalendarDay, faCalendarTimes } from '@fortawesome/free-solid-svg-icons';

import Modal from "react-modal";
import styles from './TableProj.module.css';

interface Package {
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
  data_fim: string;
}

const TableProj = () => {
  const [packageData, setPackageData] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [showColumns, setShowColumns] = useState({
    produto: true,
    cliente: true,
    situacao: true,
    atividade: false,
    acoes: true,
    data_cadastro: true,
    data_fim: false
  });
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [deleteCnpj, setDeleteCnpj] = useState<string | null>(null);
  const [isCardMode, setIsCardMode] = useState(false); // Estado para modo card
  const router = useRouter(); // Hook para redirecionamento

  const fetchData = async () => {
    console.log("Chamando API...");

    try {
      const response = await fetch("https://vsimplantacao.virtualsistemas.com.br/api/projall", {
        headers: {
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
        }
      });

      if (!response.ok) {
        throw new Error(`Erro na resposta da API: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Dados recebidos da API:", data);
      setPackageData(data);
    } catch (error) {
      console.error("Erro ao buscar dados dos projetos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        router.push('/'); // Redirecionar para a página inicial se não estiver autenticado
      }
    };

    checkAuth();
    fetchData();

    const interval = setInterval(() => {
      fetchData();
    }, 20000);

    return () => clearInterval(interval);
  }, [router]);

  const openModal = (cnpj: string) => {
    setDeleteCnpj(cnpj);
    setModalIsOpen(true);
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setDeleteCnpj(null);
  };

  const confirmDelete = async () => {
    if (deleteCnpj) {
      try {
        const response = await fetch(`https://vsimplantacao.virtualsistemas.com.br/api/proj/${deleteCnpj}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
          },
          body: JSON.stringify({ cnpj: deleteCnpj }),
        });

        if (!response.ok) {
          throw new Error(`Erro ao excluir projeto: ${response.statusText}`);
        }

        fetchData();
      } catch (error) {
        console.error("Erro ao excluir projeto:", error);
      } finally {
        closeModal(); // Fechar o modal após exclusão
      }
    }
  };

  const getStatusColorClass = (situacao: number) => {
    switch (situacao) {
      case 1: return styles.situacaoNovo;
      case 2: return styles.situacaoPendenciaCliente;
      case 3: return styles.situacaoEmAndamento;
      case 4: return styles.situacaoPausado;
      case 5: return styles.situacaoPendenciaComercial;
      case 6: return styles.situacaoCancelado;
      case 7: return styles.situacaoLevantamento;
      case 8: return styles.situacaoGeracaoTap;
      case 9: return styles.situacaoGeracaoTep;
      case 10: return styles.situacaoAtrasado;
      case 11: return styles.situacaoQaCs;
      case 12: return styles.situacaoFinalizado;
      case 13: return styles.situacaoTreinamento;
      default: return styles.bgSecondary;
    }
  };

  const getStatusText = (situacao: number) => {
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
      case 13: return 'Treinamento';
      default: return 'Desconhecido';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleDownloadAtividades = async (cnpj: string) => {
    try {
      const response = await fetch(`https://vsimplantacao.virtualsistemas.com.br/api/atividades/export/?cnpj=${cnpj}`, {
        headers: {
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ",
        }
      });

      if (!response.ok) {
        throw new Error(`Erro ao gerar atividades: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `atividades-${cnpj}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Erro ao baixar atividades:", error);
    }
  };

  const handleDownload = async (cnpj: string) => {
    try {
      const response = await fetch(`https://vsimplantacao.virtualsistemas.com.br/api/generate-pdf/${cnpj}`, {
        headers: {
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ",
        }
      });

      if (!response.ok) {
        throw new Error(`Erro ao gerar PDF: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `projeto-${cnpj}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Erro ao baixar o PDF:", error);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Carregando...</div>;
  }

  return (
    <div className={styles.container}>
      <h1></h1>

      <div className={styles.btnContainer}>
        <button
          className={styles.btnMode}
          onClick={() => setIsCardMode((prev) => !prev)}
        >
          <FontAwesomeIcon icon={isCardMode ? faList : faThLarge} /> {/* Ícone do modo card/lista */}
        </button>

        <button
          className={`${styles.btnFilter} ${showColumns.cliente ? styles.btnActive : styles.btnInactive}`}
          onClick={() => setShowColumns((prev) => ({ ...prev, cliente: !prev.cliente }))}
        >
          <FontAwesomeIcon icon={faUser} /> &nbsp; Cliente
        </button>
        <button
          className={`${styles.btnFilter} ${showColumns.produto ? styles.btnActive : styles.btnInactive}`}
          onClick={() => setShowColumns((prev) => ({ ...prev, produto: !prev.produto }))}
        >
          <FontAwesomeIcon icon={faClipboardList} /> &nbsp; Produto
        </button>
        <button
          className={`${styles.btnFilter} ${showColumns.situacao ? styles.btnActive : styles.btnInactive}`}
          onClick={() => setShowColumns((prev) => ({ ...prev, situacao: !prev.situacao }))}
        >
          <FontAwesomeIcon icon={faList} /> &nbsp; Situação
        </button>
        <button
          className={`${styles.btnFilter} ${showColumns.atividade ? styles.btnActive : styles.btnInactive}`}
          onClick={() => setShowColumns((prev) => ({ ...prev, atividade: !prev.atividade }))}
        >
          <FontAwesomeIcon icon={faSyncAlt} /> &nbsp; Atualização
        </button>
        <button
          className={`${styles.btnFilter} ${showColumns.acoes ? styles.btnActive : styles.btnInactive}`}
          onClick={() => setShowColumns((prev) => ({ ...prev, acoes: !prev.acoes }))}
        >
          <FontAwesomeIcon icon={faCogs} /> &nbsp; Ações/Dados
        </button>
        <button
          className={`${styles.btnFilter} ${showColumns.data_cadastro ? styles.btnActive : styles.btnInactive}`}
          onClick={() => setShowColumns((prev) => ({ ...prev, data_cadastro: !prev.data_cadastro }))}
        >
          <FontAwesomeIcon icon={faCalendarDay} /> &nbsp; Data de Cadastro
        </button>
        <button
          className={`${styles.btnFilter} ${showColumns.data_fim ? styles.btnActive : styles.btnInactive}`}
          onClick={() => setShowColumns((prev) => ({ ...prev, data_fim: !prev.data_fim }))}
        >
          <FontAwesomeIcon icon={faCalendarTimes} /> &nbsp; Data de Fim
        </button>
      </div>


      {isCardMode ? (
        <div className={styles.cardContainer}>
          {packageData.map((pkg) => (
            <div key={pkg.cnpj} className={`${styles.card} ${getStatusColorClass(pkg.situacao)}`}>
              {showColumns.cliente && (
                <p>
                  <FontAwesomeIcon icon={faUser} /> Cliente: <span style={{ color: 'darkblue' }}>{pkg.cliente}</span>
                </p>
              )}
              {showColumns.produto && (
                <p>
                  <FontAwesomeIcon icon={faClipboardList} /> Produto: <strong>{pkg.projeto}</strong>
                </p>
              )}
              {showColumns.situacao && (
                <p>
                  <FontAwesomeIcon icon={faList} /> Situação: {getStatusText(pkg.situacao)}
                </p>
              )}
              {showColumns.data_cadastro && (
                <p>
                  <FontAwesomeIcon icon={faCalendarDay} /> Data Cadastro: {formatDate(pkg.data_cadastro)}
                </p>
              )}
              {showColumns.data_fim && (
                <p>
                  <FontAwesomeIcon icon={faCalendarTimes} /> Data Fim: {formatDate(pkg.data_fim)}
                </p>
              )}

              <div className={styles.cardActions}>
                {showColumns.acoes && (
                  <>
                    <button
                      className={styles.btnDownload}
                      onClick={() => handleDownload(pkg.cnpj)}
                    >
                      <FontAwesomeIcon icon={faDownload} /> Checklist
                    </button>
                    <button
                      className={styles.btnDownloadAtividades}
                      onClick={() => handleDownloadAtividades(pkg.cnpj)}
                    >
                      <FontAwesomeIcon icon={faDownload} /> Atividades
                    </button>
                  </>
                )}
              </div>

            </div>
          ))}
        </div>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              {showColumns.produto && <th>Produto</th>}
              {showColumns.cliente && <th>Cliente</th>}
              {showColumns.situacao && <th>Situação</th>}
              {showColumns.atividade && <th>Atualização</th>}
              {showColumns.data_cadastro && <th>Data Cadastro</th>}
              {showColumns.data_fim && <th>Data Fim</th>}
              {showColumns.acoes && <th> <FontAwesomeIcon icon={faDownload} /> Ações/Dados</th>}
            </tr>
          </thead>
          <tbody>
            {packageData.map((pkg) => (
              <tr key={pkg.cnpj} className={styles.darkText}>
                {showColumns.produto && <td>{pkg.projeto}</td>}
                {showColumns.cliente && <td>{pkg.cliente}</td>}
                {showColumns.situacao && <td className={getStatusColorClass(pkg.situacao)}>{getStatusText(pkg.situacao)}</td>}
                {showColumns.atividade && <td>{pkg.atividade}</td>}
                {showColumns.data_cadastro && <td>{formatDate(pkg.data_cadastro)}</td>}
                {showColumns.data_fim && <td>{formatDate(pkg.data_fim)}</td>}

                {showColumns.acoes && (

                  <td>

                    <button
                      className={styles.btnDownload}
                      onClick={() => handleDownload(pkg.cnpj)}
                    >
                      <FontAwesomeIcon icon={faCheck} />
                      <span className={styles.tooltip}>Checklist</span>
                    </button>
                    <button
                      className={styles.btnDownloadAtividades}
                      onClick={() => handleDownloadAtividades(pkg.cnpj)}
                    >
                      <FontAwesomeIcon icon={faListCheck} />
                      <span className={styles.tooltip}>Atividades</span>
                    </button>
                  </td>

                )}
              </tr>
            ))}
          </tbody>
        </table>


      )}

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        className={styles.modal}
        overlayClassName={styles.overlay}
      >
        <h2>Confirmar Exclusão</h2>
        <p>Tem certeza de que deseja excluir o projeto com CNPJ: {deleteCnpj}?</p>
        <button onClick={confirmDelete}>Confirmar</button>
        <button onClick={closeModal}>Cancelar</button>
      </Modal>
    </div>
  );
};

export default TableProj;
