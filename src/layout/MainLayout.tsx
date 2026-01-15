import type { ReactNode } from 'react';
import styles from './MainLayout.module.css';

interface MainLayoutProps {
    navigation: ReactNode;
    pilot: ReactNode;
    canvas: ReactNode;
    mobileHeader: ReactNode;
    mobileNavBar: ReactNode;
    isMobileChatOpen: boolean;
    onCloseMobileChat: () => void;
}

export const MainLayout = ({ navigation, pilot, canvas, mobileHeader, mobileNavBar, isMobileChatOpen, onCloseMobileChat }: MainLayoutProps) => {
    return (
        <div className={styles.container}>
            {/* Desktop Nav */}
            <aside className={styles.navPane}>
                {navigation}
            </aside>

            {/* Mobile Header */}
            {mobileHeader}

            {/* Agent Pane (Desktop: Sidebar, Mobile: Drawer) */}
            <main className={`${styles.pilotPane} ${isMobileChatOpen ? styles.mobileDrawerOpen : ''}`}>
                {pilot}
                {/* Mobile Close Handle/Overlay click to close could go here, for now relying on FAB toggle or internal close */}
            </main>

            {/* Content Pane */}
            <aside className={styles.canvasPane}>
                {canvas}
            </aside>

            {/* Mobile Bottom Bar */}
            {mobileNavBar}

            {/* Backdrop for mobile drawer */}
            {isMobileChatOpen && <div className={styles.backdrop} onClick={onCloseMobileChat} />}
        </div>
    );
};
