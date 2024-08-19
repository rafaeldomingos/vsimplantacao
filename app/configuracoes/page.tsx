"use client";
import { useState } from "react";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

const Configuracoes = () => {
  // Estados para Configurações Gerais do Sistema
  const [nomeSistema, setNomeSistema] = useState<string>("");
  const [idioma, setIdioma] = useState<string>("Português");
  const [fusoHorario, setFusoHorario] = useState<string>("UTC");

  // Estados para Configurações de Projeto
  const [diasVencimento, setDiasVencimento] = useState<number>(30);
  const [diasTolerancia, setDiasTolerancia] = useState<number>(5);
  const [prioridades, setPrioridades] = useState<string[]>(["Baixa", "Média", "Alta"]);
  const [templatesProjeto, setTemplatesProjeto] = useState<string[]>(["Template1", "Template2"]); // Exemplo
  const [camposPersonalizados, setCamposPersonalizados] = useState<string[]>([]); // Exemplo

  // Estados para Configurações de Tarefas e Fluxos de Trabalho
  const [estadosTarefa, setEstadosTarefa] = useState<string[]>(["Novo", "Em andamento", "Levantamento", "Treinamento", "Pusado"]);
  const [notificacoes, setNotificacoes] = useState<boolean>(true);
  const [alertas, setAlertas] = useState<boolean>(true);

  // Estados para Configurações de Integrações
  const [integrações, setIntegrações] = useState<Record<string, boolean>>({
    VsOmnia: false
  });

  // Estados para Configurações de Automação
  const [automação, setAutomação] = useState<Record<string, boolean>>({
    tarefas: false,
    relatórios: false,
    backups: false,
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("nome_sistema", nomeSistema);
    formData.append("idioma", idioma);
    formData.append("fuso_horario", fusoHorario);
    formData.append("dias_vencimento", diasVencimento.toString());
    formData.append("dias_tolerancia", diasTolerancia.toString());
    formData.append("prioridades", JSON.stringify(prioridades));
    formData.append("templates_projeto", JSON.stringify(templatesProjeto));
    formData.append("campos_personalizados", JSON.stringify(camposPersonalizados));
    formData.append("estados_tarefa", JSON.stringify(estadosTarefa));
    formData.append("notificacoes", JSON.stringify(notificacoes));
    formData.append("alertas", JSON.stringify(alertas));
    formData.append("integrações", JSON.stringify(integrações));
    formData.append("automação", JSON.stringify(automação));

    try {
      const response = await fetch("https://vsimplantacao.virtualsistemas.com.br/api/configuracoes", {
        method: "POST",
        headers: {
          "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ",
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Configurações salvas com sucesso:", data);
        // Limpar formulário ou mostrar mensagem de sucesso
      } else {
        console.error("Falha ao salvar configurações:", response.statusText);
        // Tratar erro: mostrar mensagem de erro para o usuário
      }
    } catch (error) {
      console.error("Erro:", error);
      // Tratar erro de rede
    }
  };

  return (
    <>
      <div className="mx-auto max-w-270">
        <Breadcrumb pageName="Configurações" />
        <div className="grid grid-cols-5 gap-8">
          <div className="col-span-5 xl:col-span-3">
            <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
              <div className="border-b border-stroke px-7 py-4 dark:border-strokedark">
                <h3 className="font-medium text-black dark:text-white">Configurações do Sistema</h3>
              </div>
              <div className="p-7">
                <form onSubmit={handleSubmit}>
                  {/* Configurações Gerais do Sistema */}
                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white" htmlFor="nomeSistema">
                      Nome do Sistema
                    </label>
                    <input
                      type="text"
                      id="nomeSistema"
                      value={nomeSistema}
                      onChange={(e) => setNomeSistema(e.target.value)}
                      placeholder="Nome do Sistema"
                      className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      required
                    />
                  </div>

                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white" htmlFor="idioma">
                      Idioma
                    </label>
                    <select
                      id="idioma"
                      value={idioma}
                      onChange={(e) => setIdioma(e.target.value)}
                      className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      required
                    >
                      <option value="Português">Português</option>
                      <option value="Inglês">Inglês</option>
                      <option value="Espanhol">Espanhol</option>
                      {/* Adicione outros idiomas conforme necessário */}
                    </select>
                  </div>

                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white" htmlFor="fusoHorario">
                      Fuso Horário
                    </label>
                    <input
                      type="text"
                      id="fusoHorario"
                      value={fusoHorario}
                      onChange={(e) => setFusoHorario(e.target.value)}
                      placeholder="UTC"
                      className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      required
                    />
                  </div>

                  {/* Configurações de Projeto */}
                  <div className="mb-5.5 flex flex-col gap-5.5 sm:flex-row">
                    <div className="w-full sm:w-1/2">
                      <label className="mb-3 block text-sm font-medium text-black dark:text-white" htmlFor="diasVencimento">
                        Dias para Vencimento de Novo Projeto
                      </label>
                      <input
                        type="number"
                        id="diasVencimento"
                        value={diasVencimento}
                        onChange={(e) => setDiasVencimento(Number(e.target.value))}
                        placeholder="30"
                        className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        required
                      />
                    </div>

                    <div className="w-full sm:w-1/2">
                      <label className="mb-3 block text-sm font-medium text-black dark:text-white" htmlFor="diasTolerancia">
                        Dias de Tolerância para Atrasos
                      </label>
                      <input
                        type="number"
                        id="diasTolerancia"
                        value={diasTolerancia}
                        onChange={(e) => setDiasTolerancia(Number(e.target.value))}
                        placeholder="5"
                        className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                      Prioridades de Projeto
                    </label>
                    <div className="flex flex-col gap-2">
                      {prioridades.map((prioridade) => (
                        <span key={prioridade} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`prioridade-${prioridade}`}
                            checked={prioridades.includes(prioridade)}
                            onChange={() =>
                              setPrioridades((prevPrioridades) =>
                                prevPrioridades.includes(prioridade)
                                  ? prevPrioridades.filter((p) => p !== prioridade)
                                  : [...prevPrioridades, prioridade]
                              )
                            }
                          />
                          <label htmlFor={`prioridade-${prioridade}`} className="text-black dark:text-white">
                            {prioridade}
                          </label>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white" htmlFor="templatesProjeto">
                      Templates de Projeto
                    </label>
                    <input
                      type="text"
                      id="templatesProjeto"
                      value={templatesProjeto.join(", ")}
                      onChange={(e) => setTemplatesProjeto(e.target.value.split(",").map((t) => t.trim()))}
                      placeholder="Template1, Template2"
                      className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      required
                    />
                  </div>

                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white" htmlFor="camposPersonalizados">
                      Campos Personalizados
                    </label>
                    <input
                      type="text"
                      id="camposPersonalizados"
                      value={camposPersonalizados.join(", ")}
                      onChange={(e) => setCamposPersonalizados(e.target.value.split(",").map((c) => c.trim()))}
                      placeholder="Campo1, Campo2"
                      className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      required
                    />
                  </div>

                  {/* Configurações de Tarefas e Fluxos de Trabalho */}
                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white" htmlFor="estadosTarefa">
                      Estados das Tarefas
                    </label>
                    <input
                      type="text"
                      id="estadosTarefa"
                      value={estadosTarefa.join(", ")}
                      onChange={(e) => setEstadosTarefa(e.target.value.split(",").map((e) => e.trim()))}
                      placeholder="Por Fazer, Em Progresso, Concluído"
                      className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      required
                    />
                  </div>

                  <div className="mb-5.5 flex flex-col gap-5.5 sm:flex-row">
                    <div className="w-full sm:w-1/2">
                      <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                        Notificações
                      </label>
                      <input
                        type="checkbox"
                        id="notificacoes"
                        checked={notificacoes}
                        onChange={() => setNotificacoes((prev) => !prev)}
                        className="mr-2"
                      />
                      <label htmlFor="notificacoes" className="text-black dark:text-white">
                        Ativar notificações
                      </label>
                    </div>

                    <div className="w-full sm:w-1/2">
                      <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                        Alertas
                      </label>
                      <input
                        type="checkbox"
                        id="alertas"
                        checked={alertas}
                        onChange={() => setAlertas((prev) => !prev)}
                        className="mr-2"
                      />
                      <label htmlFor="alertas" className="text-black dark:text-white">
                        Ativar alertas
                      </label>
                    </div>
                  </div>

                  {/* Configurações de Integrações */}
                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                      Integrações
                    </label>
                    <div className="flex flex-col gap-2">
                      {Object.keys(integrações).map((integração) => (
                        <span key={integração} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`integração-${integração}`}
                            checked={integrações[integração]}
                            onChange={() =>
                              setIntegrações((prev) => ({
                                ...prev,
                                [integração]: !prev[integração],
                              }))
                            }
                          />
                          <label htmlFor={`integração-${integração}`} className="text-black dark:text-white">
                            {integração.charAt(0).toUpperCase() + integração.slice(1)}
                          </label>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Configurações de Automação */}
                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                      Automação
                    </label>
                    <div className="flex flex-col gap-2">
                      {Object.keys(automação).map((item) => (
                        <span key={item} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`automação-${item}`}
                            checked={automação[item]}
                            onChange={() =>
                              setAutomação((prev) => ({
                                ...prev,
                                [item]: !prev[item],
                              }))
                            }
                          />
                          <label htmlFor={`automação-${item}`} className="text-black dark:text-white">
                            {item.charAt(0).toUpperCase() + item.slice(1)}
                          </label>
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="rounded bg-primary py-2 px-4 text-white hover:bg-primary-dark focus:outline-none dark:bg-primary-dark dark:hover:bg-primary"
                  >
                    Salvar Configurações
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Configuracoes;
