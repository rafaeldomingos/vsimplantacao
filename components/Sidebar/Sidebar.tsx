import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEthernet } from '@fortawesome/free-solid-svg-icons';

import {
  CalendarIcon as Calendar,
  TableIcon as Table2Icon,
  UserIcon as User2Icon,
  ChartBarIcon as BarChart,
  DocumentTextIcon as FileText,
  DesktopComputerIcon as Monitor,
  ServerIcon,
  CheckIcon,
  LockClosedIcon as LockClosed,
  LockOpenIcon as LockOpen,
  CogIcon,
  LightningBoltIcon,
} from '@heroicons/react/outline';

import { useSidebar } from './use-sidebar';
import { cn } from '@/app/libs/utils';
import LinkItem from './LinkItem';
import { useRouter } from 'next/navigation';

const Sidebar: React.FC = () => {
  const { isSidebarOpen, openSidebar, closeSidebar } = useSidebar((state) => state);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [sidebarShouldOpen, setSidebarShouldOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [userPermissions, setUserPermissions] = useState<any>({});
  const [networkStatus, setNetworkStatus] = useState<'green' | 'yellow' | 'red'>('red');
  const [networkMessage, setNetworkMessage] = useState('');
  const router = useRouter();

  const checkAuthentication = async () => {
    const storedEmail = localStorage.getItem('userEmail');
    const token = "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ";

    if (!storedEmail || !token) {
      setIsAuthenticated(false);
      return;
    }

    try {
      const response = await fetch("https://vsimplantacao.virtualsistemas.com.br/api/user/autenticado", {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
          "x-access-token": token,
        },
        body: JSON.stringify({ email: storedEmail }),
      });

      if (!response.ok) throw new Error(`Erro: ${response.statusText}`);

      const data = await response.json();

      if (data.user.isLoggedIn) {
        setIsAuthenticated(true);
        setUserPermissions(JSON.parse(localStorage.getItem('userData') || '{}'));
      } else {
        setIsAuthenticated(false);
      }
     } catch (error) {
      console.error("Erro ao verificar autenticação:", error);
      setIsAuthenticated(false);
    }
  };
  
  const checkNetwork = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // Timeout de 10 segundos
  
    const startTime = Date.now();
  
    try {
      await fetch('https://www.google.com', {
        mode: 'no-cors',
        cache: 'no-cache',
        signal: controller.signal,
      });
  
      const latency = Date.now() - startTime;
  
      if (latency < 200) {
        setNetworkStatus('green');
        setNetworkMessage('Conexão boa');
      } else if (latency >= 200 && latency < 1000) {
        setNetworkStatus('yellow');
        setNetworkMessage('Lentidão na rede');
      } else {
        setNetworkStatus('red');
        setNetworkMessage('Rede com falha');
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('Falha ao verificar rede:', error.message);
      } else {
        console.error('Falha ao verificar rede:', 'Erro desconhecido');
      }
      setNetworkStatus('red');
      setNetworkMessage('Rede com falha');
    } finally {
      clearTimeout(timeoutId);
    }
  };
  

  useEffect(() => {
    checkAuthentication();
  }, [router]);

  useEffect(() => {
    if (isAuthenticated && isLocked) openSidebar();
  }, [isAuthenticated, isLocked, openSidebar]);

  useEffect(() => {
    checkNetwork();
    const interval = setInterval(checkNetwork, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleMouseEnter = () => {
    if (!isLocked) {
      setSidebarShouldOpen(true);
      openSidebar();
    }
    checkAuthentication();
  };

  const handleMouseLeave = () => {
    if (!isLocked) {
      setSidebarShouldOpen(false);
      closeSidebar();
    }
  };

  const toggleLock = () => {
    setIsLocked((prev) => !prev);
  };

  const networkIconColor = networkStatus === 'green' ? 'text-green-500' :
                           networkStatus === 'yellow' ? 'text-yellow-500' : 'text-red-500';

  return (
    <aside
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        `absolute left-0 top-0 z-9999 flex flex-col overflow-y-hidden bg-black transition-all duration-300 ease-linear dark:bg-boxdark lg:static`,
        {
          'w-14': !isSidebarOpen && !sidebarShouldOpen,
          'w-64': isSidebarOpen || sidebarShouldOpen,
        }
      )}
    >
      <div className="relative flex items-center justify-between gap-2 px-4 py-4">
        <Link className="flex items-center" href="/">
          <Image
            className={`h-5 w-5 rounded-md ${isSidebarOpen || sidebarShouldOpen ? 'block' : 'hidden'}`}
            width={500}
            height={500}
            src="/images/logo/logo-icon.png"
            alt="Logo"
          />
          {(isSidebarOpen || sidebarShouldOpen) && (
            <h1 className="ml-2 justify-center text-md font-semibold text-white">Projetos de TI</h1>
          )}
        </Link>

        <button
          onClick={toggleLock}
          className="text-white text-md p-1 rounded-full hover:bg-gray-700 focus:outline-none absolute right-0 transform -translate-x-1/2"
        >
          {isLocked ? <LockClosed className="h-5 w-5 text-yellow-300" /> : <LockOpen className="h-5 w-5 text-green-500" />}
        </button>
      </div>

      <div className="no-scrollbar flex flex-col overflow-y-auto flex-grow bg-gray-100 dark:bg-gray-800">
  <nav className="flex flex-col justify-center px-1 py-2 h-full">
    <ul className={cn('text-sm flex flex-col gap-3', {
      'items-center': !sidebarShouldOpen && !isSidebarOpen,
    })}>
      {userPermissions.add_proj && (
        <li className="menu-item">
          <LinkItem
            title="Checklist"
            href="/checklist-start"
            icon={CheckIcon}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.updated_user && (
        <li className="menu-item">
          <LinkItem
            title="Cronograma"
            href="/cronograma"
            icon={Calendar}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.add_proj && (
        <li className="menu-item">
          <LinkItem
            title="Pipeline"
            href="/tables"
            icon={Table2Icon}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.add_user && (
        <li className="menu-item">
          <LinkItem
            title="Usuários"
            href="/profile"
            icon={User2Icon}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.chart && (
        <li className="menu-item">
          <LinkItem
            title="Gráficos"
            href="/chart"
            icon={BarChart}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.add_proj && (
        <li className="menu-item">
          <LinkItem
            title="Relatórios"
            href="/reports"
            icon={FileText}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.rel_qtd && (
        <li className="menu-item">
          <LinkItem
            title="Monitor"
            href="/monitoramento"
            icon={Monitor}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.rel_qtd && (
        <li className="menu-item">
          <LinkItem
            title="Integrações"
            href="/integracoes"
            icon={ServerIcon}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.add_proj && (
        <li className="menu-item">
          <LinkItem
            title="DevOps"
            href="/automacao"
            icon={LightningBoltIcon}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
      {userPermissions.add_proj && (
        <li className="menu-item">
          <LinkItem
            title="Configurações"
            href="/configuracoes"
            icon={CogIcon}
            isSidebarOpen={isSidebarOpen}
            disabled={!isAuthenticated}
          />
        </li>
      )}
    </ul>
  </nav>
</div>


      <div className="flex items-flex justify-center p-3 bg-gray-700 text-white">
        <FontAwesomeIcon icon={faEthernet} className={`h-5 w-5 ${networkIconColor}`} />
        {(isSidebarOpen || sidebarShouldOpen) && (
          <span className={`ml-2 text-sm ${networkIconColor}`}>
            {networkMessage}
          </span>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
