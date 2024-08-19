import Link from 'next/link';
import styles from './styles.module.css';
import provAnsible from "@/components/provisionamento/provisionamento-ansible";

const ManagePages = () => {
  return (
    <div className={styles.container}>
      <h2 className={styles.header}>Provisionamento/Deploy</h2>
      <div>
        <Link href="/provision-vsphone" legacyBehavior>
          <a className={styles.button}>Provisionamento Vsphone</a>
        </Link>
        <Link href="@/app/pages/provision-vmware" legacyBehavior>
          <a className={styles.button}>Provisionamento VmWare</a>
        </Link>
        <Link href="/provisionamento-ansible" legacyBehavior>
          <a className={styles.button}>Provisionamento Ansible</a>
        </Link>
      </div>
    </div>
  );
};

export default ManagePages;
