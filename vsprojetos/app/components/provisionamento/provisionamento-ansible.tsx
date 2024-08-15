import { useState } from 'react';
import styles from './styles.module.css';

const provAnsible = () => {
  const [form, setForm] = useState({
    inventoryName: '',
    projectName: '',
    jobTemplate: '',
    credentials: '',
    hostsFile: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(form);
    alert('Provisionamento Ansible realizado com sucesso!');
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.header}>Provisionamento Ansible</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.label}>Nome do Inventário:</label>
        <input type="text" name="inventoryName" className={styles.input} value={form.inventoryName} onChange={handleChange} />
        <label className={styles.label}>Nome do Projeto:</label>
        <input type="text" name="projectName" className={styles.input} value={form.projectName} onChange={handleChange} />
        <label className={styles.label}>Template de Job:</label>
        <input type="text" name="jobTemplate" className={styles.input} value={form.jobTemplate} onChange={handleChange} />
        <label className={styles.label}>Credenciais:</label>
        <input type="text" name="credentials" className={styles.input} value={form.credentials} onChange={handleChange} />
        <label className={styles.label}>Arquivo de Hosts:</label>
        <input type="text" name="hostsFile" className={styles.input} value={form.hostsFile} onChange={handleChange} />
        <div className={styles.monitoringPanel}>
          <h3>Monitoramento</h3>
          <p>Aqui você pode monitorar o status dos deploys.</p>
        </div>
        <div className={styles.confirmation}>
          <button type="submit" className={styles.button}>Confirmar</button>
        </div>
      </form>
    </div>
  );
};

export default provAnsible;
