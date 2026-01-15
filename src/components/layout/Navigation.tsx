
import { Home, User, Code, Mail, FolderGit } from 'lucide-react';
import styles from './Navigation.module.css';
import type { PortfolioContext } from '../../types';

interface NavigationProps {
    currentContext: PortfolioContext;
    onSelectContext: (context: PortfolioContext) => void;
}

export const Navigation = ({ currentContext, onSelectContext }: NavigationProps) => {
    const navItems: { id: PortfolioContext; icon: any; label: string }[] = [
        { id: 'home', icon: Home, label: 'Home' },
        { id: 'projects', icon: FolderGit, label: 'Projects' },
        { id: 'background', icon: User, label: 'Background' },
        { id: 'skills', icon: Code, label: 'Skills' },
        { id: 'contact', icon: Mail, label: 'Contact' },
    ];

    return (
        <nav className={styles.nav}>
            <div className={styles.logo}>S'AI</div>
            <div className={styles.menu}>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentContext === item.id;
                    return (
                        <button
                            key={item.id}
                            className={`${styles.navItem} ${isActive ? styles.active : ''} `}
                            onClick={() => onSelectContext(item.id)}
                            title={item.label}
                        >
                            <Icon size={24} />
                            {isActive && <div className={styles.activeGlow} />}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};
