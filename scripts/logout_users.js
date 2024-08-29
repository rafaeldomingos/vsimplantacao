const https = require('https');

// Defina o token de acesso
const accessToken = 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ';

// Função para fazer uma requisição HTTPS
function makeRequest(options, data = '') {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });

      res.on('end', () => {
        resolve(JSON.parse(body));
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(data);
    }

    req.end();
  });
}

// Função para buscar todos os usuários
async function fetchAllUsers() {
  const options = {
    hostname: 'vsimplantacao.virtualsistemas.com.br',
    path: '/api/userall',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-access-token': accessToken,
    },
  };

  try {
    return await makeRequest(options);
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    return [];
  }
}

// Função para fazer logout de um usuário
async function logoutUser(email, password) {
  const options = {
    hostname: 'vsimplantacao.virtualsistemas.com.br',
    path: '/api/user/logout',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-access-token': accessToken,
    },
  };

  const data = JSON.stringify({ email, password });

  try {
    await makeRequest(options, data);
    console.log(`Logout bem-sucedido para o usuário: ${email}`);
  } catch (error) {
    console.error(`Erro ao fazer logout para ${email}:`, error);
  }
}

// Função principal para fazer logout de todos os usuários
async function logoutAllUsers() {
  const users = await fetchAllUsers();

  for (const user of users) {
    const { email, password } = user; //

    if (email && password) {
      await logoutUser(email, password);
    } else {
      console.error(`Dados insuficientes para o usuário: ${JSON.stringify(user)}`);
    }
  }
}

// Executa a função de logout para todos os usuários
logoutAllUsers().then(() => {
  console.log('Logout de todos os usuários concluído.');
});
