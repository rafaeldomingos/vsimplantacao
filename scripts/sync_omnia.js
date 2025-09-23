#!/usr/bin/env node

const etapaToSituacaoMap = {
  "Novo": 1,
  "Levantamento": 7,
  "Pausado": 4,
  "TAP": 8,
  "Exec - Suporte": 3,
  "Pendencia Comercial": 5,
  "Pendente Telecom (Voip)": 5,
  "Pendencia Fornecedor Externo": 5,
  "Treinamento Cliente": 13,
  "Monitoramento/Validacao": 11,
  "Entrega/Sucesso do Cliente": 12,
  "Cancelado": 6
};

async function updateSituacao() {
  try {
    // Fazendo a requisição GET para obter os dados dos projetos
    const response = await fetch("https://vsimplantacao.virtualsistemas.com.br/api/projall", {
      headers: {
        "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
      }
    });

  if (!response.ok) {
      throw new Error(`Erro na resposta da API: ${response.statusText}`);
    }

    const data = await response.json();
    console.log("Dados recebidos da API:", data);

    // Loop através dos pacotes obtidos
    for (const pacote of data) {
      const protocoloOmnia = pacote.protocolo_vsomnia;
      const situacaoAtual = pacote.situacao; // Situação atual já disponível no pacote
      
    //  if (situacaoAtual === 10) {
    //    console.log(`Situação do protocolo ${protocoloOmnia} é 10, não será consultado no Omnia.`);
    //    continue; // Pular para o próximo pacote
    //  }
      
      if (protocoloOmnia) {
        // Fazendo a requisição GET para obter a situação do protocolo Omnia
        const responseOmnia = await fetch(`https://virtual.vsomnia.com.br:8443/api/externo/lead/${protocoloOmnia}`, {
          headers: {
            "token": "9WDxrLZ5gDvroFq53HRGpTmtErfM9KgFlFw1iQxBFp6qcOVMOfZHwyDZUkqVl1KP"
          }
        });

        if (!responseOmnia.ok) {
          throw new Error(`Erro na resposta da API do Omnia: ${responseOmnia.statusText}`);
        }

        const dataOmnia = await responseOmnia.json();
        console.log("Dados recebidos do Omnia:", dataOmnia);

        const etapa = dataOmnia.etapa;
        const novaSituacao = etapaToSituacaoMap[etapa];

        // Log para verificar o valor da situação
        console.log(`Etapa: ${etapa}, Nova Situação: ${novaSituacao}`);

        if (novaSituacao) {
          // Fazendo a requisição PUT para atualizar a situação
          const updateResponse = await fetch("https://vsimplantacao.virtualsistemas.com.br/api/proj/situacao", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
            },
            body: JSON.stringify({
              "protocolo_omnia": protocoloOmnia,
              "situacao": novaSituacao.toString()
            })
          });

          if (!updateResponse.ok) {
            throw new Error(`Erro ao atualizar a situação: ${updateResponse.statusText}`);
          }

          console.log(`Situação do protocolo ${protocoloOmnia} atualizada para ${novaSituacao}`);
        } else {
          console.log(`Etapa "${etapa}" não mapeada para nenhuma situação.`);
        }
      } else {
        console.log("Protocolo Omnia não encontrado para o pacote:", pacote);
      }
    }
  } catch (error) {
    console.error("Erro ao processar situação:", error);
  }
}

// Roda a função imediatamente ao iniciar o script
updateSituacao();
