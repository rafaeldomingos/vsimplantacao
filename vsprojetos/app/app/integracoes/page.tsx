"use client";

import React, { useState } from "react";
import { FaHubspot, FaMicrosoft, FaAws, FaPlug, FaNetworkWired, FaSync, FaCloud, FaCogs, FaHeadset, FaGoogle, FaBitbucket, FaRss, FaSalesforce, FaLinux, FaRobot } from "react-icons/fa";
import { SiZendesk } from "react-icons/si";
import Link from 'next/link';
import styles from './styles.module.css';

const Dropdown = () => {
  const [showCloudServices, setShowCloudServices] = useState(false);
  const [showIntegrations, setShowIntegrations] = useState(false);
  const [showAIIntegrations, setShowAIIntegrations] = useState(false);  // Novo estado para o menu de IAs

  const handleMouseEnter = (menuType: string) => {
    if (menuType === 'cloud') setShowCloudServices(true);
    if (menuType === 'integrations') setShowIntegrations(true);
    if (menuType === 'ai') setShowAIIntegrations(true);  // Ação para exibir o menu de IAs
  };

  const handleMouseLeave = (menuType: string) => {
    if (menuType === 'cloud') setShowCloudServices(false);
    if (menuType === 'integrations') setShowIntegrations(false);
    if (menuType === 'ai') setShowAIIntegrations(false);  // Ação para ocultar o menu de IAs
  };

  const renderFeatureSection = (title: string, icon: React.ReactNode, description: string, action: string, link: string) => (
    <div className={styles.featureCard}>
      <div className={styles.icon}>{icon}</div>
      <div className={styles.content}>
        <div className={styles.title}>{title}</div>
        <p className={styles.description}>{description}</p>
      </div>
      <Link href={link} className={styles.button}>{action}</Link>
    </div>
  );

  return (
    <div className={styles.dashboardContainer}>
      <h1 className={styles.pageTitle}>Hub de Integração</h1>
      <div className={styles.pageDescription}>
        <div className={styles.menuContainer}>
          <ul className={styles.menuList}>
            <li 
              className={`${styles.menuItem} ${showCloudServices ? styles.active : ''}`}
              onMouseEnter={() => handleMouseEnter('cloud')}
              onMouseLeave={() => handleMouseLeave('cloud')}
            >
              <button className={styles.menuButton}>
                <FaCloud className={styles.menuIcon} /> Cloud Services (AWS, GCP, Azure)
              </button>
              {showCloudServices && (
                <div className={styles.dropdownMenu}>
                  <Link href="/aws" className={styles.dropdownItem}>
                    <FaGoogle className={styles.dropdownIcon} /> AWS
                  </Link>
                  <Link href="/gcp" className={styles.dropdownItem}>
                    <FaAws className={styles.dropdownIcon} /> GCP
                  </Link>
                  <Link href="/azure" className={styles.dropdownItem}>
                    <FaMicrosoft className={styles.dropdownIcon} /> Azure
                  </Link>
                </div>
              )}
            </li>
            <li 
              className={`${styles.menuItem} ${showIntegrations ? styles.active : ''}`}
              onMouseEnter={() => handleMouseEnter('integrations')}
              onMouseLeave={() => handleMouseLeave('integrations')}
            >
              <button className={styles.menuButton}>
                <FaPlug className={styles.menuIcon} /> Configurar integrações (Zendesk, HubSpot, Bitrix24, RD Station, Salesforce )
              </button>
              {showIntegrations && (
                <div className={styles.dropdownMenu}>
                  <Link href="/integracao-zendesk" className={styles.dropdownItem}>
                    <SiZendesk className={styles.dropdownIcon} /> Zendesk
                  </Link>
                  <Link href="/integracao-hubspot" className={styles.dropdownItem}>
                    <FaHubspot className={styles.dropdownIcon} /> HubSpot
                  </Link>
                  <Link href="/integracao-bitrix24" className={styles.dropdownItem}>
                    <FaBitbucket className={styles.dropdownIcon} /> Bitrix24
                  </Link>
                  <Link href="/integracao-rd-station" className={styles.dropdownItem}>
                    <FaRss className={styles.dropdownIcon} /> RD Station
                  </Link>
                  <Link href="/integracao-salesforce" className={styles.dropdownItem}>
                    <FaSalesforce className={styles.dropdownIcon} /> Salesforce
                  </Link>                  
                </div>
              )}
            </li>
            <li 
              className={`${styles.menuItem} ${showAIIntegrations ? styles.active : ''}`}
              onMouseEnter={() => handleMouseEnter('ai')}
              onMouseLeave={() => handleMouseLeave('ai')}
            >
              <button className={styles.menuButton}>
                <FaRobot className={styles.menuIcon} /> Integrações de IAs
              </button>
              {showAIIntegrations && (
                <div className={styles.dropdownMenu}>
                  <Link href="/integracao-chatgpt" className={styles.dropdownItem}>
                    <FaRobot className={styles.dropdownIcon} /> ChatGPT
                  </Link>
                  <Link href="/integracao-copilot" className={styles.dropdownItem}>
                    <FaRobot className={styles.dropdownIcon} /> CoPilot
                  </Link>
                  <Link href="/integracao-watson" className={styles.dropdownItem}>
                    <FaRobot className={styles.dropdownIcon} /> IBM Watson
                  </Link>
                  <Link href="/integracao-gemini" className={styles.dropdownItem}>
                    <FaRobot className={styles.dropdownIcon} /> Gemini AI
                  </Link>
                </div>
              )}
            </li>
          </ul>
        </div>
      </div>
      <div className={styles.gridContainer}>
        {renderFeatureSection(
          "Conexões e status das APIs",
          <FaPlug />,
          "Gerenciar e monitorar o status das conexões e das APIs.",
          "Gerenciar",
          "/monitorar-conexoes"
        )}
        {renderFeatureSection(
          "Middleware",
          <FaNetworkWired />,
          "Gerenciar o middleware para processar e integrar dados.",
          "Configurar",
          "/middleware"
        )}
        {renderFeatureSection(
          "Sincronizações",
          <FaSync />,
          "Monitorar e configurar sincronizações de dados entre sistemas.",
          "Monitorar",
          "/sincronizacoes"
        )}
      </div>
    </div>
  );
};

export default Dropdown;
