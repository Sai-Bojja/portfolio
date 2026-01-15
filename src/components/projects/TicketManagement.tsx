import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, CheckCircle, Clock } from 'lucide-react';
import styles from './TicketManagement.module.css';

interface ProjectProps {
    showDetails?: boolean;
    videoUrl?: string;
}

export const TicketManagement = ({ showDetails, videoUrl }: ProjectProps) => {
    const [activeTickets, setActiveTickets] = useState([
        { id: 101, issue: "VPN Access Failure", status: "resolving" },
        { id: 102, issue: "License Expiry Warning", status: "queue" },
    ]);

    useEffect(() => {
        // Simulate resolution after delay
        const timer = setTimeout(() => {
            setActiveTickets(prev => prev.map(t =>
                t.id === 101 ? { ...t, status: "resolved" } : t
            ));
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h3>IT Ticket Management</h3>
                <p>Voice/Chat Agent Live Status</p>
                <div style={{ marginTop: '1rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid #333' }}>
                    <video
                        controls
                        muted
                        width="100%"
                        src={videoUrl ?? "/demo_videos/URACKIT demo .mp4"}
                        style={{ display: 'block' }}
                    />
                </div>
            </header>

            <div className={styles.dashboard}>

                {/* Status Cards */}
                <div className={styles.statusRow}>
                    <div className={styles.card}>
                        <span className={styles.label}>Active Agents</span>
                        <span className={styles.value} style={{ color: '#10b981' }}>12</span>
                    </div>
                    <div className={styles.card}>
                        <span className={styles.label}>Avg Resolution</span>
                        <span className={styles.value} style={{ color: '#3b82f6' }}>45s</span>
                    </div>
                    <div className={styles.card}>
                        <span className={styles.label}>Queue Size</span>
                        <span className={styles.value} style={{ color: '#f59e0b' }}>3</span>
                    </div>
                </div>

                {/* Live Feed */}
                <div className={styles.feed}>
                    <h4>Live Activity Feed</h4>
                    <div className={styles.list}>
                        {activeTickets.map(ticket => (
                            <motion.div
                                key={ticket.id}
                                className={styles.ticketRow}
                                layout
                            >
                                <div className={styles.icon}>
                                    {ticket.status === 'resolved' ? <CheckCircle size={18} color="#10b981" /> :
                                        ticket.status === 'resolving' ? <MessageSquare size={18} color="#3b82f6" /> :
                                            <Clock size={18} color="#f59e0b" />}
                                </div>
                                <div className={styles.details}>
                                    <span className={styles.ticketId}>#{ticket.id}</span>
                                    <span className={styles.issue}>{ticket.issue}</span>
                                </div>
                                <span className={`${styles.badge} ${styles[ticket.status]}`}>
                                    {ticket.status.toUpperCase()}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Terminal Execution Window Mockup - Only Visible with Show Details */}
                {showDetails && (
                    <div className={styles.terminal}>
                        <div className={styles.terminalHeader}>
                            <div className={styles.dot} /> <div className={styles.dot} /> <div className={styles.dot} />
                            <span>agent-executor</span>
                        </div>
                        <div className={styles.logs}>
                            <p>{`> Connecting to Active Directory... [OK]`}</p>
                            <p>{`> Verifying User Credentials... [OK]`}</p>
                            <p className={styles.typing}>{`> Resetting VPN Config...`}</p>
                        </div>
                        <div style={{ marginTop: '1rem', borderTop: '1px solid #333', paddingTop: '1rem' }}>
                            <div style={{ marginBottom: '0.5rem', color: '#94a3b8' }}>// ticket_classifier.py</div>
                            <pre style={{ color: '#e2e8f0', margin: 0, fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                {`def classify_ticket(ticket_description):
    vector = embedding_model.encode(ticket_description)
    category = classifier.predict(vector)
    if confidence < 0.8:
         return human_handoff(ticket_description)
    return auto_resolve(category)`}
                            </pre>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
