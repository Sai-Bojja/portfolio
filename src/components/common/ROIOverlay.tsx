import { motion } from 'framer-motion';
import styles from './ROIOverlay.module.css';

interface ROIOverlayProps {
    title: string;
    value: string;
    description: string;
}

export const ROIOverlay = ({ title, value, description }: ROIOverlayProps) => {
    return (
        <motion.div
            className={styles.card}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20, delay: 1 }}
        >
            <div className={styles.glow} />
            <span className={styles.title}>{title}</span>
            <div className={styles.value}>{value}</div>
            <p className={styles.description}>{description}</p>
        </motion.div>
    );
};
