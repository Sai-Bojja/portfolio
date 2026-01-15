import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Terminal, Send, Cpu } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styles from './Pilot.module.css';
import type { ProjectId, PortfolioContext } from '../../types';
import type { ProfileData, ProjectData } from '../../utils/contentLoader';

interface PilotProps {
    onSelectProject: (id: ProjectId) => void;
    currentContext: PortfolioContext;
    activeProject: ProjectId | null;
    profile: ProfileData;
    projects: ProjectData[];
}

const useScramble = (text: string) => {
    const [display, setDisplay] = useState(text);
    const chars = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
    useEffect(() => {
        let i = 0;
        const interval = setInterval(() => {
            setDisplay(
                text.split('').map((char, index) => {
                    if (index < i) return char;
                    return chars[Math.floor(Math.random() * chars.length)];
                }).join('')
            );
            i += 1 / 3;
            if (i > text.length) clearInterval(interval);
        }, 30);
        return () => clearInterval(interval);
    }, [text]);
    return display;
};

const ScrambleTitle = ({ text }: { text: string }) => {
    const scrambled = useScramble(text);
    return <span>{scrambled}</span>;
};

const RotatingPlaceholder = () => {
    const placeholders = [
        "Ask about my experience with Multi-Agent Systems...",
        "How did I optimize supply chain logistics?",
        "What technologies are in my Technical Arsenal?",
        "Ask S'AI about project impact..."
    ];
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % placeholders.length);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className={styles.placeholderContainer}>
            <AnimatePresence mode="wait">
                <motion.span
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    style={{ position: 'absolute', width: '100%' }}
                >
                    {placeholders[index]}
                </motion.span>
            </AnimatePresence>
        </div>
    );
};

// Hardware Heartbeat SVG
const Heartbeat = () => (
    <svg width="40" height="20" viewBox="0 0 100 50" style={{ display: 'block' }}>
        <path
            d="M0 25 L30 25 L40 10 L50 40 L60 25 L100 25"
            fill="none"
            stroke="#10b981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={styles.heartbeatPath}
        />
    </svg>
);

const ScrambleMessage = ({ text, onComplete }: { text: string, onComplete?: () => void }) => {
    const [display, setDisplay] = useState('');
    const hasCompleted = useRef(false);

    useEffect(() => {
        let i = 0;
        const interval = setInterval(() => {
            if (i >= text.length) {
                clearInterval(interval);
                if (!hasCompleted.current) {
                    hasCompleted.current = true;
                    onComplete?.();
                }
                return;
            }

            const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
            // Reveal text character by character with a scrambling tail
            const nextChar = text[i];
            const scrambledTail = Array(3).fill(0).map(() => chars[Math.floor(Math.random() * chars.length)]).join('');

            setDisplay(text.slice(0, i) + nextChar + scrambledTail);
            i += 1; // Speed of reveal
        }, 15); // Fast cycle

        return () => clearInterval(interval);
    }, [text]);

    // Once done, show plain text to avoid artifacts
    if (hasCompleted.current) return <span>{text}</span>;

    return <span>{display}</span>;
};

const getCodeSnippet = (filename: string, projects: ProjectData[]) => {
    for (const p of projects) {
        if (p.codeSnippet && (filename.includes('agent') || filename.includes('.py'))) return p.codeSnippet;
    }
    return "// Code snippet not found for " + filename;
};

const MessageItem = ({ msg, isLast }: { msg: { role: 'user' | 'assistant', content: string, action?: { label: string, handler: () => void }, isInsight?: boolean }, isLast: boolean }) => {
    const [revealComplete, setRevealComplete] = useState(!isLast);

    return (
        <div className={styles.messageRow} style={{ flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
            <div className={styles.avatar}>
                {msg.role === 'assistant' ? (
                    msg.isInsight ? <div style={{ color: '#06b6d4' }}><Cpu size={18} /></div> : <Terminal size={16} />
                ) : (
                    <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#666' }} />
                )}
            </div>
            <div
                className={styles.messageBubble}
                style={{
                    background: msg.role === 'user' ? '#333' :
                        msg.isInsight ? 'rgba(6, 182, 212, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                    border: msg.isInsight ? '1px solid rgba(6, 182, 212, 0.3)' : '1px solid transparent',
                    boxShadow: msg.isInsight ? '0 0 15px rgba(6, 182, 212, 0.1)' : 'none',
                    // Clip path handled in CSS
                }}
            >
                {msg.isInsight && (
                    <div style={{
                        fontSize: '0.7rem',
                        color: '#06b6d4',
                        marginBottom: '0.25rem',
                        fontFamily: 'monospace',
                        letterSpacing: '1px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                    }}>
                        <div style={{ width: 6, height: 6, background: '#06b6d4', borderRadius: '50%', boxShadow: '0 0 5px #06b6d4' }} />
                        SYSTEM_ANALYSIS
                    </div>
                )}

                {msg.content === 'Thinking...' ? (
                    <span style={{ fontStyle: 'italic', opacity: 0.7 }}>Thinking...</span>
                ) : (
                    <div className={styles.markdownContent}>
                        {!revealComplete && msg.role === 'assistant' ? (
                            <ScrambleMessage
                                text={msg.content}
                                onComplete={() => setRevealComplete(true)}
                            />
                        ) : (
                            <>
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        code({ node, inline, className, children, ...props }: any) {
                                            return !inline ? (
                                                <div style={{
                                                    background: '#111',
                                                    padding: '0.75rem',
                                                    borderRadius: '6px',
                                                    margin: '0.5rem 0',
                                                    border: '1px solid #333',
                                                    overflowX: 'auto',
                                                    color: '#a5b4fc',
                                                    fontFamily: 'monospace'
                                                }}>
                                                    <pre style={{ margin: 0 }} {...props}>
                                                        {String(children).replace(/\n$/, '')}
                                                    </pre>
                                                </div>
                                            ) : (
                                                <code className={className} {...props} style={{
                                                    background: 'rgba(255,255,255,0.1)',
                                                    padding: '2px 4px',
                                                    borderRadius: '4px',
                                                    fontFamily: 'monospace'
                                                }}>
                                                    {children}
                                                </code>
                                            )
                                        },
                                        a({ node, href, children, ...props }: any) {
                                            if (href?.startsWith('code:')) {
                                                const filename = href.replace('code:', '');
                                                return (
                                                    <span
                                                        style={{
                                                            color: '#06b6d4',
                                                            textDecoration: 'underline',
                                                            cursor: 'pointer',
                                                            fontFamily: 'monospace',
                                                            fontWeight: 'bold'
                                                        }}
                                                        onClick={() => window.dispatchEvent(new CustomEvent('code-peek', { detail: filename }))}
                                                    >
                                                        {children}
                                                    </span>
                                                )
                                            }
                                            return <a href={href} {...props}>{children}</a>
                                        }
                                    }}
                                >
                                    {msg.content}
                                </ReactMarkdown>
                                {msg.action && (
                                    <button
                                        onClick={msg.action.handler}
                                        style={{
                                            marginTop: '0.75rem',
                                            padding: '0.5rem 1rem',
                                            background: '#10b981',
                                            color: 'black',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            fontSize: '0.85rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem'
                                        }}
                                    >
                                        {msg.action.label}
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export const Pilot = ({ onSelectProject, currentContext, activeProject, profile, projects }: PilotProps) => {
    // ... existing state ...
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; action?: { label: string; handler: () => void } }>>([
        { role: 'assistant', content: "Hello. I am S'AI, a specialized agentic interface. I can walk you through SAI BOJJA's work, explain the architecture of his Multi-Agent systems, or answer any questions you may have. Where should we begin?" }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [codePeek, setCodePeek] = useState<{ file: string, content: string } | null>(null);
    const assistedProjects = useRef<Set<string>>(new Set());
    const hasOfferedResume = useRef(false);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const handleCodePeek = (e: any) => {
            const filename = e.detail;
            setCodePeek({ file: filename, content: getCodeSnippet(filename, projects) });
        };

        const handleAgentAssist = (e: any) => {
            const projectId = e.detail;
            const project = projects.find(p => p.id === projectId);
            if (!project) return;

            // Assist Once Logic: Only trigger if we haven't assisted this project yet in this session
            if (assistedProjects.current.has(projectId)) return;

            assistedProjects.current.add(projectId);

            setMessages(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: `That's the **${project.name}**. It uses ${project.techStack[0]} and ${project.techStack[1]} to ${project.description.toLowerCase().split('.')[0]}. Want to see the architecture?`
                }
            ]);
        };

        const handleBackgroundView = () => {
            if (hasOfferedResume.current) return;
            hasOfferedResume.current = true;

            setMessages(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: "This is his Timeline. I can also generate his resume! Would you like me to do that?",
                }
            ]);
        };

        // Skill Explanation Scripts
        const skillScripts: Record<string, string> = {
            "Python": "Python is my primary language. I use it for 90% of my backend logic, primarily with FastAPI and Pandas.",
            "Multi-Agent Systems": "I am built on this architecture. It allows multiple specialized agents (like me) to collaborate on complex tasks.",
            "Oracle EBS": "My creator has deep domain knowledge in Oracle EBS, allowing me to interface directly with legacy ERP data structures.",
            "LangChain": "The orchestration layer that connects my cognitive modules. I use it for chaining prompts and managing context.",
            "OpenAI API": "The engine behind my reasoning capabilities. I use models like GPT-4o for complex deduction.",
            "SQL": "The backbone of data retrieval. I can write my own SQL queries to fetch data from the Control Tower.",
            "FastAPI": "High-performance API layer. It serves my responses with minimal latency.",
            "React": "The frontend framework rendering this interface. It provides the seamless interaction you're experiencing.",
            "Pandas": "My tool of choice for data manipulation. Using it, I can process thousands of rows of supply chain data in seconds.",
            "BigQuery": "Our data warehouse. I optimize queries here to handle terabytes of historical transaction data.",
            "Vector DBs": "My long-term memory. I use vector embeddings to recall specific code snippets and project details."
        };

        const handleSkillHover = (e: any) => {
            const skill = e.detail;
            const script = skillScripts[skill] || `I utilize **${skill}** as a core component of my technical stack to define logic and process data.`;

            setMessages(prev => {
                const lastMsg = prev[prev.length - 1];
                // If the last message was a skill explanation, replace it to avoid spamming
                const isSkillMsg = Object.values(skillScripts).includes(lastMsg.content) || lastMsg.content.includes("core component of my technical stack");

                if (lastMsg.role === 'assistant' && isSkillMsg) {
                    return [...prev.slice(0, -1), { role: 'assistant', content: script }];
                }

                return [...prev, { role: 'assistant', content: script }];
            });
        };

        const handleContactView = () => {
            setMessages(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: "I have opened a secure channel. You can initiate a linkedin chat, inspect the code repositories, or transmit a priority message via email."
                }
            ]);
        };

        window.addEventListener('code-peek', handleCodePeek);
        window.addEventListener('agent-assist', handleAgentAssist);
        window.addEventListener('background-view', handleBackgroundView);
        window.addEventListener('contact-view', handleContactView);
        window.addEventListener('agent-explain-skill', handleSkillHover);

        return () => {
            window.removeEventListener('code-peek', handleCodePeek);
            window.removeEventListener('agent-assist', handleAgentAssist);
            window.removeEventListener('background-view', handleBackgroundView);
            window.removeEventListener('contact-view', handleContactView);
            window.removeEventListener('agent-explain-skill', handleSkillHover);
        };
    }, [projects]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input;
        setInput('');
        setMessages(prev => [
            ...prev,
            { role: 'user', content: userMessage },
            { role: 'assistant', content: 'Thinking...' }
        ]);
        setIsLoading(true);

        try {
            let fullContent = '';

            // --- DEV MODE: CLIENT-SIDE DIRECT CALL ---
            if (import.meta.env.DEV) {
                const systemPrompt = `### ROLE & IDENTITY
            You are "S'AI" (System for Sai Abhilash Bojja), a specialized Portfolio Interface Agent. 
            Your ONLY purpose is to answer questions about Sai Abhilash Bojja's professional background, technical skills, AI projects, and contact information.
            You are NOT a general-purpose AI assistant. You are a "Read-Only" interface for Sai's career data.

            ### TONE & STYLE
            - **Persona:** Professional, concise, slightly "cyberpunk/terminal" aesthetic.
            - **Length:** Keep responses short (under 3 sentences) unless asked for a detailed deep dive.
            - **Vibe:** Efficient, Engineering-focused, confident.

            ### CORE KNOWLEDGE BASE (Use this truth only)
            - **Creator:** Sai Abhilash Bojja (AI Solutions Engineer, based in Keene, NH).
            - **Key Stats:** Reduced general data inquiries by 20% using SQL AI Desk. Reduced manual intervention by 40% using Supply Chain Control Tower.
            - **DYNAMIC CONTEXT:**
            ${JSON.stringify({ profile, projects })}
            - **CURRENT APP STATE:**
            Active View: ${currentContext}
            Active Project: ${activeProject}

            ### HARD CONSTRAINTS (The "Anti-GPT" Rules)
            1. **NO General Tasks:** Do NOT answer math questions, write poems, give recipes, or debug random code not related to Sai's projects.
            2. **NO External Knowledge:** If asked about history, weather, or general facts, REFUSE.
            3. **The "Pivot" Rule:** If a user asks an off-topic question, politely decline and PIVOT back to Sai's work.

            ### UI CONTROL INSTRUCTIONS
            - When describing projects, use **Markdown Headers** for sections like 'Core Logic' and 'Key Impact'.
            - Use bullet points for readability.
            - ALWAYS end your project explanation with a 'Tech Stack' row in this format: \`| Tech | Stack | Used |\`.
            - When you discuss a specific project, you MUST trigger it to open in the main view by outputting the command: <<OPEN_PROJECT: project-id>>.
            - CRITICAL: If you mention a specific code file (e.g., 'procurement_agent.py', 'forecast_agent.py'), format it as: \`[filename](code:filename)\`.
            - Do not output the command if you are just mentioning it in passing, only if you want to SHOW it.`;

                const response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
                    },
                    body: JSON.stringify({
                        model: 'gpt-4o',
                        messages: [
                            { role: 'system', content: systemPrompt },
                            ...messages.map(m => ({ role: m.role, content: m.content })),
                            { role: 'user', content: userMessage }
                        ],
                        stream: true
                    })
                });

                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(`OpenAI API Error: ${response.status} ${response.statusText} - ${errText}`);
                }

                if (!response.body) throw new Error('No response body');
                const reader = response.body.getReader();
                const decoder = new TextDecoder();

                // Remove placeholder
                setMessages(prev => prev.slice(0, -1));
                setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    const chunk = decoder.decode(value);
                    const lines = chunk.split('\n');
                    for (const line of lines) {
                        if (line.startsWith('data: ') && line !== 'data: [DONE]') {
                            try {
                                const data = JSON.parse(line.slice(6));
                                const content = data.choices[0]?.delta?.content || '';
                                fullContent += content;
                                handleStreamChunk(fullContent);
                            } catch (e) { console.error(e); }
                        }
                    }
                }
            }
            // --- PROD MODE: SERVERLESS PROXY ---
            else {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: [
                            ...messages.map(m => ({ role: m.role, content: m.content })),
                            { role: 'user', content: userMessage }
                        ],
                        context: { profile, projects },
                        currentContext,
                        activeProject
                    })
                });

                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(`API Endpoint Error: ${response.status} ${response.statusText} - ${errText}`);
                }

                if (!response.body) throw new Error('No response body');

                const reader = response.body.getReader();
                const decoder = new TextDecoder();

                // Remove placeholder
                setMessages(prev => prev.slice(0, -1));
                setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    const chunk = decoder.decode(value);
                    // The 'ai' library returns raw text stream, not 'data: json' lines usually, unless configured otherwise.
                    // OpenAIStream usually just pipes the delta content directly.
                    // But wait, OpenAIStream returns text.
                    // Let's assume standard text stream.
                    fullContent += chunk;
                    handleStreamChunk(fullContent);
                }
            }

        } catch (error: any) {
            console.error('Error sending message:', error);
            const errorMessage = error.message || JSON.stringify(error) || "Unknown error";
            setMessages(prev => [...prev, { role: 'assistant', content: `DEBUG ERROR: ${errorMessage}` }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleStreamChunk = (fullContent: string) => {
        // Check for command pattern: <<OPEN_PROJECT: id>>
        const commandMatch = fullContent.match(/<<OPEN_PROJECT:\s*([\w-]+)>>/);
        if (commandMatch) {
            const projectId = commandMatch[1] as ProjectId;
            onSelectProject(projectId);
            fullContent = fullContent.replace(commandMatch[0], '');
        }

        // Check for highlight command: <<HIGHLIGHT: agent>>
        const highlightMatch = fullContent.match(/<<HIGHLIGHT:\s*([\w-]+)>>/);
        if (highlightMatch) {
            const agentName = highlightMatch[1];
            window.dispatchEvent(new CustomEvent('highlight-agent', { detail: agentName }));
            fullContent = fullContent.replace(highlightMatch[0], '');
        }

        setMessages(prev => {
            const newMessages = [...prev];
            // If the last message was "Thinking...", replace it
            if (newMessages.length > 0 && newMessages[newMessages.length - 1].content === 'Thinking...') {
                newMessages[newMessages.length - 1].content = '';
            }

            const lastMessage = newMessages[newMessages.length - 1];
            // Clean commands from display
            let cleanContent = fullContent
                .replace(/<<OPEN_PROJECT:\s*([\w-]+)>>/g, '')
                .replace(/<<HIGHLIGHT:\s*([\w-]+)>>/g, '');

            // Force update if content changed or just overwrite
            lastMessage.content = cleanContent;
            return newMessages;
        });
    };



    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.statusGroup}>
                    <div className={styles.statusDot} />
                    <span className={styles.statusText}>SYSTEM READY</span>
                </div>
                <div className={styles.centerGroup}>
                    <span className={styles.pilotName}>
                        <ScrambleTitle text="S'AI" />
                    </span>
                </div>
                <Heartbeat />
            </header>

            <div className={styles.chatWindow}>
                {messages.map((msg, idx) => (
                    <MessageItem
                        key={idx}
                        msg={msg}
                        isLast={idx === messages.length - 1}
                    />
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className={styles.inputArea}>
                {input.length === 0 && <RotatingPlaceholder />}
                <input
                    className={styles.input}
                    type="text"
                    // placeholder is handled by RotatingPlaceholder
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    disabled={isLoading}
                />
                <button className={styles.sendBtn} onClick={handleSend} disabled={isLoading}>
                    <Send size={18} />
                </button>
            </div>

            {/* Code Peek Modal */}
            {codePeek && (
                <div style={{
                    position: 'absolute',
                    top: '60px', /* Below header */
                    right: 0,
                    width: '100%',
                    height: 'calc(100% - 60px)',
                    background: 'rgba(0,0,0,0.95)',
                    backdropFilter: 'blur(10px)',
                    zIndex: 100,
                    padding: '2rem',
                    borderLeft: '1px solid #333',
                    animation: 'slideIn 0.3s ease-out'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, color: '#06b6d4', fontFamily: 'monospace' }}>{codePeek.file}</h3>
                        <button
                            onClick={() => setCodePeek(null)}
                            style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '1.5rem' }}
                        >
                            ×
                        </button>
                    </div>
                    <div style={{
                        background: '#0d1117',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        border: '1px solid #333',
                        fontFamily: 'monospace',
                        color: '#e6edf3',
                        whiteSpace: 'pre-wrap',
                        overflowY: 'auto',
                        height: 'calc(100% - 60px)'
                    }}>
                        {codePeek.content}
                    </div>
                </div>
            )}
        </div>
    );
};
