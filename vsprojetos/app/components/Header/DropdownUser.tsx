import { useEffect, useRef, useState } from 'react';
import Link from "next/link";
import Image from "next/image";
import axios from "axios";

const DropdownUser = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const trigger = useRef<HTMLDivElement>(null);
  const dropdown = useRef<HTMLDivElement>(null);

  // Estado para armazenar o e-mail
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Buscar e-mail do localStorage quando o componente é montado
  useEffect(() => {
    const fetchUserEmail = () => {
      const email = localStorage.getItem('userEmail');
      setUserEmail(email);
    };

    fetchUserEmail(); // monta o e-mail

    // Atualiza verificação se está logado a cada 15s
    const intervalId = setInterval(fetchUserEmail, 15000);
    
    // Limpar intervalo quando o componente desmontar
    return () => clearInterval(intervalId);
  }, []);

  // Fechar ao clicar fora
  useEffect(() => {
    const clickHandler = (event: MouseEvent) => {
      if (
        dropdownOpen &&
        dropdown.current &&
        trigger.current &&
        !dropdown.current.contains(event.target as Node) &&
        !trigger.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  }, [dropdownOpen]);

  // Fechar se a tecla esc for pressionada
  useEffect(() => {
    const keyHandler = (event: KeyboardEvent) => {
      if (dropdownOpen && event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  }, [dropdownOpen]);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const storedEmail = localStorage.getItem('userEmail');
      if (!storedEmail) {
        throw new Error('E-mail não encontrado no localStorage');
      }

      const response = await axios.post(
        'https://vsimplantacao.virtualsistemas.com.br/api/user/logout',
        { email: storedEmail },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ'
          }
        }
      );

      if (response.data.user.isLoggedIn === false) {
        localStorage.removeItem('userEmail');
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');

        window.location.href = '/';
      }
    } catch (error) {
      console.error('Falha no logout:', error);
      alert('Falha no logout. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    const newPassword = prompt('Digite a nova senha:');
    if (!newPassword) return;

    const storedEmail = localStorage.getItem('userEmail');
    if (!storedEmail) {
      console.error('E-mail não encontrado no localStorage durante a mudança de senha');
      alert('E-mail não encontrado. Por favor, faça login novamente.');
      return;
    }

    try {
      const response = await axios.put(
        `https://vsimplantacao.virtualsistemas.com.br/api/user/${storedEmail}/password`,
        {
          email: storedEmail,
          password: newPassword
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ'
          }
        }
      );

      if (response.data.user) {
        alert('Senha atualizada com sucesso.');
      }
    } catch (error) {
      console.error('Falha ao alterar a senha:', error);
      alert('Falha ao alterar a senha. Por favor, tente novamente.');
    }
  };

  return (
    <div className="relative">
      <div
        ref={trigger}
        onClick={() => setDropdownOpen(prev => !prev)}
        className="flex items-center cursor-pointer"
      >
        <span className="hidden text-right lg:block">
          <span className="block text-sm font-medium text-gray-400 dark:text-gray-200">
            {userEmail || 'Usuário'}
          </span>
          <span className="block text-xs text-gray-300 dark:text-gray-400">
            Operador
          </span>
        </span>
        <span className="h-12 w-12 rounded-full overflow-hidden">
          <Image
            className="rounded-full"
            width={112}
            height={112}
            src="/images/sadmanshakib.jpg"
            alt="Usuário"
          />
        </span>
        <svg
          className="hidden fill-current sm:block ml-2"
          width="12"
          height="8"
          viewBox="0 0 12 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M0.410765 0.910734C0.736202 0.585297 1.26384 0.585297 1.58928 0.910734L6.00002 5.32148L10.4108 0.910734C10.7362 0.585297 11.2638 0.585297 11.5893 0.910734C11.9147 1.23617 11.9147 1.76381 11.5893 2.08924L6.58928 7.08924C6.26384 7.41468 5.7362 7.41468 5.41077 7.08924L0.410765 2.08924C0.0853277 1.76381 0.0853277 1.23617 0.410765 0.910734Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Menu Suspenso */}
      <div
        ref={dropdown}
        className={`absolute right-0 mt-2 w-64 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg transition-transform transform ${
          dropdownOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        style={{ transformOrigin: 'top right' }}
      >
        <ul className="flex flex-col py-2">
          <li>
            <button
              onClick={handleChangePassword}
              className="flex items-center p-4 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 w-full text-left"
            >
              <svg
                className="w-5 h-5 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 11c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 14c-3.313 0-6 2.687-6 6s2.687 6 6 6 6-2.687 6-6-2.687-6-6-6z"
                />
              </svg>
              Mudar senha
            </button>
          </li>
          <li>
            <button
              onClick={handleLogout}
              className="flex items-center p-4 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 w-full text-left"
            >
              {loading ? (
                <span>Carregando...</span>
              ) : (
                <>
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 16l4-4m0 0l-4-4m4 4H3m14-4l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                  Sair
                </>
              )}
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default DropdownUser;
