import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import styles from './DataCleaning.module.css';
import { AgentTerminal } from '../common/AgentTerminal';
import { ROIOverlay } from '../common/ROIOverlay';
import { TechStackBadge } from '../common/TechStackBadge';

const CLEANING_LOGS = [
    "[Ingest] Loading 'CS_Wholesale_Sales_2024_Raw.csv'...",
    "[Scan] Detected 1.2M records. Scanning for anomalies...",
    "[Alert] Found 5 null values in 'SKU_Category' column.",
    "[Fix] Imputing missing values using Mode(Category).",
    "[Date] Standardizing timestamps to ISO-8601.",
    "[Outlier] Flagged 2 extreme quantity values (>> 3σ).",
    "[Pipeline] Data validation passed. Ready for Snowflake.",
    "[Success] 1,199,998 records committed."
];

interface ProjectProps {
    showDetails?: boolean;
    videoUrl?: string;
}

export const DataCleaning = ({ showDetails, videoUrl }: ProjectProps) => {
    const rows = 5;
    const cols = 8;
    const total = rows * cols;
    const [anomalies, setAnomalies] = useState<number[]>([3, 12, 18, 29, 34]);
    const [logs, setLogs] = useState<string[]>([]);
    const [showOverlay, setShowOverlay] = useState(false);

    useEffect(() => {
        // Stimulate logs streaming
        let index = 0;
        const interval = setInterval(() => {
            if (index < CLEANING_LOGS.length) {
                setLogs(prev => [...prev, CLEANING_LOGS[index]]);
                index++;
            }
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (anomalies.length > 0) {
            const timer = setTimeout(() => {
                setAnomalies(prev => prev.slice(1));
            }, 800);
            return () => clearTimeout(timer);
        } else {
            setTimeout(() => setShowOverlay(true), 500);
        }
    }, [anomalies]);

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h3>Data Cleaning Agent</h3>
                <p>Background context: Data Analyst at C&S Wholesale Grocers</p>
                <div style={{ position: 'relative', height: '300px', background: '#111', borderRadius: '12px', overflow: 'hidden', border: '1px solid #333' }}>

                    {videoUrl ? (
                        <video
                            src={videoUrl}
                            autoPlay
                            muted
                            loop
                            playsInline
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    ) : (
                        <div className={styles.visualizer}>
                            <div className={styles.grid}>
                                {Array.from({ length: total }).map((_, i) => {
                                    const isAnomaly = anomalies.includes(i);
                                    return (
                                        <motion.div
                                            key={i}
                                            className={`${styles.cell} ${isAnomaly ? styles.anomaly : ''}`}
                                            initial={{ scale: 0 }}
                                            animate={{
                                                scale: 1,
                                                backgroundColor: isAnomaly ? '#ef4444' : '#10b981',
                                                opacity: isAnomaly ? 1 : 0.5
                                            }}
                                            transition={{ duration: 0.3, delay: i * 0.02 }}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {showOverlay && !videoUrl && (
                        <ROIOverlay
                            title="Data Quality Impact"
                            value="+20% Accuracy"
                            description="Automated anomaly detection reduced manual cleaning time for ad-hoc marketing requests."
                        />
                    )}
                    <TechStackBadge technologies={['Python', 'Pandas', 'PySpark', 'Tableau']} />
                </div>
            </header>

            {showDetails && (
                <div style={{ marginTop: '1rem' }}>
                    <div style={{ height: '180px', marginBottom: '1rem' }}>
                        <AgentTerminal logs={logs} title="Data Sanitation Pipeline" />
                    </div>
                    <div style={{ background: '#0f172a', padding: '1rem', borderRadius: '8px', border: '1px solid #334155', fontFamily: 'monospace', fontSize: '0.85rem', color: '#e2e8f0', overflowX: 'auto' }}>
                        <div style={{ marginBottom: '0.5rem', color: '#94a3b8' }}>// data_cleaner.py</div>
                        <pre>
                            {`def clean_dataset(df):
    # Auto-detect anomalies
    z_scores = stats.zscore(df['demand'])
    df['is_anomaly'] = (np.abs(z_scores) > 3)
    # Impute missing values with rolling median for time-series stability
    df['demand'].fillna(df['demand'].rolling(window=7, min_periods=1).median(), inplace=True)
    return df`}
                        </pre>
                    </div>
                </div>
            )}
        </div>
    );
};
