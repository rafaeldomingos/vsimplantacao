"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from './stylesFormInicial.module.css'; // Importando o CSS
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding, faUser, faPhone, faEnvelope, faMapMarkerAlt, faCity } from '@fortawesome/free-solid-svg-icons';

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
  url_download: string;
}

const FormularioInicial = () => {
  const router = useRouter();
  const [cnpj, setCnpj] = useState<string>("");
  const [cliente, setCliente] = useState<string>("");
  const [produtosSelecionados, setProdutosSelecionados] = useState<string[]>([]);
  const [tel1, setTel1] = useState<string>("");
  const [tel2, setTel2] = useState<string>("");
  const [email1, setEmail1] = useState<string>("");
  const [email2, setEmail2] = useState<string>("");
  const [contato1, setContato1] = useState<string>("");
  const [contato2, setContato2] = useState<string>("");
  const [logradouro, setLogradouro] = useState<string>("");
  const [cidade, setCidade] = useState<string>("");
  const [uf, setUf] = useState<string>("");
  const [mensagem, setMensagem] = useState<string>("");

  const situacao = "1";
  const atividade = "";

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      router.push('/');
    }
  }, [router]);

  const handleProdutoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = event.target;
    setProdutosSelecionados((prevSelecionados) =>
      checked
        ? [...prevSelecionados, value]
        : prevSelecionados.filter((produto) => produto !== value)
    );
  };

  const sanitizeCnpj = (value: string) => {
    return value.replace(/[^0-9]/g, "");
  };

  const handleCnpjChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const sanitizedValue = sanitizeCnpj(event.target.value);
    setCnpj(sanitizedValue);
  };

  const sanitizeTel = (value: string) => {
    return value.replace(/\D/g, '');
  };

  const handleTel1Change = (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    const sanitizedValue = sanitizeTel(rawValue);
    const formattedValue = sanitizedValue
      .replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    setTel1(formattedValue);
  };

  const handleTel2Change = (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    const sanitizedValue = sanitizeTel(rawValue);
    const formattedValue = sanitizedValue
      .replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    setTel2(formattedValue);
  };

  const validateEmail = (email: string) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (produtosSelecionados.length === 0) {
      setMensagem("Por favor, selecione ao menos um produto.");
      return;
    }

    if (!validateEmail(email1) || !validateEmail(email2)) {
      setMensagem("Por favor, insira um endereço de e-mail válido.");
      return;
    }

    const formData: FormDataStep1 = {
      cnpj,
      cliente,
      projeto: produtosSelecionados.join(","), // Adiciona os produtos selecionados, separados por vírgula
      tel1: tel1 || "any",
      tel2: tel2 || "any",
      email1: email1 || "any",
      email2: email2 || "any",
      contato1: contato1 || "any",
      contato2: contato2 || "any",
      logradouro: logradouro || "any",
      cidade,
      uf,
      situacao,
      atividade,
      data_fim: "",
      url_download: `https://vsimplantacao.virtualsistemas.com.br/api/generate-pdf/${cnpj}?access_token=eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ`,
    };

    // Salvar os dados no localStorage
    localStorage.setItem('formDataStep1', JSON.stringify(formData));

    try {
      // Redirecionar para o próximo formulário
      router.push("/checklist"); // Substitua pelo caminho do próximo formulário
    } catch (error) {
      console.error("Erro ao redirecionar para o próximo formulário", error);
    }
  };

  const limparCampos = () => {
    setCnpj("");
    setCliente("");
    setProdutosSelecionados([]); // Limpar produtos selecionados
    setTel1("");
    setTel2("");
    setEmail1("");
    setEmail2("");
    setContato1("");
    setContato2("");
    setLogradouro("");
    setCidade("");
    setUf("");
  };

  const produtosOptions = [
    "VSOMNIA",
    "VSPHONE",
    "GESTAO",
    "VERSATIL",
  ];

  const ufs = [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"
  ];

  return (
    <div className={`max-w-20x5 mx-auto bg-white p-6 rounded-lg shadow-md ${styles.formContainer}`}>
      <h2 className={`${styles.heading} text-center`}>Nova implantação</h2>
      {mensagem && (
        <div className={`${styles.message} ${mensagem.includes("Erro") ? styles.error : styles.success}`}>
          {mensagem}
        </div>
      )}
      <form onSubmit={handleFormSubmit} className={`${styles.form}`}>
        <div className="w-full mb-4">
          <label className={`${styles.label} block text-sm font-bold text-gray-700`}>Produto(s)</label>
          <div className={`flex flex-wrap ${styles.checkboxContainer}`}>
            {produtosOptions.map((produto) => (
              <div key={produto} className="flex items-center font-bold mr-4 mb-2">
                <input
                  type="checkbox"
                  id={produto}
                  name="produto"
                  value={produto}
                  checked={produtosSelecionados.includes(produto)}
                  onChange={handleProdutoChange}
                  className={`${styles.checkbox} h-4 w-4`}
                />
                <label htmlFor={produto} className={`${styles.checkboxLabel} ml-2 text-sm text-gray-700`}>
                  {produto}
                </label>
              </div>
            ))}
          </div>
        </div>
        <div className={`${styles.formRow}`}>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="cnpj" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faBuilding} className={styles.icon} /> CNPJ
            </label>
            <input
              type="text"
              id="cnpj"
              name="cnpj"
              value={cnpj}
              onChange={handleCnpjChange}
              className={`${styles.input} mt-1`}
              required
            />
          </div>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="cliente" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faUser} className={styles.icon} /> Razão social
            </label>
            <input
              type="text"
              id="cliente"
              name="cliente"
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              className={`${styles.input} mt-1`}
              required
            />
          </div>
        </div>
        <div className={`${styles.formRow}`}>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="tel1" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faPhone} className={styles.icon} /> Telefone (contratante)
            </label>
            <input
              type="text"
              id="tel1"
              name="tel1"
              value={tel1}
              onChange={handleTel1Change}
              className={`${styles.input} mt-1`}
              placeholder="(31) 3245-6213"
            />
          </div>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="tel2" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faPhone} className={styles.icon} /> Telefone (técnico)
            </label>
            <input
              type="text"
              id="tel2"
              name="tel2"
              value={tel2}
              onChange={handleTel2Change}
              className={`${styles.input} mt-1`}
              placeholder="(31) 3245-6213"
            />
          </div>
        </div>
        <div className={`${styles.formRow}`}>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="email1" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faEnvelope} className={styles.icon} /> Email (contratante)
            </label>
            <input
              type="email"
              id="email1"
              name="email1"
              value={email1}
              onChange={(e) => setEmail1(e.target.value)}
              className={`${styles.input} mt-1`}
            />
          </div>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="email2" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faEnvelope} className={styles.icon} /> Email (técnico)
            </label>
            <input
              type="email"
              id="email2"
              name="email2"
              value={email2}
              onChange={(e) => setEmail2(e.target.value)}
              className={`${styles.input} mt-1`}
            />
          </div>
        </div>
        <div className={`${styles.formRow}`}>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="contato1" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faUser} className={styles.icon} /> Nome contato (principal)
            </label>
            <input
              type="text"
              id="contato1"
              name="contato1"
              value={contato1}
              onChange={(e) => setContato1(e.target.value)}
              className={`${styles.input} mt-1`}
            />
          </div>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="contato2" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faUser} className={styles.icon} /> Nome contato (técnico)
            </label>
            <input
              type="text"
              id="contato2"
              name="contato2"
              value={contato2}
              onChange={(e) => setContato2(e.target.value)}
              className={`${styles.input} mt-1`}
            />
          </div>
        </div>
        <div className={`${styles.formRow}`}>
          <div className={`${styles.formColumn}`}>
            <label htmlFor="logradouro" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faMapMarkerAlt} className={styles.icon} /> Logradouro
            </label>
            <input
              type="text"
              id="logradouro"
              name="logradouro"
              value={logradouro}
              onChange={(e) => setLogradouro(e.target.value)}
              className={`${styles.input} mt-1`}
            />
          </div>
          <div className={`${styles.formColumn} flex items-center`}>
            <label htmlFor="cidade" className={`${styles.label} block text-sm font-medium text-gray-700`}>
              <FontAwesomeIcon icon={faCity} className={styles.icon} /> Cidade
            </label>
            <input
              type="text"
              id="cidade"
              name="cidade"
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              className={`${styles.input} mt-1 ${styles.cidadeInput}`} // Aumentar a largura do campo Cidade
            />
            <select
              id="uf"
              name="uf"
              value={uf}
              onChange={(e) => setUf(e.target.value)}
              className={`${styles.input} mt-1 ${styles.ufInput}`} // Ajustar a largura do campo UF
            >
              <option value="">UF</option>
              {ufs.map((uf) => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={`${styles.submitButtonContainer}`}>
          <button
            type="submit"
            className={`${styles.submitButton} inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700`}
          >
            Próxima etapa
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioInicial;
