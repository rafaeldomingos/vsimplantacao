## VS Projetos

## Visão Geral

O sistema **VS Implantação** é uma plataforma de gerenciamento e implantação de projetos que integra funcionalidades de provisionamento, monitoramento de rede, gerenciamento de formulários dinâmicos e interface de usuário responsiva. Ele é desenvolvido utilizando tecnologias **React**, **Express.js**, **Next.js**, **Node.js**, **Redis**, **PostgresDB**. É voltado para implantação de produtos Vsgroup, automação de processos provisionamento em ambientes **VmWare** (beta) e **Ansible** (beta).

## Funcionalidades Principais

- **Provisionamento de Vsphone e Servidores **VmWare** (EM TESTES):
  - Páginas dedicadas para provisionamento de Vsphone e Servidores VmWare.
  - Seções separadas para configuração, gerenciamento e confirmação de provisionamento.
  - Opções para cancelar ou voltar à tela inicial de deploy.

- **Monitoramento de Rede**:
  - Monitoramento da qualidade da conexão de rede (online, offline, lenta).
  - Ícones de monitoramenot, utilizando a biblioteca `@heroicons/react/outline`.

- **Formulários Dinâmicos**:
  - Sistema de formulários responsivo e autoajustável com base nas seleções dos usuários.
  - Capacidade de armazenar dados localmente e enviar todos os formulários preenchidos em uma única solicitação JSON.
  - Exibição de campos dinâmicos para produtos selecionados como *VSPHONE*, *VSOMNIA*, *GESTAO* e *VERSATIL*.
  - Possibilidade de adicionar novos passos no formulário e salvá-los individualmente.
  - Possibilidade de adicionar tarefas com integração de sistemas utilizados pelo Vsgroup.

- **Interface de Usuário responsiva**:
  - Design alinhado com as melhores práticas de plataformas atuais.
  - Tabela e formulários responsivos, ajustáveis a diferentes tamanhos de tela.
  - Opção de visualização em modo card (pipeline de projetos) ou tabela.
  - Estilo sóbrio, com efeitos visuais padrão.

- **Gerenciamento de Sessão e Perfil de Usuário**:
  - Autenticação e armazenamento de sessão de usuario no redis e variaveis locais.
  - Reset de variáveis do `localStorage` ao sair do sistema.
  - Redirecionamento e mensagens de confirmação após ações críticas, como o cadastro de um projeto.

## Tecnologias Utilizadas

- **React**: Framework JavaScript para a construção da interface de usuário.
- **Next.js**: Framework React com renderização do lado do servidor e suporte a APIs.
- **Node.js**: Ambiente de execução JavaScript para o backend.
- **CSS Modules**: Utilizado para estilização de componentes, garantindo escopo local de estilos.
- **Heroicons**: Biblioteca de ícones utilizada para o monitoramento de rede.



## Estrutura do Projeto

- **/components**: Contém os componentes React reutilizáveis do sistema.
- **/app**: Contém as páginas do sistema desenvolvidas com Next.js.
- **/styles**: Contém os arquivos CSS Modules para estilização dos componentes.
- **/restapi**: Rotas de API utilizadas para o backend do sistema em Express.js e documentação automatica com Swagger (autogen).

## Instalação e Configuração

# Pré-requisitos

- **Node.js** (v14 ou superior)
- **Next.js** (v14.2.5 ou superior)
- **Npm**
- **Postgres Server** (v13.14 ou superior)
- **Redis** (v6.2.7 ou superior)

# Passos de Instalação

1. Clone o repositório:
   git clone https://gitlab.virtualsistemas.com.br/leandro.santos/vsprojetos.git

dnf install npm;
npm install pm2

$ cd dir_projeto/   

npm install;
npm run build

$ cd dir_projeto/restapi

npm install;
npm run build

pm2 start all
