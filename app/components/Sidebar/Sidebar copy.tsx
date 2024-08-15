import React, { useEffect, useState } from "react";
import Link from 'next/link';
import Image from 'next/image';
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
  LockOpenIcon as LockOpen
} from '@heroicons/react/outline';
import { useSidebar } from './use-sidebar';
import { cn } from '@/app/libs/utils';
import LinkItem from './LinkItem';
import { useRouter } from 'next/navigation';

interface SidebarProps {}

const Sidebar: React.FC<SidebarProps> = () => {
  const { isSidebarOpen, openSidebar, closeSidebar } = useSidebar((state) => state);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [sidebarShouldOpen, setSidebarShouldOpen] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false); // Estado para o cadeado
  const [userPermissions, setUserPermissions] = useState<any>({});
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
          "x-access-token": token
        },
        body: JSON.stringify({ email: storedEmail })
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

  useEffect(() => {
    checkAuthentication();
  }, [router]);

  useEffect(() => {
    if (isAuthenticated && isLocked) {
      openSidebar();
    }
  }, [isAuthenticated, isLocked, openSidebar]);

  const handleMouseEnter = () => {
    if (!isLocked) {
      setSidebarShouldOpen(true);
      openSidebar();
    }
    checkAuthentication(); // Verifica a autenticação quando o mouse passa
  };

  const handleMouseLeave = () => {
    if (!isLocked) {
      setSidebarShouldOpen(false);
      closeSidebar();
    }
  };

  const toggleLock = () => {
    setIsLocked(prev => !prev);
  };

  return (
    <aside
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        `absolute left-0 top-0 z-9999 flex flex-col overflow-y-hidden bg-black duration-300 ease-linear dark:bg-boxdark lg:static`,
        {
          'w-15': !isSidebarOpen && !sidebarShouldOpen,
          'w-65': isSidebarOpen || sidebarShouldOpen,
        }
      )}
    >
      <div className="relative flex items-center justify-between gap-2 px-6 py-5 lg:py-6">
        <Link className="flex items-center justify-center" href="/">
          <Image
            className={`h-6 w-6 rounded-md ${isSidebarOpen || sidebarShouldOpen ? 'block' : 'hidden'}`}
            width={500}
            height={500}
            src="/images/logo/logo-icon.png"
            alt="Logo"
          />
          {(isSidebarOpen || sidebarShouldOpen) && (
            <h1 className="ml-2 text-lg font-semibold text-white">
              VsImplantação
            </h1>
          )}
        </Link>

        {/* Ícone de Cadeado */}
        <button
          onClick={toggleLock}
          className="text-white ml-auto p-2 rounded-full hover:bg-gray-700 focus:outline-none absolute right-0 transform -translate-x-1/2"
        >
          {isLocked ? (
            <LockClosed className="h-6 w-6" />
          ) : (
            <LockOpen className="h-6 w-6" />
          )}
        </button>
      </div>

      <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear flex-grow">
        <nav className="flex flex-col justify-center px-4 py-4 lg:px-6 h-full">
          <ul
            className={cn('flex flex-col gap-4', {
              'items-center justify-center':  !sidebarShouldOpen && !isSidebarOpen,
            })}
          >
            {userPermissions.add_user && (
              <li>
                <LinkItem
                  title="Checklist comercial"
                  href="/checklist-start"
                  icon={CheckIcon}
                  isSidebarOpen={isSidebarOpen}
                  disabled={!isAuthenticated}
                />
              </li>
            )}
            
            {userPermissions.updated_user && (
              <li>
                <LinkItem
                  title="Cronograma"
                  href="/calendar"
                  icon={Calendar}
                  isSidebarOpen={isSidebarOpen}
                  disabled={!isAuthenticated}
                />
              </li>
            )}
            
            {userPermissions.add_proj && (
              <li>
                <LinkItem
                  title="Pipeline/Projetos"
                  href="/tables"
                  icon={Table2Icon}
                  isSidebarOpen={isSidebarOpen}
                  disabled={!isAuthenticated}
                />
              </li>
            )}
            
            {userPermissions.del_user && (
              <li>
                <LinkItem
                  title="Usuários e permissões"
                  href="/profile"
                  icon={User2Icon}
                  isSidebarOpen={isSidebarOpen}
                  disabled={!isAuthenticated}
                />
              </li>
            )}
            
            {userPermissions.chart && (
              <li>
                <LinkItem
                  title="Gráficos"
                  href="/chart"
                  icon={BarChart}
                  isSidebarOpen={isSidebarOpen}
                  disabled={!isAuthenticated}
                />
              </li>
            )}
            
            {userPermissions.rel_fechados && (
              <li>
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
              <li>
                <LinkItem
                  title="Status do sistema"
                  href="/monitoramento"
                  icon={Monitor}
                  isSidebarOpen={isSidebarOpen}
                  disabled={!isAuthenticated}
                />
              </li>
            )}
            
            {userPermissions.pipeline && (
              <li>
                <LinkItem
                  title="Deploy"
                  href="/deploy"
                  icon={ServerIcon}
                  isSidebarOpen={isSidebarOpen}
                  disabled={!isAuthenticated}
                />
              </li>
            )}
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
