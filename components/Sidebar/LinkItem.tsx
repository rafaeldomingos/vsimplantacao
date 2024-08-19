import React from 'react';
import Link from 'next/link';
import styles from './styles.module.css'; // Ajuste o caminho conforme necessário

interface LinkItemProps {
  title: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  isSidebarOpen: boolean;
  disabled?: boolean;
}

const LinkItem: React.FC<LinkItemProps> = ({ title, href, icon: Icon, isSidebarOpen, disabled }) => {
  return (
    <Link
      href={disabled ? '#' : href}
      className={`flex items-center gap-3 text-white hover:bg-gray-700 rounded-lg px-2 py-1.5 ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${styles['menu-item']}`}
      onClick={disabled ? (e) => e.preventDefault() : undefined}
    >
      <Icon className="h-8 w-8" />
      {isSidebarOpen && <span className="text-lg">{title}</span>}
    </Link>
  );
};

export default LinkItem;
