import type { ProjectId, PortfolioContext } from '../../types';
import styles from './Canvas.module.css';
import { SupplyChainTower } from '../projects/SupplyChainTower';
import { SqlAiDesk } from '../projects/SqlAiDesk';
import { useState } from 'react';
import { TicketManagement } from '../projects/TicketManagement';
import { DataCleaning } from '../projects/DataCleaning';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Github, Linkedin, ArrowRight, FolderGit, User, Code, Mail, Trophy } from 'lucide-react';
import type { ProfileData, ProjectData } from '../../utils/contentLoader';

// --- TILT CARD COMPONENT ---
const TiltCard = ({ children, className, onClick, onMouseEnter }: { children: React.ReactNode, className?: string, onClick?: () => void, onMouseEnter?: () => void }) => {
    // ... TiltCard implementation ...
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    // ...
    // (Skipping TiltCard internals for brevity, just targeting the insertion point efficiently)
    // Actually, easier to insert the useEffect inside the Canvas component logic.

    const mouseX = useSpring(x, { stiffness: 500, damping: 100 });
    const mouseY = useSpring(y, { stiffness: 500, damping: 100 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-10deg", "10deg"]);

    // Calculate light source position (opposite to mouse)
    const lightX = useTransform(mouseX, [-0.5, 0.5], ["0%", "100%"]);
    const lightY = useTransform(mouseY, [-0.5, 0.5], ["0%", "100%"]);

    // Dynamic gradient opacity based on tilt intensity
    const sheenOpacity = useTransform(mouseX, [-0.5, 0, 0.5], [0.3, 0, 0.3]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseXVal = e.clientX - rect.left;
        const mouseYVal = e.clientY - rect.top;
        const xPct = mouseXVal / width - 0.5;
        const yPct = mouseYVal / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={onMouseEnter}
            className={className}
            onClick={onClick}
        >
            {/* Dynamic Light Sheen Overlay */}
            <motion.div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    borderRadius: '16px', // match card radius
                    background: `linear-gradient(125deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0) 70%)`,
                    backgroundPositionX: lightX,
                    backgroundPositionY: lightY,
                    backgroundSize: '200% 200%',
                    opacity: sheenOpacity,
                    zIndex: 10,
                    pointerEvents: 'none'
                }}
            />
            {/* Magnetic Border Glow (Optional subtle effect) */}
            <motion.div
                style={{
                    position: 'absolute',
                    inset: -1,
                    borderRadius: '17px',
                    background: 'radial-gradient(400px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,0.1), transparent 40%)',
                    zIndex: -1,
                    opacity: 0.5
                }}
            />
            <div style={{ transform: "translateZ(30px)" }}>
                {children}
            </div>
        </motion.div>
    );
};


interface CanvasProps {
    activeProject: ProjectId;
    currentContext: PortfolioContext;
    onSelectContext: (context: PortfolioContext) => void;
    onSelectProject?: (id: ProjectId) => void;
    profile: ProfileData;
    projects: ProjectData[];
}

// Helper to render **bold** text
const renderHighlight = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={index} style={{ color: '#10b981' }}>{part.slice(2, -2)}</strong>;
        }
        return part;
    });
};

import { useEffect } from 'react';

export const Canvas = ({ activeProject, currentContext, onSelectContext, onSelectProject, profile, projects }: CanvasProps) => {


    useEffect(() => {
        if (currentContext === 'background') {
            window.dispatchEvent(new CustomEvent('background-view'));
        }
        if (currentContext === 'contact') {
            window.dispatchEvent(new CustomEvent('contact-view'));
        }
    }, [currentContext]);

    // Skills Interactive State (Technical Arsenal)
    const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

    // Define Neural Connections
    const skillRelations: Record<string, string[]> = {
        "Multi-Agent Systems": ["LangChain", "OpenAI API", "Vector DBs", "Python", "FastAPI"],
        "LangChain": ["OpenAI API", "Vector DBs", "Python", "Multi-Agent Systems"],
        "OpenAI API": ["LangChain", "Multi-Agent Systems", "Python"],
        "Vector DBs": ["LangChain", "Multi-Agent Systems", "Python"],

        "Python": ["FastAPI", "Pandas", "PySpark", "LangChain", "SQL", "Multi-Agent Systems"],
        "SQL": ["BigQuery", "Oracle EBS", "ETL", "Python", "Power BI"],
        "FastAPI": ["Python", "React", "Multi-Agent Systems"],
        "React": ["FastAPI", "Python"],

        "Pandas": ["Python", "ETL", "BigQuery"],
        "PySpark": ["BigQuery", "ETL", "Python"],
        "BigQuery": ["SQL", "ETL", "PySpark", "Tableau", "Power BI"],
        "ETL": ["SQL", "Python", "BigQuery", "Oracle EBS"],

        "Oracle EBS": ["SQL", "ETL", "BigQuery"],
        "Jira": ["Multi-Agent Systems"],
        "Tableau": ["BigQuery", "SQL", "Power BI"],
        "Power BI": ["BigQuery", "SQL", "Tableau"]
    };

    const isRelated = (skill: string) => {
        if (!hoveredSkill) return false;
        if (hoveredSkill === skill) return true; // Self is related
        const relations = skillRelations[hoveredSkill] || [];
        return relations.includes(skill);
    };

    const renderContent = () => {
        if (activeProject) {
            // ... (Project Details View Logic - Unchanged) ...
            const project = projects.find(p => p.id === activeProject);
            if (!project) return null;

            let ProjectComponent;
            // Map legacy IDs to new components if we want to keep them, 
            // OR create a GenericProjectView if we want full decoupled reusability.
            // For now, let's keep the mapping but add a fallback to Generic View eventually.
            // Since the user wants 'drop-in', we should probably render based on JSON content if it's a new project.
            // But for these specific ones, we have custom components.
            switch (activeProject) {
                case 'supply-chain': ProjectComponent = SupplyChainTower; break;
                case 'sql-ui': ProjectComponent = SqlAiDesk; break;
                case 'ticket-mgmt': ProjectComponent = TicketManagement; break;
                case 'data-clean': ProjectComponent = DataCleaning; break;
                default:
                    // Fallback for new projects: Render simple layout from JSON
                    return (
                        <div className={styles.projectDetail}>
                            <button className={styles.backButton} onClick={() => onSelectProject?.(null)}>
                                <ArrowRight style={{ transform: 'rotate(180deg)' }} /> Back to Portfolio
                            </button>
                            <div style={{ padding: '2rem' }}>
                                <h1>{project.name}</h1>
                                <h3>{project.description}</h3>
                                {project.videoUrl && <video src={project.videoUrl} controls style={{ width: '100%', marginTop: '1rem' }} />}
                                <div style={{ marginTop: '2rem' }}>
                                    <h4>Tech Stack</h4>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                        {project.techStack.map(t => <span key={t} className={styles.techTag}>{t}</span>)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
            }

            return (
                <div className={styles.projectDetail}>
                    <button className={styles.backButton} onClick={() => onSelectProject?.(null)} style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ArrowRight style={{ transform: 'rotate(180deg)' }} /> All Projects
                    </button>
                    <ProjectComponent videoUrl={project.videoUrl} showDetails />
                </div>
            );
        }

        if (currentContext === 'projects') {
            // Project Gallery View - BENTO GRID
            return (
                <div className={styles.gallery}>
                    <h1 style={{ marginBottom: '4rem', fontSize: '2.5rem', textAlign: 'center' }}>Project Portfolio</h1>
                    <div className={styles.grid}>
                        {projects.map(project => (
                            <TiltCard
                                key={project.id}
                                className={`${styles.card} ${project.id === 'ticket-mgmt' ? styles.cardFeatured : ''}`}
                                onClick={() => onSelectProject?.(project.id as ProjectId)}
                                onMouseEnter={() => {
                                    window.dispatchEvent(new CustomEvent('agent-assist', { detail: project.id }));
                                }}
                            >
                                {/* VIDEO OVERLAY FOR STANDARD CARDS ONLY (Exclude Featured) */}
                                {project.id !== 'ticket-mgmt' && (
                                    <div
                                        style={{
                                            position: 'absolute',
                                            width: '100%',
                                            height: '100%',
                                            top: 0,
                                            left: 0,
                                            zIndex: 0
                                        }}
                                    >
                                        {project.videoUrl && (
                                            <video
                                                src={project.videoUrl}
                                                autoPlay
                                                muted
                                                loop
                                                playsInline
                                                className={styles.videoOverlay}
                                            />
                                        )}
                                    </div>
                                )}

                                {project.id === 'ticket-mgmt' && (
                                    <div className={styles.badge}>
                                        <Trophy size={14} />
                                        <span>High Impact: Auto-Resolves IT Tickets</span>
                                    </div>
                                )}

                                {/* CONTENT WRAPPER */}
                                <div
                                    className={styles.contentWrapper}
                                    style={{
                                        // Add padding top to Hero card to avoid badge overlap if needed, 
                                        // or ensuring text wrap. Badge is top-right.
                                        // Increased padding-right to 260px to accommodate the long badge.
                                        paddingRight: project.id === 'ticket-mgmt' ? '260px' : '0'
                                    }}
                                >
                                    <h3>{project.name}</h3>
                                    <p>{project.description}</p>

                                    {/* HERO VIDEO IN FLOW - Removed from here, moved below footer */}
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem', position: 'relative', zIndex: 1 }}>
                                    {project.techStack?.slice(0, 3).map(tech => (
                                        <span key={tech} style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', color: '#a5b4fc', pointerEvents: 'none' }}>{tech}</span>
                                    ))}
                                </div>
                                <div className={styles.cardFooter} style={{ position: 'relative', zIndex: 1 }}>
                                    <span>View Project</span>
                                    <ArrowRight size={16} />
                                </div>

                                {/* HERO VIDEO BELOW FOOTER (For featured ticket-mgmt) */}
                                {project.id === 'ticket-mgmt' && project.videoUrl && (
                                    <div className={styles.heroVideoContainer}>
                                        <video
                                            src={project.videoUrl}
                                            autoPlay
                                            muted
                                            loop
                                            playsInline
                                        />
                                    </div>
                                )}
                            </TiltCard>
                        ))}
                    </div>
                </div>
            );
        }

        if (currentContext === 'background') {
            return (
                <div className={styles.bentoContainer}>
                    {/* Professional Summary */}
                    <div className={styles.bentoItem} style={{ gridColumn: 'span 2' }}>
                        <h2>Professional Background</h2>
                        <div className={styles.timeline}>
                            {profile.experience.map((exp, i) => (
                                <div key={i} className={styles.timelineItem}>
                                    <div className={styles.timelineYear}>{exp.duration}</div>
                                    <div className={styles.timelineContent}>
                                        <h3>{exp.role}</h3>
                                        <h4>{exp.company}</h4>
                                        <p style={{ marginTop: '0.5rem', lineHeight: '1.6', color: '#d4d4d8' }}>
                                            {renderHighlight(exp.highlights[0])}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* KPI Stats - Horizontal Row */}
                    <div className={styles.bentoItem} style={{ gridColumn: 'span 2' }}>
                        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Impact Metrics</h2>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '1.5rem',
                            marginTop: '0.5rem'
                        }}>
                            <div className={styles.statCard}>
                                <div className={styles.liquidFill} style={{ height: '40%' }} />
                                <div className={styles.statContent}>
                                    <span className={styles.statValue}>40%</span>
                                    <span className={styles.statLabel}>Reduction in manual intervention</span>
                                </div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.liquidFill} style={{ height: '65%' }} />
                                <div className={styles.statContent}>
                                    <span className={styles.statValue}>3</span>
                                    <span className={styles.statLabel}>Production Agents Deployed</span>
                                </div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.liquidFill} style={{ height: '30%' }} />
                                <div className={styles.statContent}>
                                    <span className={styles.statValue}>30%</span>
                                    <span className={styles.statLabel}>Support Ticket Reduction</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        // ... existing view logic ...

        if (currentContext === 'skills') {
            return (
                <div className={styles.gallery}>
                    <h1 style={{ marginBottom: '3rem', fontSize: '2.5rem', textAlign: 'center' }}>Technical Arsenal</h1>

                    <div className={styles.circuitGrid}>
                        {Object.entries(profile.skills).map(([category, skills]) => (
                            <div key={category} className={styles.circuitModule}>
                                <div className={styles.moduleHeader}>
                                    <div className={styles.headerDecor} />
                                    <h3>{category.replace(/_/g, ' ')}</h3>
                                </div>

                                <div className={styles.chipGrid}>
                                    {skills.map(skill => (
                                        <div
                                            key={skill}
                                            className={`${styles.chipContainer} ${isRelated(skill) ? styles.chipActive : ''} ${hoveredSkill && !isRelated(skill) ? styles.chipDim : ''}`}
                                            onMouseEnter={() => {
                                                setHoveredSkill(skill);
                                                window.dispatchEvent(new CustomEvent('agent-explain-skill', { detail: skill }));
                                            }}
                                            onMouseLeave={() => setHoveredSkill(null)}
                                        >
                                            <div className={styles.chipHex}>
                                                <span>{skill}</span>
                                            </div>
                                            {/* Circuit Line Decor */}
                                            {isRelated(skill) && hoveredSkill !== skill && <div className={styles.circuitLine} />}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        if (currentContext === 'contact') {
            return (
                <div className={styles.gallery} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div className={styles.contactSection}>
                        {/* LEFT SIDE: THE PITCH */}
                        <div className={styles.contactHero}>
                            <div className={styles.statusIndicator}>
                                <div className={styles.statusDot} />
                                <span>OPEN TO COLLABORATION</span>
                            </div>
                            <h1>Initialize<br />Collaboration</h1>
                            <p>
                                I am currently available for high-impact projects in AI Architecture, LLM Integration, and Full-Stack Engineering.
                                <br /><br />
                                My systems are online and ready to deploy.
                            </p>
                        </div>

                        {/* RIGHT SIDE: THE CONTROL GRID */}
                        <div className={styles.contactGrid}>
                            {/* Primary Action: Email */}
                            <TiltCard
                                className={`${styles.actionCard} ${styles.primary}`}
                                onClick={() => window.location.href = `mailto:${profile.profile.contact.email}`}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <Mail size={32} />
                                    <ArrowRight size={24} style={{ transform: 'rotate(-45deg)', opacity: 0.5 }} />
                                </div>
                                <div>
                                    <h3>Send Priority Signal</h3>
                                    <span>{profile.profile.contact.email}</span>
                                </div>
                            </TiltCard>

                            {/* Secondary: LinkedIn */}
                            <TiltCard
                                className={styles.actionCard}
                                onClick={() => window.open(profile.profile.contact.linkedin, '_blank')}
                            >
                                <Linkedin size={28} />
                                <h3>Connect</h3>
                                <span>Professional Network</span>
                            </TiltCard>

                            {/* Secondary: GitHub */}
                            <TiltCard
                                className={styles.actionCard}
                                onClick={() => window.open(profile.profile.contact.github, '_blank')}
                            >
                                <Github size={28} />
                                <h3>Inspect</h3>
                                <span>Source Code</span>
                            </TiltCard>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className={styles.centered}>
                <h1 className={styles.heroTitle}>
                    Welcome
                </h1>
                <h2 style={{ fontSize: '1.5rem', margin: '0.5rem 0 1.5rem', color: '#e4e4e7', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 600 }}>
                    I am SAI ABHILASH BOJJA
                </h2>
                <p style={{ maxWidth: '600px', margin: '0 auto', lineHeight: '1.6', color: '#a1a1aa' }}>
                    An AI Engineer specializing in Multi-Agent Systems and Intelligent Automation. I bridge the gap between complex data science and operational excellence by building tools that actually ship.

                </p>
                <p style={{ marginTop: '2rem', color: '#52525b', fontSize: '0.9rem' }}>Select a module to begin.</p>

                <div className={styles.homeNav}>
                    <button onClick={() => onSelectContext('projects')} className={styles.homeNavItem}>
                        <FolderGit size={32} />
                        <span>Projects</span>
                    </button>
                    <button onClick={() => onSelectContext('background')} className={styles.homeNavItem}>
                        <User size={32} />
                        <span>Background</span>
                    </button>
                    <button onClick={() => onSelectContext('skills')} className={styles.homeNavItem}>
                        <Code size={32} />
                        <span>Technical Arsenal</span>
                    </button>
                    <button onClick={() => onSelectContext('contact')} className={styles.homeNavItem}>
                        <Mail size={32} />
                        <span>Connect</span>
                    </button>
                </div>
            </div>
        );
    };

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={currentContext + (activeProject || '')}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                transition={{ duration: 0.3 }}
                className={styles.container}
                style={{ minHeight: '100vh' }}
            >
                {renderContent()}
            </motion.div>
        </AnimatePresence>
    );
};
