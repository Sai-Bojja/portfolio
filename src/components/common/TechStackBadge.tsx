import styles from './TechStackBadge.module.css';

interface TechStackBadgeProps {
    technologies: string[];
}

export const TechStackBadge = ({ technologies }: TechStackBadgeProps) => {
    return (
        <div className={styles.badge}>
            <span className={styles.label}>Powered by</span>
            <div className={styles.stack}>
                {technologies.map((tech) => (
                    <span key={tech} className={styles.tech}>{tech}</span>
                ))}
            </div>
        </div>
    );
};
