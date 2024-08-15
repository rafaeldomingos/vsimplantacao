"use client";
import { useState } from "react";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

const Settings = () => {
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [tipo, setTipo] = useState(false);
  const [addUser, setAddUser] = useState(false);
  const [delUser, setDelUser] = useState(false);
  const [updatedUser, setUpdatedUser] = useState(false);
  const [addProj, setAddProj] = useState(false);
  const [updateProj, setUpdateProj] = useState(false);
  const [statusProj, setStatusProj] = useState(false);
  const [changePass, setChangePass] = useState(false);
  const [relFechados, setRelFechados] = useState(false);
  const [relQtd, setRelQtd] = useState(false);
  const [relEnvio, setRelEnvio] = useState(false);
  const [alertaAtraso, setAlertaAtraso] = useState(false);
  const [alertaAtividade, setAlertaAtividade] = useState(false);
  const [pipeline, setPipeline] = useState(false);
  const [chart, setChart] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("phoneNumber", phoneNumber);
    formData.append("emailAddress", emailAddress);
    formData.append("username", username);
    formData.append("password", password);
    formData.append("tipo", tipo ? "1" : "0");
    formData.append("add_user", addUser ? "1" : "0");
    formData.append("del_user", delUser ? "1" : "0");
    formData.append("updated_user", updatedUser ? "1" : "0");
    formData.append("add_proj", addProj ? "1" : "0");
    formData.append("update_proj", updateProj ? "1" : "0");
    formData.append("status_proj", statusProj ? "1" : "0");
    formData.append("change_pass", changePass ? "1" : "0");
    formData.append("rel_fechados", relFechados ? "1" : "0");
    formData.append("rel_qtd", relQtd ? "1" : "0");
    formData.append("rel_envio", relEnvio ? "1" : "0");
    formData.append("alerta_atraso", alertaAtraso ? "1" : "0");
    formData.append("alerta_atividade", alertaAtividade ? "1" : "0");
    formData.append("pipeline", pipeline ? "1" : "0");
    formData.append("chart", chart ? "1" : "0");

    const requestOptions: RequestInit = {
      method: "POST",
      headers: {
        "x-access-token": "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ",
      },
      body: formData,
    };

    try {
      const response = await fetch("http://172.16.4.97:4001/user", requestOptions);
      if (response.ok) {
        const data = await response.json();
        console.log("User created successfully:", data);
        // Clear form or show success message
      } else {
        console.error("Failed to create user:", response.statusText);
        // Handle error: show error message to user
      }
    } catch (error) {
      console.error("Error:", error);
      // Handle network error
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
                <h3 className="font-medium text-black dark:text-white">
                  Informações pessoais
                </h3>
              </div>
              <div className="p-7">
                <form onSubmit={handleSubmit}>
                  <div className="mb-5.5 flex flex-col gap-5.5 sm:flex-row">
                    <div className="w-full sm:w-1/2">
                      <label
                        className="mb-3 block text-sm font-medium text-black dark:text-white"
                        htmlFor="fullName"
                      >
                        Nome completo
                      </label>
                      <input
                        className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        type="text"
                        name="fullName"
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Leandro Alves"
                        required
                      />
                    </div>

                    <div className="w-full sm:w-1/2">
                      <label
                        className="mb-3 block text-sm font-medium text-black dark:text-white"
                        htmlFor="phoneNumber"
                      >
                        Telefone
                      </label>
                      <input
                        className="w-full rounded border border-stroke bg-gray px-4.5 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        type="text"
                        name="phoneNumber"
                        id="phoneNumber"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+553132456213"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-5.5">
                    <label
                      className="mb-3 block text-sm font-medium text-black dark:text-white"
                      htmlFor="emailAddress"
                    >
                      E-mail
                    </label>
                    <input
                      className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      type="email"
                      name="emailAddress"
                      id="emailAddress"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="leandro.awk@gmail.com"
                      required
                    />
                  </div>

                  <div className="mb-5.5">
                    <label
                      className="mb-3 block text-sm font-medium text-black dark:text-white"
                      htmlFor="Username"
                    >
                      Usuário
                    </label>
                    <input
                      className="w-full rounded border border-stroke bg-gray px-4.5 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      type="text"
                      name="Username"
                      id="Username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="leandro.awk"
                      required
                    />
                  </div>

                  <div className="mb-5.5">
                    <label
                      className="mb-3 block text-sm font-medium text-black dark:text-white"
                      htmlFor="password"
                    >
                      Senha
                    </label>
                    <input
                      className="w-full rounded border border-stroke bg-gray py-3 pl-11.5 pr-4.5 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      type="password"
                      name="password"
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="******"
                      required
                    />
                  </div>

                  <div className="flex justify-end gap-4.5">
                    <button
                      className="flex justify-center rounded border border-stroke px-6 py-2 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white"
                      type="button"
                    >
                      Cancelar
                    </button>
                    <button
                      className="flex justify-center rounded bg-primary px-6 py-2 font-medium text-gray hover:bg-opacity-95"
                      type="submit"
                    >
                      Salvar
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="col-span-5 xl:col-span-2">
            <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
              <div className="border-b border-stroke px-7 py-4 dark:border-strokedark">
                <h3 className="font-medium text-black dark:text-white">
                  Permissões:
                </h3>
              </div>
              <div className="p-7">
                <form>
                  <div className="space-y-3.5">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="addUser"
                        name="addUser"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={addUser}
                        onChange={(e) => setAddUser(e.target.checked)}
                      />
                      <label
                        htmlFor="addUser"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Adicionar usuario
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="delUser"
                        name="delUser"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={delUser}
                        onChange={(e) => setDelUser(e.target.checked)}
                      />
                      <label
                        htmlFor="delUser"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Remover usuario
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="updatedUser"
                        name="updatedUser"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={updatedUser}
                        onChange={(e) => setUpdatedUser(e.target.checked)}
                      />
                      <label
                        htmlFor="updatedUser"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Modificar usuario
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="addProj"
                        name="addProj"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={addProj}
                        onChange={(e) => setAddProj(e.target.checked)}
                      />
                      <label
                        htmlFor="addProj"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Cadastrar projeto
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="updateProj"
                        name="updateProj"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={updateProj}
                        onChange={(e) => setUpdateProj(e.target.checked)}
                      />
                      <label
                        htmlFor="updateProj"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Atualizar projeto
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="statusProj"
                        name="statusProj"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={statusProj}
                        onChange={(e) => setStatusProj(e.target.checked)}
                      />
                      <label
                        htmlFor="statusProj"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Status Projeto
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="changePass"
                        name="changePass"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={changePass}
                        onChange={(e) => setChangePass(e.target.checked)}
                      />
                      <label
                        htmlFor="changePass"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Alterar senha
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="relFechados"
                        name="relFechados"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={relFechados}
                        onChange={(e) => setRelFechados(e.target.checked)}
                      />
                      <label
                        htmlFor="relFechados"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Relatorios (projetos fechados/finalizados)
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="relQtd"
                        name="relQtd"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={relQtd}
                        onChange={(e) => setRelQtd(e.target.checked)}
                      />
                      <label
                        htmlFor="relQtd"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Relatorios (Metricas)
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="relEnvio"
                        name="relEnvio"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={relEnvio}
                        onChange={(e) => setRelEnvio(e.target.checked)}
                      />
                      <label
                        htmlFor="relEnvio"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Relatorios (Envio por email)
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="alertaAtraso"
                        name="alertaAtraso"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={alertaAtraso}
                        onChange={(e) => setAlertaAtraso(e.target.checked)}
                      />
                      <label
                        htmlFor="alertaAtraso"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Alertas de atrasos
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="alertaAtividade"
                        name="alertaAtividade"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={alertaAtividade}
                        onChange={(e) => setAlertaAtividade(e.target.checked)}
                      />
                      <label
                        htmlFor="alertaAtividade"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Alerta de atividade
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="pipeline"
                        name="pipeline"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={pipeline}
                        onChange={(e) => setPipeline(e.target.checked)}
                      />
                      <label
                        htmlFor="pipeline"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Visualizar pipeline/esteira
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="chart"
                        name="chart"
                        className="rounded border border-stroke focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        checked={chart}
                        onChange={(e) => setChart(e.target.checked)}
                      />
                      <label
                        htmlFor="chart"
                        className="ml-3 block text-sm font-medium text-black dark:text-white"
                      >
                        Graficos
                      </label>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Settings;
