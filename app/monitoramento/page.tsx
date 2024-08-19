"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Modal from "react-modal";
import { FaTachometerAlt, FaMemory, FaHdd, FaDatabase, FaServer, FaLink } from "react-icons/fa";
import { useRouter } from 'next/navigation';
import styles from './styles.module.css';

interface SystemStatus {
  cpu: {
    "uso em %": string;
    risco: string;
  } | null;
  ram: {
    "uso em %": string;
    risco: string;
  } | null;
  disk: {
    "uso em %": string;
    risco: string;
  } | null;
  bd: {
    status: string;
    time: string;
  } | null;
  redis: {
    status: string;
    time: string;
  } | null;
  api: {
    status: string;
  } | null;
}

const StatusPage = () => {
  const [status, setStatus] = useState<SystemStatus>({
    cpu: null,
    ram: null,
    disk: null,
    bd: null,
    api: null,
    redis: null,
  });

  const [showModal, setShowModal] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const router = useRouter();

  const fetchData = async () => {
    try {
      const headers = {
        'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ'
      };
      const [cpu, ram, disk, bd, api, redis] = await Promise.all([
        axios.get('https://vsimplantacao.virtualsistemas.com.br/api/status/cpu', { headers }),
        axios.get('https://vsimplantacao.virtualsistemas.com.br/api/status/ram', { headers }),
        axios.get('https://vsimplantacao.virtualsistemas.com.br/api/status/disk', { headers }),
        axios.get('https://vsimplantacao.virtualsistemas.com.br/api/status/bd', { headers }),
        axios.get('https://vsimplantacao.virtualsistemas.com.br/api/status/api', { headers }),
        axios.get('https://vsimplantacao.virtualsistemas.com.br/api/status/redis', { headers })
      ]);

      setStatus({
        cpu: cpu.data ? { "uso em %": cpu.data["uso em %"] || 'N/A', risco: cpu.data.risco || 'N/A' } : null,
        ram: ram.data ? { "uso em %": ram.data["uso em %"] || 'N/A', risco: ram.data.risco || 'N/A' } : null,
        disk: disk.data ? { "uso em %": disk.data["uso em %"] || 'N/A', risco: disk.data.risco || 'N/A' } : null,
        bd: bd.data ? { status: bd.data.status || 'N/A', time: bd.data.time || 'N/A' } : null,
        redis: redis.data ? { status: redis.data.status || 'N/A', time: redis.data.time || 'N/A' } : null,
        api: api.data ? { status: api.data.status === "online" ? 'online' : 'offline' } : null,
      });
    } catch (error) {
      console.error("Erro ao buscar status do sistema", error);
    }
  };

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
          fetchData(); 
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
    if (isAuthenticated) {
      const interval = setInterval(fetchData, 60000); 
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const renderStatusCard = (status: any, type: string, icon: React.ReactNode) => {
    let message = "";
    let cardStyle = styles.cardGreen;

    switch (type) {
      case "CPU":
      case "Memória RAM":
      case "Disco":
        message = `Uso: ${status?.["uso em %"] ?? 'N/A'}, Risco: ${status?.risco ?? 'N/A'}`;
        if (status?.risco === "ALTO") {
          cardStyle = styles.cardRedBlink; // Faz o alerta piscar em vermelho
        } else if (status?.risco === "MÉDIO") {
          cardStyle = styles.cardYellow;
        }
        break;
      case "PostgreSQL":
      case "Redis":
      case "API":
        message = `Status: ${status?.status ?? 'N/A'}`;
        cardStyle = status?.status === "offline" ? styles.cardRedBlink : styles.cardGreen;
        break;
      default:
        return null;
    }

    return (
      <div className={`${styles.card} ${cardStyle}`}>
        <div className={styles.cardIcon}>{icon}</div>
        <div className={styles.cardContent}>
          <div className={styles.cardTitle}>{type}</div>
          <div className={styles.cardStatus}>{message}</div>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <Modal
        isOpen={showModal}
        onRequestClose={() => setShowModal(false)}
        contentLabel="Autenticação Requerida"
        className={styles.modalContent}
        overlayClassName={styles.modalOverlay}
      >
        <h2 className={styles.modalTitle}>Autenticação Requerida</h2>
        <p className={styles.modalText}>Você precisa estar autenticado para acessar esta página.</p>
        <button
          onClick={() => router.push('/')}
          className={styles.button}
        >
          Voltar para Login
        </button>
      </Modal>
      {isAuthenticated ? (
        <div className={styles.grid}>
          {renderStatusCard(status.cpu, "CPU", <FaTachometerAlt />)}
          {renderStatusCard(status.ram, "Memória RAM", <FaMemory />)}
          {renderStatusCard(status.disk, "Disco", <FaHdd />)}
          {renderStatusCard(status.bd, "PostgreSQL", <FaDatabase />)}
          {renderStatusCard(status.redis, "Redis", <FaServer />)}
          {renderStatusCard(status.api, "API", <FaLink />)}
        </div>
      ) : (
        <div className={styles.loading}>Verificando autenticação...</div>
      )}
    </div>
  );
};

export default StatusPage;
