import { motion } from 'framer-motion';
import { Search, ShoppingCart, Mail, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import styles from './SupplyChainTower.module.css';
import { AgentTerminal } from '../common/AgentTerminal';
import { ROIOverlay } from '../common/ROIOverlay';
import { TechStackBadge } from '../common/TechStackBadge';

const SAMPLE_LOGS = [
    "[Monitoring] Checking inventory health...",
    "[Forecast] Analyzing seasonal trends (Autumn 2026)...",
    "[Forecast] Detected +40% demand signal for 'Pumpkin Spice' SKU.",
    "[Monitoring] Stock levels critical (<14 days coverage).",
    "[Procurement] Initiating vendor outreach...",
    "[Procurement] Negotiating bulk rate with Supplier A...",
    "[Email] Drafting purchase order approval request...",
    "[Email] Sent to Supply Chain Director for sign-off."
];

interface ProjectProps {
    showDetails?: boolean;
    videoUrl?: string;
}

export const SupplyChainTower = ({ showDetails, videoUrl }: ProjectProps) => {
    const [highlightAgent, setHighlightAgent] = useState<string | null>(null);
    const [logs, setLogs] = useState<string[]>([]);
    const [showOverlay, setShowOverlay] = useState(false);

    useEffect(() => {
        // Stimulate logs streaming
        let index = 0;
        const interval = setInterval(() => {
            if (index < SAMPLE_LOGS.length) {
                setLogs(prev => [...prev, SAMPLE_LOGS[index]]);
                index++;
            }
        }, 1500);

        // Show overlay after a delay
        setTimeout(() => setShowOverlay(true), 3000);

        return () => clearInterval(interval);
    }, []);

    // Listen for custom highlight events from the chat
    useEffect(() => {
        const handleHighlight = (e: CustomEvent<string>) => {
            setHighlightAgent(e.detail);
            // Reset after 3 seconds
            setTimeout(() => setHighlightAgent(null), 3000);
        };

        window.addEventListener('highlight-agent' as any, handleHighlight as any);
        return () => window.removeEventListener('highlight-agent' as any, handleHighlight as any);
    }, []);

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h3>Supply Chain Control Tower</h3>
                <p>Multi-Agent Orchestration Flow</p>
                <div style={{ marginTop: '1rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid #333', position: 'relative' }}>
                    <video
                        controls
                        muted
                        width="100%"
                        src={videoUrl ?? "/demo_videos/Agentic Supply chain control tower .mp4"}
                        style={{ display: 'block' }}
                    />
                    {!videoUrl && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}>Video Loading...</div>}

                    {/* Only show Overlay in Technical Mode */}
                    {showDetails && showOverlay && (
                        <ROIOverlay
                            title="Enterprise Impact"
                            value="400% ROI"
                            description="Reduced manual stock-outs by identifying seasonal shifts 3 weeks early."
                        />
                    )}
                    <TechStackBadge technologies={['Python', 'OpenAI', 'LangSmith']} />
                </div>
            </header>

            <div className={styles.diagram}>
                {/* Permanent Diagram Logic remains visible as it is core to understanding, 
                     but we can hide status text if wanted. For now, user asked for "Mock Terminal" and "ROI". */}

                {/* Node 1: Research */}
                <motion.div
                    className={styles.node}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{
                        opacity: 1,
                        x: 0,
                        boxShadow: highlightAgent === 'research' ? '0 0 20px #a855f7' : 'none',
                        scale: highlightAgent === 'research' ? 1.1 : 1
                    }}
                    transition={{ delay: 0.2 }}
                >
                    <div className={styles.iconBox} style={{ borderColor: '#a855f7' }}>
                        <Search size={24} color="#a855f7" />
                    </div>
                    <span className={styles.label}>Research Agent</span>
                    <div className={styles.status}>Gathering Suppliers</div>
                </motion.div>

                <motion.div
                    className={styles.connector}
                    initial={{ width: 0 }}
                    animate={{ width: 60 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                >
                    <ArrowRight size={20} className={styles.arrow} />
                </motion.div>

                {/* Node 2: Procurement */}
                <motion.div
                    className={styles.node}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                        opacity: 1,
                        scale: highlightAgent === 'procurement' ? 1.1 : 1,
                        boxShadow: highlightAgent === 'procurement' ? '0 0 20px #3b82f6' : 'none'
                    }}
                    transition={{ delay: 0.8 }}
                >
                    <div className={styles.iconBox} style={{ borderColor: '#3b82f6' }}>
                        <ShoppingCart size={24} color="#3b82f6" />
                    </div>
                    <span className={styles.label}>Procurement Agent</span>
                    <div className={styles.status}>Optimizing Cost</div>
                </motion.div>

                <motion.div
                    className={styles.connector}
                    initial={{ width: 0 }}
                    animate={{ width: 60 }}
                    transition={{ delay: 1.1, duration: 0.5 }}
                >
                    <ArrowRight size={20} className={styles.arrow} />
                </motion.div>

                {/* Node 3: Email Execution */}
                <motion.div
                    className={styles.node}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{
                        opacity: 1,
                        x: 0,
                        boxShadow: highlightAgent === 'email' ? '0 0 20px #10b981' : 'none',
                        scale: highlightAgent === 'email' ? 1.1 : 1
                    }}
                    transition={{ delay: 1.4 }}
                >
                    <div className={styles.iconBox} style={{ borderColor: '#10b981' }}>
                        <Mail size={24} color="#10b981" />
                    </div>
                    <span className={styles.label}>Email Agent</span>
                    <div className={styles.status}>Vendor Outreach</div>
                </motion.div>
            </div>

            {/* Terminal mock is now only visible in "View Logic" mode */}
            {showDetails && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    style={{ marginTop: '1rem', width: '100%' }}
                >
                    <div style={{ height: '180px', marginBottom: '1rem' }}>
                        <AgentTerminal logs={logs} title="Multi-Agent Orchestration Log" />
                    </div>

                    <div style={{ background: '#0f172a', padding: '1rem', borderRadius: '8px', border: '1px solid #334155', fontFamily: 'monospace', fontSize: '0.85rem', color: '#e2e8f0', overflowX: 'auto' }}>
                        <div style={{ marginBottom: '0.5rem', color: '#94a3b8' }}>// supply_chain_agent_logic.py</div>
                        <pre>
                            {`class ProcurementAgent(BaseAgent):
    def calculate_reorder_point(self, sku_data):
        # Seasonal adjustment factor
        seasonality = self.detect_seasonality(sku_data['history'])
        safety_stock = self.optimize_safety_stock(sku_data['variance'])
        return (sku_data['avg_daily_demand'] * sku_data['lead_time']) + safety_stock * seasonality`}
                        </pre>
                    </div>
                </motion.div>
            )}

            <motion.div
                className={styles.metrics}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8 }}
            >
                {/* Always show high-level metrics */}
                <div className={styles.metricCard}>
                    <span className={styles.metricVal}>400%</span>
                    <span className={styles.metricLabel}>Process Speedup</span>
                </div>
                <div className={styles.metricCard}>
                    <span className={styles.metricVal}>Zero</span>
                    <span className={styles.metricLabel}>Human Hand-off</span>
                </div>
            </motion.div>
        </div>
    );
};
