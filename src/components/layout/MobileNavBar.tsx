import { User, Code, Mail, FolderGit, Terminal } from 'lucide-react';
import styles from './MobileNavBar.module.css';
import type { PortfolioContext } from '../../types';

interface MobileNavBarProps {
    currentContext: PortfolioContext;
    onSelectContext: (context: PortfolioContext) => void;
    onToggleChat: () => void;
    hasNotification: boolean;
}

export const MobileNavBar = ({ currentContext, onSelectContext, onToggleChat, hasNotification }: MobileNavBarProps) => {
    // Left side items
    const leftItems = [
        { id: 'projects' as PortfolioContext, icon: FolderGit, label: 'Projects' },
        { id: 'skills' as PortfolioContext, icon: Code, label: 'Skills' },
    ];

    // Right side items
    const rightItems = [
        { id: 'background' as PortfolioContext, icon: User, label: 'Bio' },
        { id: 'contact' as PortfolioContext, icon: Mail, label: 'Contact' },
    ];

    return (
        <nav className={styles.navbar}>
            {/* Left Group */}
            <div className={styles.navGroup}>
                {leftItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentContext === item.id;
                    return (
                        <button
                            key={item.id}
                            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                            onClick={() => onSelectContext(item.id)}
                        >
                            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                        </button>
                    );
                })}
            </div>

            {/* HERO FAB (Center) */}
            <div className={styles.fabContainer}>
                <button
                    className={`${styles.fab} ${hasNotification ? styles.fabPulse : ''}`}
                    onClick={onToggleChat}
                >
                    <Terminal size={24} color="#fff" />
                    {hasNotification && <div className={styles.notificationDot} />}
                </button>
            </div>

            {/* Right Group */}
            <div className={styles.navGroup}>
                {rightItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentContext === item.id;
                    return (
                        <button
                            key={item.id}
                            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                            onClick={() => onSelectContext(item.id)}
                        >
                            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};
