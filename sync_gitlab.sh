#!/bin/bash

# Função para exibir a ajuda
function show_help {
    echo "Uso: ./sync_to_gitlab.sh [-m mensagem_commit] [-f]"
    echo "  -m mensagem_commit  Mensagem para o commit"
    echo "  -f                  Forçar o push (git push --force)"
    exit 1
}

# Variáveis padrão
COMMIT_MSG="Atualização do código"
FORCE_PUSH=false

# Processar os argumentos da linha de comando
while getopts "m:f" opt; do
    case ${opt} in
        m )
            COMMIT_MSG=$OPTARG
            ;;
        f )
            FORCE_PUSH=true
            ;;
        \? )
            show_help
            ;;
    esac
done

# Verificação se o repositório local existe
REPO_DIR="/projetos/vsprojetos"
if [ ! -d "$REPO_DIR" ]; then
    echo "Erro: O diretório $REPO_DIR não existe."
    exit 1
fi

# Navegar até o diretório do projeto
cd $REPO_DIR || { echo "Erro: Falha ao acessar o diretório $REPO_DIR."; exit 1; }

# Inicializar o repositório Git se ainda não estiver inicializado
if [ ! -d ".git" ]; then
    git init
    git remote add origin "https://gitlab.virtualsistemas.com.br/leandro.santos/vsprojetos.git"
else
    # Verificar se o repositório remoto já está configurado
    git remote set-url origin "https://gitlab.virtualsistemas.com.br/leandro.santos/vsprojetos.git"
fi

# Adicionar todos os arquivos ao repositório
git add .

# Commit das mudanças
git commit -m "$COMMIT_MSG"

# Configurar a branch principal, se ainda não estiver configurada
if [ "$(git symbolic-ref --short HEAD)" != "main" ]; then
    git branch -M main
fi

# Fazer o push para o repositório remoto
if [ "$FORCE_PUSH" = true ]; then
    git push -u origin main --force
else
    git push -u origin main
fi

echo "Código sincronizado com sucesso para o GitLab!"

