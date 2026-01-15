import type { ReactNode } from 'react';
import styles from './MainLayout.module.css';

interface MainLayoutProps {
    navigation: ReactNode;
    pilot: ReactNode;
    canvas: ReactNode;
}

export const MainLayout = ({ navigation, pilot, canvas }: MainLayoutProps) => {
    return (
        <div className={styles.container}>
            <aside className={styles.navPane}>
                {navigation}
            </aside>
            <main className={styles.pilotPane}>
                {pilot}
            </main>
            <aside className={styles.canvasPane}>
                {canvas}
            </aside>
        </div>
    );
};
