"use client";

import React from "react";
import { FaCog, FaTasks, FaCalendarAlt, FaServer, FaChartBar, FaTools } from "react-icons/fa";
import Link from 'next/link';
import styles from './styles.module.css'; // Corrigido

const DashboardPage = () => {
  const renderFeatureSection = (title: string, icon: React.ReactNode, description: string, action: string, link: string) => (
    <div className={styles.featureCard}> {/* Corrigido */}
      <div className={styles.icon}>{icon}</div> {/* Corrigido */}
      <div className={styles.content}> {/* Corrigido */}
        <div className={styles.title}>{title}</div> {/* Corrigido */}
        <p className={styles.description}>{description}</p> {/* Corrigido */}
        <Link href={link} className={styles.button}>{action}</Link> {/* Corrigido */}
      </div>
    </div>
  );

  return (
    <div className={styles.dashboardContainer}> {/* Corrigido */}
      <div className={styles.grid}> {/* Corrigido */}
        {renderFeatureSection(
          "Provisionamento",
          <FaServer />,
          "Gerenciamento e configuração de provisionamento de servidores.",
          "Configurar",
          "/provisionamento"
        )}

        {renderFeatureSection(
          "Orquestração de Serviços",
          <FaTools />,
          "Gerenciar jobs e serviços com Ansible.",
          "Gerenciar",
          "/orquestracao-servicos"
        )}

        {renderFeatureSection(
          "Jobs e Execuções",
          <FaTasks />,
          "Acompanhar e gerenciar a execução de jobs.",
          "Ver Jobs",
          "/jobs-execucoes"
        )}

        {renderFeatureSection(
          "Métricas e Analytics",
          <FaChartBar />,
          "Visualizar e analisar métricas do sistema.",
          "Ver Métricas",
          "/metricas-analytics"
        )}

        {renderFeatureSection(
          "Configurações",
          <FaCog />,
          "Gerenciar as configurações do sistema.",
          "Configurar",
          "/configuracoes"
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
