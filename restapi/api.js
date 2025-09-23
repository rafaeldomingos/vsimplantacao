const express = require('express');
const { exec } = require('child_process');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const PDFDocument = require('pdfkit');
const { pipeline, PassThrough } = require('stream');
const swaggerUi = require('swagger-ui-express');
const swaggerFile = require('./swagger-prod.json');
const bodyParser = require('body-parser');
const cors = require('cors');
const os = require('os');
const checkDiskSpace = require('check-disk-space').default;
const redis = require('redis');
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');
const fetch = require('node-fetch');
const multer = require('multer');
const path = require('path');
const xlsx = require('node-xlsx').default;
const fs = require('fs');
const app = express();
const portApi = 4001;

// Importa o Sequelize e os modelos do arquivo database.js
const { sequelize, Configuracao, Projeto, Usuario, FormularioVsPhone } = require('./models/database');
const {updateSituacao} = require('./config/sync_omnia');




// Verifica se a conexão com o banco de dados está funcionando (opcional)
sequelize.authenticate()
  .then(() => {
    console.log('Conexão com o banco de dados estabelecida com sucesso.');
  })
  .catch(err => {
    console.error('Erro ao conectar com o banco de dados:', err);
  });


// Token API Auth estático (header auth param: x-access-token)
const staticToken = 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ';
const { createClient } = require('redis');

const redisClient = createClient({
  url: 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));
(async () => {
  await redisClient.connect();
})();

async function saveToRedis(key, value) {
  await redisClient.set(key, JSON.stringify(value));
}

async function getFromRedis(key) {
  const data = await redisClient.get(key);
  return JSON.parse(data);
}

const pool = new Pool({
  user: 'virtual',
  host: 'localhost',
  database: 'vsimplantacao',
  password: 'virtual',
  port: 5432,
});

// Adiciona scripts iniciais se nao existirem:
const { execSync } = require('child_process');
const crontabEntries = [
  '# Atualiza situacao para atrasado, se exceder o vencimento padrao do projeto.\n0 0 * * * /projetos/vsimplantacao/scripts/vencimentoProj.js 2>&1',
  '# Sincroniza dados com o Omnia\n* * * * * /projetos/vsimplantacao/scripts/sync_omnia.js',
  '# Sincronizar dados com Omnia (com log)\n#* * * * * /usr/sbin/sync_omnia.js >> /var/log/vsprojetos/sync_omnia.log 2>&1'
];

function getCurrentCrontab() {
  try {
    return execSync('crontab -l').toString();
  } catch (error) {
    // Se `crontab -l` falhar, significa que não há crontab existente
    return '';
  }
}

function addCrontabEntry(entry) {
  execSync(`(crontab -l; echo "${entry}") | crontab -`);
}

const currentCrontab = getCurrentCrontab();

crontabEntries.forEach(entry => {
  if (!currentCrontab.includes(entry)) {
    addCrontabEntry(entry);
    console.log(`Adicionado ao crontab: ${entry}`);
  } else {

  }
});

app.use(express.json());
app.use(bodyParser.json());
app.use(cors());
app.use('/api/doc', swaggerUi.serve, swaggerUi.setup(swaggerFile));

// Valoda token de autenticação 'x-access-token'
function verifyStaticToken(req, res, next) {
  const token = req.headers['x-access-token'];
  if (!token || token !== staticToken) {
    return res.status(401).send({ auth: false, message: '[API-key]: Token inválido ou não fornecido!' });
  }
  next();
}

// Função para salvar dados no Redis
function saveToRedis(key, value) {
  redisClient.set(key, JSON.stringify(value), 'EX', 43200); // Expiração de 12 horas
}
function getFromRedis(key, timeout = 10000) {  // Aumentar o timeout para 10 segundos
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      console.error(`Timeout ao recuperar dados do Redis para a chave ${key}`);
      reject(new Error('Timeout ao recuperar dados do Redis'));
    }, timeout);

    redisClient.get(key, (err, data) => {
      clearTimeout(timeoutId);
      if (err) {
        console.error(`Erro ao buscar dados do Redis para a chave ${key}:`, err);
        return reject(err);
      }
      if (!data) {
        console.info(`Nenhum dado encontrado no Redis para a chave ${key}`);
        return resolve(null);
      }
      try {
        resolve(JSON.parse(data));
      } catch (parseError) {
        console.error(`Erro ao parsear dados do Redis para a chave ${key}:`, parseError);
        reject(parseError);
      }
    });
  });
};

// Função para gerar o PDF
const request = require('request');
const generatePDF = (data) => {
  const doc = new PDFDocument();

  // URL do logo externo e URL do Vsgroup de destino para o hyperlink
  const logoUrl = 'http://vsgroup.com.br/wp-content/uploads/2023/09/logo-vsgroup-oficial-02-1-3.png';
  const redirectUrl = 'https://vsgroup.com.br'; // URL para redirecionar ao clicar no logo

  // Carregar a imagem do logo a partir da URL
  request({ url: logoUrl, encoding: null }, (err, res, body) => {
    if (err) {
      console.error('Erro ao carregar o logo:', err);
    } else {
      // Adicionar o logo ao PDF
      const originalWidth = 150;
      const originalHeight = 150;
      const logoWidth = originalWidth * 0.7; // Tmanho do logo
      const logoHeight = originalHeight * 0.7;
      const x = 50; // Posição à esquerda
      const y = 50;

      doc.image(body, x, y, { fit: [logoWidth, logoHeight] });

      // Adicionar hyperlink sobre o logo
      doc.link(x, y, logoWidth, logoHeight, redirectUrl);

      doc.moveDown(4);

      // Estilizando o documento
      doc.fontSize(18).text('Checklist do Projeto', { align: 'center', underline: true });
      doc.moveDown(2);

      // Mapa de nomes amigáveis dos campos json para o pdf
      const fieldNames = {
        numero_telefone_whatsapp: 'Número de Telefone WhatsApp',
        tipo_integracao_whatsapp: 'Tipo de Integração WhatsApp',
        fluxo_bot: 'Fluxo Bot',
        informacoes_usuarios_omnia: 'Informações Usuários Omnia',
        email_triagem: 'E-mail de Triagem',
        senha_email: 'Senha do E-mail',
        usuario_email: 'Usuário do E-mail',
        servidor_entrada_imap: 'Servidor de Entrada IMAP',
        imap_port: 'Porta IMAP',
        servidor_smtp: 'Servidor SMTP',
        smtp_port: 'Porta SMTP',
        pg_facebook: 'Facebook Página',
        id_pg_facebook: 'ID da Página Facebook',
        pg_instagram: 'Instagram Página',
        id_instagram: 'ID da Página Instagram',
        url_vsphone: 'URL Vsphone',
        informacoes_bot: 'Informações do Bot',
        motivos_encerramento_comercial: 'Motivos Encerramento Comercial',
        motivos_encerramento: 'Motivos Encerramento',
        etapas_funil_comercial: 'Etapas Funil Comercial',
        etapas_funil_financeiro: 'Etapas Funil Financeiro',
        automacao: 'Automação',
        informacoes_usuarios_versatil: 'Informações Usuários Versatil',
        etapas_funil_esteira: 'Etapas Funil Esteira',
        vsphone_comercial_vsgroup: 'Comercial VSGroup',
        vsphone_range_ramais: 'Ramal ou Range de Ramais',
        vsphone_modulos: 'Módulos Vsphone',
        vsphone_ambiente: 'Ambiente de Implantação',
        vsphone_qtd_ramais: 'Quantidade de Ramais',
        vsphone_tipo_tronco: 'Tipo de Tronco',
        vsphone_tipo_sinalizacao: 'Tipos de Sinalização',
        vsphone_qtd_canais: 'Quantidade de Canais',
        vsphone_tipo_device: 'Tipos de Client SIP',
        vsphone_portabilidade: 'Portabilidade',
        vsphone_numeros_portados: 'Números de Portabilidade',
        vsphone_usuarios: 'Usuários Vsphone',
        vsphone_horario_funcionamento: 'Horário de Atendimento',
        vsphone_parametros_tempo_atendimento: 'Parâmetros de Tempo de Atendimento',
        vsphone_outras_informacoes: 'Outras Informações',
        vsphone_fluxo_miro_url: 'Fluxo MIRO URL'
      };

      // Iterando sobre os dados do JSON
      Object.entries(data).forEach(([key, value]) => {
        const displayName = fieldNames[key] || key; // Usar o nome amigável se disponível, caso contrário, usar a chave original

        // Verifica se o campo deve ter a quebra de linha nos e-mails
        const emailFields = ['informacoes_usuarios_versatil', 'vsphone_usuarios', 'informacoes_usuarios_omnia'];

        // Quebra de linha após cada e-mail para os campos especificados
        if (emailFields.includes(key)) {
          value = value.split(' ').map(item => {
            if (item.includes('@')) {
              return `\n${item}\n`; // Quebrar linha antes e depois de cada e-mail
            }
            return item;
          }).join(' ');
        }

        // Adicionando os campos ao documento
        doc.fontSize(14).font('Helvetica-Bold').text(`${displayName}:`, { continued: true });
        doc.font('Helvetica').text(` ${value}`, { align: 'justify' });
        doc.moveDown();
      });

      doc.end();
    }
  });

  return doc;
};

// Criação das tabelas de projetos, usuários e formulários (se não existirem)
/*
async function createTables() {
  try {

    const createConfTableQuery = `
    CREATE TABLE IF NOT EXISTS configuracoes (
    id SERIAL PRIMARY KEY,
    nome_sistema VARCHAR(255) NOT NULL,
    idioma VARCHAR(50) DEFAULT 'Português',
    fuso_horario VARCHAR(50) DEFAULT 'UTC',
    dias_vencimento INT DEFAULT 30,
    dias_tolerancia INT DEFAULT 5,
    prioridades TEXT[], -- Array de strings
    templates_projeto TEXT[], -- Array de strings
    campos_personalizados TEXT[], -- Array de strings
    estados_tarefa TEXT[], -- Array de strings
    notificacoes BOOLEAN DEFAULT TRUE,
    alertas BOOLEAN DEFAULT TRUE,
    integracoes JSONB, -- JSON para armazenar as integrações
    automacao JSONB, -- JSON para armazenar as configurações de automação
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;

    const createProjTableQuery = `
      CREATE TABLE IF NOT EXISTS projetos (
        cnpj character varying(20) COLLATE pg_catalog."default" NOT NULL,
        cliente character varying(255) COLLATE pg_catalog."default",
        projeto character varying(255) COLLATE pg_catalog."default",
        tel1 character varying(255) COLLATE pg_catalog."default",
        tel2 character varying(255) COLLATE pg_catalog."default",
        email1 character varying(255) COLLATE pg_catalog."default",
        email2 character varying(255) COLLATE pg_catalog."default",
        contato1 character varying(255) COLLATE pg_catalog."default",
        contato2 character varying(255) COLLATE pg_catalog."default",
        logradouro character varying(255) COLLATE pg_catalog."default",
        cidade_uf character varying(255) COLLATE pg_catalog."default",
        atividade character varying(255) COLLATE pg_catalog."default",
        protocolo_vsomnia character varying(255) COLLATE pg_catalog."default",
        situacao integer DEFAULT 1,
        data_cadastro date DEFAULT now(),
        data_ini date,
        data_fim date,
        form_json jsonb,
        url_download text,
        CONSTRAINT projetos_pkey PRIMARY KEY (cnpj)
    );
  `;

    const createUserTableQuery = `
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      add_user BOOLEAN NOT NULL DEFAULT false,
      del_user BOOLEAN NOT NULL DEFAULT false,
      updated_user BOOLEAN NOT NULL DEFAULT false,
      add_proj BOOLEAN NOT NULL DEFAULT false,
      update_proj BOOLEAN NOT NULL DEFAULT false,
      status_proj BOOLEAN NOT NULL DEFAULT false,
      change_pass BOOLEAN NOT NULL DEFAULT false,
      rel_fechados BOOLEAN NOT NULL DEFAULT false,
      rel_qtd BOOLEAN NOT NULL DEFAULT false,
      rel_envio BOOLEAN NOT NULL DEFAULT false,
      alerta_atraso BOOLEAN NOT NULL DEFAULT false,
      alerta_atividade BOOLEAN NOT NULL DEFAULT false,
      pipeline BOOLEAN NOT NULL DEFAULT false,
      chart BOOLEAN NOT NULL DEFAULT false
    );
  `;

    const createFormsTableQuery = `
  CREATE TABLE IF NOT EXISTS formulario_vsphone (
    id SERIAL PRIMARY KEY,
    vsphone_comercial_vsgroup TEXT,
    vsphone_range_ramais TEXT,
    vsphone_modulos TEXT,
    vsphone_qtd_ramais INTEGER,
    vsphone_tipo_servidor TEXT,
    vsphone_tipo_tronco TEXT,
    vsphone_tipo_sinalizacao TEXT,
    vsphone_ura TEXT,
    vsphone_descricao_ura TEXT,
    vsphone_horario_funcionamento_ura TEXT,
    vsphone_operadora TEXT,
    vsphone_sinalizacao TEXT,
    vsphone_qtd_canais INTEGER,
    vsphone_tipo_chamada TEXT,
    vsphone_tipo_device TEXT,
    vsphone_portabilidade TEXT,
    vsphone_numeros_portados TEXT,
    vsphone_usuarios TEXT,
    vsphone_outras_informacoes TEXT,
    vsphone_contato_tecnico TEXT,
    vsphone_contato_principal TEXT,
    vsphone_ambiente TEXT,
    vsphone_ramal_nome_operador_fila TEXT,
    vsphone_parametros_tempo_atendimento TEXT,
    vsphone_horario_funcionamento TEXT,
    vsphone_url_fluxo TEXT
  );

  CREATE TABLE IF NOT EXISTS formulario_omnia (
    id SERIAL PRIMARY KEY,
    vsomnia_numero_telefone_whatsapp TEXT,
    vsomnia_tipo_integracao_whatsapp TEXT,
    vsomnia_email_triagem TEXT,
    vsomnia_senha_email TEXT,
    vsomnia_servidor_entrada_imap TEXT,
    vsomnia_imap_port INTEGER,
    vsomnia_servidor_smtp TEXT,
    vsomnia_integracao_email TEXT,
    vsomnia_smtp_port INTEGER,
    vsomnia_pg_instagram TEXT,
    vsomnia_pg_facebook TEXT,
    vsomnia_id_pg_facebook TEXT,
    vsomnia_fluxo_bot TEXT,
    vsomnia_usuario_email TEXT,
    vsomnia_url_vsphone TEXT,
    vsomnia_informacoes_bot TEXT,
    vsomnia_integracao_email_omina TEXT,
    vsomnia_conta_email_atendimento TEXT,
    vsomnia_motivos_encerramento_comercial TEXT,
    vsomnia_motivos_encerramento TEXT,
    vsomnia_etapas_funil_comercial TEXT,
    vsomnia_etapas_funil_financeiro TEXT,
    vsomnia_automacao TEXT
  );

  CREATE TABLE IF NOT EXISTS formulario_gestao (
    id SERIAL PRIMARY KEY,
    gestao_mailing TEXT,
    gestao_informacoes_usuarios_versatil TEXT,
    gestao_etapas_funil_esteira TEXT
  );

  CREATE TABLE IF NOT EXISTS formulario_versatil (
    id SERIAL PRIMARY KEY,
    versatil_mailing TEXT,
    versil_informacoes_usuarios_versatil TEXT,
    versil_etapas_funil_esteira TEXT
  );
`;
    await pool.query(createProjTableQuery);
    await pool.query(createConfTableQuery);
    await pool.query(createUserTableQuery);
    await pool.query(createFormsTableQuery);
    console.log('Sistema pronto! Tabelas obrigatórias criadas. Aguardando conexões...');
  } catch (err) {
    console.error('Falha ao criar tabelas obrigatórias!', err);
  }
}
createTables(); // Executa função que cria tabelas "default"
*/
// Função para validar senha do usuário
/*
async function validatePassword(username, password) {
  try {
    const query = 'SELECT * FROM usuarios WHERE email = $1;';
    const { rows } = await pool.query(query, [username]);
    if (rows.length === 0) {
      return false;
    }
    const user = rows[0];
    const isValid = await bcrypt.compare(password, user.password);
    return isValid;
  } catch (err) {
    console.error('Erro ao validar senha:', err);
    return false;
  }
}
*/
// Função para validar senha do usuário usando Sequelize
async function validatePassword(username, password) {
  try {
    // Busca o usuário pelo nome de usuário (ou email) usando Sequelize
    const user = await Usuario.findOne({ where: { email: username } });

    // Se o usuário não for encontrado, retorna false
    if (!user) {
      return false;
    }

    // Compara a senha fornecida com a senha armazenada usando bcrypt
    const isValid = await bcrypt.compare(password, user.password);

    // Retorna o resultado da validação da senha
    return isValid;
  } catch (err) {
    console.error('Erro ao validar senha:', err);
    return false;
  }
}




// Função para determinar o risco com base no uso percentual
const determineRisk = (usagePercent) => {
  if (usagePercent < 50) {
    return 'BAIXO';
  } else if (usagePercent >= 50 && usagePercent < 80) {
    return 'MÉDIO';
  } else {
    return 'ALTO';
  }
};

// Função para calcular o uso percentual da CPU
const calculateCpuUsagePercent = (cpuTimes) => {
  const total = cpuTimes.user + cpuTimes.nice + cpuTimes.sys + cpuTimes.idle + cpuTimes.irq;
  const used = total - cpuTimes.idle;
  return ((used / total) * 100).toFixed(2);
};

// Endpoint para envio de e-mail
app.post('/api/send-email', async (req, res) => {
  const { cliente, to, subject, text } = req.body;

  if (!cliente || !to || !subject || !text) {
    return res.status(400).json({ message: 'O cliente, destinatário, assunto e texto são obrigatórios.' });
  }

  try {
    // transporte SMTP AWS Virtual
    const transporter = nodemailer.createTransport({
      host: 'email-smtp.us-east-1.amazonaws.com',
      port: 587,
      secure: false, // 'true' se for SSL/TLS
      auth: {
        user: 'AKIA47CRWTYJ6ASEIEE5',
        pass: 'BITWOjqXg76Eg/zKlExfQr7Xmlm3iQm7SZ1+kDHs1/T4'
      }
    });

    // corpo da mensagem
    const message = {
      from: process.env.EMAIL_FROM || 'no-reply@vsgroup.com.br',
      to: to,
      subject: subject,
      html: `
    <!DOCTYPE html>
<html lang="pt-br">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
    <style>
      body {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        margin: 0;
        padding: 0;
        background-color: #f2f2f2;
        color: #333;
      }
      .container {
        max-width: 800px;
        margin: 40px auto;
        padding: 25px;
        background-color: #fff;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      }
      .header {
        background-color: #0056b3;
        color: #fff;
        padding: 20px;
        text-align: center;
        border-radius: 8px 8px 0 0;
        font-size: 1.5em;
        font-weight: bold;
      }
      .content {
        margin: 30px 0;
        line-height: 1.6;
        font-size: 1em;
      }
      .content p {
        margin: 0 0 20px;
      }
      .footer {
        font-size: 0.9em;
        color: #777;
        text-align: center;
        padding: 15px 0;
        border-top: 1px solid #ddd;
        margin-top: 30px;
      }
      .footer a {
        color: #0056b3;
        text-decoration: none;
        font-weight: bold;
      }
      .footer a:hover {
        text-decoration: underline;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        ${subject}
      </div>
      <div class="content">
        <p>Prezado(a),</p>
        <p>${text}</p>
        <p>Atenciosamente,<br>Equipe de Implantação de Produtos VSGroup</p>
      </div>
      <div class="footer">
        <p>Em caso de dúvidas ou necessidade de auxílio adicional, entre em contato com a equipe de implantação.</p>
        <p>© ${new Date().getFullYear()} VSGroup. Todos os direitos reservados.</p>
      </div>
    </div>
  </body>
</html>`
    };
    // Enviar e-mail
    await transporter.sendMail(message);

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Erro ao enviar e-mail:', error);
    return res.status(500).json({ success: false, message: 'Erro ao enviar e-mail.' });
  }
});

/*
// Endpoint para gerar e retornar o PDF
app.get('/api/generate-pdf/:cnpj', async (req, res) => {
  const { cnpj } = req.params;

  try {
    // Buscar dados do projeto no banco de dados
    const query = 'SELECT form_json FROM projetos WHERE cnpj = $1;';
    const { rows } = await pool.query(query, [cnpj]);

    if (rows.length === 0) {
      return res.status(404).send('Projeto não encontrado.');
    }

    const jsonData = rows[0].form_json;

    // Verificar se jsonData é um objeto ou string JSON e fazer a conversão se necessário
    let data;
    if (typeof jsonData === 'string') {
      data = JSON.parse(jsonData);
    } else {
      data = jsonData;
    }

    // Gerar PDF com os dados
    const pdfDoc = generatePDF(data);

    // Definir o cabeçalho de resposta para PDF
    res.setHeader('Content-Disposition', 'attachment; filename=projeto.pdf');
    res.setHeader('Content-Type', 'application/pdf');

    // Enviar o PDF como resposta
    const passThrough = new PassThrough();
    pipeline(pdfDoc, passThrough, (err) => {
      if (err) {
        console.error('Pipeline falhou.', err);
        res.status(500).send('Erro ao gerar o PDF.');
      }
    });

    passThrough.pipe(res);

  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao gerar o PDF.');
  }
});
*/
// Endpoint para gerar e retornar o PDF
app.get('/api/generate-pdf/:cnpj', async (req, res) => {
  const { cnpj } = req.params;

  try {
    // Buscar dados do projeto no banco de dados usando Sequelize
    const projeto = await Projeto.findOne({
      where: { cnpj },
      attributes: ['form_json'] // Buscando apenas o campo 'form_json'
    });

    // Verifica se o projeto foi encontrado
    if (!projeto) {
      return res.status(404).send('Projeto não encontrado.');
    }

    const jsonData = projeto.form_json;

    // Verificar se jsonData é um objeto ou string JSON e fazer a conversão se necessário
    let data;
    if (typeof jsonData === 'string') {
      data = JSON.parse(jsonData);
    } else {
      data = jsonData;
    }

    // Gerar PDF com os dados
    const pdfDoc = generatePDF(data);

    // Definir o cabeçalho de resposta para PDF
    res.setHeader('Content-Disposition', 'attachment; filename=projeto.pdf');
    res.setHeader('Content-Type', 'application/pdf');

    // Enviar o PDF como resposta
    const passThrough = new PassThrough();
    pipeline(pdfDoc, passThrough, (err) => {
      if (err) {
        console.error('Pipeline falhou.', err);
        res.status(500).send('Erro ao gerar o PDF.');
      }
    });

    passThrough.pipe(res);

  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao gerar o PDF.');
  }
});

/*
// -------------- Rota de configuracoes
app.post('/api/configuracoes', async (req, res) => {
  const {
    nome_sistema,
    idioma,
    fuso_horario,
    dias_vencimento,
    dias_tolerancia,
    prioridades,
    templates_projeto,
    campos_personalizados,
    estados_tarefa,
    notificacoes,
    alertas,
    integracoes,
    automacao
  } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO configuracoes (
        nome_sistema, idioma, fuso_horario, dias_vencimento, dias_tolerancia, 
        prioridades, templates_projeto, campos_personalizados, estados_tarefa, 
        notificacoes, alertas, integracoes, automacao
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13
      ) RETURNING *`,
      [
        nome_sistema, idioma, fuso_horario, dias_vencimento, dias_tolerancia,
        prioridades, templates_projeto, campos_personalizados, estados_tarefa,
        notificacoes, alertas, integracoes, automacao
      ]
    );

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao salvar configurações:', error);
    res.status(500).json({ error: 'Erro ao salvar configurações' });
  }
});
*/

// -------------- Rota de configuracoes
app.post('/api/configuracoes', async (req, res) => {
  const {
    nome_sistema,
    idioma,
    fuso_horario,
    dias_vencimento,
    dias_tolerancia,
    prioridades,
    templates_projeto,
    campos_personalizados,
    estados_tarefa,
    notificacoes,
    alertas,
    integracoes,
    automacao
  } = req.body;

  try {
    // Criar nova configuração usando Sequelize
    const newConfig = await Configuracao.create({
      nome_sistema,
      idioma,
      fuso_horario,
      dias_vencimento,
      dias_tolerancia,
      prioridades,
      templates_projeto,
      campos_personalizados,
      estados_tarefa,
      notificacoes,
      alertas,
      integracoes,
      automacao
    });

    // Retorna a nova configuração criada
    res.status(200).json(newConfig);
  } catch (error) {
    console.error('Erro ao salvar configurações:', error);
    res.status(500).json({ error: 'Erro ao salvar configurações' });
  }
});



// --------------- Rota para subir foto
// Configuração do multer para armazenamento de arquivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const email = req.body.email; // E-mail fornecido para identificar o usuário
    if (!email) {
      return cb(new Error('E-mail não fornecido.'));
    }

    // Cria um diretório baseado no e-mail do usuário se não existir
    const userDir = path.join(__dirname, 'uploads', email);
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }

    cb(null, userDir); // Define o diretório onde o arquivo será armazenado
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `profile-picture${ext}`); // Define um nome fixo para a foto
  }
});

const upload = multer({ storage });

// Middleware para análise do corpo da requisição
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Endpoint para upload de foto
app.post('/api/user/photo', upload.single('photo'), (req, res) => {
  try {
    const file = req.file;
    const email = req.body.email; // E-mail enviado junto com o arquivo

    if (!file || !email) {
      return res.status(400).json({ success: false, message: 'Nenhuma foto ou e-mail fornecido.' });
    }

    // Caminho completo para o arquivo da foto
    const photoUrl = `/uploads/${email}/profile-picture${path.extname(file.originalname)}`;

    res.status(200).json({ success: true, photoUrl });
  } catch (error) {
    console.error('Erro ao atualizar foto:', error);
    res.status(500).json({ success: false, message: 'Erro ao atualizar foto.' });
  }
});

// -------------- Rota para autenticação do usuário (METODO: POST)
app.post('/api/user/auth', async (req, res) => {
  try {
    const { email, password } = req.body;
    const isValid = await validatePassword(email, password);
    if (!isValid) {
      return res.status(401).send({ auth: false, message: 'Usuário ou senha inválidos!' });
    }
    const token = jwt.sign({ id: email }, staticToken, { expiresIn: 86400 }); // Token expira em 24 horas
    res.status(200).send({ auth: true, token: token });
  } catch (err) {
    console.error('Erro na autenticação:', err);
    res.status(500).send('Erro na autenticação.');
  }
});

// -------------- Endpoint para login e armazenamento de e-mail
/*
app.post('/api/user/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'E-mail e senha sÃ£o obrigatÃ³rios.' });
  }

  try {
    
    const query = 'SELECT * FROM usuarios WHERE email = $1;';
    const { rows } = await pool.query(query, [email]);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'E-mail ou senha invÃ¡lidos.' });
    }

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (validPassword) {
      const userSession = { email, isLoggedIn: true, ...user };

      // Remove a senha do objeto userSession antes de armazenÃ¡-lo e enviÃ¡-lo na resposta
      delete userSession.password;

      await redisClient.set(email, JSON.stringify(userSession));
      return res.status(200).json({ message: 'UsuÃ¡rio autenticado com sucesso.', user: userSession });
    } else {
      return res.status(401).json({ message: 'E-mail ou senha invÃ¡lidos.' });
    }
  } catch (error) {
    console.error('Erro ao autenticar usuÃ¡rio:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});
*/
app.post('/api/user/login', async (req, res) => {
  const { email, password } = req.body;

  // Verifica se o email e senha foram fornecidos
  if (!email || !password) {
    return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
  }

  try {
    // Usa Sequelize para buscar o usuário pelo email
    const user = await Usuario.findOne({ where: { email } });

    // Verifica se o usuário foi encontrado
    if (!user) {
      return res.status(401).json({ message: 'E-mail ou senha inválidos.' });
    }

    // Verifica se a senha fornecida é válida
    const validPassword = await bcrypt.compare(password, user.password);

    if (validPassword) {
      // Cria a sessão do usuário sem a senha
      const userSession = { email, isLoggedIn: true, ...user.toJSON() };

      // Remove a senha do objeto userSession antes de armazená-lo e enviá-lo na resposta
      delete userSession.password;

      // Armazena a sessão do usuário no Redis
      await redisClient.set(email, JSON.stringify(userSession));

      // Retorna a sessão do usuário como resposta
      return res.status(200).json({ message: 'Usuário autenticado com sucesso.', user: userSession });
    } else {
      return res.status(401).json({ message: 'E-mail ou senha inválidos.' });
    }
  } catch (error) {
    console.error('Erro ao autenticar usuário:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

// -------------- Endpoint para logout
app.post('/api/user/logout', verifyStaticToken, async (req, res) => {
  const { email } = req.body;
  console.log('Logout request received', { email });

  // Verificar se o email estÃ¡ presente no corpo da requisiÃ§Ã£o
  if (!email) {
    console.log('Logout request missing email');
    return res.status(400).json({ message: 'E-mail Ã© obrigatÃ³rio.' });
  }

  try {
    // Criar uma sessÃ£o de usuÃ¡rio com status de logout
    const userSession = { email, isLoggedIn: false };
    // Salvar a sessÃ£o no Redis
    await redisClient.set(email, JSON.stringify(userSession));

    console.log(`UsuÃ¡rio ${email} desconectado com sucesso.`);
    return res.status(200).json({ message: 'UsuÃ¡rio desconectado com sucesso.', user: userSession });
  } catch (error) {
    console.error('Erro ao desconectar usuÃ¡rio:', error);

    if (error.message === 'Timeout ao recuperar dados do Redis') {
      return res.status(504).json({ message: 'Timeout ao recuperar dados do Redis.' });
    }

    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

/*
// -------------- Rota para atualizar senha (METODO: PUT)
app.put('/api/user/:username/password', verifyStaticToken, async (req, res) => {
  const { username } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ message: 'Senha é obrigatória.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = 'UPDATE usuarios SET password = $1 WHERE email = $2 RETURNING *;';
    const { rows } = await pool.query(query, [hashedPassword, username]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    return res.status(200).json({ message: 'Senha atualizada com sucesso.', user: rows[0] });
  } catch (error) {
    console.error('Erro ao atualizar senha:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});
*/
// -------------- Rota para atualizar senha (METODO: PUT)
app.put('/api/user/:username/password', verifyStaticToken, async (req, res) => {
  const { username } = req.params;
  const { password } = req.body;

  // Verifica se a senha foi fornecida
  if (!password) {
    return res.status(400).json({ message: 'Senha é obrigatória.' });
  }

  try {
    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Atualiza a senha do usuário usando Sequelize
    const [updated] = await Usuario.update(
      { password: hashedPassword }, // Define a nova senha
      { where: { username } } // Busca o usuário pelo nome de usuário (ou email)
    );

    // Verifica se a atualização ocorreu
    if (updated === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    // Retorna uma resposta de sucesso
    return res.status(200).json({ message: 'Senha atualizada com sucesso.' });
  } catch (error) {
    console.error('Erro ao atualizar senha:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});


// -------------- Rota para abrir lead no Omnia (METODO: POST)
app.post('/api/omnia', async (req, res) => {
  try {
    const { cnpj, produto, nomeContato, canal, campanha, email1, email2, cliente, descricao, telefone1, telefone2, responsavelLead, ambiente, Equipe, cidade, contato2, fantasia, checklistDownload, logradouro } = req.body;

    const vsomniaResponse = await fetch('https://virtual.vsomnia.com.br:8443/api/externo/lead', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'token': '9WDxrLZ5gDvroFq53HRGpTmtErfM9KgFlFw1iQxBFp6qcOVMOfZHwyDZUkqVl1KP'
      },
      body: JSON.stringify({
        "cnpj": cnpj,
        "produto": produto,
        "nomeContato": nomeContato,
        "canal": canal,
        "campanha": campanha,
        "email1": email1,
        "email2": email2,
        "E-mails de Contatos": email1,
        "cliente": cliente,
        "descricao": descricao,
        "telefone1": telefone1,
        "telefone2": telefone2,
        "responsavelLead": responsavelLead,
        "respcomercial": responsavelLead,
        "ambiente": ambiente,
        "Equipe": Equipe,
        "cidade": cidade,
        "Contatos Secundários": contato2,
        "fantasia": fantasia,
        "checklistDownload": checklistDownload,
        "logradouro": logradouro

      }),
    });

    // Verifica se a resposta da API externa foi bem-sucedida
    if (!vsomniaResponse.ok) {
      throw new Error(`Erro na API externa: ${vsomniaResponse.statusText}`);
    }

    const responseText = await vsomniaResponse.text(); // obtém a resposta como texto

    // Extrai o valor após o "Número de protocolo:"
    const protocoloMatch = responseText.match(/Número de protocolo:\s*([^\s"]+)/);

    if (protocoloMatch && protocoloMatch[1]) {
      const protocolo = protocoloMatch[1].replace(/["]/g, ''); // tira aspas duplas, se vierem

      // Cria o objeto JSON com o protocolo
      const responseData = {
        protocolo: protocolo
      };

      // Envia a resposta de volta ao cliente
      res.status(200).json(responseData);
    } else {
      throw new Error("Formato inesperado de resposta da API externa.");
    }

  } catch (err) {
    console.error('Erro ao chamar a API externa:', err);
    res.status(500).send('Erro ao chamar a API externa.');
  }
});

// -------------- Rota para buscar usuário autenticado
app.post('/api/user/authenticated', verifyStaticToken, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'E-mail é obrigatório.' });
    }

    const user = await getFromRedis(email);

    if (!user || !user.isLoggedIn) {
      return res.status(401).json({ message: 'Usuário não está autenticado.' });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error('Erro ao buscar usuário autenticado:', error);
    res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

// Rota para obter dados do formulário pelo formId
app.get('/api/form/:formId', async (req, res) => {
  const { formId } = req.params;

  if (!formId) {
    return res.status(400).json({ message: 'formId é obrigatório.' });
  }

  try {
    console.log(`Buscando dados no Redis para formId: ${formId}`);
    const data = await getFromRedis(formId);

    if (!data) {
      return res.status(404).json({ message: 'Dados não encontrados para o formId fornecido.' });
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error('Erro ao recuperar dados do formulário:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

// -------------- Rota para atualizar progresso do preenchimento
app.post('/api/form', async (req, res) => {
  const data = req.body;

  if (!data) {
    return res.status(400).json({ message: 'Dados do formulário são obrigatórios.' });
  }

  try {
    // Criar uma chave única para o formulário
    const formId = `form:${Date.now()}`;
    await redisClient.set(formId, JSON.stringify(data));

    console.log(`Dados salvos com sucesso no Redis com chave ${formId}`);
    return res.status(200).json({ message: 'Dados salvos com sucesso!', formId });
  } catch (error) {
    console.error('Erro ao salvar dados do formulário:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

/*
// -------------- Rota para buscar atividades e gerar planilha filtrada por CNPJ
app.get('/api/atividades/export', async (req, res) => {
  const { cnpj } = req.query; // Obtém o CNPJ da query string
  console.log(cnpj);
  if (!cnpj) {
    return res.status(400).send('CNPJ é obrigatório');
  }

  try {
    const queryText = `
      SELECT id, titulo, descricao, status, prioridade, data_inicio, data_fim, responsavel 
      FROM public.atividades
      WHERE projeto_cnpj = $1
    `;
    const result = await pool.query(queryText, [cnpj]);

    if (result.rows.length === 0) {
      return res.status(404).send('Nenhuma atividade encontrada para o CNPJ fornecido');
    }

    // Formatação dos dados para a planilha
    const data = result.rows.map((row) => [
      row.id,
      row.titulo,
      row.descricao,
      row.status,
      row.prioridade,
      row.data_inicio ? row.data_inicio.toISOString().split('T')[0] : '', // Formatando data_inicio
      row.data_fim ? row.data_fim.toISOString().split('T')[0] : '',       // Formatando data_fim
      row.responsavel,
    ]);

    // Adicionando cabeçalhos
    const columnHeaders = [
      ['ID', 'Título', 'Descrição', 'Status', 'Prioridade', 'Data Início', 'Data Fim', 'Responsável'],
    ];

    // Criando a planilha
    const worksheet = xlsx.build([{ name: 'Atividades', data: columnHeaders.concat(data) }]);

    // Diretório onde o arquivo será salvo
    const dirPath = path.join(__dirname, 'public');

    // Verificar se o diretório existe, caso contrário, criá-lo
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath);
    }

    // Definindo o caminho onde o arquivo será salvo
    const filePath = path.join(dirPath, `${cnpj}.xlsx`);

    // Salvando o arquivo no sistema
    fs.writeFileSync(filePath, worksheet, 'binary');

    // Enviar o arquivo salvo como resposta
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${cnpj}.xlsx`);
    res.sendFile(filePath);

    // (Opcional) Remover o arquivo após o envio
    // fs.unlinkSync(filePath);
  } catch (error) {
    console.error('Erro ao gerar planilha de atividades:', error);
    res.status(500).send('Erro ao gerar planilha de atividades');
  }
});
*/

// -------------- Rota para buscar atividades e gerar planilha filtrada por CNPJ
app.get('/api/atividades/export', async (req, res) => {
  const { cnpj } = req.query; // Obtém o CNPJ da query string

  console.log(cnpj);
  if (!cnpj) {
    return res.status(400).send('CNPJ é obrigatório');
  }

  try {
    // Usando Sequelize para buscar as atividades com base no CNPJ
    const atividades = await Atividade.findAll({
      where: { projeto_cnpj: cnpj },
      attributes: ['id', 'titulo', 'descricao', 'status', 'prioridade', 'data_inicio', 'data_fim', 'responsavel']
    });

    if (atividades.length === 0) {
      return res.status(404).send('Nenhuma atividade encontrada para o CNPJ fornecido');
    }

    // Formatação dos dados para a planilha
    const data = atividades.map((row) => [
      row.id,
      row.titulo,
      row.descricao,
      row.status,
      row.prioridade,
      row.data_inicio ? row.data_inicio.toISOString().split('T')[0] : '', // Formatando data_inicio
      row.data_fim ? row.data_fim.toISOString().split('T')[0] : '',       // Formatando data_fim
      row.responsavel,
    ]);

    // Adicionando cabeçalhos
    const columnHeaders = [
      ['ID', 'Título', 'Descrição', 'Status', 'Prioridade', 'Data Início', 'Data Fim', 'Responsável'],
    ];

    // Criando a planilha
    const worksheet = xlsx.build([{ name: 'Atividades', data: columnHeaders.concat(data) }]);

    // Diretório onde o arquivo será salvo
    const dirPath = path.join(__dirname, 'public');

    // Verificar se o diretório existe, caso contrário, criá-lo
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath);
    }

    // Definindo o caminho onde o arquivo será salvo
    const filePath = path.join(dirPath, `${cnpj}.xlsx`);

    // Salvando o arquivo no sistema
    fs.writeFileSync(filePath, worksheet, 'binary');

    // Enviar o arquivo salvo como resposta
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${cnpj}.xlsx`);
    res.sendFile(filePath);

    // (Opcional) Remover o arquivo após o envio
    // fs.unlinkSync(filePath);
  } catch (error) {
    console.error('Erro ao gerar planilha de atividades:', error);
    res.status(500).send('Erro ao gerar planilha de atividades');
  }
});


/*
// ------------------ Rota para cadastro de atividades
app.post('/api/atividades', async (req, res) => {
  const { projeto_cnpj, titulo, descricao, data_inicio, data_fim, status, prioridade, responsavel } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO public.atividades (projeto_cnpj, titulo, descricao, data_inicio, data_fim, status, prioridade, responsavel)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [projeto_cnpj, titulo, descricao, data_inicio, data_fim, status, prioridade, responsavel]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar atividade:', error);
    res.status(500).send('Erro ao criar atividade');
  }
});
*/
// -------------- Rota para adicionar nova atividade
app.post('/api/atividades', async (req, res) => {
  const { projeto_cnpj, titulo, descricao, data_inicio, data_fim, status, prioridade, responsavel } = req.body;
  
  try {
    // Usando Sequelize para criar uma nova atividade
    const novaAtividade = await Atividade.create({
      projeto_cnpj,
      titulo,
      descricao,
      data_inicio,
      data_fim,
      status,
      prioridade,
      responsavel
    });

    // Retorna a nova atividade criada
    res.status(201).json(novaAtividade);
  } catch (error) {
    console.error('Erro ao criar atividade:', error);
    res.status(500).send('Erro ao criar atividade');
  }
});


// -------------- Rota para buscar atividades 
app.get('/api/atividades', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM public.atividades');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar atividades:', error);
    res.status(500).send('Erro ao listar atividades');
  }
});
// -------------- Rota para buscar todas as atividades por CNPJ
app.get('/api/atividades/cnpj/:cnpj', async (req, res) => {
  const { cnpj } = req.params;
  
  try {
    const result = await pool.query('SELECT * FROM public.atividades WHERE projeto_cnpj = $1 ORDER BY data_inicio ASC', [cnpj]);
    if (result.rows.length > 0) {
      res.status(200).json(result.rows);
    } else {
      res.status(404).send('Nenhuma atividade encontrada para o CNPJ fornecido');
    }
  } catch (error) {
    console.error('Erro ao obter atividades:', error);
    res.status(500).send('Erro ao obter atividades');
  }
});

// -------------- Rota para buscar atividades por id
app.get('/api/atividades/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query('SELECT * FROM public.atividades WHERE id = $1', [id]);
    if (result.rows.length > 0) {
      res.status(200).json(result.rows[0]);
    } else {
      res.status(404).send('Atividade não encontrada');
    }
  } catch (error) {
    console.error('Erro ao obter atividade:', error);
    res.status(500).send('Erro ao obter atividade');
  }
});

// -------------- Rota para atualizar atividades
app.put('/api/atividades/:id', async (req, res) => {
  const { id } = req.params;
  const { projeto_cnpj, titulo, descricao, data_inicio, data_fim, status, prioridade, responsavel } = req.body;
  
  try {
    const result = await pool.query(
      `UPDATE public.atividades
       SET projeto_cnpj = $1, titulo = $2, descricao = $3, data_inicio = $4, data_fim = $5, status = $6, prioridade = $7, responsavel = $8
       WHERE id = $9 RETURNING *`,
      [projeto_cnpj, titulo, descricao, data_inicio, data_fim, status, prioridade, responsavel, id]
    );
    if (result.rows.length > 0) {
      res.status(200).json(result.rows[0]);
    } else {
      res.status(404).send('Atividade não encontrada');
    }
  } catch (error) {
    console.error('Erro ao atualizar atividade:', error);
    res.status(500).send('Erro ao atualizar atividade');
  }
});

// -------------- Rota para deletar atividades por id
app.delete('/api/atividades/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query('DELETE FROM public.atividades WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length > 0) {
      res.status(200).send('Atividade excluída com sucesso');
    } else {
      res.status(404).send('Atividade não encontrada');
    }
  } catch (error) {
    console.error('Erro ao excluir atividade:', error);
    res.status(500).send('Erro ao excluir atividade');
  }
});


// -------------- Rota para atualizar a situação/estado de um projeto
app.put('/api/proj/situacao', verifyStaticToken, async (req, res) => {
  try {
    const { protocolo_omnia, situacao } = req.body;

    // Verifica se os parâmetros obrigatórios estão presentes
    if (!protocolo_omnia || situacao === undefined) {
      return res.status(400).send('Protocolo e situação são obrigatórios.');
    }

    // Atualiza o campo "situação" do projeto onde o protocolo_vsomnia for encontrado
    const [updated] = await Projeto.update({ situacao }, {
      where: { protocolo_vsomnia: protocolo_omnia }  // Mapeia o parâmetro protocolo_omnia para a coluna protocolo_vsomnia
    });

    // Se nenhum projeto foi atualizado, significa que o projeto não foi encontrado
    if (updated === 0) {
      return res.status(404).send('Projeto não encontrado.');
    }

    // Se o projeto foi atualizado com sucesso
    res.status(200).send('Situação do projeto atualizada com sucesso.');
  
  } catch (err) {
    console.error('Erro ao atualizar situação do projeto:', err);
    res.status(500).send('Erro ao atualizar situação do projeto.');
  }
});


// -------------- Rota para atualizar a situação/estado de um projeto

/*
app.put('/api/proj/situacao', verifyStaticToken, async (req, res) => {
  try {
    //const { protocolo_omnia, situacao } = req.body;
    //const query = `
    //  UPDATE projetos
     // SET situacao = $1
    //  WHERE protocolo_vsomnia = $2
     // RETURNING *;
    //`;
    //const { rows } = await pool.query(query, [situacao, protocolo_omnia]);
   // if (rows.length === 0) {
    //  return res.status(404).send('Projeto não encontrado.');
   // }
   // res.status(200).send(rows[0]);
   const [updated] = await Projeto.update({ situacao }, {
    where: { protocolo_vsomnia }
  });
  if (!updated) {
    return res.status(404).send('Projeto não encontrado.');
  }
  res.status(200).send('Situação do projeto atualizada com sucesso.');
  
  } catch (err) {
    console.error('Erro ao atualizar situação do projeto:', err);
    res.status(500).send('Erro ao atualizar situação do projeto.');
  }
});
*/
// -------------- Rota para adicionar novo projeto
app.post('/api/proj', verifyStaticToken, async (req, res) => {
  try {
    const { cnpj, cliente, projeto, tel1, tel2, email1, email2, contato1, contato2, logradouro, cidade_uf, protocolo_vsomnia, form_json, url_download } = req.body;
    //const query = `
    //  INSERT INTO projetos (cnpj, cliente, projeto, tel1, tel2, email1, email2, contato1, contato2, logradouro, cidade_uf, protocolo_vsomnia, form_json, url_download)
     // VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    //  RETURNING *;
    //`;
    
    //const { rows } = await pool.query(query, [cnpj, cliente, projeto, tel1, tel2, email1, email2, contato1, contato2, logradouro, cidade_uf, protocolo_vsomnia, form_json, url_download]);
    //res.status(201).send(rows[0]);
    const novoProjeto = await Projeto.create({
      cnpj, cliente, projeto, tel1, tel2, email1, email2, contato1, contato2, logradouro, cidade_uf, protocolo_vsomnia, form_json, url_download
    });
    res.status(201).json(novoProjeto);
    
    
  } catch (error) {
    console.error('Erro ao adicionar projeto:', error);
    res.status(500).send('Erro ao adicionar projeto.');
  }
});

// -------------- Rota para listar todos os projetos (METODO: GET)
app.get('/api/projall', verifyStaticToken, async (req, res) => {
  try {
    const query = 'SELECT * FROM projetos ORDER BY data_cadastro ASC;';
    const { rows } = await pool.query(query);
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Falha ao buscar projetos.');
  }
});

// -------------- Rota para deletar projeto por CNPJ (METODO: DELETE)
app.delete('/api/proj/:cnpj', verifyStaticToken, async (req, res) => {
  try {
    const { cnpj

    } = req.params;
    //const query = 'DELETE FROM projetos WHERE cnpj = $1 RETURNING *;';
    //const { rows } = await pool.query(query, [cnpj]);

    //if (rows.length === 0) {
    //  return res.status(404).send('Projeto não encontrado para deletar.');
   // }

    //res.status(200).send('Cadastro deletado');
    const deleted = await Projeto.destroy({ where: { cnpj } });
    if (!deleted) {
      return res.status(404).send('Projeto não encontrado.');
    }
    res.status(200).send('Projeto deletado com sucesso.');

  } catch (err) {
    console.error(err);
    res.status(500).send('erro');
  }
});

/*
// -------------- Rota para buscar projeto por CNPJ (METODO: GET)
app.get('/api/proj/:cnpj', verifyStaticToken, async (req, res) => {
  try {
    const { cnpj } = req.params;
    //const query = 'SELECT * FROM projetos WHERE cnpj = $1;';
    //const { rows } = await pool.query(query, [cnpj]);
    const projeto = await Projeto.findOne({ where: { cnpj } });
    if (!projeto) {
      return res.status(404).send('Projeto não encontrado.');
}
res.status(200).json(projeto);


    if (rows.length === 0) {
      return res.status(404).send('Projeto não encontrado.');
    }

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao buscar projeto.');
  }
});
*/
// -------------- Rota para buscar projeto por CNPJ (METODO: GET)
app.get('/api/proj/:cnpj', verifyStaticToken, async (req, res) => {
  try {
    const { cnpj } = req.params;

    // Usando Sequelize para buscar o projeto pelo CNPJ
    const projeto = await Projeto.findOne({ where: { cnpj } });

    // Verifica se o projeto foi encontrado
    if (!projeto) {
      return res.status(404).send('Projeto não encontrado.');
    }

    // Retorna o projeto encontrado
    res.status(200).json(projeto);
  } catch (err) {
    console.error('Erro ao buscar projeto:', err);
    res.status(500).send('Erro ao buscar projeto.');
  }
});


// -------------- Rota para buscar usuário autenticado
app.post('/api/user/autenticado', verifyStaticToken, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'E-mail é obrigatório.' });
    }

    const userSession = await redisClient.get(email);

    if (!userSession) {
      return res.status(404).json({
        message: 'Usuário não encontrado.',
        user: { email, isLoggedIn: false }
      });
    }

    const user = JSON.parse(userSession);

    if (!user.isLoggedIn) {
      return res.status(401).json({
        message: 'Usuário não está autenticado.',
        user: { email, isLoggedIn: false }
      });
    }

    res.status(200).json({
      message: 'Usuário autenticado.',
      user: { email, isLoggedIn: true }
    });
  } catch (error) {
    console.error('Erro ao buscar usuário autenticado:', error);
    res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});
/*
// -------------- Rota para deletar um usuário (METODO: DELETE)
app.delete('/api/user/:username', verifyStaticToken, async (req, res) => {
  try {
    const { username } = req.params;
    const query = 'DELETE FROM usuarios WHERE email = $1 RETURNING *;';
    const { rows } = await pool.query(query, [username]);

    if (rows.length === 0) {
      return res.status(404).send('Usuário não encontrado.');
    }

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao deletar usuário.');
  }
});
*/

// -------------- Rota para deletar usuário
app.delete('/api/user/:username', verifyStaticToken, async (req, res) => {
  try {
    const { username } = req.params;

    // Usando Sequelize para deletar o usuário
    const deletedUser = await Usuario.destroy({
      where: { username }
    });

    // Verifica se o usuário foi encontrado e deletado
    if (!deletedUser) {
      return res.status(404).send('Usuário não encontrado.');
    }

    res.status(200).json({ message: 'Usuário deletado com sucesso.' });
  } catch (err) {
    console.error('Erro ao deletar usuário:', err);
    res.status(500).send('Erro ao deletar usuário.');
  }
});



/*
// -------------- Rota para buscar todos os usuários
app.get('/api/userall', verifyStaticToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM usuarios;');
    res.status(200).send(rows);
  } catch (err) {
    console.error('Erro ao buscar usuários:', err);
    res.status(500).send('Erro ao buscar usuários.');
  }
});

// Rota para adicionar usuário
app.post('/api/user', verifyStaticToken, async (req, res) => {
  const {
    username,
    password,
    email,
    tipo,
    add_user,
    del_user,
    updated_user,
    add_proj,
    update_proj,
    status_proj,
    change_pass,
    rel_fechados,
    rel_qtd,
    rel_envio,
    alerta_atraso,
    alerta_atividade,
    pipeline,
    chart
  } = req.body;

  if (!username || !password || !email || !tipo) {
    return res.status(400).json({ message: 'Username, password, email e tipo são obrigatórios.' });
  }

  try {
    // Verificar se o email ou username já existe
    const userCheckQuery = 'SELECT * FROM usuarios WHERE email = $1 OR username = $2';
    const { rows: existingUsers } = await pool.query(userCheckQuery, [email, username]);

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Email ou username já existe.' });
    }
    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

*/
// -------------- Rota para buscar todos os usuários
app.get('/api/userall', verifyStaticToken, async (req, res) => {
  try {
    // Usando Sequelize para buscar todos os usuários
    const users = await Usuario.findAll();

    // Retorna todos os usuários encontrados
    res.status(200).json(users);
  } catch (err) {
    console.error('Erro ao buscar usuários:', err);
    res.status(500).send('Erro ao buscar usuários.');
  }
});

// -------------- Rota para adicionar usuário
app.post('/api/user', verifyStaticToken, async (req, res) => {
  const {
    username,
    password,
    email,
    tipo,
    add_user,
    del_user,
    updated_user,
    add_proj,
    update_proj,
    status_proj,
    change_pass,
    rel_fechados,
    rel_qtd,
    rel_envio,
    alerta_atraso,
    alerta_atividade,
    pipeline,
    chart
  } = req.body;

  // Verifica se os campos obrigatórios foram fornecidos
  if (!username || !password || !email || !tipo) {
    return res.status(400).json({ message: 'Username, password, email e tipo são obrigatórios.' });
  }

  try {
    // Verificar se o email ou username já existe usando Sequelize
    const existingUser = await Usuario.findOne({
      where: {
        [Sequelize.Op.or]: [
          { email: email },
          { username: username }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email ou username já existe.' });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar novo usuário usando Sequelize
    const newUser = await Usuario.create({
      username,
      password: hashedPassword,
      email,
      tipo,
      add_user,
      del_user,
      updated_user,
      add_proj,
      update_proj,
      status_proj,
      change_pass,
      rel_fechados,
      rel_qtd,
      rel_envio,
      alerta_atraso,
      alerta_atividade,
      pipeline,
      chart
    });

    // Retorna o novo usuário criado
    res.status(201).json(newUser);
  } catch (err) {
    console.error('Erro ao adicionar usuário:', err);
    res.status(500).send('Erro ao adicionar usuário.');
  }
});

    // Inserir novo usuário
    /*
    const insertQuery = `
      INSERT INTO usuarios (
        username, password, email, tipo, add_user, del_user, updated_user, add_proj, update_proj, status_proj, 
        change_pass, rel_fechados, rel_qtd, rel_envio, alerta_atraso, alerta_atividade, pipeline, chart
      ) VALUES ( 
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18 
       ) RETURNING *;
    `;

    const values = [
      username, hashedPassword, email, tipo,
      add_user, del_user, updated_user, add_proj,
      update_proj, status_proj, change_pass,
      rel_fechados, rel_qtd, rel_envio,
      alerta_atraso, alerta_atividade, pipeline, chart
    ];

    const { rows } = await pool.query(insertQuery, values);

    return res.status(201).json({ message: 'Usuário adicionado com sucesso.', user: rows[0] });
    */
   // const novoUsuario = await Usuario.create({
   //   username, password: hashedPassword, email, tipo
  //  });
  //  res.status(201).json(novoUsuario);
   // 
 // } catch (error) {
//    console.error('Erro ao adicionar usuário:', error);
 //   return res.status(500).json({ message: 'Erro interno do servidor.' });
//  }
//});


/*
// Rota para atualizar usuário
app.put('/api/user/:username', verifyStaticToken, async (req, res) => {
  const { username } = req.params;
  const {
    password,
    email,
    tipo,
    add_user,
    del_user,
    updated_user,
    add_proj,
    update_proj,
    status_proj,
    change_pass,
    rel_fechados,
    rel_qtd,
    rel_envio,
    alerta_atraso,
    alerta_atividade,
    pipeline,
    chart
  } = req.body;

  if (!email || !tipo) {
    return res.status(400).json({ message: 'Email e tipo são obrigatórios.' });
  }
  try {
    const updates = [];
    const values = [];

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updates.push('password = $1');
      values.push(hashedPassword);
    }

    if (email) {
      updates.push('email = $2');
      values.push(email);
    }

    if (tipo) {
      updates.push('tipo = $3');
      values.push(tipo);
    }

    if (add_user !== undefined) {
      updates.push('add_user = $4');
      values.push(add_user);
    }
    if (del_user !== undefined) {
      updates.push('del_user = $5');
      values.push(del_user);
    }
    if (updated_user !== undefined) {
      updates.push('updated_user = $6');
      values.push(updated_user);
    }
    if (add_proj !== undefined) {
      updates.push('add_proj = $7');
      values.push(add_proj);
    }
    if (update_proj !== undefined) {
      updates.push('update_proj = $8');
      values.push(update_proj);
    }
    if (status_proj !== undefined) {
      updates.push('status_proj = $9');
      values.push(status_proj);
    }
    if (change_pass !== undefined) {
      updates.push('change_pass = $10');
      values.push(change_pass);
    }
    if (rel_fechados !== undefined) {
      updates.push('rel_fechados = $11');
      values.push(rel_fechados);
    }
    if (rel_qtd !== undefined) {
      updates.push('rel_qtd = $12');
      values.push(rel_qtd);
    }
    if (rel_envio !== undefined) {
      updates.push('rel_envio = $13');
      values.push(rel_envio);
    }
    if (alerta_atraso !== undefined) {
      updates.push('alerta_atraso = $14');
      values.push(alerta_atraso);
    }
    if (alerta_atividade !== undefined) {
      updates.push('alerta_atividade = $15');
      values.push(alerta_atividade);
    }
    if (pipeline !== undefined) {
      updates.push('pipeline = $16');
      values.push(pipeline);
    }
    if (chart !== undefined) {
      updates.push('chart = $17');
      values.push(chart);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'Nenhum dado para atualizar.' });
    }

    values.push(username); // Adiciona o username no final dos valores
    const updateQuery = `UPDATE usuarios SET ${updates.join(', ')} WHERE email = $${values.length} RETURNING *;`;
    const { rows } = await pool.query(updateQuery, values);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }
    return res.status(200).json({ message: 'Usuário atualizado com sucesso.', user: rows[0] });
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});
*/
// Rota para atualizar usuário
app.put('/api/user/:username', verifyStaticToken, async (req, res) => {
  const { username } = req.params;
  const {
    password,
    email,
    tipo,
    add_user,
    del_user,
    updated_user,
    add_proj,
    update_proj,
    status_proj,
    change_pass,
    rel_fechados,
    rel_qtd,
    rel_envio,
    alerta_atraso,
    alerta_atividade,
    pipeline,
    chart
  } = req.body;

  if (!email || !tipo) {
    return res.status(400).json({ message: 'Email e tipo são obrigatórios.' });
  }

  try {
    // Objeto para armazenar os campos a serem atualizados
    const updatedFields = {};

    // Atualiza a senha se fornecida
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updatedFields.password = hashedPassword;
    }

    // Preenche os campos para atualização se fornecidos
    if (email) updatedFields.email = email;
    if (tipo) updatedFields.tipo = tipo;
    if (add_user !== undefined) updatedFields.add_user = add_user;
    if (del_user !== undefined) updatedFields.del_user = del_user;
    if (updated_user !== undefined) updatedFields.updated_user = updated_user;
    if (add_proj !== undefined) updatedFields.add_proj = add_proj;
    if (update_proj !== undefined) updatedFields.update_proj = update_proj;
    if (status_proj !== undefined) updatedFields.status_proj = status_proj;
    if (change_pass !== undefined) updatedFields.change_pass = change_pass;
    if (rel_fechados !== undefined) updatedFields.rel_fechados = rel_fechados;
    if (rel_qtd !== undefined) updatedFields.rel_qtd = rel_qtd;
    if (rel_envio !== undefined) updatedFields.rel_envio = rel_envio;
    if (alerta_atraso !== undefined) updatedFields.alerta_atraso = alerta_atraso;
    if (alerta_atividade !== undefined) updatedFields.alerta_atividade = alerta_atividade;
    if (pipeline !== undefined) updatedFields.pipeline = pipeline;
    if (chart !== undefined) updatedFields.chart = chart;

    // Verifica se há campos para atualizar
    if (Object.keys(updatedFields).length === 0) {
      return res.status(400).json({ message: 'Nenhum dado para atualizar.' });
    }

    // Atualiza o usuário no banco de dados usando Sequelize
    const [updated] = await Usuario.update(updatedFields, {
      where: { username },
      returning: true,
    });

    if (updated === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    const updatedUser = await Usuario.findOne({ where: { username } });

    return res.status(200).json({ message: 'Usuário atualizado com sucesso.', user: updatedUser });
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

// rota para firewall (PENDENTE - NAO ESTA EM PRODUCAO )
app.get('/api/firewall', (req, res) => {
  const scriptPath = '/usr/sbin/srv_firewall.sh';
  fs.readFile(scriptPath, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Não foi possível ler o arquivo' });
    }
    const formattedRules = formatFirewallRules(data);
    res.json({ rules: formattedRules });
  });
});

// Função para formatar as regras de firewall (exemplo básico)
  const formatFirewallRules = (data) => {
  const lines = data.split('\n'); // Divide as linhas do script e aplica formatação simples
  return lines.map(line => line.trim()).filter(line => line.length > 0);
};

// -------------- Rota para status do Redis (METODO: GET)
app.get('/api/status/redis', async (req, res) => {
  try {
    const result = await redisClient.ping();

    if (result === 'PONG') {
      res.status(200).send({ status: 'online' });
    } else {
      res.status(500).send({ status: 'offline' });
    }
  } catch (err) {
    console.error('Erro ao verificar status do Redis:', err);
    res.status(500).send({ status: 'offline' });
  }
});
/*
// -------------- Rota para status do banco de dados (METODO: GET)
app.get('/api/status/bd', verifyStaticToken, async (req, res) => {
  try {
    await pool.query('SELECT now()');
    res.status(200).send({ status: 'online' });
  } catch (err) {
    console.error('Erro ao verificar status do banco de dados:', err);
    res.status(500).send({ status: 'offline' });
  }
});

*/
// -------------- Rota para status do banco de dados (METODO: GET)
app.get('/api/status/bd', verifyStaticToken, async (req, res) => {
  try {
    // Verificar o status do banco de dados usando Sequelize
    await sequelize.authenticate();
    res.status(200).send({ status: 'online' });
  } catch (err) {
    console.error('Erro ao verificar status do banco de dados:', err);
    res.status(500).send({ status: 'offline' });
  }
});

// -------------- Rota para status da API (Método: GET)
app.get('/api/status/api', (req, res) => {

  exec('pm2 show "API Endpoint" | grep status', (error, stdout, stderr) => {
    if (error) {
      console.error(`Erro ao executar o comando: ${error.message}`);
      return res.status(500).send({ status: 'Erro interno do servidor' });
    }

    if (stderr) {
      console.error(`Erro do comando: ${stderr}`);
      return res.status(500).send({ status: 'Erro interno do servidor' });
    }
    // Processa a saída do comando para determinar o status
    const output = stdout.trim();
    // Verifica o status da API com base na saída
    if (output.includes('│ status            │ stopped')) {
      return res.status(200).send({ status: 'offline' });
    } else if (output.includes('│ status            │ online')) {
      return res.status(200).send({ status: 'online' });
    } else {
      return res.status(200).send({ status: 'erro desconhecido' });
    }
  });
});

// -------------- Rota para status de RAM (Método: GET)
app.get('/api/status/ram', (req, res) => {
  const freeMemory = os.freemem();
  const totalMemory = os.totalmem();
  const usedMemory = totalMemory - freeMemory;
  const usedMemoryPercent = ((usedMemory / totalMemory) * 100).toFixed(2);

  // Determina o risco com base no uso percentual
  const riskStatus = determineRisk(usedMemoryPercent);

  res.status(200).send({
    totalMemory,
    usedMemory,
    freeMemory,
    "uso em %": usedMemoryPercent,
    risco: riskStatus
  });
});

// -------------- Rota para status da CPU (Método: GET)
app.get('/api/status/cpu', (req, res) => {
  const cpus = os.cpus();
  // Captura o tempo total da CPU
  const cpuTimes = cpus.reduce((acc, cpu) => {
    acc.idle += cpu.times.idle;
    acc.user += cpu.times.user;
    acc.nice += cpu.times.nice;
    acc.sys += cpu.times.sys;
    acc.irq += cpu.times.irq;
    return acc;
  }, { idle: 0, user: 0, nice: 0, sys: 0, irq: 0 });

  const cpuUsagePercent = calculateCpuUsagePercent(cpuTimes); // Calcula o uso médio da CPU
  const riskStatus = determineRisk(cpuUsagePercent); // Determina o risco com base no uso percentual
  res.status(200).send({
    totalCpus: cpus.length,
    "uso em %": cpuUsagePercent,
    risco: riskStatus,
    cpuDetails: cpus.map(cpu => ({
      model: cpu.model,
      speed: cpu.speed,
      user: cpu.times.user,
      nice: cpu.times.nice,
      sys: cpu.times.sys,
      idle: cpu.times.idle,
      irq: cpu.times.irq
    }))
  });
});

// -------------- Rota para status do disco (Método: GET)
app.get('/api/status/disk', async (req, res) => {
  try {
    const diskSpace = await checkDiskSpace('/');
    const total = diskSpace.size;
    const free = diskSpace.free;
    const used = total - free;
    const usedPercent = ((used / total) * 100).toFixed(2);
    // Determina o risco com base no uso percentual
    const riskStatus = determineRisk(usedPercent);
    res.status(200).send({
      total,
      free,
      used,
      "uso em %": usedPercent,
      risco: riskStatus
    });
  } catch (err) {
    console.error('Erro ao verificar status do disco:', err);
    res.status(500).send('Erro ao verificar status do disco.');
  }
});

// Inicialização do servidor
app.listen(portApi, () => {
  console.log(`API Rest e Swagger(Doc) rodando na porta ${portApi}`);
});
