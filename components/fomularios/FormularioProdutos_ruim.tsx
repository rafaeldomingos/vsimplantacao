"use client";

import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import styles from './stylesProdutos.module.css';

interface FormDataStep1 {
  cnpj: string;
  cliente: string;
  projeto: string;
  tel1: string;
  tel2: string;
  email1: string;
  email2: string;
  contato1: string;
  contato2: string;
  logradouro: string;
  cidade: string;
  uf: string;
  situacao: string;
  atividade: string;
  data_fim: string;
  url_download: string
}

interface FormField {
  label: string;
  name: string;
  type: 'text' | 'number' | 'select';
  options?: string[];
  required?: boolean;
  description?: string;
}

interface FormDataChecklist {
  [key: string]: string;
}

const FormularioProdutos = () => {
  const router = useRouter();
  const [formDataStep1, setFormDataStep1] = useState<FormDataStep1 | null>(null);
  const [formDataChecklist, setFormDataChecklist] = useState<FormDataChecklist>({});
  const [produtosSelecionados, setProdutosSelecionados] = useState<string[]>([]);
  const [mensagem, setMensagem] = useState<string>("");
  const [activeProduct, setActiveProduct] = useState<string | null>(null);
  const [gestoresEmails, setGestoresEmails] = useState<string[]>([]);
  const [protocoloVsomnia, setProtocoloVsomnia] = useState<string | null>(null);

  useEffect(() => {
    const storedFormData = localStorage.getItem('formDataStep1');
    if (storedFormData) {
      setFormDataStep1(JSON.parse(storedFormData));
    }
  }, []);

  useEffect(() => {
    if (formDataStep1) {
      const produtos = formDataStep1.projeto.split(",").map(p => p.trim());
      setProdutosSelecionados(produtos);
    }
  }, [formDataStep1]);


  useEffect(() => {
    const fetchGestoresEmails = async () => {
      try {
        const response = await fetch('https://vsimplantacao.virtualsistemas.com.br/api/userall', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ'
          },
        });

        if (response.ok) {
          const data = await response.json();
          const emails = data
            .filter((user: any) => user.tipo === "Gestor")
            .map((user: any) => user.email);

          setGestoresEmails(emails);
        } else {
          console.error("Erro ao buscar gestores");
        }
      } catch (error) {
        console.error("Erro ao buscar gestores", error);
      }
    };

    fetchGestoresEmails();
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormDataChecklist((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const camposObrigatorios: string[] = [];
    produtosSelecionados.forEach((produto) => {
      if (produtosCampos[produto]) {
        produtosCampos[produto].forEach(campo => {
          if (campo.required) {
            camposObrigatorios.push(campo.name);
          }
        });
      }
    });

    const missingFields = camposObrigatorios.filter(field => !formDataChecklist[field]);

    if (missingFields.length > 0) {
      setMensagem(`Os seguintes campos estão faltando: ${missingFields.join(", ")}`);
      return;
    }

    try {
      const response = await fetch('https://vsimplantacao.virtualsistemas.com.br/api/omnia', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ'
        },
        body: JSON.stringify({
          cpfCnpj: `${formDataStep1?.cnpj}}`,
          produto: `${formDataStep1?.projeto}`,
          nomeContato: `${formDataStep1?.contato1} - ${formDataStep1?.cliente}`,
          canal: 'API VsImplantacao',
          campanha: 'Implantação',
          email1: formDataStep1?.email1,
          email2: formDataStep1?.email2,
          'E-mails de Contatos': formDataStep1?.email2,
          cliente: `${formDataStep1?.cliente}`,
          descricao: `Projeto de Implantação: ${formDataStep1?.projeto}`,
          telefone1: formDataStep1?.tel1,
          telefone2: formDataStep1?.tel2,
          responsavelLead: "Rafael Domingos",
          ambiente: `${produtosCampos?.VSOMNIA.find(field => field.name === 'vsphone_ambiente')?.description || 'Compartilhado'}`,
          Equipe: 'Implantação',
          cidade: `${formDataStep1?.cidade}/${formDataStep1?.uf}`,
          contato2: formDataStep1?.contato2,
          fantasia: formDataStep1?.cliente,
          checklistDownload: `${formDataStep1?.url_download}`,
          logradouro: formDataStep1?.logradouro

        })
      });
    
      if (response.ok) {
        const data = await response.json();
        console.log("Resposta da API Omnia:", data); // Log da resposta para depuração
        const protocolo = data['protocolo'];
    
        if (protocolo) {
          localStorage.setItem('protocolo_omnia', protocolo); // Armazena o protocolo no localStorage
    
          const finalData = {
            ...formDataStep1,
            ...formDataChecklist,
            form_json: formDataChecklist,
            protocolo_vsomnia: protocolo,
            url_download: formDataStep1?.url_download
          };
    
          const projResponse = await fetch('/api/proj', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
            },
            body: JSON.stringify(finalData),
          });
    
          if (projResponse.ok) {
            const emailPromises = gestoresEmails.map((email) =>
              fetch('/api/send-email', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-access-token': 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ',
                },
                body: JSON.stringify({
                  cliente: formDataStep1?.cliente || "",
                  to: email,
                  subject: `Novo projeto de implantação: ${formDataStep1?.projeto}`,
                  text: `Um novo projeto de implantação foi cadastrado para o cliente ${formDataStep1?.cliente}.`
                }),
              })
            );
    
            const emailResults = await Promise.allSettled(emailPromises); // Usa "allSettled" para lidar com possíveis falhas
            emailResults.forEach((result, index) => {
              if (result.status === 'rejected') {
                console.warn(`Falha ao enviar email para ${gestoresEmails[index]}`);
              }
            });
    
            setMensagem(`Projeto do cliente ${formDataStep1?.cliente} cadastrado com sucesso!`);
            setTimeout(() => {
              router.push("/tables");
            }, 3000);
          } else {
            throw new Error("Erro ao enviar os dados do projeto.");
          }
        } else {
          throw new Error("Número de protocolo não encontrado na resposta.");
        }
      } else {
        localStorage.setItem('protocolo_omnia', 'erro no protocolo'); // Armazena "erro no protocolo" em caso de falha ao buscar no Omnia
        throw new Error("Erro ao obter o número do protocolo.");
      }
    } catch (error) {
      console.error("Erro ao processar o formulário", error);
      setMensagem("Erro ao processar o formulário.");
    }    
  };

  const produtosCampos: Record<string, FormField[]> = {
    VSOMNIA: [
      { label: 'Número de Telefone WhatsApp', name: 'numero_telefone_whatsapp', type: 'text' },
      { label: 'Tipo de Integração WhatsApp', name: 'tipo_integracao_whatsapp', type: 'select', options: [
        'API Oficial - GupShup (Virtual)',
        'API Oficial - GupShup (Cliente)',
        'Robô - Sanches',
        'API Cliente (Third-Party)'
      ] },
      { label: 'Fluxo Bot', name: 'fluxo_bot', type: 'select', options: [
        'Bot Simples',
        'Bot com Integração (chamada De APi de Terceiros)',
        'Não'
      ] },
      { label: 'Informações Usuários Omnia', name: 'informacoes_usuarios_omnia', type: 'text', required: true, description: "Setor || Status (Operação ou supervisão) || Nome operador || Email de operador || CPF. Ex.: Administrativo, Gerente, BENJAMIM PENTEADO, benjamim.penteado@vsphone.com.br || Financeiro, operador, MARIA BETANIA, maria.betania@vsphone.com.br, 000.000.000-84" },
      { label: 'Email de Triagem', name: 'email_triagem', type: 'text' },
      { label: 'Senha do Email', name: 'senha_email', type: 'text' },
      { label: 'Usuário Email', name: 'usuario_email', type: 'text' },
      { label: 'Servidor de Entrada IMAP', name: 'servidor_entrada_imap', type: 'text' },
      { label: 'Porta IMAP', name: 'imap_port', type: 'number'},
      { label: 'Servidor SMTP', name: 'servidor_smtp', type: 'text' },
      { label: 'Porta SMTP', name: 'smtp_port', type: 'number' },
      { label: 'Facebook Página', name: 'pg_facebook', type: 'text' },
      { label: 'ID Página Facebook', name: 'id_pg_facebook', type: 'text', required: true },
      { label: 'Instagram Página', name: 'pg_instagram', type: 'text', required: true },
      { label: 'ID Página Instagram', name: 'id_instagram', type: 'text', required: true },
      { label: 'URL Vsphone', name: 'url_vsphone', type: 'text', required: true },
      { label: 'Informações Bot', name: 'informacoes_bot', type: 'text', required: true, description: 'Informações sobre o Bot.'},
      { label: 'Motivos Encerramento Comercial', name: 'motivos_encerramento_comercial', type: 'text', required: true, description: 'Motivos para encerramento comercial.' },
      { label: 'Motivos Encerramento', name: 'motivos_encerramento', type: 'text', required: true, description: 'Motivos para encerramento.' },
      { label: 'Etapas Funil Comercial', name: 'etapas_funil_comercial', type: 'text', required: true, description: 'Etapas do funil comercial.' },
      { label: 'Etapas Funil Financeiro', name: 'etapas_funil_financeiro', type: 'text', required: true, description: 'Etapas do funil financeiro.' },
      { label: 'Automação', name: 'automacao', type: 'text', required: true, description: 'Ex.: Ao Encerrar como Demanda Futura (Criar outro protocolo dentro de 30 dias) Ao Converter o Lead em Venda (Criar outro protocolo dentro de 5 dias)' },
    ],
    VERSATIL: [
      { label: 'Informações Usuários Versatil', name: 'informacoes_usuarios_versatil', type: 'text', required: true },
      { label: 'Etapas Funil Esteira', name: 'etapas_funil_esteira', type: 'text', required: true, description: 'Ex.: Ao Encerrar como Demanda Futura (Criar outro protocolo dentro de 30 dias) Ao Converter o Lead em Venda (Criar outro protocolo dentro de 5 dias)' },
      { label: 'Automação', name: 'automacao', type: 'text', required: true, description: 'Ex.: Ao Encerrar como Demanda Futura (Criar outro protocolo dentro de 30 dias) Ao Converter o Lead em Venda (Criar outro protocolo dentro de 5 dias)' }
    ],
    GESTAO: [
      { label: 'Informações Usuários Gestão', name: 'informacoes_usuarios_versatil', type: 'text', required: true, description: "Setor || Status (Operação ou supervisão) || Nome operador || Email de operador Ex.: Administrativo, Gerente, BENJAMIM PENTEADO, benjamim.penteado@vsphone.com.br || Financeiro, operador, MARIA BETANIA, maria.betania@vsphone.com.br" },
      { label: 'URL Vsphone', name: 'url_vsphone', type: 'text', required: true },
      { label: 'Automação', name: 'automacao', type: 'text', required: true, description: 'Ex.: Ao Encerrar como Demanda Futura (Criar outro protocolo dentro de 30 dias) Ao Converter o Lead em Venda (Criar outro protocolo dentro de 5 dias)' }
    ],
    VSPHONE: [
      { label: 'Comercial VSGroup', name: 'vsphone_comercial_vsgroup', type: 'text', required: true, description: 'Nome do responsável comercial do cliente'},
      { label: 'Ramal ou Range de ramais', name: 'vsphone_range_ramais', type: 'text', required: true, description: 'Ex.: 1000 ou 1000-1005' },
      { label: 'Módulos Vsphone', name: 'vsphone_modulos', type: 'select', options: [
        'Powerdialer',
        'Integração Versatil',
        'Integração Omnia',
        'Contact Center',
        'Gravações',
        'Ramais administrativos'
      ], required: true},
      { label: 'Ambiente de implantação', name: 'vsphone_ambiente', type: 'select', options: [
        'Vsphone V3 (Ambiente COMPARTILHADO)',
        'Vsphone V3 (Ambiente DEDICADO)',
        'Vsphone V3 (Ambiente COMPARTILHADO) + Zendesk',
        'Vsphone V3 (Ambiente DEDICADO) + Zendesk',
        'Vsphone V2 (Ambiente COMPARTILHADO) + Powerdialer',
        'Vsphone V2 (Ambiente DEDICADO) + Powerdialer'
      ], required: true},
      { label: 'Quantidade de ramais', name: 'vsphone_qtd_ramais', type: 'text', required: true, description: 'Informe a quantidade de ramais de acordo com o tipo: Exemplo: Adm S/ Grav= 10  , CC = 10, Adm C/ Grav = 10 e etc...' },
      { label: 'Tipo de tronco', name: 'vsphone_tipo_tronco', type: 'select', options: [
        'Telecom Virtual',
        'FSM',
        'Outros'
      ], required: true},
      { label: 'Tipos de sinalização', name: 'vsphone_tipo_sinalizacao', type: 'select', options: [
        'SIP',
        'E1 - R2',
        'E1 - ISDN'
      ], required: true},
      { label: 'Quantidade de canais', name: 'vsphone_qtd_canais', type: 'text', required: true, description: 'Quantidade de chamadas simultâneas' },
      { label: 'Tipos de client SIP', name: 'vsphone_tipo_device', type: 'select', required: true, options: [
        'Telefones IP (VSLOC)',
        'Telefones IP (cliente)',
        'Softfone',
        'Webfone - WEBRTC (Avaliar com gestão técnica se for V2)'
      ], description: 'Dispositivo que vai ser utilizado o ramal'},
      { label: 'Portabilidade', name: 'vsphone_portabilidade', type: 'text' },
      { label: 'Numeros de portabilidade', name: 'vsphone_numeros_portados', type: 'text' },
      { label: 'Usuarios Vsphone', name: 'vsphone_usuarios', type: 'text', required: true, description: 'RAMAL   ||   NOME OPERADOR   ||  FILA DE ATENDIMENTO'},
      { label: 'Horario de atendimento', name: 'vsphone_horario_funcionamento', type: 'text', required: true, description: 'Horário de funcionamento' },
      { label: 'Parametros de tempo de atendimento', name: 'vsphone_parametros_tempo_atendimento', type: 'text', required: true },
      { label: 'Outras informações', name: 'vsphone_outras_informacoes', type: 'text', required: true, description: 'Outras informações que julgue necessária.'},
      { label: 'Fluxo MIRO URL', name: 'vsphone_fluxo_miro_url', type: 'text', required: true, description: 'URL do fluxo do Miro.'}
    ]
  };
  const handleBack = () => {
    router.push("/checklist-start"); // Caminho do formulário inicial

    return (
      <div className={styles.container}>
        <h1 className={styles.h1}>Formulário de Produtos</h1>
        {mensagem && <div className={styles.alertWarning}>{mensagem}</div>}
        <form onSubmit={handleFormSubmit}>
          {produtosSelecionados.map((produto) => (
            <div key={produto} className={styles.card}>
              <div
                className={styles.cardBody}
                onClick={() => setActiveProduct(activeProduct === produto ? null : produto)}
              >
                {produto}
              </div>
              {activeProduct === produto && (
                <div>
                  {produtosCampos[produto]?.map((field) => (
                    <div key={field.name} className={styles.formGroup}>
                      <label className={styles.formLabel} htmlFor={field.name}>
                        {field.label}
                      </label>
                      {field.type === 'select' ? (
                        <select
                          id={field.name}
                          name={field.name}
                          onChange={handleInputChange}
                          className={styles.formControl}
                          required={field.required}
                        >
                          <option value="">Selecione uma opção</option>
                          {field.options?.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={field.name}
                          name={field.name}
                          type={field.type}
                          onChange={handleInputChange}
                          className={styles.formControl}
                          required={field.required}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={handleBack}
            className={`${styles.btn} ${styles.btnSecondary}`}
          >
            Voltar
          </button>
          <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>
            Salvar e Avançar
          </button>
        </form>
      </div>
    );
  };

export default FormularioProdutos;