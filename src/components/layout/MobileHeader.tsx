import styles from './MobileHeader.module.css';

export const MobileHeader = () => {
    return (
        <header className={styles.header}>
            <div className={styles.logo}>S'AI</div>
            <div className={styles.status}>
                <div className={styles.statusDot} />
                <span>ONLINE</span>
            </div>
        </header>
    );
};
