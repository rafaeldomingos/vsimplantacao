import { useState } from 'react';
import styles from './styles.module.css';

const ProvisionVsphone = () => {
  const [form, setForm] = useState({
    identifier: '',
    companyName: '',
    managedBySBC: 'SIM',
    sipUri: '',
    fqdn: '',
    masterCompany: 'Empresa master',
    license: '',
    pabxIp: '',
    extensionStart: '',
    extensionQty: '',
    trunkName: '',
    host: '',
    prefix: '',
    registration: '',
    user: '',
    password: '',
    did: '',
    codecs: [] as string[],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setForm((prevState) => {
      const codecs = checked
        ? [...prevState.codecs, name]
        : prevState.codecs.filter((codec) => codec !== name);
      return { ...prevState, codecs };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(form);
    alert('Provisionamento Vsphone realizado com sucesso!');
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.header}>Provisionamento Vsphone</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <h3>Empresa</h3>
        <label className={styles.label}>Identificador:</label>
        <input type="text" name="identifier" className={styles.input} value={form.identifier} onChange={handleChange} />
        <label className={styles.label}>Nome da empresa:</label>
        <input type="text" name="companyName" className={styles.input} value={form.companyName} onChange={handleChange} />
        <label className={styles.label}>Gerenciado por SBC:</label>
        <select name="managedBySBC" className={styles.select} value={form.managedBySBC} onChange={handleChange}>
          <option value="SIM">SIM</option>
          <option value="NAO">NAO</option>
        </select>
        <label className={styles.label}>URI registro SIP:</label>
        <input type="text" name="sipUri" className={styles.input} value={form.sipUri} onChange={handleChange} />
        <label className={styles.label}>Acesso aplicação FQDN:</label>
        <input type="text" name="fqdn" className={styles.input} value={form.fqdn} onChange={handleChange} />
        <label className={styles.label}>Matriz:</label>
        <select name="masterCompany" className={styles.select} value={form.masterCompany} onChange={handleChange}>
          <option value="Empresa master">Empresa master</option>
          <option value="Virtual Sistemas">Virtual Sistemas</option>
        </select>
        <label className={styles.label}>Licenca:</label>
        <input type="text" name="license" className={styles.input} value={form.license} onChange={handleChange} />
        <h3>PABX</h3>
        <label className={styles.label}>Informar IP do PABX:</label>
        <input type="text" name="pabxIp" className={styles.input} value={form.pabxIp} onChange={handleChange} />
        <h3>Configurações</h3>
        <label className={styles.label}>Ramal Inicial:</label>
        <input type="text" name="extensionStart" className={styles.input} value={form.extensionStart} onChange={handleChange} />
        <label className={styles.label}>Quantidade:</label>
        <input type="text" name="extensionQty" className={styles.input} value={form.extensionQty} onChange={handleChange} />
        <label className={styles.label}>Nome do Tronco:</label>
        <input type="text" name="trunkName" className={styles.input} value={form.trunkName} onChange={handleChange} />
        <label className={styles.label}>Host:</label>
        <input type="text" name="host" className={styles.input} value={form.host} onChange={handleChange} />
        <label className={styles.label}>Prefixo:</label>
        <input type="text" name="prefix" className={styles.input} value={form.prefix} onChange={handleChange} />
        <label className={styles.label}>Registro:</label>
        <input type="text" name="registration" className={styles.input} value={form.registration} onChange={handleChange} />
        <label className={styles.label}>Usuario:</label>
        <input type="text" name="user" className={styles.input} value={form.user} onChange={handleChange} />
        <label className={styles.label}>Senha:</label>
        <input type="password" name="password" className={styles.input} value={form.password} onChange={handleChange} />
        <label className={styles.label}>DID:</label>
        <input type="text" name="did" className={styles.input} value={form.did} onChange={handleChange} />
        <h3>Codecs</h3>
        {['ALAW', 'ULAW', 'GSM', 'G729', 'H264', 'G722', 'OPUS', 'VP8', 'VP9'].map((codec) => (
          <label key={codec} className={styles.codec}>
            <input type="checkbox" name={codec} checked={form.codecs.includes(codec)} onChange={handleCheckboxChange} />
            {codec}
          </label>
        ))}
        <div className={styles.confirmation}>
          <button type="submit" className={styles.button}>Confirmar</button>
        </div>
      </form>
    </div>
  );
};

export default ProvisionVsphone;
