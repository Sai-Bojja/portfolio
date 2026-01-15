import { useEffect, useRef } from 'react';
import styles from './AgentTerminal.module.css';

interface AgentTerminalProps {
    logs: string[];
    title?: string;
}

export const AgentTerminal = ({ logs, title = "Agent Live Logs" }: AgentTerminalProps) => {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs]);

    return (
        <div className={styles.terminal}>
            <div className={styles.header}>
                <div className={styles.dot} />
                <div className={styles.dot} />
                <div className={styles.dot} />
                <span className={styles.title}>{title}</span>
            </div>
            <div className={styles.logWindow}>
                {logs.map((log, i) => (
                    <div key={i} className={styles.logLine}>
                        <span className={styles.prompt}>{'>'}</span>
                        <span className={styles.content}>{log}</span>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>
        </div>
    );
};
