import { motion } from 'framer-motion';
import styles from './SqlAiDesk.module.css';

interface ProjectProps {
    showDetails?: boolean;
    videoUrl?: string;
}

export const SqlAiDesk = ({ showDetails, videoUrl }: ProjectProps) => {
    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h3>SQL AI Desk</h3>
                <p>Inquiry Reduction Impact</p>
                <div style={{ marginTop: '1rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid #333' }}>
                    <video
                        controls
                        muted
                        width="100%"
                        src={videoUrl ?? "/demo_videos/SQL AI DEMO .mp4"}
                        style={{ display: 'block' }}
                    />
                </div>
            </header>

            <div className={styles.chartContainer}>
                {/* ... existing chart code ... */}
                <div className={styles.yAxis}>
                    <span>100%</span>
                    <span>50%</span>
                    <span>0%</span>
                </div>

                <div className={styles.chartArea}>
                    {/* Bar 1: Manual */}
                    <div className={styles.barGroup}>
                        <motion.div
                            className={styles.bar}
                            style={{ height: '200px', background: '#525252' }}
                            initial={{ height: 0 }}
                            animate={{ height: 200 }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                        >
                            <span className={styles.barVal}>100%</span>
                        </motion.div>
                        <span className={styles.barLabel}>Manual Inquiries</span>
                    </div>

                    {/* Bar 2: AI */}
                    <div className={styles.barGroup}>
                        <motion.div
                            className={styles.bar}
                            style={{ height: '160px', background: '#3b82f6' }}
                            initial={{ height: 0 }}
                            animate={{ height: 160 }}
                            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                        >
                            <span className={styles.barVal}>80%</span>
                        </motion.div>
                        <span className={styles.barLabel}>With AI Desk</span>
                    </div>
                </div>
            </div>

            {showDetails && (
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    style={{ background: '#0f172a', padding: '1rem', borderRadius: '8px', border: '1px solid #334155', fontFamily: 'monospace', fontSize: '0.85rem', color: '#e2e8f0', overflowX: 'auto', marginTop: '1rem' }}
                >
                    <div style={{ marginBottom: '0.5rem', color: '#94a3b8' }}>// sql_generation_logic.py</div>
                    <pre>
                        {`async def text_to_sql(user_query: str, schema_metadata: dict):
    prompt = f"Translate this question to SQL: {user_query}\\nContext: {schema_metadata}"
    response = await openai.ChatCompletion.create(
        model='gpt-4',
        messages=[{'role': 'system', 'content': 'You are a SQL expert.'}, ...]
    )
    return validate_sql(response.choices[0].message.content)`}
                    </pre>
                </motion.div>
            )}

            <motion.div
                className={styles.conclusion}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
            >
                <h2>20% Reduction</h2>
                <p>in manual data lookup requests used by the Finance Team.</p>
            </motion.div>
        </div>
    );
};
