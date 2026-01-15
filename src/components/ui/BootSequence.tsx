import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const bootLogs = [
    "INITIALIZING KERNEL...",
    "LOADING NEURAL NETWORKS...",
    "CONNECTING TO KNOWLEDGE GRAPH...",
    "ACCESSING AGENT MEMORY...",
    "OPTIMIZING SPATIAL INTERFACE...",
    "SYSTEM READY."
];

export const BootSequence = ({ onComplete }: { onComplete: () => void }) => {
    const [logs, setLogs] = useState<string[]>([]);

    useEffect(() => {
        let currentIndex = 0;

        const interval = setInterval(() => {
            if (currentIndex < bootLogs.length) {
                setLogs(prev => [...prev, bootLogs[currentIndex]]);
                currentIndex++;
            } else {
                clearInterval(interval);
                setTimeout(onComplete, 800); // Wait a bit after ready
            }
        }, 400); // Speed of each log line

        return () => clearInterval(interval);
    }, [onComplete]);

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: '#000',
            zIndex: 10000,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            fontFamily: 'monospace',
            color: '#10b981',
            padding: '2rem'
        }}>
            <div style={{ width: '100%', maxWidth: '600px' }}>
                {logs.map((log, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2 }}
                        style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center' }}
                    >
                        <span style={{ marginRight: '1rem', opacity: 0.5 }}>[{new Date().toLocaleTimeString()}]</span>
                        <span style={{ textShadow: '0 0 5px rgba(16, 185, 129, 0.5)' }}>{log}</span>
                    </motion.div>
                ))}
            </div>

            {/* Loading Bar */}
            <div style={{
                width: '100%',
                maxWidth: '600px',
                height: '4px',
                background: '#333',
                marginTop: '2rem',
                borderRadius: '2px',
                overflow: 'hidden'
            }}>
                <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: bootLogs.length * 0.4, ease: "linear" }}
                    style={{
                        height: '100%',
                        background: '#10b981',
                        boxShadow: '0 0 10px #10b981'
                    }}
                />
            </div>
        </div>
    );
};
