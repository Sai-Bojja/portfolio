import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import styles from './VoiceAgent.module.css';
import type { ProfileData, ProjectData } from '../../utils/contentLoader';

interface VoiceAgentProps {
    profile: ProfileData;
    projects: ProjectData[];
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

// Extend Window interface for Web Speech API
interface SpeechRecognitionEvent extends Event {
    results: SpeechRecognitionResultList;
    resultIndex: number;
}

interface SpeechRecognitionResultList {
    length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    isFinal: boolean;
    length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
}

interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onstart: ((this: SpeechRecognition, ev: Event) => void) | null;
    onend: ((this: SpeechRecognition, ev: Event) => void) | null;
    onerror: ((this: SpeechRecognition, ev: Event & { error: string }) => void) | null;
    onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
    start(): void;
    stop(): void;
    abort(): void;
}

declare global {
    interface Window {
        SpeechRecognition: new () => SpeechRecognition;
        webkitSpeechRecognition: new () => SpeechRecognition;
    }
}

export const VoiceAgent = ({ profile, projects }: VoiceAgentProps) => {
    const [state, setState] = useState<VoiceState>('idle');
    const [transcript, setTranscript] = useState<string>('');
    const [response, setResponse] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Initialize speech recognition
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setError('Speech recognition not supported in this browser');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setState('listening');
            setTranscript('');
            setResponse('');
            setError(null);
        };

        recognition.onend = () => {
            if (state === 'listening') {
                // Only process if we have a transcript
                if (transcript.trim()) {
                    processTranscript(transcript);
                } else {
                    setState('idle');
                }
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'not-allowed') {
                setError('Microphone permission denied');
            } else if (event.error !== 'aborted') {
                setError(`Error: ${event.error}`);
            }
            setState('idle');
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    finalTranscript += result[0].transcript;
                } else {
                    interimTranscript += result[0].transcript;
                }
            }

            setTranscript(finalTranscript || interimTranscript);
        };

        recognitionRef.current = recognition;

        return () => {
            recognition.abort();
        };
    }, []);

    // Process transcript with OpenAI
    const processTranscript = useCallback(async (text: string) => {
        if (!text.trim()) return;

        setState('processing');
        abortControllerRef.current = new AbortController();

        const systemPrompt = `You are S'AI, an advanced AI voice assistant for a Data Scientist/Engineer's portfolio.
        
CONTEXT:
${JSON.stringify({ profile, projects })}

INSTRUCTIONS:
- You are having a VOICE conversation, so keep responses concise and conversational (2-3 sentences max)
- Be friendly, professional, and helpful
- Answer questions about the portfolio owner's experience, skills, and projects
- If asked about specific projects, briefly describe them
- Speak naturally as if having a real conversation
- Do NOT use markdown formatting, bullet points, or code blocks - this is for speech
- Do NOT include any special commands or formatting`;

        try {
            // Get chat completion
            const chatResponse = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o',
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: text }
                    ],
                    max_tokens: 150
                }),
                signal: abortControllerRef.current.signal
            });

            if (!chatResponse.ok) {
                throw new Error('Failed to get AI response');
            }

            const chatData = await chatResponse.json();
            const aiResponse = chatData.choices[0]?.message?.content || 'I could not process that request.';
            setResponse(aiResponse);

            // Convert to speech using OpenAI TTS
            setState('speaking');

            const ttsResponse = await fetch('https://api.openai.com/v1/audio/speech', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: 'tts-1',
                    input: aiResponse,
                    voice: 'nova',
                    response_format: 'mp3'
                }),
                signal: abortControllerRef.current.signal
            });

            if (!ttsResponse.ok) {
                throw new Error('Failed to generate speech');
            }

            const audioBlob = await ttsResponse.blob();
            const audioUrl = URL.createObjectURL(audioBlob);

            if (audioRef.current) {
                audioRef.current.pause();
            }

            const audio = new Audio(audioUrl);
            audioRef.current = audio;

            audio.onended = () => {
                setState('idle');
                URL.revokeObjectURL(audioUrl);
            };

            audio.onerror = () => {
                setError('Failed to play audio');
                setState('idle');
                URL.revokeObjectURL(audioUrl);
            };

            await audio.play();

        } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
                // Request was cancelled
                return;
            }
            console.error('Voice agent error:', err);
            setError(err instanceof Error ? err.message : 'An error occurred');
            setState('idle');
        }
    }, [profile, projects]);

    // Handle mic button click
    const handleMicClick = useCallback(() => {
        if (!recognitionRef.current) {
            setError('Speech recognition not available');
            return;
        }

        if (state === 'idle') {
            // Start listening
            setError(null);
            recognitionRef.current.start();
        } else if (state === 'listening') {
            // Stop listening and process
            recognitionRef.current.stop();
            if (transcript.trim()) {
                processTranscript(transcript);
            } else {
                setState('idle');
            }
        } else if (state === 'speaking') {
            // Stop audio playback
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
            setState('idle');
        } else if (state === 'processing') {
            // Cancel processing
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            setState('idle');
        }
    }, [state, transcript, processTranscript]);

    // Render waveform for speaking state
    const renderWaveform = () => (
        <div className={styles.waveform}>
            {[...Array(5)].map((_, i) => (
                <div key={i} className={styles.waveBar} />
            ))}
        </div>
    );

    // Get button icon based on state
    const getIcon = () => {
        switch (state) {
            case 'listening':
                return <Mic size={28} />;
            case 'processing':
                return <Mic size={28} />;
            case 'speaking':
                return renderWaveform();
            default:
                return <Mic size={28} />;
        }
    };

    return (
        <div className={styles.voiceAgentContainer}>
            {/* Transcript bubble */}
            {transcript && state !== 'idle' && (
                <div className={`${styles.transcriptBubble} ${styles.user}`}>
                    <div className={styles.transcriptLabel}>You</div>
                    {transcript}
                </div>
            )}

            {/* Response bubble */}
            {response && state === 'speaking' && (
                <div className={`${styles.transcriptBubble} ${styles.assistant}`}>
                    <div className={styles.transcriptLabel}>S'AI</div>
                    {response}
                </div>
            )}

            {/* Error bubble */}
            {error && (
                <div className={styles.errorBubble}>
                    <MicOff size={14} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                    {error}
                </div>
            )}

            {/* Main mic button */}
            <button
                className={`${styles.micButton} ${styles[state]}`}
                onClick={handleMicClick}
                aria-label={state === 'idle' ? 'Start voice chat' : 'Stop'}
            >
                {state === 'processing' && <div className={styles.spinnerOverlay} />}
                {getIcon()}

                {state === 'idle' && (
                    <span className={styles.tooltip}>
                        <Volume2 size={12} style={{ marginRight: '4px' }} />
                        Click to talk with S'AI
                    </span>
                )}
            </button>
        </div>
    );
};
