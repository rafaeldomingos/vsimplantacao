import { useState } from 'react';
import styles from './styles.module.css';

const ProvisionVmware = () => {
  const [form, setForm] = useState({
    vmName: '',
    vmTemplate: '',
    datastore: '',
    network: '',
    cpu: '',
    memory: '',
    diskSize: '',
    serverGroup: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(form);
    alert('Provisionamento de servidor VmWare realizado com sucesso!');
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.header}>Provisionamento VmWare</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.label}>Nome da VM:</label>
        <input type="text" name="vmName" className={styles.input} value={form.vmName} onChange={handleChange} />
        <label className={styles.label}>Template da VM:</label>
        <input type="text" name="vmTemplate" className={styles.input} value={form.vmTemplate} onChange={handleChange} />
        <label className={styles.label}>Datastore:</label>
        <input type="text" name="datastore" className={styles.input} value={form.datastore} onChange={handleChange} />
        <label className={styles.label}>Rede:</label>
        <input type="text" name="network" className={styles.input} value={form.network} onChange={handleChange} />
        <label className={styles.label}>CPU:</label>
        <input type="text" name="cpu" className={styles.input} value={form.cpu} onChange={handleChange} />
        <label className={styles.label}>Memória (GB):</label>
        <input type="text" name="memory" className={styles.input} value={form.memory} onChange={handleChange} />
        <label className={styles.label}>Tamanho do Disco (GB):</label>
        <input type="text" name="diskSize" className={styles.input} value={form.diskSize} onChange={handleChange} />
        <label className={styles.label}>Grupo de Servidores:</label>
        <input type="text" name="serverGroup" className={styles.input} value={form.serverGroup} onChange={handleChange} />
        <div className={styles.confirmation}>
          <button type="submit" className={styles.button}>Confirmar</button>
        </div>
      </form>
    </div>
  );
};

export default ProvisionVmware;
