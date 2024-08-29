#!/usr/bin/env node

const axios = require('axios');
const moment = require('moment-business-days');

const API_URL = 'https://vsimplantacao.virtualsistemas.com.br/api/projall';
const UPDATE_URL = 'https://vsimplantacao.virtualsistemas.com.br/api/proj/situacao';
const TOKEN = 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ';

// Função para atualizar o status do projeto
async function updateProjectStatus(protocolo, situacao) {
    try {
        await axios.put(UPDATE_URL, {
            protocolo_omnia: protocolo,
            situacao: situacao
        }, {
            headers: {
                'Content-Type': 'application/json',
                'x-access-token': TOKEN
            }
        });
        console.log(`Status atualizado para o protocolo ${protocolo} como ${situacao}`);
    } catch (error) {
        console.error(`Erro ao atualizar o status para o protocolo ${protocolo}:`, error.message);
    }
}

// Função principal
async function checkProjects() {
    try {
        // Obtém todos os projetos
        const response = await axios.get(API_URL, {
            headers: {
                'Content-Type': 'application/json',
                'x-access-token': TOKEN
            }
        });
        const projects = response.data;

        // Data de hoje
        const today = moment();

        for (const project of projects) {
            const { cnpj, protocolo_vsomnia, data_cadastro, data_fim, situacao } = project;

            // Verifica se a data_fim é null
            if (!data_fim) {
                const dataCadastro = moment(data_cadastro);
                // Calcula a data limite adicionando 14 dias úteis
                const dueDate = dataCadastro.businessAdd(14);

                // Verifica se a data atual é maior do que a data limite
                if (today.isAfter(dueDate)) {
                    if (situacao !== 10 && situacao !== 12) { // Atualiza somente se o status não for "Atrasado" (10) ou "Finalizado" (12)
                        await updateProjectStatus(protocolo_vsomnia, "10");

                    }

                }
            }
        }
    } catch (error) {
        console.error('Erro ao obter os projetos:', error.message);
    }
}

// Executa a função principal
checkProjects();

