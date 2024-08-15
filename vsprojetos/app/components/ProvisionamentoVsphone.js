import { useState } from 'react';

const ProvisionamentoVsphone = () => {
  const [formData, setFormData] = useState({
    identificador: '',
    nomeEmpresa: '',
    gerenciadoPorSBC: 'SIM',
    uriRegistroSIP: '',
    acessoAplicacaoFQDN: '',
    matriz: 'Empresa master',
    licenca: '',
    ipPABX: '',
    ramalInicial: '',
    quantidade: '',
    nomeTronco: '',
    host: '',
    prefixo: '',
    registro: '',
    usuario: '',
    senha: '',
    did: '',
    codecs: {
      alaw: false,
      ulaw: false,
      gsm: false,
      g729: false,
      h264: false,
      g722: false,
      opus: false,
      vp8: false,
      vp9: false,
    },
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({
        ...prev,
        codecs: {
          ...prev.codecs,
          [name]: checked,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Enviar os dados do formulário para a API
    const response = await axios.post('/api/provisionamento-vsphone', formData);
    if (response.status === 200) {
      alert('Provisionamento Vsphone realizado com sucesso!');
    } else {
      alert('Erro no provisionamento Vsphone');
    }
  };

  return (
    <div>
      <h1>Provisionamento Vsphone</h1>
      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Dados da Empresa</legend>
          <label>
            Identificador:
            <input type="text" name="identificador" value={formData.identificador} onChange={handleChange} />
          </label>
          <label>
            Nome da empresa:
            <input type="text" name="nomeEmpresa" value={formData.nomeEmpresa} onChange={handleChange} />
          </label>
          <label>
            Gerenciado por SBC:
            <select name="gerenciadoPorSBC" value={formData.gerenciadoPorSBC} onChange={handleChange}>
              <option value="SIM">SIM</option>
              <option value="NAO">NAO</option>
            </select>
          </label>
          <label>
            URI registro SIP:
            <input type="text" name="uriRegistroSIP" value={formData.uriRegistroSIP} onChange={handleChange} />
          </label>
          <label>
            Acesso aplicação FQDN:
            <input type="text" name="acessoAplicacaoFQDN" value={formData.acessoAplicacaoFQDN} onChange={handleChange} />
          </label>
          <label>
            Matriz:
            <select name="matriz" value={formData.matriz} onChange={handleChange}>
              <option value="Empresa master">Empresa master</option>
              <option value="Virtual Sistemas">Virtual Sistemas</option>
            </select>
          </label>
          <label>
            Licença:
            <input type="text" name="licenca" value={formData.licenca} onChange={handleChange} />
          </label>
        </fieldset>

        <fieldset>
          <legend>PABX</legend>
          <label>
            Informar IP do PABX:
            <input type="text" name="ipPABX" value={formData.ipPABX} onChange={handleChange} />
          </label>
        </fieldset>

        <fieldset>
          <legend>Configurações</legend>
          <label>
            Ramal Inicial:
            <input type="text" name="ramalInicial" value={formData.ramalInicial} onChange={handleChange} />
          </label>
          <label>
            Quantidade:
            <input type="text" name="quantidade" value={formData.quantidade} onChange={handleChange} />
          </label>
          <label>
            Nome do Tronco:
            <input type="text" name="nomeTronco" value={formData.nomeTronco} onChange={handleChange} />
          </label>
          <label>
            Host:
            <input type="text" name="host" value={formData.host} onChange={handleChange} />
          </label>
          <label>
            Prefixo:
            <input type="text" name="prefixo" value={formData.prefixo} onChange={handleChange} />
          </label>
          <label>
            Registro:
            <input type="text" name="registro" value={formData.registro} onChange={handleChange} />
          </label>
          <label>
            Usuário:
            <input type="text" name="usuario" value={formData.usuario} onChange={handleChange} />
          </label>
          <label>
            Senha:
            <input type="password" name="senha" value={formData.senha} onChange={handleChange} />
          </label>
          <label>
            DID:
            <input type="text" name="did" value={formData.did} onChange={handleChange} />
          </label>
          <fieldset>
            <legend>Codecs</legend>
            {Object.keys(formData.codecs).map((codec) => (
              <label key={codec}>
                <input type="checkbox" name={codec} checked={formData.codecs[codec]} onChange={handleChange} />
                {codec.toUpperCase()}
              </label>
            ))}
          </fieldset>
        </fieldset>

        <button type="submit">Confirmar</button>
      </form>
    </div>
  );
};

export default ProvisionamentoVsphone;
