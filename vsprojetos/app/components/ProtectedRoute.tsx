// components/ProtectedRoute.tsx
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const storedEmail = localStorage.getItem('userEmail');
      if (!storedEmail) {
        setIsAuthenticated(false);
        router.push('/'); // Redireciona para a página de login se não estiver autenticado
        return;
      }

      try {
        const response = await fetch('https://vsimplantacao.virtualsistemas.com.br/api/user/autenticado', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
          },
          body: JSON.stringify({ email: storedEmail }),
        });

        const data = await response.json();

        if (data.user.isLoggedIn) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          router.push('/'); // Redireciona para a página de login se não estiver autenticado
        }
      } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        setIsAuthenticated(false);
        router.push('/'); // Redireciona para a página de login se não estiver autenticado
      }
    };

    checkAuth();
  }, [router]);

  if (!isAuthenticated) {
    return <p>Verificando autenticação...</p>; // Pode mostrar um loader ou uma mensagem enquanto verifica a autenticação
  }

  return <>{children}</>;
};

export default ProtectedRoute;
